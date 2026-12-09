"""Factor de la corrección de sesgo cruzado por hora y variable (origen móvil), frente al 0,3 uniforme."""
import sys

import numpy as np
import torch

import especialista_00utc as e0
import ridge

np.set_printoptions(precision=2, suppress=True, linewidth=200)
out = torch.load(sys.argv[1], weights_only=True)
num, den, gains = 0, 0, {"hora_var": [], "var": [], "hora": []}
for ci, cut in enumerate(ridge.CUTS):
    o = out[cut]
    e, c, h = o["base"] - o["y"], o["cross"], o["hours"]
    n_hv = torch.stack([(e[h == k] * c[h == k]).sum((0, 1, 2), dtype=torch.float64) for k in range(24)])
    d_hv = torch.stack([c[h == k].square().sum((0, 1, 2), dtype=torch.float64) for k in range(24)])
    print(cut, "factor óptimo en el propio tramo por hora 3h (RH T U V):")
    print((n_hv / d_hv)[::3].numpy().T)
    base = e0.total(o, o["base"] - 0.3 * c)
    if ci:
        shrink = 0.5                                             # mitad de camino entre 0,3 y lo estimado
        f_hv = (0.3 + shrink * ((num / den).clamp(0, 1) - 0.3)).float()
        f_v = (0.3 + shrink * ((num.sum(0) / den.sum(0)).clamp(0, 1) - 0.3)).float()
        f_h = (0.3 + shrink * ((num.sum(1) / den.sum(1)).clamp(0, 1) - 0.3)).float()
        gains["hora_var"].append(e0.total(o, o["base"] - f_hv[h][:, None, None, :] * c) - base)
        gains["var"].append(e0.total(o, o["base"] - f_v * c) - base)
        gains["hora"].append(e0.total(o, o["base"] - f_h[h][:, None, None, None] * c) - base)
    num, den = num + n_hv, den + d_hv
for k, g in gains.items():
    print(f"factor por {k} (origen móvil, jun01 y jun16): {np.round(g, 5)} media {np.mean(g):+.5f}")
