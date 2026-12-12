"""U-Net e45 con el viento como velocidad + dirección (propuesta del equipo, piloto x_dirvel.py).

Misma U-Net que ures_e45 (entradas, épocas, opciones) con 5 salidas: RH y T residuales como siempre,
anomalía de velocidad respecto de su climatología horaria y un vector de dirección (U, V) / velocidad.
El viento se recombina como velocidad x dirección sin normalizar la dirección. Entrena sin autocast.
Este archivo repite la lógica del piloto como módulo (fit / predict con checkpoint) para poder hacer
el ajuste con todo train y la predicción sobre test.
Guarda como unet_residual: results/ablaciones/udv_e45/<corte>_<semilla>/.
Uso: python unet_dirvel.py [--variante udv_e45_dia] --cortes may16 jun01 --semillas 0 37 73
"""
import argparse
import sys
import time
from pathlib import Path

import numpy as np
import torch
from torch import nn

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import modelo_orografico_v2 as m2   # noqa: E402
import ridge                        # noqa: E402
import starter                      # noqa: E402
import unet_residual as u            # noqa: E402
import unet_variantes2 as v2        # noqa: E402

NOMBRE = "udv_e45"
OPT = {**v2.NUEVAS["ures_e45"], "dirvel": True}
# udv_e45_dia: la misma salida sobre el miembro diario (rezagos desde las 00 UTC)
VARIANTES = {NOMBRE: OPT, "udv_e45_dia": {**v2.NUEVAS["ures_e45_dia"], "dirvel": True},
             # udv_oro: arquitectura orográfica V2 del equipo con esta salida (piloto orografico_dirvel.py)
             "udv_oro": {**OPT, "oro": True, "epocas": 42, "dropout": 0.22}}
DEV = u.DEV


def build(grid, opt):
    if opt.get("oro"):
        model = m2.OrographicFiLMUNet(grid, n_lags=9, width=opt["ancho"], drop=opt["dropout"]).to(DEV)
    else:
        model = u.UNet(grid, len(opt["lags"]), opt["ancho"], opt["dropout"]).to(DEV)
    model.out = nn.Conv2d(opt["ancho"], 5, 1).to(DEV)
    return model


def lag_table(times, opt):
    if opt.get("oro"):
        return m2.lag_index_bidireccional(times).to(DEV)
    return u.lag_index(times, opt["lags"], opt["diario"]).to(DEV)


def fit(data, rows, seed, opt, folder, deadline=lambda: None):
    torch.manual_seed(seed)
    rng = np.random.RandomState(seed)
    x = torch.as_tensor(data.x).float().to(DEV)
    y = torch.as_tensor(data.y).float().to(DEV)
    hours = torch.from_numpy(data.hours).to(DEV)
    tr = torch.from_numpy(rows).to(DEV)
    local = u.interpolated(x, data.grid["interpolation"].to(DEV))
    stats = {"mu_x": x[tr].mean((0, 1, 2)), "sd_x": x[tr].std((0, 1, 2)),
             "clim": u.hourly_mean(y[tr], hours[tr]), "gfs_clim": u.hourly_mean(local[tr], hours[tr])}
    stats["anomaly_sd"] = (y[tr] - stats["clim"][hours[tr]]).std((0, 1, 2))
    z = (x - stats["mu_x"]) / stats["sd_x"]
    res = ((y - stats["clim"][hours]) - (local - stats["gfs_clim"][hours])) / stats["anomaly_sd"]
    spd = y[..., 2:].norm(dim=-1)
    stats["spd_clim"] = u.hourly_mean(spd[tr], hours[tr])
    stats["spd_sd"] = (spd[tr] - stats["spd_clim"][hours[tr]]).std()
    unit = y[..., 2:] / spd.clamp_min(0.2)[..., None]
    target = torch.cat([res[..., :2], ((spd - stats["spd_clim"][hours]) / stats["spd_sd"])[..., None], unit], -1)
    table = lag_table(data.times, opt)
    model = build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    steps = opt["epocas"] * int(np.ceil(len(rows) / u.BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    recent = torch.from_numpy(np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)).to(DEV)
    scale = stats["anomaly_sd"] / ridge.REF.to(DEV)
    scale = scale / scale.mean()
    wind = scale[2:].mean()
    channel = torch.stack([scale[0], scale[1], wind, wind, wind])
    if opt.get("pesos_salida"):      # multiplicadores de la pérdida por salida: RH, T, velocidad, dirección U, dirección V
        channel = channel * torch.tensor(opt["pesos_salida"], device=DEV)
    mean_speed = spd[tr].mean()
    same_hour = {k: rows[data.hours[rows] == k] for k in range(24)}
    order = rows.copy()
    for epoch in range(1, opt["epocas"] + 1):
        deadline()
        model.train()
        rng.shuffle(order)
        for s in range(0, len(order), u.BATCH):
            picked = order[s:s + u.BATCH]
            b = torch.from_numpy(picked).to(DEV)
            other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(DEV)
            lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(picked)).astype(np.float32)).to(DEV)
            lam = torch.maximum(lam, 1 - lam)[:, None, None, None]
            xb = lam[..., None] * z[table[b]] + (1 - lam[..., None]) * z[table[other]]
            yb = lam * target[b] + (1 - lam) * target[other]
            if opt.get("oro"):   # el orográfico recibe además el GFS crudo de t y t+1
                out = model(xb, lam * x[table[b, 5]] + (1 - lam) * x[table[other, 5]],
                            lam * x[table[b, 6]] + (1 - lam) * x[table[other, 6]], hours[b])
            else:
                out = model(xb, hours[b])
            sq = (out - yb).square()
            # la dirección pesa según la velocidad
            wdir = (lam[..., 0] * spd[b] + (1 - lam[..., 0]) * spd[other]) / mean_speed
            sq = torch.cat([sq[..., :3], sq[..., 3:] * wdir[..., None]], -1)
            w = recent[b] / recent[b].sum()
            loss = ((sq * channel).mean((1, 2, 3)) * w).sum()
            if opt.get("perdida_uv"):   # término extra sobre U y V reconstruidos (velocidad x dirección), como la métrica
                speed = (stats["spd_clim"][hours[b]] + out[..., 2] * stats["spd_sd"]).clamp_min(0)
                uv_true = lam * y[b][..., 2:] + (1 - lam) * y[other][..., 2:]
                uv_err = (speed[..., None] * out[..., 3:] - uv_true) / stats["anomaly_sd"][2:]
                loss = loss + opt["perdida_uv"] * (uv_err.square().mean((1, 2, 3)) * w).sum()
            optimizer.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            schedule.step()
            torch._foreach_lerp_(average, [p.detach() for p in model.parameters()], opt["ema"])
        if not torch.isfinite(loss):
            raise RuntimeError("Pérdida no finita")
    with torch.no_grad():
        for p, q in zip(model.parameters(), average):
            p.copy_(q)
    return {"schema": 1, "state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
            "normalizacion": {k: v.cpu() for k, v in stats.items()}, "grilla": data.grid,
            "semilla": seed, "opciones": opt, "n_horas": len(rows)}


@torch.inference_mode()
def predict(checkpoint, x, times, rows, shifted=False):
    opt = checkpoint["opciones"]
    stats = {k: v.to(DEV) for k, v in checkpoint["normalizacion"].items()}
    model = build(checkpoint["grilla"], opt)
    model.load_state_dict(checkpoint["state_dict"])
    model.eval()
    x = torch.as_tensor(x).float().to(DEV)
    hours = torch.tensor([int(t[-2:]) for t in times], device=DEV)
    table = lag_table(times, opt)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = checkpoint["grilla"]["interpolation"].to(DEV)
    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=DEV)
        if opt.get("oro"):
            o = model(z[table[b]], x[table[b, 5]], x[table[b, 6]], hours[b])
        else:
            o = model(z[table[b]], hours[b])
        local = u.interpolated(x[b], grid)
        rt = (stats["clim"][hours[b]] + local - stats["gfs_clim"][hours[b]])[..., :2] + o[..., :2] * stats["anomaly_sd"][:2]
        speed = (stats["spd_clim"][hours[b]] + o[..., 2] * stats["spd_sd"]).clamp_min(0)
        pieces.append(torch.cat([rt, speed[..., None] * o[..., 3:]], -1))
    p = torch.cat(pieces)
    p[..., 0].clamp_(0, 100)
    return p.cpu()


def run(data, cut, seed, name=NOMBRE):
    opt = VARIANTES[name]
    folder = u.RESULTS / name / f"{cut}_{seed}"
    metrics = folder / "metricas.json"
    if metrics.exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    path = folder / "modelo.pt"
    begin = time.monotonic()
    if not path.exists():
        starter.save(fit(data, train, seed, opt, folder), path)
    p = predict(starter.read(path), data.x, data.times, val)
    target, hours = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
    starter.save({"normal": p, "desfase": p, "indices": torch.from_numpy(val), "horas": hours,
                  "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
    result = starter.measures(p, target, hours)
    options = {k: list(v) if isinstance(v, tuple) else v for k, v in opt.items()}
    starter.write_json({"modelo": name, "corte": cut, "semilla": seed, "epocas": opt["epocas"], "opciones": options,
                        "segundos": time.monotonic() - begin, "normal": result, "desfase": result}, metrics)
    r = result["cada3h"]
    print(f"{name} {cut}_{seed} score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} "
          f"V={r['V']:.3f} {time.monotonic() - begin:.0f}s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variante", default=NOMBRE, choices=list(VARIANTES))
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    if DEV != "cuda":
        raise RuntimeError("Este experimento requiere CUDA")
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for seed in args.semillas:
        for cut in args.cortes:
            run(data, cut, seed, args.variante)
