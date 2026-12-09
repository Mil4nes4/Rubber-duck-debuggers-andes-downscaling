"""Análisis de la mezcla con adelanto: pesos, y si el sesgo por celda y hora se repite entre tramos.

Lee results/adelanto_fuentes/*.pt (ver adelanto_fuentes.py) y las fuentes habituales (adelanto 1).
Uso: python analisis_adelanto.py
"""
import numpy as np
import torch

import adelanto_fuentes as af
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import starter


def score(p, y, hours):
    q = p.clone()
    q[..., 0].clamp_(0, 100)
    return starter.measures(q, y, hours)["cada3h"]["score"]


def cell_hour_bias(e, hours):
    return torch.stack([e[hours == h].mean(0) for h in range(24)])     # 24 x 70 x 35 x 4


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
    print("pesos habituales (adelanto 1, 4 tramos):")
    for n, row in zip(af.NOMBRES, w_all):
        print(f"  {n:24s}", np.round(row.numpy(), 3))
    far = {}
    for c, w in af.PARES:
        r = starter.read(af.ROOT / f"{c}_a_{w}.pt")
        far[(c, w)] = {"st": r["st"], "y": near[w]["y"], "hours": near[w]["hours"]}
    lead = {pair: af.ORDEN.index(pair[1]) - af.ORDEN.index(pair[0]) for pair in af.PARES}
    blends, bias = {}, {}
    for w in af.ORDEN:
        blends[(w, w)] = mz.blend(near[w]["st"], w_all)
        bias[(w, w)] = cell_hour_bias(blends[(w, w)] - near[w]["y"], near[w]["hours"])
        print(f"adelanto 1 {w}: mezcla {score(blends[(w, w)], near[w]['y'], near[w]['hours']):.4f}")
    for pair in af.PARES:
        f = far[pair]
        blends[pair] = mz.blend(f["st"], w_all)
        bias[pair] = cell_hour_bias(blends[pair] - f["y"], f["hours"])
        base = score(blends[pair], f["y"], f["hours"])
        oracle = ps.gram_weights([f["st"] - f["y"]])
        others = [q for q in af.PARES if q != pair and lead[q] == lead[pair]]
        line = f"adelanto {lead[pair]} {pair[0][:5]}->{pair[1]}: pesos habituales {base:.4f} | pesos oráculo {score(mz.blend(f['st'], oracle), f['y'], f['hours']):.4f}"
        if others:
            wl = ps.gram_weights([far[q]["st"] - far[q]["y"] for q in others])
            line += f" | pesos de otros tramos con igual adelanto {score(mz.blend(f['st'], wl), f['y'], f['hours']):.4f}"
        print(line)
        print("    pesos oráculo U-Net/CNN/ridge por variable:", np.round(oracle[:3].sum(0).numpy(), 2), np.round(oracle[3:6].sum(0).numpy(), 2), np.round(oracle[6].numpy(), 2))
    print("\ncorrección de sesgo celda-hora tomada de otro tramo (factor 1 y 0,5) y correlación de patrones:")
    keys = list(bias)
    for pair in af.PARES:
        f = far[pair]
        base = score(blends[pair], f["y"], f["hours"])
        for src in keys:
            if src == pair:
                continue
            # solo patrones cuyo tramo evaluado es anterior al corte del par (disponibles en ese momento)
            if af.ORDEN.index(src[1]) >= af.ORDEN.index(pair[0]):
                continue
            b = bias[src]
            corr = [float(np.corrcoef(b[..., v].flatten(), bias[pair][..., v].flatten())[0, 1]) for v in range(4)]
            s1 = score(blends[pair] - b[f["hours"]], f["y"], f["hours"])
            s05 = score(blends[pair] - 0.5 * b[f["hours"]], f["y"], f["hours"])
            print(f"  {pair[0][:5]}->{pair[1]} ({base:.4f}) con sesgo de {src[0][:5]}->{src[1]}: x1 {s1:.4f} x0,5 {s05:.4f} corr {np.round(corr, 2)}")


if __name__ == "__main__":
    main()
