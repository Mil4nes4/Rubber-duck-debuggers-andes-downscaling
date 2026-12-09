"""¿El especialista de las 00 UTC aguanta semanas de adelanto? Ajuste hasta un corte y predicción de tramos posteriores.
También valida el CSV *_h00 frente al CSV de partida y a sample_submission.csv."""
import sys

import numpy as np
import pandas as pd
import torch

import especialista_00utc as e0
import ridge
import starter
import unet_residual as u

np.set_printoptions(precision=4, suppress=True, linewidth=200)
torch.set_num_threads(4)
data = starter.Data(starter.DATA)
x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
local, ahead, near = e0.local_fields(x, data.grid), e0.ahead_index(data.times), e0.nearest_nodes(data.grid)
zero = data.hours == 0
wins = {"abr30": u.INNER_RANGE, **ridge.CUTS}
names = list(wins)
for a, fit_name in enumerate(names):
    tr = np.flatnonzero((data.times < wins[fit_name][0]) & zero)
    m = e0.Especialista(x, local, y, tr, ahead, 0, 0.3, False, 9, near)
    for target in names[a:]:
        va = np.flatnonzero((data.times >= wins[target][0]) & (data.times < wins[target][1]) & zero)
        r = e0.rr(m.predict(x, local, va, ahead) - y[va])
        print(f"ajuste hasta {fit_name} -> {target} (adelanto {2 * (names.index(target) - a)}-{2 * (names.index(target) - a) + 2} sem.): {r} media {r.mean():.4f}")
if len(sys.argv) > 1:
    root = starter.RESULTS.parent / "ajuste_exploracion" / sys.argv[1]
    old = pd.read_csv(root / f"submission_{sys.argv[1]}_cruzado03.csv", dtype={"id": str})
    new = pd.read_csv(root / f"submission_{sys.argv[1]}_cruzado03_h00.csv", dtype={"id": str})
    sample = pd.read_csv(starter.DATA / "sample_submission.csv", dtype={"id": str})
    cols = ["RH", "T", "U", "V"]
    h00 = new["id"].str.slice(8, 10).eq("00").to_numpy()
    print("filas", len(new), "| ids iguales a sample:", bool((new["id"] == sample["id"]).all()), "| columnas", list(new.columns),
          "| finitos:", bool(np.isfinite(new[cols].to_numpy()).all()), "| RH", float(new["RH"].min()), float(new["RH"].max()))
    print("filas fuera de las 00 UTC sin cambio:", bool(np.array_equal(old[cols].to_numpy()[~h00], new[cols].to_numpy()[~h00])),
          "| filas 00 UTC:", int(h00.sum()), "| corr. por variable en las 00:",
          [round(float(np.corrcoef(old[c].to_numpy()[h00], new[c].to_numpy()[h00])[0, 1]), 4) for c in cols])
