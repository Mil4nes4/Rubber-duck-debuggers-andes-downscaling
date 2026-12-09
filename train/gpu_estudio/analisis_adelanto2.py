"""Simula las semanas 3-4 del test: mezcla ajustada hasta c prediciendo el tramo posterior al siguiente.

A2 = mezcla hasta c en el tramo c+1 (sin WRF del tramo c en adelante).
A2i = A2 corregida con el sesgo dentro de muestra de sus últimas 2 semanas de ajuste.
S3 = mezcla hasta el corte anterior p, corregida con su sesgo fuera de muestra medido en el tramo p
     (o en p y c-1... solo WRF anterior a c). Se evalúan también combinaciones.
Uso: python analisis_adelanto2.py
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


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    near = {}
    for w in af.ORDEN:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        near[w] = {"st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(), "hours": hours}
    w_all = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN])

    def far(c, w):
        return mz.blend(starter.read(af.ROOT / f"{c}_a_{w}.pt")["st"], w_all)

    rows = {}
    for k in (1, 2):                      # c = may16 (objetivo jun01), c = jun01 (objetivo jun16)
        p, c, t = af.ORDEN[k - 1], af.ORDEN[k], af.ORDEN[k + 1]
        y, hours = near[t]["y"], near[t]["hours"]
        a2 = far(c, t)
        inside = starter.read(af.ROOT / f"{c}_en_{p}.pt")
        bi = aa.cell_hour_bias(mz.blend(inside["st"], w_all) - near[p]["y"], near[p]["hours"])[hours]
        # sesgo fuera de muestra de la mezcla p medido en el tramo p (adelanto mínimo)
        bp = aa.cell_hour_bias(mz.blend(near[p]["st"], w_all) - near[p]["y"], near[p]["hours"])[hours]
        s3 = far(p, t)
        row = {"A2": aa.score(a2, y, hours), "S3": aa.score(s3, y, hours)}
        for f in (0.25, 0.5, 1.0):
            row[f"A2-{f}Bi"] = aa.score(a2 - f * bi, y, hours)
        for f in (0.75, 1.0, 1.5):
            row[f"S3-{f}Bp"] = aa.score(s3 - f * bp, y, hours)
            for m in (0.3, 0.5):
                row[f"m{m} f{f}"] = aa.score((1 - m) * a2 + m * (s3 - f * bp), y, hours)
                row[f"m{m} f{f} +0.5Bi"] = aa.score((1 - m) * (a2 - 0.5 * bi) + m * (s3 - f * bp), y, hours)
        rows[t] = row
        print(f"hasta {c} -> {t}:", {k2: round(v, 4) for k2, v in row.items()}, flush=True)
    print("media:", {k: round(float(np.mean([rows[c][k] for c in rows])), 4) for k in rows["jun01"]})


if __name__ == "__main__":
    main()
