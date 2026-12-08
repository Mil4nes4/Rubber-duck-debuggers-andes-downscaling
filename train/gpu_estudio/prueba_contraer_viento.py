"""Contraer U y V de la mezcla hacia la climatología horaria por celda del tramo de ajuste.

q = clim + f (pred - clim) solo en U y V (propuesta del equipo). Los pesos de la mezcla son un simplex,
así que la mezcla no puede contraerse sola. Se mide sobre la mezcla con sesgo cruzado (factor 0,3), en
los 3 cortes y con 2-4 semanas de adelanto; f se elige con origen móvil (tramos anteriores).
Uso: python prueba_contraer_viento.py
"""
import numpy as np
import torch

import adelanto_fuentes as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import ridge
import sesgo_cruzado as sc
import starter
import unet_residual as u

FACTORES = (1.0, 0.95, 0.9, 0.85, 0.8)


def shrink(p, clim, f, variables=(2, 3)):
    q = p.clone()
    for v in variables:
        q[..., v] = clim[..., v] + f * (p[..., v] - clim[..., v])
    return q


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    y_all, h_all = torch.as_tensor(data.y).float(), torch.from_numpy(data.hours)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    near = {}
    for w in af.ORDEN:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        train = torch.from_numpy(u.split(data, w)[0])
        near[w] = {"st": st, "y": y_all[idx], "hours": hours, "clim": u.hourly_mean(y_all[train], h_all[train])}
    table, chosen = {}, {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        wk = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN[:k]])
        # elección de f con los tramos anteriores (misma mezcla, climatología de cada tramo)
        prior = {f: np.mean([aa.score(shrink(mz.blend(near[w]["st"], wk), near[w]["clim"][near[w]["hours"]], f),
                                      near[w]["y"], near[w]["hours"]) for w in af.ORDEN[:k]]) for f in FACTORES}
        chosen[cut] = max(prior, key=prior.get)
        n = near[cut]
        p = mz.blend(n["st"], wk) - 0.3 * starter.read(sc.ROOT / f"{cut}_ures_e45_0.pt")["sesgo"][n["hours"]]
        clim = n["clim"][n["hours"]]
        row = {f: aa.score(shrink(p, clim, f), n["y"], n["hours"]) for f in FACTORES}
        row["solo U 0.9"] = aa.score(shrink(p, clim, 0.9, (2,)), n["y"], n["hours"])
        row["solo V 0.9"] = aa.score(shrink(p, clim, 0.9, (3,)), n["y"], n["hours"])
        row["RH,T 0.95"] = aa.score(shrink(p, clim, 0.95, (0, 1)), n["y"], n["hours"])
        row["origen movil"] = row[chosen[cut]]
        # factor óptimo por mínimos cuadrados en el propio tramo (referencia, horas cada 3 h)
        m3 = n["hours"] % 3 == 0
        best = []
        for v in (2, 3):
            a, b = (p[m3][..., v] - clim[m3][..., v]).double(), (n["y"][m3][..., v] - clim[m3][..., v]).double()
            best.append(round(float((a * b).sum() / (a * a).sum()), 3))
        table[cut] = row
        print(cut, f"f elegido con tramos anteriores: {chosen[cut]} | f óptimo en el tramo U, V: {best}",
              {str(a): round(b, 4) for a, b in row.items()}, flush=True)
    print("media 3 cortes:", {str(a): round(float(np.mean([table[c][a] for c in table])), 5) for a in table["may16"]})
    w_all = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN])
    print("con adelanto (modelos hasta c, tramo posterior; climatología de horas < c):")
    for c, t in af.PARES:
        p = mz.blend(starter.read(af.ROOT / f"{c}_a_{t}.pt")["st"], w_all)
        n = near[t]
        clim = near[c]["clim"][n["hours"]]
        print(f"  {c[:5]} -> {t}:", {str(f): round(aa.score(shrink(p, clim, f), n["y"], n["hours"]), 4) for f in FACTORES}, flush=True)


if __name__ == "__main__":
    main()
