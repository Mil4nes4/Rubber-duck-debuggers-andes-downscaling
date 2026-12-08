"""Variantes lineales de la mezcla con origen móvil (ver prueba_stacking.py).

Todas parten de 'mov' (pesos por variable reajustados con todos los tramos
anteriores, todas las horas) y cambian una sola cosa:
  mov_3h          pesos ajustados solo con horas UTC múltiplos de 3
  mov_hora        pesos por variable y por hora UTC (00, 03, ..., 21; las demás horas usan la más cercana)
  mov_sesgo       resta el sesgo medio por hora y variable de los tramos anteriores (x factor)
  mov_sesgo_celda resta el sesgo medio por hora, celda y variable de los tramos anteriores (x factor)
  mov_reciente    pesos ajustados solo con el tramo inmediatamente anterior
"""
import argparse
import json

import numpy as np
import torch

import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_stacking as ps
import ridge
import starter
import unet_residual as u

VARS = ("RH", "T", "U", "V")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    parser.add_argument("--semillas_cnn", nargs="+", type=int, default=list(starter.SEEDS))
    parser.add_argument("--unet", nargs="+", default=ms.U_NAMES)
    parser.add_argument("--por_miembro", nargs="*", default=[], help="ures_w80=0,37,73,11")
    parser.add_argument("--factor", type=float, default=0.5)
    parser.add_argument("--nombre", default="stacking2")
    args = parser.parse_args()
    torch.set_num_threads(8)
    for item in args.por_miembro:
        name, seeds = item.split("=")
        ms.POR_MIEMBRO[name] = [int(x) for x in seeds.split(",")]
    data = starter.Data(starter.DATA)
    cache = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, args.semillas, pseeds=args.semillas_cnn, unames=args.unet)
        cache[w] = {"hours": hours, "st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float()}
    results, weights_log = {}, {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        prior = [cache[w] for w in ps.WINDOWS[:k]]
        c = cache[cut]
        errs = [p["st"] - p["y"] for p in prior]
        mov = ps.gram_weights(errs)
        weights_log[cut] = mov.tolist()
        base = mz.blend(c["st"], mov)
        preds = {"mov": base}
        preds["mov_3h"] = mz.blend(c["st"], ps.gram_weights([e[:, p["hours"] % 3 == 0] for e, p in zip(errs, prior)]))
        preds["mov_reciente"] = mz.blend(c["st"], ps.gram_weights(errs[-1:]))
        byhour = torch.zeros_like(base)
        for h in range(0, 24, 3):
            wh = ps.gram_weights([e[:, p["hours"] == h] for e, p in zip(errs, prior)])
            near = ((c["hours"] - h + 12) % 24 - 12).abs() <= 1
            byhour[near] = mz.blend(c["st"][:, near], wh)
        preds["mov_hora"] = byhour
        bias_h = torch.zeros(24, 4)
        bias_hc = torch.zeros(24, 70, 35, 4)
        for h in range(24):
            res = torch.cat([(mz.blend(p["st"][:, p["hours"] == h], mov) - p["y"][p["hours"] == h]) for p in prior])
            bias_hc[h] = res.mean(0)
            bias_h[h] = res.mean((0, 1, 2))
        preds["mov_sesgo"] = base - args.factor * bias_h[c["hours"]][:, None, None, :]
        preds["mov_sesgo_celda"] = base - args.factor * bias_hc[c["hours"]]
        for p in preds.values():
            p[..., 0].clamp_(0, 100)
        for name, p in preds.items():
            results.setdefault(name, {})[cut] = starter.measures(p, c["y"], c["hours"])["cada3h"]
        print(cut, {n: round(r[cut]["score"], 5) for n, r in results.items()}, flush=True)
    out = {}
    for name, r in results.items():
        out[name] = {"score": float(np.mean([r[c]["score"] for c in ridge.CUTS])),
                     "por_corte": {c: r[c]["score"] for c in ridge.CUTS},
                     "rmse": {v: float(np.mean([r[c][v] for c in ridge.CUTS])) for v in VARS}}
        print(f"{name:16s} score={out[name]['score']:.5f} "
              f"{ {c: round(s, 4) for c, s in out[name]['por_corte'].items()} } "
              f"{ {v: round(x, 3) for v, x in out[name]['rmse'].items()} }")
    folder = mz.RES / "ensambles" / args.nombre
    folder.mkdir(parents=True, exist_ok=True)
    starter.write_json({"semillas_unet": args.semillas, "semillas_cnn": args.semillas_cnn, "unet": args.unet, "por_miembro": args.por_miembro, "factor": args.factor, "resultados": out,
                        "pesos_mov": weights_log}, folder / "resumen.json")


if __name__ == "__main__":
    main()
