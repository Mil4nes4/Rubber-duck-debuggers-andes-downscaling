"""RH a las 00 UTC: especialista ajustado solo con los últimos N días (la relación deriva), sin y con adelanto."""
import numpy as np
import torch

import especialista_00utc as e0
import ridge
import starter
import unet_residual as u

torch.set_num_threads(4)
data = starter.Data(starter.DATA)
x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
local, ahead, near = e0.local_fields(x, data.grid), e0.ahead_index(data.times), e0.nearest_nodes(data.grid)
zero = data.hours == 0
wins = {"abr30": u.INNER_RANGE, **ridge.CUTS}
names = list(wins)
pairs = [(a, b) for i, a in enumerate(names) for b in names[i:]]
print("dias k lam | " + "  ".join(f"{a[:5]}>{b[:5]}" for a, b in pairs) + " | sin adelanto (3 cortes) | con adelanto")
for days in (0, 60, 45, 30, 21):
    for k, lam in ((9, 0.3), (9, 1.0), (4, 1.0), (4, 3.0)):
        vals = []
        for a, b in pairs:
            tr = np.flatnonzero((data.times < wins[a][0]) & zero)
            if days:
                tr = tr[-days:]
            va = np.flatnonzero((data.times >= wins[b][0]) & (data.times < wins[b][1]) & zero)
            p = e0.Especialista(x, local, y, tr, ahead, 0, lam, False, k, near).predict(x, local, va, ahead)
            vals.append(float((p - y[va])[..., 0].square().mean().sqrt() / ridge.REF[0]))
        nl = np.mean([v for v, (a, b) in zip(vals, pairs) if a == b and a != "abr30"])
        far = np.mean([v for v, (a, b) in zip(vals, pairs) if a != b])
        print(f"{days:3d} {k:2d} {lam:<4g} | " + "  ".join(f"{v:.4f}" for v in vals) + f" | {nl:.4f} | {far:.4f}", flush=True)
