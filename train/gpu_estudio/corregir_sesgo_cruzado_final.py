"""Aplica al CSV final la corrección de sesgo reciente estimada por ajuste cruzado (sesgo_cruzado.py --corte todo).

Resta factor x sesgo (por celda y hora UTC) a cada predicción. No usa WRF de test.
Uso: python corregir_sesgo_cruzado_final.py --nombre final_fable_s5 --factor 0.3
"""
import argparse

import numpy as np
import pandas as pd

import mezcla_unet as mz
import sesgo_cruzado as sc
import starter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nombre", required=True)
    parser.add_argument("--factor", type=float, default=0.3)
    parser.add_argument("--semilla", type=int, default=0)
    args = parser.parse_args()
    root = mz.RES / "ajuste_exploracion" / args.nombre
    bias = starter.read(sc.ROOT / f"todo_{sc.NOMBRE}_{args.semilla}.pt")["sesgo"].numpy()
    print("sesgo medio |valor| por variable:", np.round(np.abs(bias).mean((0, 1, 2)), 3))
    sub = pd.read_csv(root / f"submission_{args.nombre}.csv", dtype={"id": str})
    parts = sub["id"].str.split("_", expand=True)
    h = parts[0].str[-2:].astype(int).to_numpy()
    i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
    cols = ["RH", "T", "U", "V"]
    values = sub[cols].to_numpy() - args.factor * bias[h, i, j]
    values[:, 0] = np.clip(values[:, 0], 0, 100)
    if not np.isfinite(values).all():
        raise RuntimeError("Predicciones no finitas")
    out = pd.DataFrame({"id": sub["id"]})
    for k, c in enumerate(cols):
        out[c] = values[:, k].round(3)
    tag = f"{args.nombre}_cruzado{args.factor:g}".replace(".", "")
    path = root / f"submission_{tag}.csv"
    out.to_csv(path, index=False)
    print(path, out.shape)


if __name__ == "__main__":
    main()
