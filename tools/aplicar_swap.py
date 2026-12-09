"""Sustituye el ridge f1_2_3_6 de la mezcla final de Wilson por ridge_fisico (viento + tend + brisa), ajustado con todo train.

final = CSV base (mezcla + sesgo cruzado ×0,3) + w_ridge(receta) · (ridge_fisico_test − ridge_f1_2_3_6_test); RH recortada a [1, 100].
No añade OrographicV2: oro_v2 y udv_oro ya están dentro de la mezcla de Wilson con peso optimizado.
Uso: .venv/Scripts/python.exe tools/aplicar_swap.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))
import ajustar_unet as au  # noqa: E402
import ridge  # noqa: E402
import ridge_fisico as rfz  # noqa: E402
import ridge_futuro as rf  # noqa: E402

GROUPS = sys.argv[1:] or ["viento", "tend", "brisa"]
SUFIJO = "" if GROUPS == ["viento", "tend", "brisa"] else "_" + "_".join(g for g in GROUPS if g not in ("viento", "tend", "brisa"))
REC = ROOT / "train/gpu_estudio/results/ajuste_exploracion/final_equipo_udv_oro/receta.json"
torch.set_num_threads(8)
rec = json.loads(REC.read_text(encoding="utf-8"))
w_ridge = np.array(rec["pesos"][rec["fuentes"].index("ridge05")])
print("peso ridge en la receta (RH T U V):", np.round(w_ridge, 4))

data = ridge.Dataset(ROOT / "data")
data.lags = rf.lag_table(list(data.times), [1, 2, 3, 6])
with np.load(ROOT / "data" / "test.npz") as z:
    x, times = z["X"], z["times"].astype(str)
test = au.test_ridge(data, x, times)
test.lags = rf.lag_table(list(times), [1, 2, 3, 6])
test.y = torch.empty(0, data.y.shape[1], 4)
rows, every = np.arange(len(data.times)), np.arange(len(times))
ridge.LAM = 0.05


def fit_predict(groups):
    ridge.features = rfz.make_features(rfz.build_extra(data, groups))
    model = ridge.fit(data, rows)
    ridge.features = rfz.make_features(rfz.build_extra(test, groups))
    p = ridge.predict(test, model, every).reshape(len(times), 70, 35, 4).numpy().astype(np.float64)
    p[..., 0] = np.clip(p[..., 0], 0, 100)
    return p


base_mine = fit_predict([])
fis = fit_predict(GROUPS)
z = np.load(ROOT / "results_fases" / "wilson_fable_test.npz")
base_w = z["ridge_f1_2_3_6"].astype(np.float64)
print("control: |ridge f1_2_3_6 mío − el de Wilson| máx", np.abs(base_mine - base_w).max(axis=(0, 1, 2)).round(5),
      "media", np.abs(base_mine - base_w).mean(axis=(0, 1, 2)).round(6))
delta = fis - base_w
print("ridge_fisico − f1_2_3_6 en test: media", delta.mean((0, 1, 2)).round(4), "| RMS", np.sqrt((delta ** 2).mean((0, 1, 2))).round(4))

sub = pd.read_csv(ROOT / "submission_base_wilson_fable.csv", dtype={"id": str})
parts = sub["id"].str.split("_", expand=True)
where = {t: i for i, t in enumerate(times)}
ti = parts[0].map(where).astype(int).to_numpy()
ii, jj = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
cols = ["RH", "T", "U", "V"]
vals = sub[cols].to_numpy(np.float64) + w_ridge * delta[ti, ii, jj]
vals[:, 0] = np.clip(vals[:, 0], 1.0, 100.0)
assert np.isfinite(vals).all()
out = pd.DataFrame({"id": sub["id"]})
for k, c in enumerate(cols):
    out[c] = vals[:, k].round(3)
path = ROOT / f"submission_wilson_fable_swap_fisico{SUFIJO}.csv"
out.to_csv(path, index=False)
np.savez_compressed(ROOT / "results_fases" / f"ridge_fisico{SUFIJO}_test.npz", fis=fis.astype(np.float32), times=times)
print("OK ->", path, out.shape)
