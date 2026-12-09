"""Predicciones «con adelanto» de todas las fuentes de la mezcla.

El protocolo habitual evalúa cada modelo en las 2 semanas siguientes a su ajuste. El test de Kaggle
llega hasta 5 semanas después. Aquí cada fuente, ajustada hasta un corte, predice tramos posteriores
(2-4, 4-6 y 6-8 semanas después), sin reajustar. Solo usa modelos ya guardados; el ridge se reajusta por corte.

Guarda results/adelanto_fuentes/<corte>_a_<tramo>.pt con {"indices", "horas", "nombres", "st"}
(st: fuentes x horas x 70 x 35 x 4, promedio de semillas por fuente).
Uso: python adelanto_fuentes.py
"""
from functools import partial

import numpy as np
import torch

import ajustar_unet as au
import prueba_residuo_gfs
import ridge
import ridge_futuro as rf
import starter
import unet_residual as u
import unet_secuencia  # noqa: F401

ROOT = starter.RESULTS.parent / "adelanto_fuentes"
UNETS = {"ures_e45": [0, 37, 73, 11, 23], "ures_e45_dia": [0, 37, 73, 11, 23, 5, 61, 97, 3, 17, 29, 41],
         "useq_e45_d3": [0, 37, 73, 11, 23]}
CNNS = ["hora_peso", "peso_mayjun", "residuo_gfs_hora_peso"]
NOMBRES = [*UNETS, *CNNS, "ridge05"]
ORDEN = [u.INNER, *ridge.CUTS]
PARES = [(c, w) for i, c in enumerate(ORDEN) for w in ORDEN[i + 1:]]
FUTUROS = [1, 2, 3, 6]


def cnn(data, name, cut, seed, rows):
    ck = starter.read(u.RESULTS / name / f"{cut}_{seed}" / "modelo.pt")
    stats = ck["normalizacion"]
    model = starter.build(ck["grilla"], stats, ck["opciones"])
    model.load_state_dict(ck["state_dict"])
    return starter.predict(model, data.inputs(stats, rows, ck["opciones"]), stats)


def main():
    torch.set_num_threads(4)
    ROOT.mkdir(parents=True, exist_ok=True)
    starter.VARIANTS.update(au.OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    data = starter.Data(starter.DATA)
    linear = ridge.Dataset(starter.DATA)
    linear.lags = rf.lag_table(linear.times, FUTUROS)
    ridge.LAM = 0.05
    for cut in ORDEN[:-1]:
        windows = [w for c, w in PARES if c == cut and not (ROOT / f"{c}_a_{w}.pt").exists()]
        if not windows:
            continue
        train = u.split(data, cut)[0]
        model = ridge.fit(linear, train)
        for window in windows:
            rows = u.split(data, window)[1]
            assert min(data.times[rows]) > max(data.times[train])
            sources = []
            for name, seeds in UNETS.items():
                p = 0
                for s in seeds:
                    p = p + u.predict(starter.read(u.RESULTS / name / f"{cut}_{s}" / "modelo.pt"), data.x, data.times, rows) / len(seeds)
                sources.append(p)
            for name in CNNS:
                sources.append(sum(cnn(data, name, cut, s, rows) for s in starter.SEEDS) / len(starter.SEEDS))
            p = ridge.predict(linear, model, rows).reshape(len(rows), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
            sources.append(p.float())
            st = torch.stack([s.float().cpu() for s in sources])
            starter.save({"indices": torch.from_numpy(rows), "horas": torch.from_numpy(data.hours[rows]),
                          "nombres": NOMBRES, "st": st}, ROOT / f"{cut}_a_{window}.pt")
            y = torch.as_tensor(data.y[rows]).float()
            hours = torch.from_numpy(data.hours[rows])
            line = " ".join(f"{n}={starter.measures(s, y, hours)['cada3h']['score']:.4f}" for n, s in zip(NOMBRES, st))
            print(f"{cut} -> {window}: {line}", flush=True)


if __name__ == "__main__":
    main()
