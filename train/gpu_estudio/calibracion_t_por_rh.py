"""T según la RH predicha (registro #139), encima de calibracion_rh_alta.py (RH alta, T global y por hora).

En celdas húmedas (RH predicha 75–90 %) la mezcla sale 0,12–0,17 K más caliente que el WRF en los 3 cortes.
Se suma factor × residuo medio de T por tramo de 5 % de RH predicha (ya calibrada).
Validación: cada corte se calibra con tablas aprendidas en los otros cortes (origen móvil; may16 con jun01 + jun16).
Uso: python calibracion_t_por_rh.py <pred.pt de receta_predicciones.py> <nombre> <sufijo del CSV de partida> [--factor 0.5]
"""
import argparse

import numpy as np
import pandas as pd
import torch

import calibracion_rh_alta as cal
import starter

EDGES = np.arange(0, 101, 5.0)


def corrected(r):
    """Receta + calibracion_rh_alta (85, 1,0; T 0,5 y por hora 0,5) aprendida en los otros cortes."""
    cuts, out = list(r), {}
    for i, k in enumerate(cuts):
        src = [r[s] for s in (cuts[:i] if i else cuts[1:])]
        p = r[k]["pred"].clone()
        p[..., 0] = torch.from_numpy(cal.apply(p[..., 0].numpy(), cal.correction(src, 85, 1.0))).float()
        off = cal.t_offset(src, 0.5)
        p[..., 1] += off
        sh = [{**o, "pred": o["pred"].clone()} for o in src]
        for o in sh:
            o["pred"][..., 1] += off
        cal.add_hour(p[..., 1], r[k]["hours"], cal.t_hour(sh, 0.5))
        out[k] = {**r[k], "pred": p}
    return out


def table(objs, factor):
    s, n = np.zeros(len(EDGES)), np.zeros(len(EDGES))
    for o in objs:
        m = o["hours"] % 3 == 0
        rh = o["pred"][m][..., 0].flatten().numpy()
        e = (o["y"] - o["pred"])[m][..., 1].flatten().double().numpy()
        b = np.clip(np.digitize(rh, EDGES) - 1, 0, len(EDGES) - 1)
        np.add.at(s, b, e)
        np.add.at(n, b, 1)
    return np.where(n > 3000, s / np.maximum(n, 1), 0.0) * factor


def shift(rh, corr):
    return corr[np.clip(np.digitize(rh, EDGES) - 1, 0, len(EDGES) - 1)]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pred")
    parser.add_argument("nombre")
    parser.add_argument("sufijo")
    parser.add_argument("--factor", type=float, default=0.5)
    args = parser.parse_args()
    r = corrected(torch.load(args.pred, weights_only=True))
    cuts = list(r)
    before, after = [], []
    for i, k in enumerate(cuts):
        corr = table([r[s] for s in (cuts[:i] if i else cuts[1:])], args.factor)
        p = r[k]["pred"].clone()
        p[..., 1] += torch.from_numpy(shift(p[..., 0].numpy(), corr)).float()
        before.append(cal.score(r[k]["pred"], r[k]))
        after.append(cal.score(p, r[k]))
        print(f"{k} {before[-1]:.5f} -> {after[-1]:.5f} ({after[-1] - before[-1]:+.5f})")
    print(f"media {np.mean(before):.5f} -> {np.mean(after):.5f} ({np.mean(after) - np.mean(before):+.5f})")
    corr = table(list(r.values()), args.factor)
    print("corrección de T por tramo de RH (K):", {f"{e:.0f}": round(float(v), 3) for e, v in zip(EDGES, corr) if v})
    root = starter.RESULTS.parent / "ajuste_exploracion" / args.nombre
    sub = pd.read_csv(root / f"submission_{args.nombre}{args.sufijo}.csv", dtype={"id": str})
    old = sub["T"].to_numpy()
    sub["T"] = (old + shift(sub["RH"].to_numpy(), corr)).round(3)
    out = root / (f"submission_{args.nombre}{args.sufijo}_trh" + f"{args.factor:g}".replace(".", "") + ".csv")
    sub.to_csv(out, index=False)
    print(out, sub.shape, "| cambio medio |T| %.4f" % np.abs(sub["T"].to_numpy() - old).mean())
