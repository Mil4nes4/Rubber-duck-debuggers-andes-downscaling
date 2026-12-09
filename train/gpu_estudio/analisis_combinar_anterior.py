"""¿Ayuda combinar la mezcla recién ajustada con la mezcla del corte anterior corregida por su sesgo medido?

Para el tramo c: A = mezcla ajustada hasta c. S = mezcla ajustada hasta el corte anterior p, prediciendo c.
Bp = sesgo por celda y hora de la mezcla p en el tramo p (fuera de muestra, WRF anterior a c).
Se evalúa (1-m)·A + m·(S - f·Bp). Uso: python analisis_combinar_anterior.py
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
    rows = {}
    for k in range(1, 4):
        c, p = af.ORDEN[k], af.ORDEN[k - 1]
        n = near[c]
        a = mz.blend(n["st"], w_all)
        s = mz.blend(starter.read(af.ROOT / f"{p}_a_{c}.pt")["st"], w_all)
        prev = mz.blend(near[p]["st"], w_all)
        bp = aa.cell_hour_bias(prev - near[p]["y"], near[p]["hours"])[n["hours"]]
        row = {"A": aa.score(a, n["y"], n["hours"]), "S": aa.score(s, n["y"], n["hours"])}
        for f in (0.5, 0.75, 1.0):
            row[f"S-{f}B"] = aa.score(s - f * bp, n["y"], n["hours"])
            for m in (0.2, 0.3, 0.4, 0.5):
                row[f"m{m} f{f}"] = aa.score((1 - m) * a + m * (s - f * bp), n["y"], n["hours"])
        for m in (0.2, 0.3):
            row[f"m{m} sin corregir"] = aa.score((1 - m) * a + m * s, n["y"], n["hours"])
        rows[c] = row
        print(c, {k2: round(v, 4) for k2, v in row.items()}, flush=True)
    print("media:", {k: round(float(np.mean([rows[c][k] for c in rows])), 5) for k in rows["may16"]})


if __name__ == "__main__":
    main()
