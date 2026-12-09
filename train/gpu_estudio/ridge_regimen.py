"""Ridge físico de Piero + columnas de régimen diario (solo GFS): media del día UTC del GFS local por celda,
media del dominio en cada hora y media del dominio en el día. Mismos tramos, λ y partición que ridge_fisico_mezcla.py.
Uso: python ridge_regimen.py --grupos celda_dia dominio dominio_dia --tag f1_2_3_6_fisreg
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


def regimen(data, grupos):
    loc = data.prepared["local"].float()                      # (N, 2450, 4)
    x = torch.as_tensor(np.asarray(data.x)).float()            # (N, 17, 13, 4)
    day = np.array([str(s)[:8] for s in data.times])
    _, di = np.unique(day, return_inverse=True)
    di = torch.from_numpy(di)
    D = int(di.max()) + 1
    cols = []
    if "celda_dia" in grupos:
        s = torch.zeros(D, *loc.shape[1:]).index_add_(0, di, loc)
        n = torch.zeros(D).index_add_(0, di, torch.ones(len(di)))
        cols.append((s / n[:, None, None])[di])                 # (N, 2450, 4)
    dom = x.mean((1, 2))                                        # (N, 4)
    if "dominio" in grupos:
        cols.append(dom[:, None, :].expand(-1, loc.shape[1], -1))
    if "dominio_dia" in grupos:
        s = torch.zeros(D, 4).index_add_(0, di, dom)
        n = torch.zeros(D).index_add_(0, di, torch.ones(len(di)))
        cols.append((s / n[:, None])[di][:, None, :].expand(-1, loc.shape[1], -1))
    return torch.cat(cols, -1)


def build(data, grupos):
    return torch.cat([rp.build_extra(data, rfm.GRUPOS), regimen(data, grupos)], -1).contiguous()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--grupos", nargs="+", default=["celda_dia", "dominio", "dominio_dia"])
    parser.add_argument("--tag", default="f1_2_3_6_fisreg")
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, [1, 2, 3, 6])
    ridge.features = rp.make_features(build(data, args.grupos))
    ridge.LAM = 0.05
    for cut in [u.INNER, *ridge.CUTS]:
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
