"""Ridge f1_2_3_6 con y sin recencia, medido en tramos posteriores al de validación (2-6 semanas).

El test llega a 5 semanas del fin de train; la validación normal solo cubre 2. Aquí se ajusta en un
corte y se predice cada tramo posterior. Uso: python ridge_recencia_adelanto.py --vidas 20 30 60
"""
import argparse

import numpy as np
import torch

import ridge
import ridge_futuro as rf
import ridge_recencia as rr
import starter
import unet_residual as u

ORDEN = [u.INNER, *ridge.CUTS]

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--vidas", nargs="+", type=float, default=[20, 30, 60])
    args = parser.parse_args()
    torch.set_num_threads(6)
    ridge.LAM = 0.05
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, rr.FUTUROS)
    plain = starter.Data(starter.DATA)
    for k, cut in enumerate(ORDEN[:-1]):
        train = u.split(plain, cut)[0]
        models = {"sin peso": ridge.fit(data, train)}
        for h in args.vidas:
            models[f"r{h:g}"] = rr.fit(data, train, h)
        for later in ORDEN[k:]:
            val = u.split(plain, later)[1]
            y = torch.as_tensor(plain.y[val]).float()
            hours = torch.from_numpy(plain.hours[val])
            row = {}
            for name, model in models.items():
                p = ridge.predict(data, model, val).reshape(len(val), 70, 35, 4).clone()
                p[..., 0].clamp_(0, 100)
                row[name] = round(starter.measures(p, y, hours)["cada3h"]["score"], 4)
            print(f"{cut} -> {later} (adelanto {ORDEN.index(later) - k}): {row}", flush=True)
