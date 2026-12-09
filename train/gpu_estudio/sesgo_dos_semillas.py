"""Sesgo cruzado promediado de dos semillas de ures_e45 (0 y 37) en lugar de solo la semilla 0 (registro #143).

  aud      : python sesgo_dos_semillas.py aud <aud.pt> <aud_salida.pt>   (cambia "cross" por el promedio, para validar)
  cruzado  : python sesgo_dos_semillas.py cruzado <nombre>              (CSV mezcla − f × sesgo, f = 0,3 / 0,3 / 0,15 / 0,3)
  rh00     : python sesgo_dos_semillas.py rh00 <nombre>                 (RH a las 00 UTC con factor 0,8 sobre ..._cruzado03_h00)
El CSV de partida es submission_<nombre>.csv (mezcla sin corrección); escribe ..._cruzado03.csv y ..._cruzado03_h00_rh08.csv.
"""
import sys

import numpy as np
import pandas as pd
import torch

import mezcla_unet as mz
import sesgo_cruzado as sc
import starter

SEMILLAS = (0, 37)
FACTOR = np.array([0.3, 0.3, 0.15, 0.3])


def bias(cut):
    return torch.stack([starter.read(sc.ROOT / f"{cut}_{sc.NOMBRE}_{s}.pt")["sesgo"] for s in SEMILLAS]).mean(0)


def frame(name, suffix):
    root = mz.RES / "ajuste_exploracion" / name
    sub = pd.read_csv(root / f"submission_{name}{suffix}.csv", dtype={"id": str})
    parts = sub["id"].str.split("_", expand=True)
    return root, sub, parts[0].str[-2:].astype(int).to_numpy(), parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "aud":
        out = torch.load(sys.argv[2], weights_only=True)
        for cut in out:
            out[cut]["cross"] = bias(cut)[out[cut]["hours"]]
        torch.save(out, sys.argv[3])
        print("guardado", sys.argv[3])
    elif mode == "cruzado":
        b = bias("todo").numpy()
        root, sub, h, i, j = frame(sys.argv[2], "")
        cols = ["RH", "T", "U", "V"]
        values = sub[cols].to_numpy() - FACTOR * b[h, i, j]
        values[:, 0] = np.clip(values[:, 0], 0, 100)
        assert np.isfinite(values).all()
        for k, c in enumerate(cols):
            sub[c] = values[:, k].round(3)
        path = root / f"submission_{sys.argv[2]}_cruzado03.csv"
        sub.to_csv(path, index=False)
        print(path, sub.shape)
    elif mode == "rh00":
        b = bias("todo").numpy()
        name = sys.argv[2]
        root, raw, h, i, j = frame(name, "")
        _, cur, _, _, _ = frame(name, "_cruzado03_h00")
        h0 = h == 0
        rh = cur["RH"].to_numpy().copy()
        rh[h0] = np.clip(raw["RH"].to_numpy()[h0] - 0.8 * b[0, i[h0], j[h0], 0], 0, 100)
        cur["RH"] = rh.round(3)
        path = root / f"submission_{name}_cruzado03_h00_rh08.csv"
        cur.to_csv(path, index=False)
        print(path, cur.shape)
