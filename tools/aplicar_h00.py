"""Especialista de las 00 UTC de Wilson (train/gpu_estudio/especialista_00utc.py, receta #113/#115) sobre nuestros CSV.

- Reproduce la elección de configuración en el tramo interno abr30 (no necesita la auditoría) y comprueba que coincide
  con la documentada (9 nodos GFS, λ=0,3, sin CP).
- Pesos por variable: los del registro #115 (RH 0 = sin tocar, T 0,955, U 0,908, V 0,949). Se calcularon con
  auditoria.pt, cuyas predicciones de validación no vienen en la rama.
- Ajuste con todas las 00 UTC de train; solo cambian las filas de las 00 UTC.
Uso: .venv/Scripts/python.exe tools/aplicar_h00.py entrada.csv [entrada2.csv ...]   → <entrada>_h00.csv
"""
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
GPU = ROOT / "train" / "gpu_estudio"
sys.path.insert(0, str(GPU))
os.chdir(GPU)
import especialista_00utc as e0  # noqa: E402
import starter  # noqa: E402
import unet_residual as u  # noqa: E402

W = np.array([0.0, 0.955, 0.908, 0.949], dtype=np.float64)
CONFIG_DOC = (0, 0.3, False, 9)
torch.set_num_threads(6)

data = starter.Data(starter.DATA)
x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
local = e0.local_fields(x, data.grid)
ahead = e0.ahead_index(data.times)
zero = data.hours == 0
near = e0.nearest_nodes(data.grid)

start, end = u.INNER_RANGE
tr = np.flatnonzero((data.times < start) & zero)
va = np.flatnonzero((data.times >= start) & (data.times < end) & zero)
scores = [float(e0.rr(e0.Especialista(x, local, y, tr, ahead, *c[:3], c[3], near).predict(x, local, va, ahead) - y[va]).mean())
          for c in e0.CONFIGS]
cfg = e0.CONFIGS[int(np.argmin(scores))]
print(f"configuración elegida en abr30: cp={cfg[0]} lam={cfg[1]} fut={cfg[2]} k={cfg[3]} "
      f"(rmse/ref {min(scores):.4f}) | documentada {CONFIG_DOC} → {'COINCIDE' if tuple(cfg) == CONFIG_DOC else 'NO COINCIDE'}")
assert tuple(cfg) == CONFIG_DOC

test = np.load(starter.DATA / "test.npz")
tx, tt = torch.as_tensor(test["X"]).float(), test["times"].astype(str)
tlocal, tahead = e0.local_fields(tx, data.grid), e0.ahead_index(tt)
trows = np.flatnonzero(np.array([s[-2:] == "00" for s in tt]))
model = e0.Especialista(x, local, y, np.flatnonzero(zero), ahead, *cfg[:3], cfg[3], near)
esp = model.predict(tx, tlocal, trows, tahead).numpy().astype(np.float64)
day_pos = {tt[r]: k for k, r in enumerate(trows)}
print(f"especialista ajustado con {int(zero.sum())} filas 00 UTC de train; {len(trows)} días de test")

for src in sys.argv[1:]:
    src = (ROOT / src) if not os.path.isabs(src) else Path(src)
    sub = pd.read_csv(src, dtype={"id": str})
    parts = sub["id"].str.split("_", expand=True)
    stamp = parts[0].to_numpy()
    i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
    sel = np.flatnonzero(np.array([s[-2:] == "00" for s in stamp]))
    d = np.array([day_pos[s] for s in stamp[sel]])
    cols = ["RH", "T", "U", "V"]
    vals = sub[cols].to_numpy(np.float64)
    before = vals[sel].copy()
    vals[sel] = (1 - W) * vals[sel] + W * esp[d, i[sel], j[sel]]
    lo = 1.0 if sub["RH"].min() >= 1.0 else 0.0   # respeta el recorte de RH que ya tenía el archivo
    vals[:, 0] = np.clip(vals[:, 0], lo, 100)
    assert np.isfinite(vals).all()
    out = pd.DataFrame({"id": sub["id"]})
    for k, c in enumerate(cols):
        out[c] = vals[:, k].round(3)
    dst = src.with_name(src.stem + "_h00.csv")
    out.to_csv(dst, index=False)
    print(f"{src.name}: filas 00 UTC cambiadas {len(sel)} de {len(sub)} | cambio medio |valor| "
          f"{np.abs(vals[sel] - before).mean(0).round(3)} → {dst.name}")
