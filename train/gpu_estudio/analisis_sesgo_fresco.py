"""Sesgo por celda y hora de la mezcla recién ajustada: ¿es común entre fuentes y persiste de una semana a la otra?

Uso: python analisis_sesgo_fresco.py
"""
import numpy as np
import torch

import adelanto_fuentes as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import starter


def corr(a, b):
    return [round(float(np.corrcoef(a[..., v].flatten(), b[..., v].flatten())[0, 1]), 2) for v in range(4)]


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    for k, w in enumerate(af.ORDEN):
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        y = torch.as_tensor(data.y[idx.numpy()]).float()
        if k == 0:
            weights = None
            near0 = [st - y]
            continue
        weights = ps.gram_weights(near0)
        near0.append(st - y)
        p = mz.blend(st, weights)
        days = np.array([t[:8] for t in data.times[idx.numpy()]])
        ud = np.unique(days)
        first = torch.from_numpy(np.isin(days, ud[:len(ud) // 2]))
        b_src = [aa.cell_hour_bias(s - y, hours) for s in st]
        print(w, "corr sesgo e45 vs dia", corr(b_src[0], b_src[1]), "| e45 vs secuencia", corr(b_src[0], b_src[2]),
              "| e45 vs residuo CNN", corr(b_src[0], b_src[5]), "| e45 vs ridge", corr(b_src[0], b_src[6]))
        b1 = aa.cell_hour_bias((p - y)[first], hours[first])
        b2 = aa.cell_hour_bias((p - y)[~first], hours[~first])
        base = aa.score(p[~first], y[~first], hours[~first])
        out = [aa.score(p[~first] - f * b1[hours[~first]], y[~first], hours[~first]) for f in (0.25, 0.5, 0.75)]
        # mismo ejercicio con el sesgo de solo los últimos 3 días de la primera semana
        print(f"   1a semana -> 2a semana: corr {corr(b1, b2)} | 2a semana sin corregir {base:.4f} | x0,25 {out[0]:.4f} x0,5 {out[1]:.4f} x0,75 {out[2]:.4f}", flush=True)


if __name__ == "__main__":
    main()
