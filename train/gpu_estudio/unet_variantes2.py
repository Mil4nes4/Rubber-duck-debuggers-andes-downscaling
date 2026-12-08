"""Tercera ronda de variantes U-Net residual: una sola diferencia frente a ures_w80.

Reutiliza unet_residual (modelo, datos, rezagos, predict, run) y sustituye fit por
una copia con opciones extra (valores por defecto = comportamiento original):
  "reciente": ("escalon", fecha, factor) | ("exp", dias_vida_media)
  "peso_3h":  peso de pérdida para horas UTC múltiplos de 3 (1 = original)
  "huber":    delta de pérdida Huber en unidades normalizadas (None = MSE)
Uso: python unet_variantes2.py ures_exp30 --cortes abr30_calibracion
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

W80 = u.VARIANTES["ures_w80"]
NUEVAS = {
    "ures_exp30": {**W80, "reciente": ("exp", 30)},
    "ures_exp15": {**W80, "reciente": ("exp", 15)},
    "ures_esc4": {**W80, "reciente": ("escalon", "2024050100", 4.0)},
    "ures_e45": {**W80, "epocas": 45},
    "ures_3h": {**W80, "peso_3h": 2.0},
    "ures_huber": {**W80, "huber": 1.0},
    "ures_lr2": {**W80, "lr": 2e-3},
    "ures_emb": {**W80, "ema": 0.003},
}
E45 = NUEVAS["ures_e45"]
NUEVAS.update({
    # Cuarta ronda: una sola diferencia frente a ures_e45.
    "ures_e60": {**E45, "epocas": 60},
    "ures_e45_w112": {**E45, "ancho": 112, "dropout": 0.3},
    "ures_e45_dia": {**E45, "diario": True, "lags": ("init", -9, -6, -3, -2, -1, 0)},
    "ures_e45_lr2": {**E45, "lr": 2e-3},
    "ures_e45_init": {**E45, "lags": ("init", -2, -1, 0)},
    "ures_e45_sinres": {**E45, "residuo": False},
})


def recency(times, opt, last):
    kind = opt.get("reciente", ("escalon", "2024050100", 2.0))
    if kind[0] == "escalon":
        return np.where(times >= kind[1], kind[2], 1.0).astype(np.float32)
    end = dt.datetime.strptime(last, "%Y%m%d%H")
    age = np.array([(end - dt.datetime.strptime(t, "%Y%m%d%H")).total_seconds() / 86400 for t in times])
    return np.power(0.5, np.clip(age, 0, None) / kind[1]).astype(np.float32) + 0.1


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
    model = u.build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    steps = opt["epocas"] * int(np.ceil(len(rows) / u.BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    weight = recency(data.times, opt, max(data.times[rows]))
    weight = weight * np.where(data.hours % 3 == 0, opt.get("peso_3h", 1.0), 1.0).astype(np.float32)
    recent = torch.from_numpy(weight).to(dev)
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
                if opt["mixup"] > 0:
                    other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(dev)
                    lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(picked)).astype(np.float32)).to(dev)
                    lam = torch.maximum(lam, 1 - lam)[:, None, None, None]
                    xb = lam[..., None] * xb + (1 - lam[..., None]) * z[table[other]]
                    yb = lam * yb + (1 - lam) * target[other]
                with torch.autocast(dev, dtype=torch.bfloat16):
                    output = model(xb, hours[b])
                if opt.get("huber"):
                    sq = F.huber_loss(output.float(), yb, reduction="none", delta=opt["huber"])
                else:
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
            "semilla": seed, "opciones": opt, "n_horas": len(rows)}


u.VARIANTES.update(NUEVAS)
u.fit = fit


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
