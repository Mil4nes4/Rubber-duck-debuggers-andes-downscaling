"""Factor propio del sesgo cruzado para U (registro #137): 0,3 -> 0,15, medido con la calibración de RH y T encima
(mejora los 3 cortes; 0,1–0,2 equivalentes, 0,45 y 0,6 empeoran). Se aplica sobre el CSV final porque la corrección
es lineal: U += (0,3 − nuevo) × sesgo; a las 00 UTC solo la parte que no reemplaza el especialista (1 − peso U).
Uso: python ajuste_cruzado_u.py <nombre> <sufijo del CSV de partida> [--nuevo 0.15] [--peso_h00 0.906]
"""
import argparse

import numpy as np
import pandas as pd

import mezcla_unet as mz
import sesgo_cruzado as sc
import starter

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("nombre")
    parser.add_argument("sufijo")
    parser.add_argument("--antes", type=float, default=0.3)
    parser.add_argument("--nuevo", type=float, default=0.15)
    parser.add_argument("--peso_h00", type=float, default=0.906, help="peso del especialista de las 00 UTC en U")
    args = parser.parse_args()
    root = mz.RES / "ajuste_exploracion" / args.nombre
    bias = starter.read(sc.ROOT / f"todo_{sc.NOMBRE}_0.pt")["sesgo"].numpy()
    sub = pd.read_csv(root / f"submission_{args.nombre}{args.sufijo}.csv", dtype={"id": str})
    parts = sub["id"].str.split("_", expand=True)
    h = parts[0].str[-2:].astype(int).to_numpy()
    i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
    scale = np.where(h == 0, 1 - args.peso_h00, 1.0) * (args.antes - args.nuevo)
    old = sub["U"].to_numpy()
    sub["U"] = (old + scale * bias[h, i, j, 2]).round(3)
    path = root / (f"submission_{args.nombre}{args.sufijo}_u" + f"{args.nuevo:g}".replace(".", "") + ".csv")
    sub.to_csv(path, index=False)
    print(path, sub.shape, "| cambio medio |U| %.4f, máx %.3f" % (np.abs(sub["U"] - old).mean(), np.abs(sub["U"] - old).max()))
