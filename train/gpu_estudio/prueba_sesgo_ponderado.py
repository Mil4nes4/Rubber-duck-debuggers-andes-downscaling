"""Sesgo reciente por ajuste cruzado con más peso a los días más cercanos al corte.

Usa las predicciones fuera de muestra guardadas por sesgo_cruzado.py (14 días). Compara la media simple
con medias ponderadas (vida media de 3, 5 y 8 días) y con solo los últimos 7 días.
Uso: python prueba_sesgo_ponderado.py
"""
import datetime as dt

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


def weighted_bias(data, item, kind):
    idx = item["indices"].numpy()
    err = item["pred"] - torch.as_tensor(data.y[idx]).float()
    hours = torch.from_numpy(data.hours[idx])
    end = max(dt.datetime.strptime(t, "%Y%m%d%H") for t in data.times[idx])
    age = torch.tensor([(end - dt.datetime.strptime(t, "%Y%m%d%H")).total_seconds() / 86400 for t in data.times[idx]])
    if kind == "media":
        w = torch.ones_like(age)
    elif kind == "ultimos7":
        w = (age < 7).float()
    else:
        w = torch.pow(0.5, age / float(kind))
    out = []
    for h in range(24):
        k = hours == h
        out.append((err[k] * w[k][:, None, None, None]).sum(0) / w[k].sum())
    return torch.stack(out)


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
    table = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        wk = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN[:k]])
        n = near[cut]
        base = mz.blend(n["st"], wk)
        item = starter.read(sc.ROOT / f"{cut}_ures_e45_0.pt")
        row = {"sin corregir": aa.score(base, n["y"], n["hours"])}
        for kind in ("media", "8", "5", "3", "ultimos7"):
            b = weighted_bias(data, item, kind)
            for f in (0.2, 0.3, 0.4):
                row[f"{kind} x{f}"] = aa.score(base - f * b[n["hours"]], n["y"], n["hours"])
        table[cut] = row
    print(f"{'variante':20s} may16   jun01   jun16   media")
    for name in table["may16"]:
        vals = [table[c][name] for c in ridge.CUTS]
        print(f"{name:20s} " + "  ".join(f"{v:.4f}" for v in vals) + f"  {np.mean(vals):.5f}")


if __name__ == "__main__":
    main()
