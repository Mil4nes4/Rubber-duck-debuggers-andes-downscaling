"""Fase 05 (compuerta B): mezcla fuera de muestra Wilson + ridge_fisico (+ OrographicV2 si hay OOF).

Pesos por variable en el símplex (paso 0,05), elegidos SIN el corte evaluado:
  - LOCO: pesos con los otros 2 cortes (protocolo del equipo).
  - Origen móvil (estricto): jun01 ← may16 ; jun16 ← may16+jun01 (may16 no evaluable).
Métrica oficial: RMSE global por variable sobre horas 3h (no por columna de longitud).
Uso: .venv/Scripts/python.exe tools/mezcla_oof.py [--ridge fis_sin_q] [--v2_semillas 0 37 73]
"""
import argparse
import itertools
import json
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "results_fases"
REF = np.array([25.360, 2.0652, 2.6776, 2.0876])
CUTS = ["may16", "jun01", "jun16"]
WR = np.array([0.15, 0.18, 0.14, 0.13])  # peso del ridge f1_2_3_6 en final_r6d12 (RH, T, U, V)


def rmse_var(p, y):
    return np.sqrt(((p - y) ** 2).mean((0, 1, 2)))


def score(p, y):
    return float(1 - (rmse_var(p, y) / REF).mean())


def score_por_lon(p, y):  # el cálculo inflado de modelo_orografico_v2.score_3h, solo para comparar
    return float(1 - (np.sqrt(((p - y) ** 2).mean((0, 1))) / REF).mean())


def simplex(n, step=0.05):
    k = int(round(1 / step))
    return [np.array(c) / k for c in itertools.product(range(k + 1), repeat=n) if sum(c) == k]


def fit_weights(members, cuts, D):
    """members: lista de nombres; devuelve (4, n) pesos por variable minimizando RMSE en `cuts`."""
    W = simplex(len(members))
    out = np.zeros((4, len(members)))
    for k in range(4):
        P = [np.concatenate([D[c][m][..., k].ravel() for c in cuts]) for m in members]
        y = np.concatenate([D[c]["y"][..., k].ravel() for c in cuts])
        best = min(W, key=lambda w: np.mean((np.clip(sum(wi * pi for wi, pi in zip(w, P)), 0, 100) - y) ** 2)
                   if k == 0 else np.mean((sum(wi * pi for wi, pi in zip(w, P)) - y) ** 2))
        out[k] = best
    return out


def apply(w, members, d):
    p = np.stack([sum(w[k, j] * d[m][..., k] for j, m in enumerate(members)) for k in range(4)], -1)
    p[..., 0] = np.clip(p[..., 0], 0, 100)
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ridge", default="fis_sin_q")
    ap.add_argument("--v2_semillas", nargs="*", type=int, default=[0, 37, 73])
    a = ap.parse_args()
    tr = np.load(ROOT / "data" / "train.npz")
    Y, T = tr["Y"], tr["times"].astype(str)
    D, have_v2 = {}, True
    for c in CUTS:
        idx = torch.load(ROOT / f"{c}.pt", weights_only=True)["indices"].numpy()
        m = np.array([int(T[i][-2:]) % 3 == 0 for i in idx])
        d = {"y": Y[idx[m]].astype(np.float64),
             "wilson": torch.load(ROOT / f"{c}.pt", weights_only=True)["pred"].numpy()[m].astype(np.float64)}
        for tag in ("f1_2_3_6", a.ridge):
            z = np.load(RES / f"ridge_{tag}_{c}.npz")
            assert np.array_equal(z["indices"], idx)
            d["ridge_" + tag] = z["pred"][m].astype(np.float64)
        seeds = [s for s in a.v2_semillas if (RES / f"v2_oof_{c}_s{s}.npz").exists()]
        if seeds:
            d["v2"] = np.mean([np.load(RES / f"v2_oof_{c}_s{s}.npz")["pred"][m] for s in seeds], 0).astype(np.float64)
            d["v2_seeds"] = seeds
        else:
            have_v2 = False
        # Wilson con su ridge f1_2_3_6 sustituido por el físico (pesos de MODELO_FINAL.md, sin ajuste)
        sw = d["wilson"] + WR * (d["ridge_" + a.ridge] - d["ridge_f1_2_3_6"])
        sw[..., 0] = np.clip(sw[..., 0], 0, 100)
        d["wilson_swap"] = sw
        D[c] = d

    R = {"ridge_tag": a.ridge}
    print("=== Miembros individuales (métrica oficial | cálculo por longitud de V2) ===")
    names = ["wilson", "wilson_swap", "ridge_f1_2_3_6", "ridge_" + a.ridge] + (["v2"] if have_v2 else [])
    for nm in names:
        s = [score(D[c][nm], D[c]["y"]) for c in CUTS]
        sl = [score_por_lon(D[c][nm], D[c]["y"]) for c in CUTS]
        R[nm] = dict(oficial=s, por_lon=sl)
        print(f"{nm:34s} " + " / ".join(f"{x:.5f}" for x in s) + f" | media {np.mean(s):.5f}   "
              f"(por-lon {np.mean(sl):.5f})" + (f"  semillas {D['jun16']['v2_seeds']}" if nm == "v2" else ""))
    if have_v2:
        print("corr residuos Wilson–V2 jun16: " + " ".join(
            f"{np.corrcoef((D['jun16']['wilson'] - D['jun16']['y'])[..., k].ravel(), (D['jun16']['v2'] - D['jun16']['y'])[..., k].ravel())[0, 1]:.3f}"
            for k in range(4)))

    combos = [["wilson", "ridge_f1_2_3_6"], ["wilson", "ridge_" + a.ridge]]
    if have_v2:
        combos += [["wilson", "v2"], ["wilson", "ridge_" + a.ridge, "v2"], ["wilson_swap", "v2"]]
    base = R["wilson"]["oficial"]
    print(f"\nWilson (compuerta): {' / '.join(f'{x:.5f}' for x in base)} | media {np.mean(base):.5f}")
    for mem in combos:
        lab = " + ".join(mem)
        loco = []
        for c in CUTS:
            w = fit_weights(mem, [x for x in CUTS if x != c], D)
            loco.append(score(apply(w, mem, D[c]), D[c]["y"]))
        mov = {}
        for c, prev in (("jun01", ["may16"]), ("jun16", ["may16", "jun01"])):
            w = fit_weights(mem, prev, D)
            mov[c] = score(apply(w, mem, D[c]), D[c]["y"])
        wf = fit_weights(mem, CUTS, D)
        R[lab] = dict(loco=loco, movil=mov, pesos_3cortes=wf.tolist())
        dl = [x - y for x, y in zip(loco, base)]
        gate = np.mean(loco) > np.mean(base) and loco[2] > base[2]
        print(f"\n[{lab}]\n  LOCO   {' / '.join(f'{x:.5f}' for x in loco)} | media {np.mean(loco):.5f} "
              f"(Δ {np.mean(dl):+.5f}; jun16 Δ {dl[2]:+.5f}) → {'PASA' if gate else 'NO PASA'}")
        print(f"  Móvil  jun01 {mov['jun01']:.5f} (Δ {mov['jun01'] - base[1]:+.5f}) | jun16 {mov['jun16']:.5f} "
              f"(Δ {mov['jun16'] - base[2]:+.5f})")
        print("  pesos (3 cortes) RH/T/U/V: " + " | ".join(
            ",".join(f"{x:.2f}" for x in wf[k]) for k in range(4)) + f"   [{', '.join(mem)}]")
    json.dump(R, open(ROOT / "docs" / "bitacora_fases" / "mezcla_numeros.json", "w"), indent=1, default=float)


if __name__ == "__main__":
    main()
