"""Desglose del error de la mejor mezcla (pesos 'mov'): RMSE/REF por variable, hora, altura y rapidez del viento."""
import argparse

import numpy as np
import torch

import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_stacking as ps
import ridge
import starter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73, 11])
    parser.add_argument("--por_miembro", nargs="*", default=["ures_w80=0,37,73,11,23,5"])
    args = parser.parse_args()
    for item in args.por_miembro:
        name, seeds = item.split("=")
        ms.POR_MIEMBRO[name] = [int(x) for x in seeds.split(",")]
    data = starter.Data(starter.DATA)
    cache = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, args.semillas)
        cache[w] = {"hours": hours, "st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float()}
    preds, ys, hs = [], [], []
    for k, cut in enumerate(ridge.CUTS, start=1):
        mov = ps.gram_weights([cache[w]["st"] - cache[w]["y"] for w in ps.WINDOWS[:k]])
        c = cache[cut]
        keep = c["hours"] % 3 == 0
        p = mz.blend(c["st"][:, keep], mov)
        p[..., 0].clamp_(0, 100)
        preds.append(p), ys.append(c["y"][keep]), hs.append(c["hours"][keep])
    p, y, h = torch.cat(preds), torch.cat(ys), torch.cat(hs)
    e = p - y
    ref = ridge.REF
    print("RMSE/REF global:", (e.square().mean((0, 1, 2)).sqrt() / ref).numpy().round(3))
    print("\nhora  RH    T     U     V    (RMSE/REF)")
    for hr in range(0, 24, 3):
        s = h == hr
        print(f"{hr:02d}  ", (e[s].square().mean((0, 1, 2)).sqrt() / ref).numpy().round(3))
    dem = data.grid["dem"].float()
    qs = torch.quantile(dem.flatten(), torch.tensor([0.25, 0.5, 0.75]))
    bands = [dem < qs[0], (dem >= qs[0]) & (dem < qs[1]), (dem >= qs[1]) & (dem < qs[2]), dem >= qs[2]]
    print("\ncuartil de altura (RMSE/REF)")
    for i, b in enumerate(bands):
        print(i, (e[:, b].square().mean((0, 1)).sqrt() / ref).numpy().round(3))
    speed = torch.hypot(y[..., 2], y[..., 3])
    print("\nrapidez WRF  n%   err U   err V  sesgo rapidez (m/s)")
    pred_speed = torch.hypot(p[..., 2], p[..., 3])
    for lo, hi in ((0, 2), (2, 4), (4, 6), (6, 9), (9, 99)):
        s = (speed >= lo) & (speed < hi)
        print(f"{lo}-{hi}  {100 * s.float().mean():5.1f}  {e[..., 2][s].square().mean().sqrt():.3f}  "
              f"{e[..., 3][s].square().mean().sqrt():.3f}  {(pred_speed - speed)[s].mean():+.3f}")
    # parte del error explicada por el sesgo medio por celda y por el error a gran escala
    mean_cell = e.mean(0)
    print("\nfracción del MSE: sesgo medio por celda", ((mean_cell.square().mean((0, 1))) / e.square().mean((0, 1, 2))).numpy().round(3))
    large = torch.nn.functional.avg_pool2d(e.permute(0, 3, 1, 2), 5, 5, ceil_mode=True)
    print("fracción del MSE: error a escala de bloques 5x5 (15 km)",
          (large.square().mean((0, 2, 3)) / e.square().mean((0, 1, 2))).numpy().round(3))


if __name__ == "__main__":
    main()
