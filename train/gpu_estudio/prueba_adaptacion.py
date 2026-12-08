"""Mezcla solo residual y adaptación de la media de entrada (usa solo X del tramo evaluado).

Los pesos salen del tramo 30 abr - 15 may. Evalúa los tres cortes y la extrapolación a junio.
"""
from functools import partial
import json

import numpy as np
import torch

import mezcla_unet as mz
import prueba_residuo_gfs
import ridge
import starter
import unet_residual as u
from ajustar_unet import OPCIONES_CNN

U_NAMES = ["ures_w80", "ures_dia", "ures_w48"]
ALL = [*U_NAMES, *mz.PREVIAS, "ridge05"]
SUBSETS = {"todas": ALL, "solo_residual": [*U_NAMES, "residuo_gfs_hora_peso", "ridge05"],
           "residual_sin_ridge": [*U_NAMES, "residuo_gfs_hora_peso"]}


def subset_weights(data):
    grams = torch.zeros(4, len(ALL), len(ALL), dtype=torch.float64)
    for seed in starter.SEEDS:
        idx, hours, st = mz.sources(U_NAMES, u.INNER, seed)
        keep = hours % 3 == 0
        err = (st["normal"] - torch.as_tensor(data.y[idx.numpy()]).float())[:, keep]
        for v in range(4):
            e = err[..., v].flatten(1).double()
            grams[v] += e @ e.T / e.shape[1]
    joint = sum(grams[v] / ridge.REF[v].double() ** 2 for v in range(4))
    out = {}
    for name, members in SUBSETS.items():
        sel = torch.tensor([ALL.index(m) for m in members])
        g = joint[sel][:, sel]
        w = torch.zeros(len(ALL))
        w[sel] = mz.simplex(g / g.mean()).float()
        out[name] = w
    return out


@torch.inference_mode()
def adapted(ck, x, times, rows, alpha):
    """Desplaza la media de entrada de la red hacia la del tramo; el residuo GFS no cambia."""
    if alpha == 0:
        return u.predict(ck, x, times, rows)
    stats = dict(ck["normalizacion"])
    here = torch.as_tensor(x[rows]).float().mean((0, 1, 2))
    stats["mu_x"] = stats["mu_x"] + alpha * (here - stats["mu_x"])
    return u.predict({**ck, "normalizacion": stats}, x, times, rows)


def score(p, target, hours):
    return starter.measures(p, target, hours)["cada3h"]["score"]


def main():
    torch.set_num_threads(6)
    starter.VARIANTS.update(OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    data = starter.Data(starter.DATA)
    weights = subset_weights(data)
    out = {"fuentes": ALL, "pesos_comunes": {k: w.tolist() for k, w in weights.items()}}
    print({k: np.round(w.numpy(), 3) for k, w in weights.items()})
    # 1) tres cortes
    table = {k: [] for k in weights}
    for seed in starter.SEEDS:
        line = {k: [] for k in weights}
        for cut in ridge.CUTS:
            idx, hours, st = mz.sources(U_NAMES, cut, seed)
            target = torch.as_tensor(data.y[idx.numpy()]).float()
            for k, w in weights.items():
                line[k].append(score(mz.blend(st["normal"], w[:, None].expand(-1, 4)), target, hours))
        for k in weights:
            table[k].append(float(np.mean(line[k])))
    out["cortes"] = table
    for k, v in table.items():
        print(f"cortes {k:20s} media={np.mean(v):.4f} {np.round(v, 4)}")
    # 2) adaptación en los cortes, una sola variante base
    adapt = {}
    for alpha in (0.0, 0.5, 1.0):
        vals = []
        for seed in starter.SEEDS:
            for cut in ridge.CUTS:
                _, val = u.split(data, cut)
                ck = starter.read(u.RESULTS / "ures_w80" / f"{cut}_{seed}" / "modelo.pt")
                vals.append(score(adapted(ck, data.x, data.times, val, alpha),
                                  torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])))
        adapt[alpha] = float(np.mean(vals))
        print(f"cortes ures_w80 adaptación={alpha} media={adapt[alpha]:.4f}")
    out["adaptacion_cortes_ures_w80"] = adapt
    # 3) extrapolación: ajuste hasta 29 abr, evaluación en 16-31 may y junio
    lin_data = ridge.Dataset(starter.DATA)
    train = np.flatnonzero(data.times < u.INNER_RANGE[0])
    ridge.LAM = 0.05
    lin_model = ridge.fit(lin_data, train)
    out["extrapolacion"] = {}
    for label, (a, b) in {"may16-31": ("2024051600", "2024060100"), "junio": ("2024060100", "2024070100")}.items():
        rows = np.flatnonzero((data.times >= a) & (data.times < b))
        target, hours = torch.as_tensor(data.y[rows]).float(), torch.from_numpy(data.hours[rows])
        lin = ridge.predict(lin_data, lin_model, rows).reshape(target.shape).clone()
        lin[..., 0].clamp_(0, 100)
        res = {}
        for seed in starter.SEEDS:
            preds = {}
            for name in ALL[:-1]:
                ck = starter.read(mz.RES / "ablaciones" / name / f"{u.INNER}_{seed}" / "modelo.pt")
                if name in u.VARIANTES:
                    for alpha in (0.0, 0.5, 1.0):
                        preds[(name, alpha)] = adapted(ck, data.x, data.times, rows, alpha)
                else:
                    stats = ck["normalizacion"]
                    model = starter.build(ck["grilla"], stats, ck["opciones"])
                    model.load_state_dict(ck["state_dict"])
                    preds[(name, 0.0)] = starter.predict(model, data.inputs(stats, rows, ck["opciones"]), stats)
            for alpha in (0.0, 0.5, 1.0):
                for k, w in weights.items():
                    p = lin * w[-1]
                    for i, n in enumerate(ALL[:-1]):
                        p = p + w[i] * preds[(n, alpha if n in u.VARIANTES else 0.0)]
                    res.setdefault(f"{k}|alpha={alpha}", []).append(score(p, target, hours))
        out["extrapolacion"][label] = {k: {"media": float(np.mean(v)), "por_semilla": v} for k, v in res.items()}
        for k, v in res.items():
            print(f"extrap {label:9s} {k:32s} media={np.mean(v):.4f} {np.round(v, 4)}")
    starter.write_json(out, mz.RES / "ensambles" / "unet_residual" / "adaptacion.json")


if __name__ == "__main__":
    main()
