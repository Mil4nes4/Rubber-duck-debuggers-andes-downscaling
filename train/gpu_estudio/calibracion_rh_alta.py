"""Calibración de la RH alta de la receta completa (sin entrenar redes).

El WRF tiene mucha masa en RH = 100 %; al promediar modelos, la mezcla queda corta cerca de la saturación.
Para cada tramo de 2 % de RH predicha en [86, 100) se suma el residuo medio (WRF − predicción) de los cortes
de validación. Además, T: la mezcla sale ~0,1 K más caliente que el WRF en los 3 cortes (el clima se enfría
de febrero a julio); se resta --t_factor × el sesgo medio de T. Después, --t_hora × el sesgo de T que queda en cada
hora UTC (al amanecer, 12 UTC, la mezcla sale 0,2 K más caliente en los 3 cortes).
Validación: correcciones aprendidas en los otros cortes (origen móvil; may16 con jun01 + jun16).
Uso: python calibracion_rh_alta.py <pred.pt de receta_predicciones.py> <nombre> [--desde 85] [--factor 1.0] [--t_factor 0.5]
Escribe submission_<nombre>_cruzado03_h00_rh08_rhcal[_t05].csv a partir de submission_<nombre>_cruzado03_h00_rh08.csv.
"""
import argparse

import numpy as np
import pandas as pd
import torch

import ridge
import starter

EDGES = np.arange(0, 101, 2.0)


def table(o):
    m = o["hours"] % 3 == 0
    p = o["pred"][m][..., 0].flatten().double().numpy()
    e = (o["y"][m][..., 0].flatten() - o["pred"][m][..., 0].flatten()).double().numpy()
    b = np.clip(np.digitize(p, EDGES) - 1, 0, len(EDGES) - 1)
    s, n = np.zeros(len(EDGES)), np.zeros(len(EDGES))
    np.add.at(s, b, e)
    np.add.at(n, b, 1)
    return s, n


def correction(objs, desde, factor):
    s = sum(table(o)[0] for o in objs)
    n = sum(table(o)[1] for o in objs)
    return np.where((EDGES >= desde) & (EDGES < 99) & (n > 1000), s / np.maximum(n, 1), 0.0) * factor


def apply(rh, corr):
    b = np.clip(np.digitize(rh, EDGES) - 1, 0, len(EDGES) - 1)
    return np.clip(rh + corr[b], 0, 100)


def t_offset(objs, factor):
    res = [(o["y"][o["hours"] % 3 == 0][..., 1] - o["pred"][o["hours"] % 3 == 0][..., 1]).double().mean() for o in objs]
    return float(np.mean(res)) * factor


def t_hour(objs, factor):
    """Sesgo medio de T (WRF − predicción) por hora UTC, × factor: dict hora -> K."""
    return {h: float(np.mean([(o["y"] - o["pred"])[o["hours"] == h][..., 1].double().mean() for o in objs])) * factor
            for h in range(24)}


def add_hour(t, hours, table):
    for h, v in table.items():
        t[hours == h] += v
    return t


def score(p, o):
    m = o["hours"] % 3 == 0
    e = (p[m] - o["y"][m]).double()
    return float(1 - (e.square().mean((0, 1, 2)).sqrt() / ridge.REF).mean())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pred")
    parser.add_argument("nombre")
    parser.add_argument("--desde", type=float, default=85)
    parser.add_argument("--factor", type=float, default=1.0)
    parser.add_argument("--t_factor", type=float, default=0.0)
    parser.add_argument("--t_hora", type=float, default=0.0)
    args = parser.parse_args()
    r = torch.load(args.pred, weights_only=True)
    cuts = list(r)
    before, after = [], []
    for i, c in enumerate(cuts):
        src = [r[s] for s in (cuts[:i] if i else cuts[1:])]
        p = r[c]["pred"].clone()
        p[..., 0] = torch.from_numpy(apply(p[..., 0].numpy(), correction(src, args.desde, args.factor))).float()
        p[..., 1] += t_offset(src, args.t_factor)
        if args.t_hora:
            shifted = [{**o, "pred": o["pred"].clone()} for o in src]
            for o in shifted:
                o["pred"][..., 1] += t_offset(src, args.t_factor)   # mismo desplazamiento global que se aplica
            add_hour(p[..., 1], r[c]["hours"], t_hour(shifted, args.t_hora))
        before.append(score(r[c]["pred"], r[c]))
        after.append(score(p, r[c]))
        print(f"{c} {before[-1]:.5f} -> {after[-1]:.5f} ({after[-1] - before[-1]:+.5f})")
    print(f"media {np.mean(before):.5f} -> {np.mean(after):.5f} ({np.mean(after) - np.mean(before):+.5f})")
    corr = correction(list(r.values()), args.desde, args.factor)
    print("corrección final por tramo:", {f"{e:.0f}": round(float(v), 3) for e, v in zip(EDGES, corr) if v})
    dt = t_offset(list(r.values()), args.t_factor)
    print("corrección final de T (K): %+.4f" % dt)
    th = {}
    if args.t_hora:
        shifted = [{**o, "pred": o["pred"].clone()} for o in r.values()]
        for o in shifted:
            o["pred"][..., 1] += dt
        th = t_hour(shifted, args.t_hora)
        print("corrección de T por hora UTC:", {h: round(v, 3) for h, v in th.items() if h % 3 == 0})
    root = starter.RESULTS.parent / "ajuste_exploracion" / args.nombre
    src = root / f"submission_{args.nombre}_cruzado03_h00_rh08.csv"
    sub = pd.read_csv(src, dtype={"id": str})
    old = sub["RH"].to_numpy()
    sub["RH"] = apply(old, corr).round(3)
    hour = sub["id"].str.slice(8, 10).astype(int).to_numpy()
    sub["T"] = (sub["T"] + dt + np.array([th.get(h, 0.0) for h in range(24)])[hour]).round(3)
    suf = f"_t{args.t_factor:g}".replace(".", "") if args.t_factor else ""
    suf += f"_h{args.t_hora:g}".replace(".", "") if args.t_hora else ""
    out = root / f"submission_{args.nombre}_cruzado03_h00_rh08_rhcal{suf}.csv"
    sub.to_csv(out, index=False)
    print(out, sub.shape, "| filas cambiadas", int((sub["RH"].to_numpy() != old).sum()),
          "| cambio medio %.3f" % float(np.abs(sub["RH"].to_numpy() - old).mean()), "| RH", sub["RH"].min(), sub["RH"].max())
