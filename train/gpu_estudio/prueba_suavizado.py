"""Post-proceso de la mezcla 'mov': suavizado espacial y temporal con factor elegido en tramos anteriores.

espacial: p' = (1-a) p + a * media_kxk(p)       (a por variable, rejilla 0..1)
temporal: p' = (1-b) p + b * p(t-1)              (solo la hora anterior: no usa GFS futuro)
El factor de cada corte se elige con las predicciones fuera de muestra de los tramos anteriores.
"""
import argparse

import numpy as np
import torch
import torch.nn.functional as F

import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_stacking as ps
import ridge
import starter

GRID = np.round(np.arange(0, 1.01, 0.1), 2)


def blur(p, k):
    x = p.permute(0, 3, 1, 2)
    x = F.avg_pool2d(F.pad(x, (k // 2,) * 4, mode="replicate"), k, 1)
    return x.permute(0, 2, 3, 1)


def previous(p, times):
    """Predicción de la hora anterior si existe en el tramo; si no, la misma."""
    where = {t: i for i, t in enumerate(times)}
    import datetime as dt
    idx = []
    for i, t in enumerate(times):
        d = dt.datetime.strptime(t, "%Y%m%d%H") - dt.timedelta(hours=1)
        idx.append(where.get(d.strftime("%Y%m%d%H"), i))
    return p[torch.tensor(idx)]


def mse3(p, y, hours):
    keep = hours % 3 == 0
    return (p[keep] - y[keep]).square().mean((0, 1, 2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73, 11])
    parser.add_argument("--por_miembro", nargs="*", default=["ures_w80=0,37,73,11,23,5"])
    parser.add_argument("--k", type=int, default=3)
    args = parser.parse_args()
    for item in args.por_miembro:
        name, seeds = item.split("=")
        ms.POR_MIEMBRO[name] = [int(x) for x in seeds.split(",")]
    data = starter.Data(starter.DATA)
    cache = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, args.semillas)
        cache[w] = {"hours": hours, "st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(),
                    "times": data.times[idx.numpy()].tolist()}
    res = {"mov": [], "espacial": [], "temporal": []}
    for k, cut in enumerate(ridge.CUTS, start=1):
        prior = ps.WINDOWS[:k]
        mov = ps.gram_weights([cache[w]["st"] - cache[w]["y"] for w in prior])
        base = {w: mz.blend(cache[w]["st"], mov) for w in [*prior, cut]}
        sm = {w: blur(base[w], args.k) for w in base}
        pv = {w: previous(base[w], cache[w]["times"]) for w in base}
        choice = {}
        for name, alt in (("espacial", sm), ("temporal", pv)):
            losses = []
            for a in GRID:
                losses.append(sum(mse3((1 - a) * base[w] + a * alt[w], cache[w]["y"], cache[w]["hours"]) for w in prior))
            losses = torch.stack(losses)              # (rejilla, 4)
            choice[name] = torch.tensor(GRID[losses.argmin(0).numpy()]).float()
        c = cache[cut]
        outs = {"mov": base[cut],
                "espacial": (1 - choice["espacial"]) * base[cut] + choice["espacial"] * sm[cut],
                "temporal": (1 - choice["temporal"]) * base[cut] + choice["temporal"] * pv[cut]}
        line = []
        for name, p in outs.items():
            p = p.clone()
            p[..., 0].clamp_(0, 100)
            s = starter.measures(p, c["y"], c["hours"])["cada3h"]["score"]
            res[name].append(s)
            line.append(f"{name}={s:.5f}")
        print(cut, " ".join(line), "a_esp", choice["espacial"].numpy(), "b_temp", choice["temporal"].numpy(), flush=True)
    for name, v in res.items():
        print(f"{name:9s} score={np.mean(v):.5f} {np.round(v, 4)}")


if __name__ == "__main__":
    main()
