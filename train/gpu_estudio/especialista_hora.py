"""Tarea B: ridge por celda y por hora con nodos GFS vecinos (en t, en las 00 UTC del mismo día y en t+3).

Para cada hora pedida ajusta un ridge solo con las filas de esa hora y lo mide como fuente adicional en esa hora,
con peso por variable de origen móvil frente a la mezcla final. Configuración elegida en abr30.
Uso: python especialista_hora.py --auditoria <auditoria.pt> --horas 3
"""
import argparse
import datetime as dt

import numpy as np
import torch

import especialista_00utc as e0
import ridge
import starter
import unet_residual as u

FRAMES = {"t": ("t",), "t+00": ("t", "ini"), "t+00+3": ("t", "ini", "fut"), "t+3": ("t", "fut")}
CONFIGS = [(f, k, lam, ncp) for f in FRAMES for k in (4, 9) for lam in (0.3, 1.0, 3.0, 10.0) for ncp in (0, 16)]


def tables(times):
    dates = [dt.datetime.strptime(s, "%Y%m%d%H") for s in times]
    pos = {d: i for i, d in enumerate(dates)}
    ini = np.array([pos.get(d.replace(hour=0), i) for i, d in enumerate(dates)])
    fut = np.array([pos.get(d + dt.timedelta(hours=3), i) for i, d in enumerate(dates)])
    return {"t": np.arange(len(dates)), "ini": ini, "fut": fut}


class RidgeHora:
    def __init__(self, x, local, y, rows, tab, near, frames, k, lam, ncp):
        self.frames, self.k, self.near, self.ncp = FRAMES[frames], k, near, ncp
        f = self.field(x, rows, tab)
        self.mu = f.mean(0)
        self.vt = torch.linalg.svd(f - self.mu, full_matrices=False)[2][:ncp] if ncp else None
        a = self.feats(x, local, rows, tab)
        self.m, self.s = a.mean(1, keepdim=True), a.std(1, keepdim=True) + 1e-6
        a = (a - self.m) / self.s
        t = (y[rows] - local[rows]).flatten(1, 2).transpose(0, 1)
        self.tm = t.mean(1, keepdim=True)
        g = a.mT @ a
        g.diagonal(dim1=-2, dim2=-1).add_(lam * a.shape[1])
        self.beta = torch.linalg.solve(g, a.mT @ (t - self.tm))

    def field(self, x, rows, tab):
        return torch.cat([x[tab[f][rows]].flatten(1) for f in self.frames], 1)

    def feats(self, x, local, rows, tab):
        parts = []
        for f in self.frames:
            r = tab[f][rows]
            parts.append(local[r].flatten(1, 2).transpose(0, 1))
            parts.append(x[r].flatten(1, 2)[:, self.near[:, :self.k]].flatten(2).transpose(0, 1))
        if self.ncp:
            pc = (self.field(x, rows, tab) - self.mu) @ self.vt.T
            parts.append(pc.expand(parts[0].shape[0], -1, -1))
        return torch.cat(parts, -1)

    def predict(self, x, local, rows, tab):
        b = (self.feats(x, local, rows, tab) - self.m) / self.s
        p = (b @ self.beta + self.tm).transpose(0, 1).reshape(len(rows), 70, 35, 4) + local[rows]
        p[..., 0].clamp_(0, 100)
        return p


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--auditoria", required=True)
    parser.add_argument("--horas", nargs="+", type=int, default=[3])
    args = parser.parse_args()
    torch.set_num_threads(4)
    np.set_printoptions(precision=4, suppress=True, linewidth=200)
    data = starter.Data(starter.DATA)
    x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
    local, near, tab = e0.local_fields(x, data.grid), e0.nearest_nodes(data.grid), tables(data.times)
    out = torch.load(args.auditoria, weights_only=True)
    for hour in args.horas:
        sel = data.hours == hour

        def rows_of(start, end):
            return np.flatnonzero((data.times < start) & sel), np.flatnonzero((data.times >= start) & (data.times < end) & sel)

        tr, va = rows_of(*u.INNER_RANGE)
        scores = []
        for frames, k, lam, ncp in CONFIGS:
            m = RidgeHora(x, local, y, tr, tab, near, frames, k, lam, ncp)
            scores.append(float(e0.rr(m.predict(x, local, va, tab) - y[va]).mean()))
        order = np.argsort(scores)
        print(f"\n== hora {hour:02d} UTC | abr30, mejores:", [(CONFIGS[i], round(scores[i], 4)) for i in order[:4]], "| peor", round(max(scores), 4))
        frames, k, lam, ncp = CONFIGS[order[0]]
        pairs, gains = [], []
        for cut in ridge.CUTS:
            o = out[cut]
            tr, va = rows_of(*ridge.CUTS[cut])
            hh = o["hours"] == hour
            assert int(hh.sum()) == len(va)
            esp = RidgeHora(x, local, y, tr, tab, near, frames, k, lam, ncp).predict(x, local, va, tab)
            blend = o["base"] - 0.3 * o["cross"]
            blend[..., 0].clamp_(0, 100)
            w = e0.pair_weights(pairs) if pairs else torch.full((4,), 0.3)
            q = blend.clone()
            q[hh] = (1 - w) * blend[hh] + w * esp
            base = e0.total(o, blend)
            gains.append(e0.total(o, q) - base)
            oracle = e0.pair_weights([((blend - o["y"])[hh], esp - o["y"][hh])])
            print(f"{cut}: ridge solo {e0.rr(esp - o['y'][hh])} | mezcla {e0.rr((blend - o['y'])[hh])} | con ridge {e0.rr((q - o['y'])[hh])} "
                  f"| w={w.numpy().round(2)} | score {base:.5f} -> {e0.total(o, q):.5f} ({gains[-1]:+.5f}) | w oráculo {oracle.numpy().round(2)}", flush=True)
            pairs.append(((blend - o["y"])[hh], esp - o["y"][hh]))
        print(f"hora {hour:02d}: ganancia media {np.mean(gains):+.5f} por corte {np.round(gains, 5)}")
