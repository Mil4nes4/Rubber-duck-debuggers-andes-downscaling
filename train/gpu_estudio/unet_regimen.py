"""U-Net residual con «código de régimen» por bloque temporal.

Diagnóstico de partida (registro #78-#84): el error tiene un patrón lento por celda y hora que persiste
semanas y es común a todas las fuentes, pero ningún modelo recibe la fecha, así que no puede usarlo.
Aquí cada bloque de N días (contados hacia atrás desde el final del ajuste) tiene un código aprendido
que entra por FiLM junto con la hora. Al predecir después del ajuste se usa el código del bloque más
reciente (persistencia) o el código nulo (sin régimen). Durante el ajuste el código se anula al azar
(`reg_drop`) para que exista la vía sin régimen.

Solo usa fechas y WRF de las horas de ajuste. Uso:
  python unet_regimen.py ures_e45_reg14 --cortes abr30_calibracion --semillas 0 37 73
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
import unet_secuencia as us

E45 = v2.E45
DIA = u.VARIANTES["ures_e45_dia"]
NUEVAS = {
    "ures_e45_reg14": {**E45, "regimen": 14, "reg_drop": 0.15, "reg_dim": 16},
    "ures_e45_reg7": {**E45, "regimen": 7, "reg_drop": 0.15, "reg_dim": 16},
    "ures_e45_reg14_d0": {**E45, "regimen": 14, "reg_drop": 0.0, "reg_dim": 16},
    "ures_e45_reg14_d4": {**E45, "regimen": 14, "reg_drop": 0.4, "reg_dim": 16},
    "ures_e45_reg21": {**E45, "regimen": 21, "reg_drop": 0.15, "reg_dim": 16},
    "ures_e45_dia_reg14": {**DIA, "regimen": 14, "reg_drop": 0.15, "reg_dim": 16},
    "ures_e45_dia_reg7": {**DIA, "regimen": 7, "reg_drop": 0.15, "reg_dim": 16},
}
BLOQUES = 32


class RegUNet(u.UNet):
    def __init__(self, grid, lags, w, drop, dim, emb=64):
        super().__init__(grid, lags, w, drop, emb=emb)
        self.reg = nn.Sequential(nn.Embedding(BLOQUES, dim), nn.Linear(dim, emb))

    def forward(self, x, hour, code=None):
        n, lags, lat, lon, _ = x.shape
        e = self.hour(hour)
        if code is not None:
            e = e + code
        z = self.inp(x.permute(0, 1, 4, 2, 3).reshape(n, 4 * lags, lat, lon))
        for block in self.enc:
            z = block(z, e)
        z = torch.cat([z, x[:, -1].permute(0, 3, 1, 2)], 1)
        z = F.grid_sample(z, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        z = self.join(torch.cat([z, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1)], 1))
        a = self.d1(z, e)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear"), b], 1), e)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear"), a], 1), e)
        return self.out(a).permute(0, 2, 3, 1)


def build(grid, opt):
    return RegUNet(grid, len(opt["lags"]), opt["ancho"], opt["dropout"], opt["reg_dim"]).to(u.DEV)


def block_ids(times, last, days):
    """Bloque 0 = los `days` días anteriores al final del ajuste; crece hacia el pasado."""
    end = dt.datetime.strptime(last, "%Y%m%d%H")
    age = np.array([(end - dt.datetime.strptime(t, "%Y%m%d%H")).total_seconds() / 86400 for t in times])
    return np.clip(np.floor(np.clip(age, 0, None) / days), 0, BLOQUES - 1).astype(np.int64)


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
    table = u.lag_index(data.times, opt["lags"], opt["diario"]).to(dev)
    last = max(data.times[rows])
    blocks = torch.from_numpy(block_ids(data.times, last, opt["regimen"])).to(dev)
    model = build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    steps = opt["epocas"] * int(np.ceil(len(rows) / u.BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    recent = torch.from_numpy(v2.recency(data.times, opt, last)).to(dev)
    scale = stats["anomaly_sd"] / ridge.REF.to(dev)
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
            for s in range(0, len(order), u.BATCH):
                picked = order[s:s + u.BATCH]
                b = torch.from_numpy(picked).to(dev)
                xb, yb = z[table[b]], target[b]
                code = model.reg(blocks[b])
                if opt["mixup"] > 0:
                    other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(dev)
                    lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(picked)).astype(np.float32)).to(dev)
                    lam = torch.maximum(lam, 1 - lam)
                    code = lam[:, None] * code + (1 - lam[:, None]) * model.reg(blocks[other])
                    lam = lam[:, None, None, None]
                    xb = lam[..., None] * xb + (1 - lam[..., None]) * z[table[other]]
                    yb = lam * yb + (1 - lam) * target[other]
                keep = torch.from_numpy((rng.rand(len(picked)) >= opt["reg_drop"]).astype(np.float32)).to(dev)
                code = code * keep[:, None]
                with torch.autocast(dev, dtype=torch.bfloat16):
                    output = model(xb, hours[b], code)
                sq = (output.float() - yb).square()
                w = recent[b] / recent[b].sum()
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
            "semilla": seed, "opciones": opt, "n_horas": len(rows), "ultima_hora": str(last)}


MODO = {"valor": "ultimo"}     # "ultimo": código del bloque más reciente; "nulo": sin código; número: mezcla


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
    table = u.lag_index(times, opt["lags"], opt["diario"]).to(dev)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = checkpoint["grilla"]["interpolation"].to(dev)
    mode = MODO["valor"]
    factor = 0.0 if mode == "nulo" else 1.0 if mode == "ultimo" else float(mode)
    latest = model.reg(torch.zeros(1, dtype=torch.long, device=dev)) * factor
    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=dev)
        p = stats["clim"][hours[b]] + model(z[table[b]], hours[b], latest.expand(len(b), -1)) * stats["anomaly_sd"]
        if opt["residuo"]:
            p = p + u.interpolated(x[b], grid) - stats["gfs_clim"][hours[b]]
        pieces.append(p)
    p = torch.cat(pieces)
    p[..., 0].clamp_(0, 100)
    return p.cpu()


FIT_ANTERIOR, PREDICT_ANTERIOR = u.fit, u.predict     # despachadores de unet_secuencia


def fit_any(data, rows, seed, opt, folder, deadline=lambda: None):
    return (fit if opt.get("regimen") else FIT_ANTERIOR)(data, rows, seed, opt, folder, deadline)


def predict_any(checkpoint, x, times, rows, shifted=False):
    chosen = predict if checkpoint["opciones"].get("regimen") else PREDICT_ANTERIOR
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
