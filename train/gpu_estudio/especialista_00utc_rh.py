"""Tarea A: RH a las 00 UTC con otro objetivo (presión de vapor o punto de rocío) en el especialista de nodos vecinos.

Compara, solo para RH a las 00 UTC: objetivo RH directo, RH directo con la presión de vapor GFS como entrada extra,
presión de vapor y punto de rocío (convertidos a RH con la T predicha por el mismo especialista).
Elige la configuración en abr30 y la mide en los tres cortes y con semanas de adelanto.
"""
import numpy as np
import torch

import especialista_00utc as e0
import ridge
import starter
import unet_residual as u

np.set_printoptions(precision=4, suppress=True, linewidth=200)


def es(t):                                   # hPa, T en K (Magnus)
    c = t - 273.15
    return 6.112 * torch.exp(17.62 * c / (243.12 + c))


def dew(e):                                  # K
    ln = torch.log(e.clamp_min(1e-3) / 6.112)
    return 243.12 * ln / (17.62 - ln) + 273.15


def variant(name, x, local, y):
    """Devuelve (x, local, y, to_rh): entradas, campo local y objetivo transformados y la conversión a RH."""
    ex = x[..., 0] / 100 * es(x[..., 1])
    if name == "rh":
        return x, local, y, lambda p: p[..., 0]
    x5 = torch.cat([x, ex[..., None]], -1)
    if name == "rh+e":
        return x5, local, y, lambda p: p[..., 0]
    el = local[..., 0] / 100 * es(local[..., 1])
    ey = y[..., 0] / 100 * es(y[..., 1])
    if name == "e":
        return (x5, torch.cat([el[..., None], local[..., 1:]], -1), torch.cat([ey[..., None], y[..., 1:]], -1),
                lambda p: 100 * p[..., 0] / es(p[..., 1]))
    if name == "td":
        xd = torch.cat([x, dew(ex)[..., None]], -1)
        return (xd, torch.cat([dew(el)[..., None], local[..., 1:]], -1), torch.cat([dew(ey)[..., None], y[..., 1:]], -1),
                lambda p: 100 * es(p[..., 0]) / es(p[..., 1]))
    raise ValueError(name)


class Libre(e0.Especialista):
    def predict(self, x, local, rows, ahead):               # sin el recorte 0–100 del canal 0
        b = (self.feats(x, local, rows, ahead) - self.m) / self.s
        return (b @ self.beta + self.tm).transpose(0, 1).reshape(len(rows), 70, 35, 4) + local[rows]


if __name__ == "__main__":
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
    print("T GFS media", float(x[..., 1].mean()), "| T WRF media", float(y[..., 1].mean()), "| RH WRF", float(y[..., 0].min()), float(y[..., 0].max()))
    local, ahead, near = e0.local_fields(x, data.grid), e0.ahead_index(data.times), e0.nearest_nodes(data.grid)
    zero = data.hours == 0
    wins = {"abr30": u.INNER_RANGE, **ridge.CUTS}
    names = list(wins)

    def rows_of(fit_name, target):
        return (np.flatnonzero((data.times < wins[fit_name][0]) & zero),
                np.flatnonzero((data.times >= wins[target][0]) & (data.times < wins[target][1]) & zero))

    def rh_error(vname, k, lam, fit_name, target):
        vx, vl, vy, to_rh = variant(vname, x, local, y)
        tr, va = rows_of(fit_name, target)
        p = Libre(vx, vl, vy, tr, ahead, 0, lam, False, k, near).predict(vx, vl, va, ahead)
        rh = to_rh(p).clamp(0, 100)
        return float((rh - y[va][..., 0]).square().mean().sqrt() / ridge.REF[0])

    best = {}
    for vname in ("rh", "rh+e", "e", "td"):
        grid = {(k, lam): rh_error(vname, k, lam, "abr30", "abr30") for k in (4, 9, 16) for lam in (0.1, 0.3, 1.0, 3.0)}
        best[vname] = min(grid, key=grid.get)
        print(f"{vname:5s} abr30:", {f"k{k}/l{lam:g}": round(v, 4) for (k, lam), v in grid.items()}, "-> elegida", best[vname])
    print("\nRH a las 00 UTC, RMSE/REF (configuración de abr30). Columnas: ajuste -> tramo")
    pairs = [(a, b) for i, a in enumerate(names) for b in names[i:]]
    print("variante  " + "  ".join(f"{a[:5]}>{b[:5]}" for a, b in pairs))
    for vname in ("rh", "rh+e", "e", "td"):
        k, lam = best[vname]
        vals = [rh_error(vname, k, lam, a, b) for a, b in pairs]
        near_lead = np.mean([v for v, (a, b) in zip(vals, pairs) if a == b and a != "abr30"])
        far = np.mean([v for v, (a, b) in zip(vals, pairs) if a != b])
        print(f"{vname:8s}  " + "  ".join(f"{v:11.4f}" for v in vals) + f"   | cortes sin adelanto {near_lead:.4f} | con adelanto {far:.4f}")
