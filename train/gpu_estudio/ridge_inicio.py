"""Ridge físico de Piero + estado inicial del día (solo GFS): el WRF se reinicia cada día a las 00 UTC desde
el GFS, así que cada hora es un pronóstico que arranca del estado de las 00 UTC de ese día.
  inicio      : GFS local (interpolado) a las 00 UTC del mismo día UTC (si falta, la primera hora del día)
  inicio_hora : lo anterior × hora/24 (deriva con el adelanto)
Mismos tramos y partición que ridge_fisico_mezcla.py.
Uso: python ridge_inicio.py --grupos inicio inicio_hora --tag f1_2_3_6_fisini [--lam 0.05]
"""
import argparse

import numpy as np
import torch

import ridge
import ridge_fisico_mezcla as rfm
import ridge_fisico_piero as rp
import ridge_futuro as rf
import starter
import unet_residual as u


def inicio(data, grupos):
    loc = data.prepared["local"].float()                     # (N, 2450, 4)
    times = [str(s) for s in data.times]
    first = {}
    for i, s in enumerate(times):                            # times ordenados
        first.setdefault(s[:8], i)
    idx = torch.tensor([first[s[:8]] for s in times])
    h = torch.as_tensor(np.asarray(data.hours)).float()[:, None, None] / 24
    cols = []
    if "inicio" in grupos:
        cols.append(loc[idx])
    if "inicio_hora" in grupos:
        cols.append(loc[idx] * h)
    if "actual_hora" in grupos:
        cols.append(loc * h)
    return torch.cat(cols, -1)


def build(data, grupos):
    return torch.cat([rp.build_extra(data, rfm.GRUPOS), inicio(data, grupos)], -1).contiguous()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--grupos", nargs="+", default=["inicio", "inicio_hora"])
    parser.add_argument("--tag", default="f1_2_3_6_fisini")
    parser.add_argument("--lam", type=float, default=0.05)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = ridge.Dataset(starter.DATA)
    assert list(data.times) == sorted(data.times)
    data.lags = rf.lag_table(data.times, [1, 2, 3, 6])
    ridge.features = rp.make_features(build(data, args.grupos))
    ridge.LAM = args.lam
    for cut in args.cortes:
        path = rf.ROOT / f"{cut}_{args.tag}.pt"
        train, val = u.split(data, cut)
        if path.exists():
            p = starter.read(path)["normal"]
        else:
            p = ridge.predict(data, ridge.fit(data, train), val).reshape(len(val), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
            starter.save({"indices": torch.from_numpy(val), "normal": p, "desfase": p}, path)
        base = starter.read(rf.ROOT / f"{cut}_f1_2_3_6_fisico.pt")["normal"]
        target = data.y[val].reshape(len(val), 70, 35, 4)
        m0 = starter.measures(base, target, data.hours[val])["cada3h"]
        m1 = starter.measures(p, target, data.hours[val])["cada3h"]
        print(f"{cut} fisico={m0['score']:.5f} {args.tag}={m1['score']:.5f} dif={m1['score'] - m0['score']:+.5f}", flush=True)
