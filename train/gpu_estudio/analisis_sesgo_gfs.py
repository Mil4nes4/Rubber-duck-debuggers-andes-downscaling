"""¿Se predice el sesgo por celda y hora de la mezcla a partir del desplazamiento lento del GFS?

Para cada par (modelos hasta c, tramo w): rasgo = media del GFS interpolado en el tramo menos su media
en las horas de ajuste (por celda y hora del día, 4 variables). Objetivo = sesgo de la mezcla en el tramo.
Regresión lineal agrupada (coeficientes por hora del día), ajustada con tramos anteriores al 16 de junio
y evaluada en el tramo jun16. Uso: python analisis_sesgo_gfs.py
"""
import numpy as np
import torch

import adelanto_fuentes as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import starter
import unet_residual as u


def hourly(values, hours):
    return torch.stack([values[hours == h].mean(0) for h in range(24)])


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    local = u.interpolated(torch.as_tensor(data.x).float(), data.grid["interpolation"])
    y_all = torch.as_tensor(data.y).float()
    hours_all = torch.from_numpy(data.hours)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    st, ys, hs, rows = {}, {}, {}, {}
    for w in af.ORDEN:
        idx, hours, s = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        st[(w, w)], ys[w], hs[w], rows[w] = s, y_all[idx], hours, idx
    w_all = ps.gram_weights([st[(w, w)] - ys[w] for w in af.ORDEN])
    for c, w in af.PARES:
        st[(c, w)] = starter.read(af.ROOT / f"{c}_a_{w}.pt")["st"]
    blend = {k: mz.blend(v, w_all) for k, v in st.items()}
    del st
    feats, bias = {}, {}
    for (c, w), p in blend.items():
        train = torch.from_numpy(u.split(data, c)[0])
        g_train = hourly(local[train], hours_all[train])
        g_win = hourly(local[rows[w]], hs[w])
        y_train = hourly(y_all[train], hours_all[train])
        p_win = hourly(p, hs[w])
        # desplazamiento lento del GFS y de la propia predicción respecto del periodo de ajuste
        feats[(c, w)] = torch.cat([g_win - g_train, p_win - y_train], -1)      # 24 x 70 x 35 x 8
        bias[(c, w)] = aa.cell_hour_bias(p - ys[w], hs[w])
    fit_pairs = [k for k in blend if af.ORDEN.index(k[1]) < 3]
    test_pairs = [k for k in blend if k[1] == "jun16"]
    for cols, label in ((slice(0, 4), "GFS"), (slice(0, 8), "GFS+pred")):
        for lam in (1e-2, 1.0):
            coef = []
            for h in range(24):
                A = torch.cat([feats[k][h][..., cols].reshape(-1, feats[k][h][..., cols].shape[-1]) for k in fit_pairs]).double()
                B = torch.cat([bias[k][h].reshape(-1, 4) for k in fit_pairs]).double()
                A = torch.cat([A, torch.ones(len(A), 1, dtype=torch.double)], 1)
                coef.append(torch.linalg.solve(A.T @ A + lam * len(A) * torch.eye(A.shape[1], dtype=torch.double), A.T @ B))
            for k in test_pairs:
                pred = torch.stack([torch.cat([feats[k][h][..., cols].reshape(-1, coef[h].shape[0] - 1).double(),
                                               torch.ones(2450, 1, dtype=torch.double)], 1) @ coef[h] for h in range(24)])
                pred = pred.reshape(24, 70, 35, 4).float()
                corr = [float(np.corrcoef(pred[..., v].flatten(), bias[k][..., v].flatten())[0, 1]) for v in range(4)]
                base = aa.score(blend[k], ys[k[1]], hs[k[1]])
                out = [aa.score(blend[k] - f * pred[hs[k[1]]], ys[k[1]], hs[k[1]]) for f in (0.5, 1.0)]
                print(f"{label:8s} lam {lam:g} | {k[0][:5]}->{k[1]}: sin corregir {base:.4f} | x0,5 {out[0]:.4f} x1 {out[1]:.4f} | corr {np.round(corr, 2)}", flush=True)


if __name__ == "__main__":
    main()
