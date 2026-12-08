"""Pesos de mezcla por variable y por banda de altitud (origen móvil), frente a pesos globales.

Mismas fuentes que la mejor receta (U-Net promediadas por semilla, CNN previas, ridge con GFS futuro).
Para evaluar un corte, los pesos de cada banda salen solo de los tramos anteriores.
Uso: python prueba_pesos_region.py --bandas 2 3 4
"""
import argparse

import numpy as np
import torch

import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_stacking as ps
import ridge
import starter

MIEMBROS = {"ures_e45": [0, 37, 73, 11, 23], "ures_e45_dia": [0, 37, 73, 11, 23], "ures_w48": [0, 37, 73, 11]}
RIDGE = "f1_2_3_6"


def patch_ridge():
    original = mz.linear

    def linear(cut, kind):
        if kind != "ridge05":
            return original(cut, kind)
        r = starter.read(mz.RES / "ridge_futuro" / f"{cut}_{RIDGE}.pt")
        q = r["normal"].reshape(len(r["indices"]), 70, 35, 4).clone()
        q[..., 0].clamp_(0, 100)
        return r["indices"], {"normal": q, "desfase": q}
    mz.linear = linear


def region_weights(errs, masks):
    """Pesos (bandas, fuentes, 4): gram_weights restringido a las celdas de cada banda."""
    return torch.stack([ps.gram_weights([e[:, :, m][:, :, :, None] for e in errs]) for m in masks])


def blend_regions(st, weights, masks):
    out = torch.zeros(st.shape[1:])
    for w, m in zip(weights, masks):
        out[:, m] = (st[:, :, m] * w[:, None, None, :]).sum(0)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bandas", nargs="+", type=int, default=[2, 3, 4])
    args = parser.parse_args()
    torch.set_num_threads(4)
    patch_ridge()
    ms.POR_MIEMBRO.update(MIEMBROS)
    data = starter.Data(starter.DATA)
    with np.load(starter.DATA / "static.npz") as z:
        dem = torch.from_numpy(z["dem"]).float()
    assert dem.shape == (70, 35), dem.shape
    cache = {}
    seeds = sorted({s for v in MIEMBROS.values() for s in v})
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(MIEMBROS))
        cache[w] = {"hours": hours, "st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float()}
    errs = {w: cache[w]["st"] - cache[w]["y"] for w in ps.WINDOWS}
    for k in [1, *args.bandas]:
        edges = torch.quantile(dem.flatten(), torch.linspace(0, 1, k + 1)[1:-1])
        band = torch.bucketize(dem, edges)
        masks = [band == b for b in range(k)]
        scores = []
        for j, cut in enumerate(ridge.CUTS, start=1):
            wk = region_weights([errs[w] for w in ps.WINDOWS[:j]], masks)
            p = blend_regions(cache[cut]["st"], wk, masks)
            p[..., 0].clamp_(0, 100)
            scores.append(starter.measures(p, cache[cut]["y"], cache[cut]["hours"])["cada3h"]["score"])
        print(f"bandas={k} por corte={np.round(scores, 5)} media={np.mean(scores):.5f}", flush=True)


if __name__ == "__main__":
    main()
