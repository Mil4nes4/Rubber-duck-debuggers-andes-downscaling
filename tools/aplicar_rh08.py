"""Registro #120 de Wilson: RH a las 00 UTC con factor 0,8 del sesgo cruzado (en vez de 0,3), sobre el CSV swap+h00.

RH_00 = (mezcla cruda redondeada + w_ridge·(ridge_fisico − f1_2_3_6))_RH − 0,8·sesgo[00, i, j, RH], recortada a [1, 100].
El especialista de las 00 UTC no toca RH, así que esto es exactamente la receta _h00_rh08 con nuestro swap.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
z = np.load(ROOT / "results_fases" / "wilson_fable_test.npz")
SUF = sys.argv[1] if len(sys.argv) > 1 else ""
fis = np.load(ROOT / "results_fases" / f"ridge_fisico{SUF}_test.npz")["fis"].astype(np.float64)
rec = json.loads((ROOT / "train/gpu_estudio/results/ajuste_exploracion/final_equipo_udv_oro/receta.json").read_text(encoding="utf-8"))
w_rh = rec["pesos"][rec["fuentes"].index("ridge05")][0]
times = z["times"]
src = ROOT / f"submission_wilson_fable_swap_fisico{SUF}_h00.csv"
sub = pd.read_csv(src, dtype={"id": str})
p = sub["id"].str.split("_", expand=True)
ti = p[0].map({t: k for k, t in enumerate(times)}).astype(int).to_numpy()
i, j = p[1].astype(int).to_numpy(), p[2].astype(int).to_numpy()
h00 = p[0].str[-2:].eq("00").to_numpy()
raw = z["mixed"][ti, i, j, 0].astype(np.float64).round(3)
delta = fis[ti, i, j, 0] - z["ridge_f1_2_3_6"][ti, i, j, 0]
rh = sub["RH"].to_numpy(np.float64).copy()
before = rh[h00].copy()
rh[h00] = np.clip(raw[h00] + w_rh * delta[h00] - 0.8 * z["bias"][0, i[h00], j[h00], 0], 1.0, 100.0)
sub["RH"] = rh.round(3)
dst = src.with_name(src.stem + "_rh08.csv")
sub.to_csv(dst, index=False)
print(f"filas RH 00 UTC cambiadas: {(np.abs(rh[h00] - before) > 1e-9).sum()} | cambio medio {np.mean(rh[h00] - before):+.3f} "
      f"| |cambio| medio {np.abs(rh[h00] - before).mean():.3f} → {dst.name}")
