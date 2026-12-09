"""Búsqueda aleatoria de hiperparámetros sobre una variante U-Net, en el tramo interno.

Cada prueba cambia varios hiperparámetros a la vez (muestreo aleatorio reproducible por número
de prueba) y se ajusta con 2 semillas. Se compara el score del promedio de las 2 semillas con el
de la variante base (mismas semillas). Los resultados van a results/busqueda_hp_<base>.csv.

Uso: python busqueda_hp.py ures_e45_dia --pruebas 0 1 2 3 --semillas 0 37
"""
import argparse
import csv
import json

import numpy as np
import torch

import starter
import unet_residual as u
import unet_variantes2 as v2   # noqa: F401
import unet_secuencia as us    # noqa: F401

ESPACIO = {
    "ancho": [64, 80, 96],
    "dropout": [0.1, 0.2, 0.3],
    "wd": [1e-3, 1e-2, 5e-2],
    "mixup": [0.2, 0.4, 0.8],
    "ema": [0.005, 0.01, 0.02],
    "epocas": [35, 45, 55],
    "lr": [7e-4, 1e-3, 1.4e-3],
    "lote": [16, 32, 48],
}
REZAGOS_DIA = [("init", -9, -6, -3, -2, -1, 0), ("init", -6, -3, -2, -1, 0),
               ("init", -12, -9, -6, -3, -2, -1, 0), (-9, -6, -3, -2, -1, 0)]
ESPACIO_SEQ = {"despues": [2, 3, 4], "kt": [3, 5], "dias_lote": [1, 2]}

ANTERIOR = u.fit


def fit(data, rows, seed, opt, folder, deadline=lambda: None):
    old = u.BATCH
    u.BATCH = opt.get("lote", old)
    try:
        return ANTERIOR(data, rows, seed, opt, folder, deadline)
    finally:
        u.BATCH = old


u.fit = fit


def sample(base, trial):
    rng = np.random.RandomState(1000 + trial)
    opt = dict(u.VARIANTES[base])
    space = dict(ESPACIO)
    if opt.get("secuencia"):
        space.pop("lote")
        space.update(ESPACIO_SEQ)
    for key, values in space.items():
        opt[key] = values[rng.randint(len(values))]
    if opt.get("diario"):
        opt["lags"] = REZAGOS_DIA[rng.randint(len(REZAGOS_DIA))]
    return opt


def average_score(data, name, cut, seeds):
    avg, item = 0, None
    for s in seeds:
        item = starter.read(u.RESULTS / name / f"{cut}_{s}" / "predicciones.pt")
        avg = avg + item["normal"] / len(seeds)
    target = torch.as_tensor(data.y[item["indices"].numpy()]).float()
    return starter.measures(avg, target, item["horas"])["cada3h"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("--pruebas", nargs="+", type=int, required=True)
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37])
    parser.add_argument("--corte", default=u.INNER)
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    ref = average_score(data, args.base, args.corte, args.semillas)["score"]
    print(f"base {args.base} prom={ref:.4f}", flush=True)
    path = starter.RESULTS.parent / f"busqueda_hp_{args.base}.csv"
    new = not path.exists()
    with path.open("a", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        if new:
            writer.writerow(["prueba", "prom", "dif_base", "RH", "T", "U", "V", "opciones"])
        for trial in args.pruebas:
            name = f"hp_{args.base}_{trial}"
            opt = sample(args.base, trial)
            u.VARIANTES[name] = opt
            for seed in args.semillas:
                u.run(data, name, args.corte, seed)
            r = average_score(data, name, args.corte, args.semillas)
            changed = {k: v for k, v in opt.items() if u.VARIANTES[args.base].get(k) != v}
            writer.writerow([trial, f"{r['score']:.4f}", f"{r['score'] - ref:+.4f}", f"{r['RH']:.3f}", f"{r['T']:.4f}",
                             f"{r['U']:.4f}", f"{r['V']:.4f}", json.dumps(changed)])
            file.flush()
            print(f"prueba {trial} prom={r['score']:.4f} ({r['score'] - ref:+.4f}) {changed}", flush=True)


if __name__ == "__main__":
    main()
