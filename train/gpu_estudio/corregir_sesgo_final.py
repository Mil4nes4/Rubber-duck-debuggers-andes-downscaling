"""Aplica al CSV final la corrección de sesgo reciente (ver sesgo_reciente.py).

Sesgo por celda y hora de la mezcla final (modelos ajustados con todo train) en las últimas 2 semanas
de train (16-30 jun), dentro de muestra, con los mismos pesos de la receta. Se resta factor x sesgo a
cada predicción del CSV. No usa WRF de test.

Uso: python corregir_sesgo_final.py --nombre final_fable_s5 --factor 0.4
"""
import argparse
from functools import partial
import json

import numpy as np
import pandas as pd
import torch

import ajustar_unet as au
import mezcla_unet as mz
import prueba_residuo_gfs
import ridge
import ridge_futuro as rf
import starter
import unet_residual as u
import unet_secuencia  # noqa: F401

DESDE = "2024061600"


def find(root, old, name, seed):
    for folder in (old, root, mz.RES / "ajuste_exploracion" / "modelos_finales"):
        path = folder / f"{name}_{seed}" / "modelo.pt"
        if path.exists():
            return path
    raise FileNotFoundError(f"{name}_{seed}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nombre", required=True)
    parser.add_argument("--factor", type=float, default=0.4)
    args = parser.parse_args()
    torch.set_num_threads(4)
    root = mz.RES / "ajuste_exploracion" / args.nombre
    old = mz.RES / "ajuste_exploracion" / "unet_residual"
    recipe = json.loads((root / "receta.json").read_text(encoding="utf-8"))
    names, weights, members = recipe["fuentes"], torch.tensor(recipe["pesos"]), recipe["miembros_unet"]
    starter.VARIANTS.update(au.OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    data = starter.Data(starter.DATA)
    rows = np.flatnonzero(data.times >= DESDE)
    hours = torch.from_numpy(data.hours[rows])
    y = torch.as_tensor(data.y[rows]).float()
    path_bias = root / "sesgo_reciente.pt"
    if path_bias.exists():
        bias = starter.read(path_bias)["sesgo"]
    else:
        mixed = torch.zeros(len(rows), 70, 35, 4)
        for name, w in zip(names, weights):
            if float(w.max()) < 1e-4:
                continue
            if name == "ridge05":
                linear = ridge.Dataset(starter.DATA)
                ahead = [int(k) for k in recipe["ridge"][1:].split("_") if k.isdigit()]
                linear.lags = rf.lag_table(linear.times, ahead)
                ridge.LAM = 0.05
                p = ridge.predict(linear, starter.read(root / f"ridge_{recipe['ridge']}.pt"), rows)
                p = p.reshape(len(rows), 70, 35, 4).clone().float()
                p[..., 0].clamp_(0, 100)
            elif name in u.VARIANTES:
                seeds = members[name]
                p = sum(u.predict(starter.read(find(root, old, name, s)), data.x, data.times, rows) for s in seeds) / len(seeds)
            else:
                p = 0
                for s in starter.SEEDS:
                    ck = starter.read(find(root, old, name, s))
                    stats = ck["normalizacion"]
                    model = starter.build(ck["grilla"], stats, ck["opciones"])
                    model.load_state_dict(ck["state_dict"])
                    p = p + starter.predict(model, data.inputs(stats, rows, ck["opciones"]), stats) / len(starter.SEEDS)
            p = p.float().cpu()
            print(f"{name:24s} dentro de muestra score={starter.measures(p, y, hours)['cada3h']['score']:.4f}", flush=True)
            mixed += p * w
        mixed[..., 0].clamp_(0, 100)
        print(f"mezcla dentro de muestra (desde {DESDE}): score={starter.measures(mixed, y, hours)['cada3h']['score']:.4f}")
        bias = torch.stack([(mixed - y)[hours == h].mean(0) for h in range(24)])
        starter.save({"sesgo": bias, "desde": DESDE, "horas": len(rows)}, path_bias)
    print("sesgo medio |valor| por variable:", np.round(bias.abs().mean((0, 1, 2)).numpy(), 3))
    sub = pd.read_csv(root / f"submission_{args.nombre}.csv", dtype={"id": str})
    parts = sub["id"].str.split("_", expand=True)
    h = parts[0].str[-2:].astype(int).to_numpy()
    i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
    shift = args.factor * bias.numpy()[h, i, j]
    cols = ["RH", "T", "U", "V"]
    values = sub[cols].to_numpy() - shift
    values[:, 0] = np.clip(values[:, 0], 0, 100)
    if not np.isfinite(values).all():
        raise RuntimeError("Predicciones no finitas")
    out = pd.DataFrame({"id": sub["id"]})
    for k, c in enumerate(cols):
        out[c] = values[:, k].round(3)
    tag = f"{args.nombre}_sesgo{args.factor:g}".replace(".", "")
    path = root / f"submission_{tag}.csv"
    out.to_csv(path, index=False)
    print(path, out.shape, "cambio medio |valor|:", np.round(np.abs(shift).mean(0), 3))


if __name__ == "__main__":
    main()
