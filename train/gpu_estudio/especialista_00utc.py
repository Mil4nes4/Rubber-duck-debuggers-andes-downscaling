"""Especialista de las 00 UTC: ridge por celda ajustado solo con las 00 UTC (inicio diario de la corrida WRF).

A las 00 UTC el WRF es casi una función fija del GFS de esa hora (RMSE/REF 0,1–0,2 frente a 0,3–0,8 en el resto
del día). El especialista usa el GFS interpolado en la celda, las 4 variables en los nodos GFS más cercanos
(«interpolación aprendida») y, opcionalmente, componentes principales del campo GFS de las 00. Se mezcla con la mezcla final solo en las filas de las 00 UTC, con un peso por
variable ajustado en las 00 UTC de los tramos anteriores (origen móvil). Solo entradas GFS; no usa WRF de test.

Uso:
  python especialista_00utc.py --auditoria <auditoria.pt>                 # medir en los tramos
  python especialista_00utc.py --auditoria <auditoria.pt> --nombre final_equipo_udv_oro   # además, CSV
"""
import argparse
import datetime as dt

import numpy as np
import pandas as pd
import torch

import mezcla_unet as mz
import ridge
import starter
import unet_residual as u

REF = ridge.REF
# (componentes principales, lambda, usar también las 03 UTC, nodos GFS vecinos)
CONFIGS = [(ncp, lam, False, k) for k in (0, 4, 9, 16) for ncp in (0, 24) for lam in (0.1, 0.3, 1.0) if k or ncp]
CONFIGS += [(24, lam, True, 0) for lam in (0.1, 0.3, 1.0)]


def ahead_index(times, hours=3):
    dates = [dt.datetime.strptime(s, "%Y%m%d%H") for s in times]
    pos = {d: i for i, d in enumerate(dates)}
    return np.array([pos.get(d + dt.timedelta(hours=hours), i) for i, d in enumerate(dates)])


def nearest_nodes(grid, k=16):
    """Índices (celda WRF -> k nodos GFS más cercanos) sobre el campo GFS aplanado (17 x 13)."""
    g = grid["interpolation"][0]
    fj, fi = (g[..., 0] + 1) / 2 * 12, (g[..., 1] + 1) / 2 * 16
    ii, jj = torch.meshgrid(torch.arange(17.), torch.arange(13.), indexing="ij")
    dist = (fi.flatten()[:, None] - ii.flatten()[None]) ** 2 + (fj.flatten()[:, None] - jj.flatten()[None]) ** 2
    return dist.argsort(1)[:, :k]


def local_fields(x, grid):
    return ridge.interpolate(x, grid["interpolation"]).reshape(len(x), 70, 35, 4)


class Especialista:
    def __init__(self, x, local, y, rows, ahead, ncp, lam, fut, k=0, near=None):
        self.ncp, self.lam, self.fut, self.k, self.near = ncp, lam, fut, k, near
        f = self.field(x, rows, ahead)
        self.mu = f.mean(0)
        self.vt = torch.linalg.svd(f - self.mu, full_matrices=False)[2][:ncp]
        a = self.feats(x, local, rows, ahead)
        self.m, self.s = a.mean(1, keepdim=True), a.std(1, keepdim=True) + 1e-6
        a = (a - self.m) / self.s
        t = (y[rows] - local[rows]).flatten(1, 2).transpose(0, 1)
        self.tm = t.mean(1, keepdim=True)
        g = a.mT @ a
        g.diagonal(dim1=-2, dim2=-1).add_(lam * a.shape[1])
        self.beta = torch.linalg.solve(g, a.mT @ (t - self.tm))

    def field(self, x, rows, ahead):
        f = x[rows].flatten(1)
        return torch.cat([f, x[ahead[rows]].flatten(1)], 1) if self.fut else f

    def feats(self, x, local, rows, ahead):
        loc = local[rows].flatten(1, 2).transpose(0, 1)
        parts = [loc]
        if self.fut:
            parts.append(local[ahead[rows]].flatten(1, 2).transpose(0, 1))
        if self.ncp:
            pc = (self.field(x, rows, ahead) - self.mu) @ self.vt.T
            parts.append(pc.expand(loc.shape[0], -1, -1))
        if self.k:      # «interpolación aprendida»: las 4 variables en los k nodos GFS más cercanos a la celda
            nodes = x[rows].flatten(1, 2)[:, self.near[:, :self.k]]
            parts.append(nodes.flatten(2).transpose(0, 1))
        return torch.cat(parts, -1)

    def predict(self, x, local, rows, ahead):
        b = (self.feats(x, local, rows, ahead) - self.m) / self.s
        p = (b @ self.beta + self.tm).transpose(0, 1).reshape(len(rows), 70, 35, 4) + local[rows]
        p[..., 0].clamp_(0, 100)
        return p


def rr(e):
    return (e.square().mean((0, 1, 2), dtype=torch.float64).sqrt() / REF).numpy()


def total(o, p):
    k = o["hours"] % 3 == 0
    q = p.clone()
    q[..., 0].clamp_(0, 100)
    sq = (q - o["y"])[k].square().mean((1, 2), dtype=torch.float64)
    return float(1 - (sq.mean(0).sqrt() / REF).mean())


def pair_weights(pairs):
    """Peso del especialista por variable que minimiza el MSE de (1-w)·mezcla + w·especialista; pairs: [(e_mezcla, e_esp)]."""
    num = sum(((a - b) * a).sum((0, 1, 2), dtype=torch.float64) for a, b in pairs)
    den = sum((a - b).square().sum((0, 1, 2), dtype=torch.float64) for a, b in pairs)
    return (num / den).clamp(0, 1).float()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--auditoria", required=True, help="salida de auditoria_mezcla_final.py --guardar")
    parser.add_argument("--nombre", default="")
    parser.add_argument("--factor", default="03")
    parser.add_argument("--tope", nargs=4, type=float, default=[1, 1, 1, 1],
                        help="peso máximo del especialista por variable (RH T U V); 0 deja esa variable sin tocar")
    args = parser.parse_args()
    torch.set_num_threads(4)
    np.set_printoptions(precision=4, suppress=True, linewidth=200)
    data = starter.Data(starter.DATA)
    x, y = torch.as_tensor(data.x).float(), torch.as_tensor(data.y).float()
    local = local_fields(x, data.grid)
    ahead = ahead_index(data.times)
    zero = data.hours == 0
    near = nearest_nodes(data.grid)

    def rows_of(start, end):
        return np.flatnonzero((data.times < start) & zero), np.flatnonzero((data.times >= start) & (data.times < end) & zero)

    # 1) configuración elegida solo en el tramo interno (abr30), sin mirar los tres cortes
    tr, va = rows_of(*u.INNER_RANGE)
    scores = []
    for ncp, lam, fut, k in CONFIGS:
        m = Especialista(x, local, y, tr, ahead, ncp, lam, fut, k, near)
        scores.append(float(rr(m.predict(x, local, va, ahead) - y[va]).mean()))
        print(f"abr30  cp={ncp:2d} lam={lam:<4g} fut={int(fut)} k={k:2d}  rmse/ref medio {scores[-1]:.4f}")
    ncp, lam, fut, k = CONFIGS[int(np.argmin(scores))]
    print(f"elegida en abr30: cp={ncp} lam={lam} fut={fut} k={k} (filas de ajuste {len(tr)}, de validación {len(va)})")

    # 2) medir en los tres cortes con peso de origen móvil
    out = torch.load(args.auditoria, weights_only=True)
    tope = torch.tensor(args.tope)
    pairs, gains = [], {"fijo05": [], "movil": []}
    for cut in ridge.CUTS:
        o = out[cut]
        tr, va = rows_of(*ridge.CUTS[cut])
        h0 = o["hours"] == 0
        assert int(h0.sum()) == len(va)
        esp = Especialista(x, local, y, tr, ahead, ncp, lam, fut, k, near).predict(x, local, va, ahead)
        blend = o["base"] - 0.3 * o["cross"]
        blend[..., 0].clamp_(0, 100)
        w = torch.minimum(pair_weights(pairs) if pairs else torch.full((4,), 0.5), tope)
        base = total(o, blend)
        line = [f"{cut}: base {base:.5f}", f"esp. solo a las 00 {rr(esp - o['y'][h0])}", f"mezcla a las 00 {rr((blend - o['y'])[h0])}"]
        for name, ww in (("fijo05", torch.full((4,), 0.5)), ("movil", w)):
            q = blend.clone()
            q[h0] = (1 - ww) * blend[h0] + ww * esp
            gains[name].append(total(o, q) - base)
            line.append(f"{name} {total(o, q):.5f} ({gains[name][-1]:+.5f}) w={ww.numpy().round(2)}")
        print(" | ".join(line), flush=True)
        pairs.append(((blend - o["y"])[h0], esp - o["y"][h0]))
    for name, g in gains.items():
        print(f"ganancia media {name}: {np.mean(g):+.5f}  por corte {np.round(g, 5)}")
    w_final = torch.minimum(pair_weights(pairs), tope)
    print("peso final del especialista por variable (00 UTC de los tres cortes):", w_final.numpy().round(3))

    # 3) CSV: ajuste con todas las 00 UTC de train y mezcla en las filas de las 00 UTC del CSV final
    if args.nombre:
        test = np.load(starter.DATA / "test.npz", allow_pickle=True)
        tx, tt = torch.as_tensor(test["X"]).float(), test["times"].astype(str)
        tlocal, tahead = local_fields(tx, data.grid), ahead_index(tt)
        trows = np.flatnonzero(np.array([s[-2:] == "00" for s in tt]))
        model = Especialista(x, local, y, np.flatnonzero(zero), ahead, ncp, lam, fut, k, near)
        esp = model.predict(tx, tlocal, trows, tahead).numpy()                  # días x 70 x 35 x 4
        day_pos = {tt[r]: k for k, r in enumerate(trows)}
        root = mz.RES / "ajuste_exploracion" / args.nombre
        src = root / f"submission_{args.nombre}_cruzado{args.factor}.csv"
        sub = pd.read_csv(src, dtype={"id": str})
        parts = sub["id"].str.split("_", expand=True)
        stamp = parts[0].to_numpy()
        i, j = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
        sel = np.flatnonzero(np.array([s[-2:] == "00" for s in stamp]))
        d = np.array([day_pos[s] for s in stamp[sel]])
        cols = ["RH", "T", "U", "V"]
        values = sub[cols].to_numpy()
        w = w_final.numpy()
        before = values[sel].copy()
        values[sel] = (1 - w) * values[sel] + w * esp[d, i[sel], j[sel]]
        values[:, 0] = np.clip(values[:, 0], 0, 100)
        assert np.isfinite(values).all()
        print("filas 00 UTC cambiadas:", len(sel), "de", len(sub), "| cambio medio |valor|:", np.abs(values[sel] - before).mean(0).round(3),
              "| dif. RMS/REF especialista-mezcla en test:", (np.sqrt(((esp[d, i[sel], j[sel]] - before) ** 2).mean(0)) / REF.numpy()).round(3))
        res = pd.DataFrame({"id": sub["id"]})
        for k, c in enumerate(cols):
            res[c] = values[:, k].round(3)
        path = root / f"submission_{args.nombre}_cruzado{args.factor}_h00.csv"
        res.to_csv(path, index=False)
        print(path, res.shape)
