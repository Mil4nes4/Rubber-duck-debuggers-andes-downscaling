"""Con adelanto, ¿conviene amortiguar la corrección de la mezcla hacia la base «climatología + anomalía GFS»?

base_c = clim WRF horaria (horas < c) + GFS interpolado - clim GFS horaria (horas < c): no tiene red, no envejece.
(a) pred = base + alfa (mezcla - base)
(b) solo la parte lenta: pred = mezcla - beta (media por celda y hora del tramo de (mezcla - base)
    - media por celda y hora en ajuste de (WRF - base)), todo sin WRF del tramo.
Uso: python analisis_amortiguar.py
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


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    local = u.interpolated(torch.as_tensor(data.x).float(), data.grid["interpolation"])
    y_all = torch.as_tensor(data.y).float()
    h_all = torch.from_numpy(data.hours)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    near, rows = {}, {}
    for w in af.ORDEN:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        near[w] = {"st": st, "y": y_all[idx], "hours": hours}
        rows[w] = idx
    w_all = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN])
    pairs = [(w, w) for w in af.ORDEN[1:]] + af.PARES
    for c, t in pairs:
        p = mz.blend(near[t]["st"] if c == t else starter.read(af.ROOT / f"{c}_a_{t}.pt")["st"], w_all)
        y, hours = near[t]["y"], near[t]["hours"]
        train = torch.from_numpy(u.split(data, c)[0])
        clim = u.hourly_mean(y_all[train], h_all[train])
        gclim = u.hourly_mean(local[train], h_all[train])
        base = clim[hours] + local[rows[t]] - gclim[hours]
        corr = p - base
        out = {"mezcla": aa.score(p, y, hours), "base": aa.score(base, y, hours)}
        for alfa in (0.95, 0.9, 0.8, 0.7):
            out[f"alfa {alfa}"] = aa.score(base + alfa * corr, y, hours)
        slow = torch.stack([corr[hours == h].mean(0) for h in range(24)])       # media del tramo; en ajuste es ~0 por construcción
        for beta in (0.15, 0.3, 0.5):
            out[f"beta {beta}"] = aa.score(p - beta * slow[hours], y, hours)
        print(f"{c[:5]} -> {t}:", {k: round(v, 4) for k, v in out.items()}, flush=True)


if __name__ == "__main__":
    main()
