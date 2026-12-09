"""Mezcla de origen móvil con cualquier lista de miembros U-Net, con y sin la corrección de sesgo cruzado.

Como la tabla de sesgo_cruzado.py, pero con los miembros dados por argumento (igual que ajustar_final.py).
Uso: python sesgo_cruzado_miembros.py --ridge f1_2_3_6 --unet ures_e45=0,37,73 ures_e45_st=0,37,73
"""
import argparse

import numpy as np
import torch

import ajustar_final as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import ridge
import sesgo_cruzado as sc
import starter

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unet", nargs="+", required=True)
    parser.add_argument("--ridge", default="f1_2_3_6")
    parser.add_argument("--factores", nargs="+", type=float, default=[0.25, 0.3, 0.35])
    args = parser.parse_args()
    torch.set_num_threads(4)
    members = af.parse_members(args.unet)
    pr.RIDGE = args.ridge
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(members)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in members.values() for s in v})
    near = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(members))
        near[w] = {"st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(), "hours": hours}
    table = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        weights = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in ps.WINDOWS[:k]])
        n = near[cut]
        base = mz.blend(n["st"], weights)
        cross = starter.read(sc.ROOT / f"{cut}_{sc.NOMBRE}_0.pt")["sesgo"]
        row = {"base": aa.score(base, n["y"], n["hours"])}
        for f in args.factores:
            row[f"x{f:g}"] = aa.score(base - f * cross[n["hours"]], n["y"], n["hours"])
        table[cut] = row
        print(cut, {a: round(b, 4) for a, b in row.items()}, flush=True)
    print("media:", {a: round(float(np.mean([table[c][a] for c in table])), 5) for a in table["jun16"]})
    names = [*members, *mz.PREVIAS, "ridge05"]
    final = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in ps.WINDOWS])
    for name, row in zip(names, final):
        print(f"  {name:24s}", np.round(row.numpy(), 3))
