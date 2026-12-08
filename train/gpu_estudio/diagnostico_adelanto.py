"""Diagnóstico: cuánto cae cada familia U-Net al predecir un tramo posterior al siguiente (más adelanto).

Usa los modelos ya ajustados por corte (results/ablaciones/<nombre>/<corte>_<semilla>/modelo.pt) y predice
tramos posteriores. Guarda las predicciones en results/adelanto/<nombre>/<corte>_a_<tramo>_<semilla>.pt.
Uso: python diagnostico_adelanto.py ures_e45 ures_e45_dia useq_e45_d3 --semillas 0 37 73
"""
import argparse

import numpy as np
import torch

import ridge
import starter
import unet_residual as u
import unet_secuencia  # noqa: F401  (despacha predict para variantes de secuencia)

ROOT = starter.RESULTS.parent / "adelanto"
PARES = [("may16", "jun01"), ("may16", "jun16"), ("jun01", "jun16"), (u.INNER, "may16"), (u.INNER, "jun01"), (u.INNER, "jun16")]


def lead(data, name, cut, window, seed):
    path = ROOT / name / f"{cut}_a_{window}_{seed}.pt"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        rows = u.split(data, window)[1]
        ck = starter.read(u.RESULTS / name / f"{cut}_{seed}" / "modelo.pt")
        starter.save({"indices": torch.from_numpy(rows), "normal": u.predict(ck, data.x, data.times, rows)}, path)
    return starter.read(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+")
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73])
    args = parser.parse_args()
    data = starter.Data(starter.DATA)
    for name in args.variantes:
        for cut, window in PARES:
            far = sum(lead(data, name, cut, window, s)["normal"] for s in args.semillas) / len(args.semillas)
            items = [starter.read(u.RESULTS / name / f"{window}_{s}" / "predicciones.pt") for s in args.semillas]
            near = sum(i["normal"] for i in items) / len(items)
            y = torch.as_tensor(data.y[items[0]["indices"].numpy()]).float()
            a = starter.measures(near, y, items[0]["horas"])["cada3h"]
            b = starter.measures(far, y, items[0]["horas"])["cada3h"]
            print(f"{name:14s} tramo {window}: ajuste inmediato {a['score']:.4f} | ajustado hasta {cut} {b['score']:.4f} "
                  f"({b['score'] - a['score']:+.4f})  RH {a['RH']:.2f}->{b['RH']:.2f} T {a['T']:.3f}->{b['T']:.3f} "
                  f"U {a['U']:.3f}->{b['U']:.3f} V {a['V']:.3f}->{b['V']:.3f}", flush=True)


if __name__ == "__main__":
    main()
