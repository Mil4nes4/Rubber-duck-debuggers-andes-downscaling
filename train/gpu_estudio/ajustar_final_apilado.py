"""ajustar_final.py con miembros de secuencia (unet_secuencia), apilados sobre el ridge (unet_apilado)
de velocidad + dirección (unet_dirvel) y el modelo orográfico del equipo (orografico_fuente).

Para el miembro apilado: en el ajuste final el ridge de entrada es el de fuera de pliegue sobre todo train
(unet_apilado.ridge_table("todo")); en test es el ridge f1_2_3_6 ajustado con todo train.
Uso: igual que ajustar_final.py (añadir ures_e45_st=0,37,73 o udv_e45=0,37,73 a --unet).
"""
import numpy as np
import torch

import ajustar_final as af
import ajustar_unet as au
import ridge
import ridge_futuro as rf
import starter
import unet_apilado as ua
import orografico_fuente as og
import unet_dirvel as ud
import unet_residual as u
import unet_secuencia as us

u.VARIANTES[ua.NOMBRE] = ua.OPT
u.VARIANTES.update(ud.VARIANTES)
u.VARIANTES[og.NOMBRE] = og.OPT
_test_prior = {}


def test_prior(x, times):
    key = (len(times), times[0], times[-1])
    if key not in _test_prior:
        old = ridge.LAM
        ridge.LAM = 0.05
        data = ridge.Dataset(starter.DATA)
        data.lags = rf.lag_table(data.times, ua.FUTUROS)
        path = ua.ROOT / "modelo_todo.pt"
        if not path.exists():
            starter.save(ridge.fit(data, np.arange(len(data.times))), path)
        test = au.test_ridge(data, np.asarray(x), times)
        test.lags = rf.lag_table(times, ua.FUTUROS)
        test.y = torch.empty(0, data.y.shape[1], 4)
        p = ridge.predict(test, starter.read(path), np.arange(len(times))).reshape(len(times), 70, 35, 4).clone()
        p[..., 0].clamp_(0, 100)
        ridge.LAM = old
        _test_prior[key] = p
    return _test_prior[key]


def fit(data, rows, seed, opt, folder, *args, **kwargs):
    if opt.get("apilado"):
        assert len(rows) == len(data.times), "el envoltorio solo cubre el ajuste final con todo train"
        return ua.fit(data, rows, seed, opt, folder, ua.ridge_table("todo"))
    if opt.get("dirvel"):
        return ud.fit(data, rows, seed, opt, folder)
    if opt.get("orografico"):
        return og.fit(data, rows, seed, opt, folder)
    return us.fit_any(data, rows, seed, opt, folder, *args, **kwargs)


def predict(checkpoint, x, times, rows, *args, **kwargs):
    if checkpoint["opciones"].get("apilado"):
        return ua.predict(checkpoint, x, times, rows, test_prior(x, times))
    if checkpoint["opciones"].get("dirvel"):
        return ud.predict(checkpoint, x, times, rows)
    if checkpoint["opciones"].get("orografico"):
        return og.predict(checkpoint, x, times, rows)
    return us.predict_any(checkpoint, x, times, rows, *args, **kwargs)


af.v2.fit = fit
u.predict = predict

if __name__ == "__main__":
    af.main()
