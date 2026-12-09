"""Score de validación de la receta completa: mezcla + sesgo cruzado x0,3 + especialista de las 00 UTC (T, U, V)
+ factor 0,8 del sesgo para RH a las 00 UTC. Entrada: salida de auditoria_mezcla_final.py --guardar.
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
pairs, rows = [], []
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
    full = q.clone()
    full[h0, ..., 0] = (o["base"] - 0.8 * o["cross"])[h0][..., 0].clamp(0, 100)
    rows.append((e0.total(o, o["base"]), e0.total(o, blend), e0.total(o, q), e0.total(o, full)))
    pairs.append(((blend - o["y"])[h0], esp - o["y"][h0]))
    print(cut, "sin sesgo %.5f | sesgo x0,3 %.5f | + 00 UTC %.5f | + RH00 x0,8 %.5f" % rows[-1])
print("media  sin sesgo %.5f | sesgo x0,3 %.5f | + 00 UTC %.5f | + RH00 x0,8 %.5f" % tuple(np.mean(rows, 0)))
