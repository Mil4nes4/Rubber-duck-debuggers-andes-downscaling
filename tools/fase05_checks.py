"""Fase 05: pesos día/noche frente a pesos únicos (LOCO), recorte de RH a [1,100] y control de deriva.

Mezcla candidata: wilson_swap (Wilson con el ridge físico en lugar del f1_2_3_6) + OrographicV2 (semillas OOF).
Uso: .venv/Scripts/python.exe tools/fase05_checks.py [semillas V2...]
"""
import sys
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import mezcla_oof as mz  # noqa: E402

RES = ROOT / "results_fases"
CUTS = mz.CUTS
seeds = [int(s) for s in sys.argv[1:]] or [0, 37, 73]
tr = np.load(ROOT / "data" / "train.npz")
Y, T = tr["Y"], tr["times"].astype(str)
D = {}
for c in CUTS:
    r = torch.load(ROOT / f"{c}.pt", weights_only=True)
    idx = r["indices"].numpy()
    h = np.array([int(T[i][-2:]) for i in idx])
    m = h % 3 == 0
    w = r["pred"].numpy()[m].astype(np.float64)
    rb = np.load(RES / f"ridge_f1_2_3_6_{c}.npz")["pred"][m].astype(np.float64)
    rfz = np.load(RES / f"ridge_fis_sin_q_{c}.npz")["pred"][m].astype(np.float64)
    sw = w + mz.WR * (rfz - rb)
    v2 = np.mean([np.load(RES / f"v2_oof_{c}_s{s}.npz")["pred"][m] for s in seeds], 0).astype(np.float64)
    D[c] = {"y": Y[idx[m]].astype(np.float64), "wilson": w, "wilson_swap": sw, "v2": v2, "h": h[m]}

mem = ["wilson_swap", "v2"]


def blend(c, w_by_mask):
    d = D[c]
    p = np.zeros_like(d["y"])
    for mask, w in w_by_mask(d):
        p[mask] = mz.apply(w, mem, {k: d[k][mask] for k in mem})
    return p


def sub(d_cuts, mask_fn):
    return {c: {k: (D[c][k][mask_fn(D[c])] if k != "h" else None) for k in ["y", *mem]} for c in d_cuts}


base = [mz.score(D[c]["wilson"], D[c]["y"]) for c in CUTS]
uni, dn = [], []
day = lambda d: d["h"] >= 12  # noqa: E731  12–21 UTC
for c in CUTS:
    o = [x for x in CUTS if x != c]
    Do = {x: D[x] for x in o}
    w1 = mz.fit_weights(mem, o, Do)
    uni.append(mz.score(blend(c, lambda d: [(np.ones(len(d["h"]), bool), w1)]), D[c]["y"]))
    wd = mz.fit_weights(mem, o, sub(o, day))
    wn = mz.fit_weights(mem, o, sub(o, lambda d: ~day(d)))
    dn.append(mz.score(blend(c, lambda d: [(day(d), wd), (~day(d), wn)]), D[c]["y"]))
print(f"V2 semillas {seeds}")
print("Wilson          " + " / ".join(f"{x:.5f}" for x in base) + f" | media {np.mean(base):.5f}")
print("pesos únicos    " + " / ".join(f"{x:.5f}" for x in uni) + f" | media {np.mean(uni):.5f}")
print("pesos día/noche " + " / ".join(f"{x:.5f}" for x in dn) + f" | media {np.mean(dn):.5f}")

# Recorte RH [1,100] y deriva de media/desviación frente al WRF en jun16
w3 = mz.fit_weights(mem, CUTS, D)
for c in CUTS:
    p = mz.apply(w3, mem, D[c])
    p1 = p.copy()
    p1[..., 0] = np.clip(p1[..., 0], 1, 100)
    print(f"{c}: recorte RH≥1 cambia score {mz.score(p1, D[c]['y']) - mz.score(p, D[c]['y']):+.6f} "
          f"| celdas RH<1: {(p[..., 0] < 1).sum()}")
d = D["jun16"]
p = mz.apply(w3, mem, d)
print("jun16 media pred/WRF: " + " ".join(f"{p[..., k].mean():.2f}/{d['y'][..., k].mean():.2f}" for k in range(4)))
print("jun16 sd   pred/WRF: " + " ".join(f"{p[..., k].std():.2f}/{d['y'][..., k].std():.2f}" for k in range(4)))
print("pesos finales (3 cortes) [wilson_swap, v2] RH/T/U/V: " + " | ".join(",".join(f"{x:.2f}" for x in w3[k]) for k in range(4)))
