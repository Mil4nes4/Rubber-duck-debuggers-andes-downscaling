"""Ridge físico de Piero (f1_2_3_6 + viento, tendencias, brisa, advección, inversión) como ridge de la mezcla.

Paso 1 (este script): predicciones por tramo (abr30 interno + 3 cortes), mismo λ=0,05 y misma partición que
results/ridge_futuro/<corte>_f1_2_3_6.pt; se guardan como <corte>_f1_2_3_6_fisico.pt (el nombre hace que ajustar_final use t+1,2,3,6 y λ=0,05).
El ajuste con todo train y test lo hace ajustar_final_ridge_fisico.py.
Paso 2: auditoria_ridge_fisico.py (la auditoría de la mezcla con este ridge en lugar de f1_2_3_6).
"""
import argparse

import numpy as np
import torch

import ridge
import ridge_fisico_piero as rp
import ridge_futuro as rf
import starter
import unet_residual as u

GRUPOS = ["viento", "tend", "brisa", "adveccion", "inversion"]
TAG = "f1_2_3_6_fisico"

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, [1, 2, 3, 6])
    ridge.features = rp.make_features(rp.build_extra(data, GRUPOS))
    ridge.LAM = 0.05
    for cut in [u.INNER, *ridge.CUTS]:
        path = rf.ROOT / f"{cut}_{TAG}.pt"
        if path.exists():
            continue
        train, val = u.split(data, cut)
        p = ridge.predict(data, ridge.fit(data, train), val).reshape(len(val), 70, 35, 4).clone()
        p[..., 0].clamp_(0, 100)
        starter.save({"indices": torch.from_numpy(val), "normal": p, "desfase": p}, path)
        base = starter.read(rf.ROOT / f"{cut}_f1_2_3_6.pt")
        assert np.array_equal(base["indices"].numpy(), val)
        target = data.y[val].reshape(len(val), 70, 35, 4)
        m0 = starter.measures(base["normal"], target, data.hours[val])["cada3h"]["score"]
        m1 = starter.measures(p, target, data.hours[val])["cada3h"]["score"]
        print(f"{cut} f1_2_3_6={m0:.5f} {TAG}={m1:.5f} dif={m1 - m0:+.5f}", flush=True)
