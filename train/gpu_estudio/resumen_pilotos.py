"""Compara variantes U-Net en un tramo: score por semilla, media, DE y score del promedio de semillas.

Uso: python resumen_pilotos.py ures_w80 ures_exp30 ... [--corte abr30_calibracion] [--semillas 0 37 73]
"""
import argparse
import json

import numpy as np
import torch

import starter
import unet_residual as u


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+")
    parser.add_argument("--corte", default=u.INNER)
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    data = starter.Data(starter.DATA)
    base = None
    for name in args.variantes:
        scores, avg, item = [], 0, None
        missing = False
        for s in args.semillas:
            folder = u.RESULTS / name / f"{args.corte}_{s}"
            if not (folder / "metricas.json").exists():
                missing = True
                continue
            m = json.loads((folder / "metricas.json").read_text(encoding="utf-8"))
            scores.append(m["normal"]["cada3h"]["score"])
            item = starter.read(folder / "predicciones.pt")
            avg = avg + item["normal"] / len(args.semillas)
        if missing or item is None:
            print(f"{name:14s} incompleto ({len(scores)} semillas): {np.round(scores, 4)}")
            continue
        target = torch.as_tensor(data.y[item["indices"].numpy()]).float()
        r = starter.measures(avg, target, item["horas"])["cada3h"]
        line = (f"{name:14s} semillas={np.round(scores, 4)} media={np.mean(scores):.4f} "
                f"DE={np.std(scores, ddof=1):.4f} prom={r['score']:.4f} "
                f"RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f}")
        if base is None:
            base = (np.array(scores), r["score"])
        else:
            d = np.array(scores) - base[0]
            line += f"  dif media={d.mean():+.4f} gana {int((d > 0).sum())}/{len(d)} dif prom={r['score'] - base[1]:+.4f}"
        print(line)


if __name__ == "__main__":
    main()
