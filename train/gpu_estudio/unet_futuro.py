"""Variantes U-Net que además reciben el GFS de horas posteriores (t+1, t+2, ...).

El GFS es un pronóstico: en el producto (Open-Meteo) las horas siguientes están disponibles
en el mismo momento que la hora objetivo, y en test.npz también. No usa ningún dato WRF.
Sustituye u.lag_index por una versión que acepta rezagos positivos; para rezagos <= 0
el resultado es idéntico al original. Si t+k no existe (hueco o fin de serie), se usa la
hora disponible más cercana a t por arriba (t+k-1, ..., t).
Uso: python unet_futuro.py ures_e45_fut3 --cortes abr30_calibracion
"""
import argparse
import datetime as dt

import numpy as np
import torch

import ridge
import starter
import unet_residual as u
import unet_variantes2 as v2

ORIGINAL_LAG_INDEX = u.lag_index


def lag_index(times, lags, diario):
    if all(lag == "init" or lag <= 0 for lag in lags):
        return ORIGINAL_LAG_INDEX(times, lags, diario)
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    table = []
    for d in dates:
        row = []
        for lag in lags:
            hours = -d.hour if lag == "init" else lag
            if hours > 0:
                while d + dt.timedelta(hours=hours) not in where:
                    hours -= 1
            else:
                if diario:
                    hours = max(hours, -d.hour)
                while d + dt.timedelta(hours=hours) not in where:
                    hours += 1
            row.append(where[d + dt.timedelta(hours=hours)])
        table.append(row)
    return torch.tensor(np.array(table))


u.lag_index = lag_index

E45 = v2.NUEVAS["ures_e45"]
E45_DIA = v2.NUEVAS["ures_e45_dia"]
NUEVAS = {
    "ures_e45_fut3": {**E45, "lags": (-2, -1, 0, 1, 2, 3)},
    "ures_e45_fut6": {**E45, "lags": (-2, -1, 0, 1, 3, 6)},
    "ures_e45_dia_fut3": {**E45_DIA, "lags": ("init", -9, -6, -3, -2, -1, 0, 1, 2, 3)},
}
u.VARIANTES.update(NUEVAS)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="+", choices=list(u.VARIANTES))
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for name in args.variantes:
        for seed in args.semillas:
            for cut in args.cortes:
                u.run(data, name, cut, seed)


if __name__ == "__main__":
    main()
