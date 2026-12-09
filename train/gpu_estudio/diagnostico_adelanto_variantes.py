"""Diagnóstico: score de variantes ajustadas hasta el 30 de abril al predecir tramos posteriores (2 a 8 semanas después).

Solo inferencia con modelos ya guardados del tramo interno. Sirve para ver qué opción de entrenamiento
aguanta mejor el alejamiento temporal. Uso: python diagnostico_adelanto_variantes.py ures_w80 ures_exp30 ...
"""
import argparse

import torch

import ridge
import starter
import unet_residual as u
import unet_secuencia  # noqa: F401
import diagnostico_adelanto as da


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+")
    parser.add_argument("--corte", default=u.INNER)
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73])
    args = parser.parse_args()
    data = starter.Data(starter.DATA)
    order = [u.INNER, *ridge.CUTS]
    windows = order[order.index(args.corte) + 1:]
    for name in args.variantes:
        cells = []
        for window in windows:
            items = [da.lead(data, name, args.corte, window, s) for s in args.semillas]
            p = sum(i["normal"] for i in items) / len(items)
            rows = items[0]["indices"].numpy()
            m = starter.measures(p, torch.as_tensor(data.y[rows]).float(), torch.from_numpy(data.hours[rows]))["cada3h"]
            cells.append(f"{window} {m['score']:.4f} (RH {m['RH']:.2f} T {m['T']:.3f} U {m['U']:.3f} V {m['V']:.3f})")
        print(f"{name:16s} " + " | ".join(cells), flush=True)


if __name__ == "__main__":
    main()
