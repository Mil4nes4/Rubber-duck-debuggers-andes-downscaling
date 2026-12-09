"""Guarda la predicción de validación de la receta completa (como medir_receta_final.py) por corte.
Uso: python receta_predicciones.py <aud.pt> <salida.pt>. Salida: {corte: {pred, y, hours, day, idx_dia}}.
"""
import sys

import numpy as np
import torch

import especialista_00utc as e0
import ridge
import starter

torch.set_num_threads(4)
out = torch.load(sys.argv[1], weights_only=True)
data = starter.Data(starter.DATA)
x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
local, ahead, near = e0.local_fields(x, data.grid), e0.ahead_index(data.times), e0.nearest_nodes(data.grid)
zero = data.hours == 0
tope = torch.tensor([0.0, 1.0, 1.0, 1.0])
pairs, res = [], {}
for cut in ridge.CUTS:
    o = out[cut]
    start, end = ridge.CUTS[cut]
    tr = np.flatnonzero((data.times < start) & zero)
    va = np.flatnonzero((data.times >= start) & (data.times < end) & zero)
    h0 = o["hours"] == 0
    esp = e0.Especialista(x, local, y, tr, ahead, 0, 0.3, False, 9, near).predict(x, local, va, ahead)
    blend = o["base"] - 0.3 * o["cross"]
    blend[..., 0].clamp_(0, 100)
    w = torch.minimum(e0.pair_weights(pairs) if pairs else torch.full((4,), 0.5), tope)
    q = blend.clone()
    q[h0] = (1 - w) * blend[h0] + w * esp
    q[h0, ..., 0] = (o["base"] - 0.8 * o["cross"])[h0][..., 0].clamp(0, 100)
    pairs.append(((blend - o["y"])[h0], esp - o["y"][h0]))
    rows = np.flatnonzero((data.times >= start) & (data.times < end))
    res[cut] = {"pred": q, "y": o["y"], "hours": o["hours"], "day": o["day"], "rows": torch.from_numpy(rows)}
    print(cut, "%.5f" % e0.total(o, q))
torch.save(res, sys.argv[2])
