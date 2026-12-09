"""Auditoría por día: score diario de la mezcla final, qué días concentran el error y cómo es el GFS en ellos."""
import sys

import numpy as np
import torch

import ridge
import starter

np.set_printoptions(precision=3, suppress=True, linewidth=220)
out = torch.load(sys.argv[1], weights_only=True)
data = starter.Data(starter.DATA)
hours_all = data.hours
gx = torch.as_tensor(data.x).float()                       # n x 4? x 17 x 13 (según el npz)
print("X", tuple(gx.shape), "Y", data.y.shape)
clim = torch.stack([gx[torch.as_tensor(hours_all) == h].mean(0) for h in range(24)])
sd = gx.std(0).mean()
rows_all = []
for cut, o in out.items():
    start = ridge.CUTS[cut][0]
    k = o["hours"] % 3 == 0
    p = o["base"] - 0.3 * o["cross"]
    p[..., 0].clamp_(0, 100)
    e = (p - o["y"])
    for d in sorted(set(o["day"].tolist())):
        s = (o["day"] == d) & k
        if int(s.sum()) < 4:
            continue
        r = (e[s].square().mean((0, 1, 2)).sqrt() / ridge.REF).numpy()
        ystd = (o["y"][s] - o["y"][k].mean(0)).square().mean((0, 1, 2)).sqrt().numpy() / ridge.REF.numpy()
        rows_all.append((cut, d, int(s.sum()), 1 - r.mean(), *r, *ystd))
        print(f"{cut} dia {d:2d} n={int(s.sum())} score {1 - r.mean():.3f}  rmse/ref {r}  anomalía WRF/ref {ystd}")
a = np.array([r[3:] for r in rows_all], dtype=float)
print("\ncorr. entre score diario y tamaño de la anomalía WRF del día (RH,T,U,V):", [round(float(np.corrcoef(a[:, 0], a[:, 5 + v])[0, 1]), 2) for v in range(4)])
mse = a[:, 1:5] ** 2
print("fracción del MSE total que aportan los 5 peores días de", len(a), ":", (np.sort(mse, 0)[-5:].sum(0) / mse.sum(0)))
print("score si los 5 peores días tuvieran el error mediano:", 1 - np.sqrt(np.where(mse >= np.sort(mse, 0)[-5], np.median(mse, 0), mse).mean(0)).mean())
print("score con todos los días:", 1 - np.sqrt(mse.mean(0)).mean())
