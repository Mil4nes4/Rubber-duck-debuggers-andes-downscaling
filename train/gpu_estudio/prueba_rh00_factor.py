"""RH a las 00 UTC: factor propio de la corrección de sesgo cruzado solo en esa hora y variable."""
import sys

import numpy as np
import torch

import especialista_00utc as e0
import ridge

out = torch.load(sys.argv[1], weights_only=True)
fs = [0.3, 0.5, 0.7, 0.8, 0.9, 1.0]
acc = np.zeros(len(fs))
for cut in ridge.CUTS:
    o = out[cut]
    h0 = o["hours"] == 0
    base = e0.total(o, o["base"] - 0.3 * o["cross"])
    row = []
    for f in fs:
        p = o["base"] - 0.3 * o["cross"]
        p[h0, ..., 0] = (o["base"] - f * o["cross"])[h0][..., 0]
        rh = float(((p - o["y"])[h0][..., 0].clamp(-200, 200)).square().mean().sqrt() / ridge.REF[0])
        row.append((round(e0.total(o, p) - base, 5), round(rh, 4)))
    acc += np.array([r[0] for r in row]) / 3
    print(cut, "(ganancia, RH00 rmse/ref) por factor", dict(zip(fs, row)))
print("media de la ganancia:", dict(zip(fs, np.round(acc, 5))))

# CSV: python prueba_rh00_factor.py <auditoria.pt> <nombre> <factor> [sufijo del CSV de partida]
if len(sys.argv) > 3:
    import pandas as pd

    import mezcla_unet as mz
    import sesgo_cruzado as sc
    import starter

    name, factor = sys.argv[2], float(sys.argv[3])
    suffix = sys.argv[4] if len(sys.argv) > 4 else "_cruzado03_h00"
    root = mz.RES / "ajuste_exploracion" / name
    bias = starter.read(sc.ROOT / f"todo_{sc.NOMBRE}_0.pt")["sesgo"].numpy()
    raw = pd.read_csv(root / f"submission_{name}.csv", dtype={"id": str})          # mezcla sin corrección de sesgo
    cur = pd.read_csv(root / f"submission_{name}{suffix}.csv", dtype={"id": str})
    assert (raw["id"] == cur["id"]).all()
    parts = cur["id"].str.split("_", expand=True)
    h00 = parts[0].str[-2:].eq("00").to_numpy()
    i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
    rh = cur["RH"].to_numpy().copy()
    rh[h00] = np.clip(raw["RH"].to_numpy()[h00] - factor * bias[0, i[h00], j[h00], 0], 0, 100)
    print("RH a las 00 UTC: cambio medio |valor|", float(np.abs(rh - cur["RH"].to_numpy())[h00].mean()), "| filas", int(h00.sum()))
    cur["RH"] = rh.round(3)
    path = root / f"submission_{name}{suffix}_rh{str(factor).replace('.', '')}.csv"
    cur.to_csv(path, index=False)
    print(path, cur.shape, "| finitos", bool(np.isfinite(cur[["RH", "T", "U", "V"]].to_numpy()).all()), "| RH", cur["RH"].min(), cur["RH"].max())
