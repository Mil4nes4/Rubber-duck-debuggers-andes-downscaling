"""U-Net de secuencia diaria: predice el día WRF completo (00-23 UTC) de una vez.

Cada hora del día es un cuadro con el GFS de esa hora (4 canales). Los cuadros comparten
todos los pesos y se comunican por convoluciones temporales (1D, k=3) dentro de cada bloque,
así el tiempo no entra como canales apilados. La secuencia puede extenderse con cuadros de
contexto (solo GFS) antes de las 00 UTC y después de las 23 UTC; esos cuadros no tienen pérdida.

Mismo objetivo que unet_residual (anomalía WRF menos anomalía GFS interpolada), misma
normalización solo con horas de ajuste, mixup entre días, EMA y peso x2 desde mayo.
Se integra con u.run: guarda results/ablaciones/<nombre>/<corte>_<semilla>/predicciones.pt.

Uso: python unet_secuencia.py useq_e45 --cortes abr30_calibracion --semillas 0 37 73
"""
import argparse
import csv
import datetime as dt
import time

import numpy as np
import torch
from torch import nn
import torch.nn.functional as F

import ridge
import starter
import unet_residual as u
import unet_variantes2 as v2

SEQ = {"secuencia": True, "antes": 0, "despues": 0, "ancho": 80, "dropout": 0.2, "epocas": 45,
       "mixup": 0.4, "lr": 1e-3, "wd": 1e-2, "residuo": True, "ema": 0.01, "dias_lote": 1,
       "kt": 3, "lags": (0,), "diario": False}
NUEVAS = {
    "useq_e45": SEQ,
    "useq_e45_d3": {**SEQ, "despues": 3},
    "useq_e45_a3d6": {**SEQ, "antes": 3, "despues": 6},
    "useq_e45_d6": {**SEQ, "despues": 6},
    "useq_e45_a3d3": {**SEQ, "antes": 3, "despues": 3},
    "useq_e45_w64": {**SEQ, "ancho": 64},
    "useq_e30": {**SEQ, "epocas": 30},
    "useq_e60": {**SEQ, "epocas": 60},
    "useq_e45_k5": {**SEQ, "kt": 5},
    "useq_e45_b2": {**SEQ, "dias_lote": 2},
    "useq_e45_drop3": {**SEQ, "dropout": 0.3},
}


def day_table(times, antes, despues):
    """Por día: fila de datos de cada cuadro (hueco -> hora disponible más cercana) y si el cuadro es objetivo real."""
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    days = sorted({d.replace(hour=0) for d in dates})
    table, real = [], []
    for day in days:
        row, ok = [], []
        for o in range(-antes, 24 + despues):
            d = day + dt.timedelta(hours=o)
            ok.append(d in where and 0 <= o < 24)
            k = 0
            while d + dt.timedelta(hours=k) not in where and d - dt.timedelta(hours=k) not in where:
                k += 1
            near = d - dt.timedelta(hours=k) if d - dt.timedelta(hours=k) in where else d + dt.timedelta(hours=k)
            row.append(where[near])
        table.append(row)
        real.append(ok)
    return np.array(table), np.array(real)


class TBlock(nn.Module):
    """Bloque FiLM de unet_residual más una convolución temporal residual (inicia en cero)."""

    def __init__(self, i, o, emb, drop, kt):
        super().__init__()
        self.block = u.Block(i, o, emb, drop)
        self.norm = nn.GroupNorm(8, o)
        self.time = nn.Conv1d(o, o, kt, padding=kt // 2)
        nn.init.zeros_(self.time.weight)
        nn.init.zeros_(self.time.bias)

    def forward(self, x, e, frames):
        y = self.block(x, e)
        n, c, h, w = y.shape
        s = y.reshape(n // frames, frames, c, h * w).permute(0, 3, 2, 1).reshape(-1, c, frames)
        s = self.time(F.gelu(self.norm(s)))
        return y + s.reshape(n // frames, h * w, c, frames).permute(0, 3, 2, 1).reshape(n, c, h, w)


class SeqUNet(nn.Module):
    def __init__(self, grid, frames, w, drop, kt, static=16, emb=64):
        super().__init__()
        ter = u.terrain(grid["dem"])
        self.frames = frames
        self.register_buffer("grid", grid["interpolation"], persistent=False)
        self.register_buffer("ter", ter[None], persistent=False)
        m = w + w // 2
        self.pos = nn.Sequential(nn.Embedding(frames, emb), nn.GELU(), nn.Linear(emb, emb))
        self.inp = nn.Conv2d(4, w, 3, padding=1)
        self.enc = nn.ModuleList([TBlock(w, w, emb, drop, kt) for _ in range(2)])
        self.static = nn.Parameter(torch.zeros(1, static, 70, 35))
        self.join = nn.Conv2d(w + 4 + len(ter) + static, w, 3, padding=1)
        self.d1, self.d2, self.d3 = (TBlock(w, w, emb, drop, kt), TBlock(w, m, emb, drop, kt),
                                     TBlock(m, 2 * w, emb, drop, kt))
        self.u2, self.u1 = TBlock(2 * w + m, m, emb, drop, kt), TBlock(m + w, w, emb, drop, kt)
        self.out = nn.Conv2d(w, 4, 1)

    def forward(self, x):
        days, t, lat, lon, _ = x.shape
        n = days * t
        e = self.pos(torch.arange(t, device=x.device)).repeat(days, 1)
        raw = x.reshape(n, lat, lon, 4).permute(0, 3, 1, 2)
        z = self.inp(raw)
        for block in self.enc:
            z = block(z, e, t)
        z = torch.cat([z, raw], 1)
        z = F.grid_sample(z, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        z = self.join(torch.cat([z, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1)], 1))
        a = self.d1(z, e, t)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e, t)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e, t)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear"), b], 1), e, t)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear"), a], 1), e, t)
        return self.out(a).permute(0, 2, 3, 1).reshape(days, t, 70, 35, 4)


def build(grid, opt):
    return SeqUNet(grid, opt["antes"] + 24 + opt["despues"], opt["ancho"], opt["dropout"], opt["kt"]).to(u.DEV)


def fit(data, rows, seed, opt, folder, deadline=lambda: None):
    torch.manual_seed(seed)
    rng = np.random.RandomState(seed)
    dev = u.DEV
    x = torch.as_tensor(data.x).float().to(dev)
    y = torch.as_tensor(data.y).float().to(dev)
    hours = torch.from_numpy(data.hours).to(dev)
    train = torch.from_numpy(rows).to(dev)
    local = u.interpolated(x, data.grid["interpolation"].to(dev))
    stats = {"mu_x": x[train].mean((0, 1, 2)), "sd_x": x[train].std((0, 1, 2)),
             "clim": u.hourly_mean(y[train], hours[train]), "gfs_clim": u.hourly_mean(local[train], hours[train])}
    stats["anomaly_sd"] = (y[train] - stats["clim"][hours[train]]).std((0, 1, 2))
    z = (x - stats["mu_x"]) / stats["sd_x"]
    target = y - stats["clim"][hours]
    if opt["residuo"]:
        target = target - (local - stats["gfs_clim"][hours])
    target = target / stats["anomaly_sd"]
    del y, local
    table, real = day_table(data.times, opt["antes"], opt["despues"])
    in_train = np.zeros(len(data.times), bool)
    in_train[rows] = True
    real &= in_train[table]                       # solo horas de ajuste aportan a la pérdida
    days = np.flatnonzero(real.any(1))
    weight = v2.recency(data.times, opt, max(data.times[rows]))
    day_weight = torch.from_numpy(np.array([weight[table[d, opt["antes"]]] for d in range(len(table))])).to(dev)
    table_t, real_t = torch.from_numpy(table).to(dev), torch.from_numpy(real).to(dev)
    model = build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    lot = opt["dias_lote"]
    steps = opt["epocas"] * int(np.ceil(len(days) / lot))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    scale = stats["anomaly_sd"] / ridge.REF.to(dev)
    scale = scale / scale.mean()
    mean_weight = day_weight[torch.from_numpy(days).to(dev)].mean()
    order = days.copy()
    with (folder / "epocas.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["epoca", "perdida_media_lotes", "segundos"])
        for epoch in range(1, opt["epocas"] + 1):
            start = time.monotonic()
            deadline()
            model.train()
            rng.shuffle(order)
            losses = []
            for s in range(0, len(order), lot):
                b = torch.from_numpy(order[s:s + lot]).to(dev)
                xb, yb, mask = z[table_t[b]], target[table_t[b]], real_t[b]
                if opt["mixup"] > 0:
                    other = torch.from_numpy(rng.choice(days, len(b))).to(dev)
                    lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(b)).astype(np.float32)).to(dev)
                    lam = torch.maximum(lam, 1 - lam)[:, None, None, None, None]
                    xb = lam * xb + (1 - lam) * z[table_t[other]]
                    yb = lam * yb + (1 - lam) * target[table_t[other]]
                    mask = mask & real_t[other]
                with torch.autocast(dev, dtype=torch.bfloat16):
                    output = model(xb)
                sq = ((output.float() - yb).square() * scale).mean((2, 3, 4))      # día, cuadro
                w = mask.float() * (day_weight[b] / mean_weight)[:, None]
                loss = (sq * w).sum() / mask.float().sum().clamp(min=1)
                optimizer.zero_grad()
                loss.backward()
                nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                optimizer.step()
                schedule.step()
                torch._foreach_lerp_(average, [p.detach() for p in model.parameters()], opt["ema"])
                losses.append(loss.detach())
            mean = torch.stack(losses).mean().item()
            if not np.isfinite(mean):
                raise RuntimeError("Pérdida no finita")
            writer.writerow((epoch, mean, time.monotonic() - start))
            file.flush()
    with torch.no_grad():
        for p, q in zip(model.parameters(), average):
            p.copy_(q)
    return {"schema": 1, "state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
            "normalizacion": {k: v.cpu() for k, v in stats.items()}, "grilla": data.grid,
            "semilla": seed, "opciones": opt, "n_horas": len(rows)}


@torch.inference_mode()
def predict(checkpoint, x, times, rows, shifted=False):
    opt = checkpoint["opciones"]
    dev = u.DEV
    stats = {k: v.to(dev) for k, v in checkpoint["normalizacion"].items()}
    model = build(checkpoint["grilla"], opt)
    model.load_state_dict(checkpoint["state_dict"])
    model.eval()
    x = torch.as_tensor(x).float().to(dev).clone()
    if shifted:
        x[..., 0] -= 8
        x[..., 1] -= 1.5
    hours = torch.tensor([int(t[-2:]) for t in times], device=dev)
    table, real = day_table(times, opt["antes"], opt["despues"])
    place = {int(table[d, p]): (d, p) for d, p in zip(*np.nonzero(real))}
    rows = np.asarray(rows)
    spots = [place[int(r)] for r in rows]
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = checkpoint["grilla"]["interpolation"].to(dev)
    table_t = torch.from_numpy(table).to(dev)
    out = torch.empty(len(rows), 70, 35, 4)
    by_day = {}
    for i, (d, p) in enumerate(spots):
        by_day.setdefault(d, []).append((i, p))
    for d, items in by_day.items():
        with torch.autocast(dev, dtype=torch.bfloat16):
            frames = model(z[table_t[d]][None])[0].float()
        idx = torch.tensor([i for i, _ in items])
        pos = torch.tensor([p for _, p in items], device=dev)
        b = torch.as_tensor(rows[idx.numpy()], device=dev)
        p = stats["clim"][hours[b]] + frames[pos] * stats["anomaly_sd"]
        if opt["residuo"]:
            p = p + u.interpolated(x[b], grid) - stats["gfs_clim"][hours[b]]
        out[idx] = p.cpu()
    out[..., 0].clamp_(0, 100)
    return out


FIT_ANTERIOR, PREDICT_ANTERIOR = v2.fit, u.predict


def fit_any(data, rows, seed, opt, folder, deadline=lambda: None):
    return (fit if opt.get("secuencia") else FIT_ANTERIOR)(data, rows, seed, opt, folder, deadline)


def predict_any(checkpoint, x, times, rows, shifted=False):
    chosen = predict if checkpoint["opciones"].get("secuencia") else PREDICT_ANTERIOR
    return chosen(checkpoint, x, times, rows, shifted)


u.VARIANTES.update(NUEVAS)
u.fit, u.predict = fit_any, predict_any


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+", choices=list(u.VARIANTES))
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for name in args.variantes:
        for seed in args.semillas:
            for cut in args.cortes:
                u.run(data, name, cut, seed)


if __name__ == "__main__":
    main()
