"""U-Net condicionada por hora que corrige la anomalía del GFS interpolado.

Objetivo: anomalía WRF menos anomalía GFS, ambas respecto de su climatología
horaria de entrenamiento. Solo usa el GFS de la hora objetivo y anteriores.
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

DEV = starter.DEV
INNER = "abr30_calibracion"          # tramo previo a los tres cortes: solo para elegir pesos
INNER_RANGE = ("2024043000", "2024051600")
RESULTS = starter.RESULTS.parent / "ablaciones"
BATCH = 32

BASE = {"lags": (-2, -1, 0), "diario": False, "ancho": 48, "dropout": 0.1, "epocas": 20,
        "mixup": 0.4, "lr": 1e-3, "wd": 1e-2, "residuo": True, "perdida": "mse", "ema": 0.01}
W80 = {**BASE, "ancho": 80, "dropout": 0.2, "epocas": 30}
VARIANTES = {
    "ures_w80": W80,
    "ures_dia": {**W80, "diario": True, "lags": ("init", -9, -6, -3, -2, -1, 0)},
    "ures_w48": BASE,
    # Segunda ronda: cada una cambia una sola cosa frente a ures_w80.
    "ures_rmse": {**W80, "perdida": "rmse"},
    "ures_drop35": {**W80, "dropout": 0.35},
    "ures_w112": {**W80, "ancho": 112, "dropout": 0.3},
    "ures_tlejos": {**W80, "lags": (-6, -3, 0)},
    "ures_sinmix": {**W80, "mixup": 0.0},
}


def lag_index(times, lags, diario):
    """Filas de cada rezago. Los huecos se cubren con la hora disponible más cercana a t."""
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    table = []
    for d in dates:
        row = []
        for lag in lags:
            hours = -d.hour if lag == "init" else lag
            if diario:
                hours = max(hours, -d.hour)   # no cruza el reinicio diario del WRF a las 00 UTC
            while d + dt.timedelta(hours=hours) not in where:
                hours += 1
            row.append(where[d + dt.timedelta(hours=hours)])
        table.append(row)
    return torch.tensor(np.array(table))


def terrain(dem):
    def blur(k):
        return F.avg_pool2d(F.pad(dem[None, None], (k // 2,) * 4, mode="replicate"), k, 1)[0, 0]
    north, east = torch.gradient(dem, spacing=3000.0)
    maps = (dem, north, east, dem - blur(5), dem - blur(13), blur(9))
    return torch.stack([(m - m.mean()) / m.std() for m in maps])


class Block(nn.Module):
    def __init__(self, i, o, emb, drop):
        super().__init__()
        self.a, self.b = nn.Conv2d(i, o, 3, padding=1), nn.Conv2d(o, o, 3, padding=1)
        self.film, self.norm, self.drop = nn.Linear(emb, 2 * o), nn.GroupNorm(8, o), nn.Dropout2d(drop)
        self.skip = nn.Conv2d(i, o, 1) if i != o else nn.Identity()
        nn.init.zeros_(self.film.weight)
        nn.init.zeros_(self.film.bias)

    def forward(self, x, e):
        gain, bias = self.film(e)[:, :, None, None].chunk(2, 1)
        y = self.norm(F.gelu(self.a(x))) * (1 + gain) + bias
        return self.skip(x) + self.b(self.drop(F.gelu(y)))


class UNet(nn.Module):
    def __init__(self, grid, lags, w, drop, static=16, emb=64):
        super().__init__()
        ter = terrain(grid["dem"])
        self.register_buffer("grid", grid["interpolation"], persistent=False)
        self.register_buffer("ter", ter[None], persistent=False)
        m = w + w // 2
        self.hour = nn.Sequential(nn.Embedding(24, emb), nn.GELU(), nn.Linear(emb, emb))
        self.inp = nn.Conv2d(4 * lags, w, 3, padding=1)
        self.enc = nn.ModuleList([Block(w, w, emb, drop) for _ in range(2)])
        self.static = nn.Parameter(torch.zeros(1, static, 70, 35))
        self.join = nn.Conv2d(w + 4 + len(ter) + static, w, 3, padding=1)
        self.d1, self.d2, self.d3 = Block(w, w, emb, drop), Block(w, m, emb, drop), Block(m, 2 * w, emb, drop)
        self.u2, self.u1 = Block(2 * w + m, m, emb, drop), Block(m + w, w, emb, drop)
        self.out = nn.Conv2d(w, 4, 1)

    def forward(self, x, hour):
        n, lags, lat, lon, _ = x.shape
        e = self.hour(hour)
        z = self.inp(x.permute(0, 1, 4, 2, 3).reshape(n, 4 * lags, lat, lon))
        for block in self.enc:
            z = block(z, e)
        z = torch.cat([z, x[:, -1].permute(0, 3, 1, 2)], 1)      # el último rezago es la hora objetivo
        z = F.grid_sample(z, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        z = self.join(torch.cat([z, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1)], 1))
        a = self.d1(z, e)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear"), b], 1), e)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear"), a], 1), e)
        return self.out(a).permute(0, 2, 3, 1)


def interpolated(x, grid):
    return F.grid_sample(x.permute(0, 3, 1, 2), grid.expand(len(x), -1, -1, -1),
                         align_corners=True, padding_mode="border").permute(0, 2, 3, 1)


def build(grid, opt):
    return UNet(grid, len(opt["lags"]), opt["ancho"], opt["dropout"]).to(DEV)


def hourly_mean(values, hours):
    return torch.stack([values[hours == k].mean(0) for k in range(24)])


def fit(data, rows, seed, opt, folder, deadline=lambda: None):
    torch.manual_seed(seed)
    rng = np.random.RandomState(seed)
    x = torch.as_tensor(data.x).float().to(DEV)
    y = torch.as_tensor(data.y).float().to(DEV)
    hours = torch.from_numpy(data.hours).to(DEV)
    train = torch.from_numpy(rows).to(DEV)
    local = interpolated(x, data.grid["interpolation"].to(DEV))
    stats = {"mu_x": x[train].mean((0, 1, 2)), "sd_x": x[train].std((0, 1, 2)),
             "clim": hourly_mean(y[train], hours[train]), "gfs_clim": hourly_mean(local[train], hours[train])}
    stats["anomaly_sd"] = (y[train] - stats["clim"][hours[train]]).std((0, 1, 2))
    z = (x - stats["mu_x"]) / stats["sd_x"]
    target = y - stats["clim"][hours]
    if opt["residuo"]:
        target = target - (local - stats["gfs_clim"][hours])
    target = target / stats["anomaly_sd"]
    table = lag_index(data.times, opt["lags"], opt["diario"]).to(DEV)
    model = build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    steps = opt["epocas"] * int(np.ceil(len(rows) / BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    recent = torch.from_numpy(np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)).to(DEV)
    scale = stats["anomaly_sd"] / ridge.REF.to(DEV)
    scale = scale / scale.mean()
    same_hour = {k: rows[data.hours[rows] == k] for k in range(24)}
    order = rows.copy()
    with (folder / "epocas.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["epoca", "perdida_media_lotes", "segundos"])
        for epoch in range(1, opt["epocas"] + 1):
            start = time.monotonic()
            deadline()
            model.train()
            rng.shuffle(order)
            losses = []
            for s in range(0, len(order), BATCH):
                picked = order[s:s + BATCH]
                b = torch.from_numpy(picked).to(DEV)
                xb, yb = z[table[b]], target[b]
                if opt["mixup"] > 0:
                    other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(DEV)
                    lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(picked)).astype(np.float32)).to(DEV)
                    lam = torch.maximum(lam, 1 - lam)[:, None, None, None]
                    xb = lam[..., None] * xb + (1 - lam[..., None]) * z[table[other]]
                    yb = lam * yb + (1 - lam) * target[other]
                with torch.autocast(DEV, dtype=torch.bfloat16):
                    output = model(xb, hours[b])
                sq = (output.float() - yb).square()
                w = recent[b] / recent[b].sum()
                if opt["perdida"] == "rmse":
                    per_var = (sq.mean((1, 2)) * w[:, None]).sum(0)
                    loss = ((per_var + 1e-6).sqrt() * scale).mean()
                else:
                    loss = ((sq * scale).mean((1, 2, 3)) * w).sum()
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
    """x y times pueden venir de train o de test; los rezagos salen de esos mismos tiempos."""
    opt = checkpoint["opciones"]
    stats = {k: v.to(DEV) for k, v in checkpoint["normalizacion"].items()}
    model = build(checkpoint["grilla"], opt)
    model.load_state_dict(checkpoint["state_dict"])
    model.eval()
    x = torch.as_tensor(x).float().to(DEV).clone()
    if shifted:
        x[..., 0] -= 8
        x[..., 1] -= 1.5
    hours = torch.tensor([int(t[-2:]) for t in times], device=DEV)
    table = lag_index(times, opt["lags"], opt["diario"]).to(DEV)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = checkpoint["grilla"]["interpolation"].to(DEV)
    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=DEV)
        p = stats["clim"][hours[b]] + model(z[table[b]], hours[b]) * stats["anomaly_sd"]
        if opt["residuo"]:
            p = p + interpolated(x[b], grid) - stats["gfs_clim"][hours[b]]
        pieces.append(p)
    p = torch.cat(pieces)
    p[..., 0].clamp_(0, 100)
    return p.cpu()


def split(data, cut):
    start, end = INNER_RANGE if cut == INNER else ridge.CUTS[cut]
    return (np.flatnonzero(data.times < start),
            np.flatnonzero((data.times >= start) & (data.times < end)))


def run(data, name, cut, seed, deadline=lambda: None):
    folder = RESULTS / name / f"{cut}_{seed}"
    metrics = folder / "metricas.json"
    if metrics.exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    opt = VARIANTES[name]
    train, val = split(data, cut)
    assert max(data.times[train]) < min(data.times[val])
    path = folder / "modelo.pt"
    begin = time.monotonic()
    if not path.exists():
        starter.save(fit(data, train, seed, opt, folder, deadline), path)
    checkpoint = starter.read(path)
    target, hours = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
    preds = {"normal": predict(checkpoint, data.x, data.times, val),
             "desfase": predict(checkpoint, data.x, data.times, val, shifted=True)}
    starter.save({**preds, "indices": torch.from_numpy(val), "horas": hours,
                  "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
    result = {k: starter.measures(v, target, hours) for k, v in preds.items()}
    options = {k: list(v) if isinstance(v, tuple) else v for k, v in opt.items()}
    starter.write_json({"modelo": name, "corte": cut, "semilla": seed, "epocas": opt["epocas"],
                        "opciones": options, "segundos": time.monotonic() - begin, **result}, metrics)
    r = result["normal"]["cada3h"]
    print(f"{name} {cut}_{seed} score={r['score']:.4f} desfase={result['desfase']['cada3h']['score']:.4f} "
          f"RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f} {time.monotonic() - begin:.0f}s", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+", choices=VARIANTES)
    parser.add_argument("--cortes", nargs="+", default=[INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    parser.add_argument("--horas", type=float, default=6)
    args = parser.parse_args()
    if DEV != "cuda":
        raise RuntimeError("Este experimento requiere CUDA")
    torch.set_num_threads(4)
    end = time.monotonic() + args.horas * 3600

    def deadline():
        if time.monotonic() >= end:
            raise TimeoutError("Límite de tiempo alcanzado. Se conservan las corridas terminadas.")

    data = starter.Data(starter.DATA)
    for seed in args.semillas:
        for name in args.variantes:
            for cut in args.cortes:
                run(data, name, cut, seed, deadline)


if __name__ == "__main__":
    main()
