"""Corrector residual no lineal (MLP PyTorch) de T, U, V sobre la mezcla fuera de muestra wilson_swap + OrographicV2.

Base de cada corte = (1−w)·wilson_swap + w·v2, w por variable ajustado en los cortes de entrenamiento (horas 3h).
El MLP aprende (Y − base)/REF en T, U, V con los cortes de entrenamiento (todas las horas) y corrige el corte objetivo.
Protocolo: jun16 ← may16+jun01 (estricto: solo fechas anteriores); después LOCO para may16 y jun01.
Métrica oficial (RMSE global por variable, horas 3h). Sin datos WRF del corte objetivo.
Uso: .venv/Scripts/python.exe tools/residual_viento.py [--cortes jun16] [--sin_estaticas]
"""
import argparse
import datetime as dt
import sys
import time
from pathlib import Path

import numpy as np
import torch
from torch import nn

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))
import ridge  # noqa: E402

REF = np.array([25.360, 2.0652, 2.6776, 2.0876])
CUTS = ["may16", "jun01", "jun16"]
RES = ROOT / "results_fases"
WR = np.array([0.15, 0.18, 0.14, 0.13])
DEV = torch.device("cuda" if torch.cuda.is_available() else "cpu")
TGT = [1, 2, 3]  # T, U, V


def score(p, y, h):
    m = h % 3 == 0
    return float(1 - (np.sqrt(((p[m] - y[m]) ** 2).mean((0, 1, 2))) / REF).mean())


def rmse3(p, y, h):
    m = h % 3 == 0
    return np.sqrt(((p[m] - y[m]) ** 2).mean((0, 1, 2)))


# ------------------------------------------------------------------ datos y features
tr = np.load(ROOT / "data" / "train.npz")
X, Y, T = tr["X"], tr["Y"], tr["times"].astype(str)
st = np.load(ROOT / "data" / "static.npz")
dem = st["dem"].astype(np.float64)
grid = {k: torch.from_numpy(st[k]).float() for k in ("gfs_lats", "gfs_lons", "wrf_lats", "wrf_lons")}
igrid = ridge.interpolation_grid(grid)
hours = np.array([int(t[-2:]) for t in T])
dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in T]
pos = {d: i for i, d in enumerate(dates)}


def shift(k):  # índice de t+k (si falta, se acerca a t)
    out = []
    for d in dates:
        h = k
        while d + dt.timedelta(hours=h) not in pos:
            h += -1 if k > 0 else 1
        out.append(pos[d + dt.timedelta(hours=h)])
    return np.array(out)


def interp(field):  # (N,17,13,C) -> (N,2450,C)
    return ridge.interpolate(torch.from_numpy(np.ascontiguousarray(field)).float(), igrid).numpy()


LOC = interp(X)  # (N,2450,4)
gl, go = st["gfs_lats"], st["gfs_lons"]
dyg = (gl[1] - gl[0]) * 111_000.0
dxg = (go[1] - go[0]) * 111_000.0 * np.cos(np.deg2rad(gl.mean()))
dVdx = np.gradient(X[..., 3], dxg, axis=2)
dUdy = np.gradient(X[..., 2], dyg, axis=1)
dUdx = np.gradient(X[..., 2], dxg, axis=2)
dVdy = np.gradient(X[..., 3], dyg, axis=1)
VD = interp(np.stack([(dVdx - dUdy) * 1e4, (dUdx + dVdy) * 1e4], -1))  # vorticidad, divergencia (×1e4 s⁻¹)
m3, p3, p6 = shift(-3), shift(3), shift(6)

# régimen del día UTC (GFS de todo el día; el GFS es pronóstico, ya disponible en test)
day = np.array([t[:8] for t in T])
rh_day = np.zeros(len(T)); tamp_day = np.zeros(len(T)); tamp_cell = np.zeros((len(T), 2450))
for d in np.unique(day):
    s = day == d
    rh_day[s] = X[s, ..., 0].mean()
    tm = X[s, ..., 1].mean((1, 2))
    tamp_day[s] = tm.max() - tm.min()
    tamp_cell[s] = LOC[s, :, 1].max(0) - LOC[s, :, 1].min(0)
flat = dem.ravel()
dT_cs = LOC[:, flat < 1000, 1].mean(1) - LOC[:, flat > 3500, 1].mean(1)

dy = np.abs(np.diff(st["wrf_lats"]).mean()) * 111_000
dx = np.abs(np.diff(st["wrf_lons"]).mean()) * 111_000 * np.cos(np.deg2rad(st["wrf_lats"].mean()))
gy, gx = np.gradient(dem, dy, dx)
d_t = torch.from_numpy(dem)[None, None]
tpi = (d_t - torch.nn.functional.avg_pool2d(torch.nn.functional.pad(d_t, (4, 4, 4, 4), mode="reflect"), 9, 1))[0, 0].numpy()
LA, LO = np.meshgrid(np.arange(70), np.arange(35), indexing="ij")
STAT = {"dem": flat / 1000, "gx": gx.ravel() * 10, "gy": gy.ravel() * 10, "tpi": tpi.ravel() / 100,
        "fila": LA.ravel() / 70, "col": LO.ravel() / 35}


def load_cut(c):
    r = torch.load(ROOT / f"{c}.pt", weights_only=True)
    idx = r["indices"].numpy()
    w = r["pred"].numpy().astype(np.float64)
    rb = np.load(RES / f"ridge_f1_2_3_6_{c}.npz")["pred"].astype(np.float64)
    rf = np.load(RES / f"ridge_fis_sin_q_{c}.npz")["pred"].astype(np.float64)
    sw = w + WR * (rf - rb)
    v2 = np.mean([np.load(RES / f"v2_oof_{c}_s{s}.npz")["pred"] for s in (0, 37, 73)], 0).astype(np.float64)
    return dict(idx=idx, sw=sw, v2=v2, y=Y[idx].astype(np.float64), h=hours[idx])


def features(d, base, use_static):
    idx = d["idx"]
    n = len(idx)
    hh = d["h"][:, None].repeat(2450, 1)
    sn, cs = np.sin(2 * np.pi * hh / 24), np.cos(2 * np.pi * hh / 24)
    b = base.reshape(n, 2450, 4)
    dis = (d["sw"] - d["v2"]).reshape(n, 2450, 4)
    L = LOC[idx]
    tampd = tamp_day[idx][:, None].repeat(2450, 1)
    dtcs = dT_cs[idx][:, None].repeat(2450, 1)
    cols = [b[..., 0] / 25, (b[..., 1] - 282) / 5, b[..., 2] / 3, b[..., 3] / 3,
            dis[..., 1], dis[..., 2], dis[..., 3],
            L[..., 0] / 25, (L[..., 1] - 287) / 5, L[..., 2] / 3, L[..., 3] / 3,
            LOC[m3[idx]][..., 2] / 3, LOC[m3[idx]][..., 3] / 3, LOC[p3[idx]][..., 2] / 3, LOC[p3[idx]][..., 3] / 3,
            LOC[p6[idx]][..., 2] / 3, LOC[p6[idx]][..., 3] / 3,
            (LOC[p3[idx]][..., 2] - L[..., 2]) / 2, (LOC[p3[idx]][..., 3] - L[..., 3]) / 2,
            (LOC[p3[idx]][..., 1] - L[..., 1]) / 2, (L[..., 1] - LOC[m3[idx]][..., 1]) / 2,
            VD[idx][..., 0], VD[idx][..., 1],
            (rh_day[idx][:, None].repeat(2450, 1) - 75) / 10, tampd / 3, tamp_cell[idx] / 3, dtcs / 5,
            sn, cs, tampd * sn / 3, tampd * cs / 3, dtcs * sn / 5, dtcs * cs / 5]
    if use_static:
        S = {k: np.broadcast_to(v, (n, 2450)) for k, v in STAT.items()}
        cols += [S["dem"], S["gx"], S["gy"], S["tpi"], S["fila"], S["col"],
                 tampd * S["gx"] / 3, tampd * S["gy"] / 3, tampd * S["dem"] / 3,
                 dtcs * S["gx"] / 5, dtcs * S["gy"] / 5, dtcs * S["dem"] / 5, S["col"] * sn, S["col"] * cs]
    return np.stack(cols, -1).reshape(n * 2450, -1).astype(np.float32)


def blend_w(cuts, D):
    w = np.zeros(4)
    G = np.linspace(0, 1, 41)
    for k in range(4):
        a = np.concatenate([D[c]["sw"][D[c]["h"] % 3 == 0][..., k].ravel() for c in cuts])
        b = np.concatenate([D[c]["v2"][D[c]["h"] % 3 == 0][..., k].ravel() for c in cuts])
        y = np.concatenate([D[c]["y"][D[c]["h"] % 3 == 0][..., k].ravel() for c in cuts])
        w[k] = G[np.argmin([np.mean(((1 - g) * a + g * b - y) ** 2) for g in G])]
    return w


class MLP(nn.Module):
    def __init__(self, n_in, n_out=3, h=128, drop=0.3):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(n_in, h), nn.GELU(), nn.Dropout(drop), nn.Linear(h, h), nn.GELU(),
                                 nn.Dropout(drop), nn.Linear(h, n_out))
        nn.init.zeros_(self.net[-1].weight); nn.init.zeros_(self.net[-1].bias)

    def forward(self, x):
        return self.net(x)


def train_mlp(Xtr, Rtr, seed, epochs=6):
    torch.manual_seed(seed)
    mu, sd = Xtr.mean(0), Xtr.std(0) + 1e-6
    xt = torch.from_numpy((Xtr - mu) / sd).to(DEV)
    rt = torch.from_numpy(Rtr).to(DEV)
    model = MLP(xt.shape[1]).to(DEV)
    opt = torch.optim.AdamW(model.parameters(), lr=2e-3, weight_decay=1e-2)
    n, bs = len(xt), 8192
    steps = epochs * (n // bs)
    sch = torch.optim.lr_scheduler.OneCycleLR(opt, 2e-3, total_steps=steps)
    g = torch.Generator(device=DEV).manual_seed(seed)
    for _ in range(epochs):
        perm = torch.randperm(n, device=DEV, generator=g)
        for s in range(0, n - bs + 1, bs):
            b = perm[s:s + bs]
            loss = ((model(xt[b]) - rt[b]) ** 2).mean()
            opt.zero_grad(); loss.backward(); opt.step(); sch.step()
    model.eval()
    return model, mu, sd


@torch.no_grad()
def predict(model, mu, sd, Xv):
    out = []
    for s in range(0, len(Xv), 65536):
        out.append(model(torch.from_numpy((Xv[s:s + 65536] - mu) / sd).to(DEV)).cpu().numpy())
    return np.concatenate(out)


def run(target, train_cuts, D, use_static, seeds=(0, 1, 2)):
    t0 = time.time()
    w = blend_w(train_cuts, D)
    base = {c: (1 - w) * D[c]["sw"] + w * D[c]["v2"] for c in [*train_cuts, target]}
    Xtr = np.concatenate([features(D[c], base[c], use_static) for c in train_cuts])
    Rtr = np.concatenate([((D[c]["y"] - base[c]).reshape(-1, 4)[:, TGT] / REF[TGT]).astype(np.float32) for c in train_cuts])
    Xv = features(D[target], base[target], use_static)
    corr = np.mean([predict(*train_mlp(Xtr, Rtr, s), Xv) for s in seeds], 0) * REF[TGT]
    d = D[target]
    out = {"base": score(base[target], d["y"], d["h"]), "rmse_base": rmse3(base[target], d["y"], d["h"])}
    for a in (0.5, 1.0):
        p = base[target].copy()
        p[..., TGT] += a * corr.reshape(p.shape[:3] + (3,))
        out[f"a{a}"] = score(p, d["y"], d["h"])
        out[f"rmse_a{a}"] = rmse3(p, d["y"], d["h"])
        q = base[target].copy()
        q[..., 1] += a * corr.reshape(p.shape[:3] + (3,))[..., 0]   # solo T
        out[f"T_a{a}"] = score(q, d["y"], d["h"])
    out["seg"] = time.time() - t0
    out["w_v2"] = w
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cortes", nargs="+", default=CUTS)
    ap.add_argument("--sin_estaticas", action="store_true")
    a = ap.parse_args()
    D = {c: load_cut(c) for c in CUTS}
    for tgt in a.cortes:
        train_cuts = [c for c in CUTS if c != tgt] if tgt != "jun16" else ["may16", "jun01"]
        r = run(tgt, train_cuts, D, not a.sin_estaticas)
        print(f"[{tgt} ← {'+'.join(train_cuts)} | {'sin' if a.sin_estaticas else 'con'} estáticas | w_v2 {np.round(r['w_v2'], 2)} | {r['seg']:.0f}s]")
        print(f"   base   {r['base']:.5f}  RMSE {np.round(r['rmse_base'], 3)}")
        for al in (0.5, 1.0):
            print(f"   α={al}  {r[f'a{al}']:.5f} (Δ {r[f'a{al}'] - r['base']:+.5f})  RMSE {np.round(r[f'rmse_a{al}'], 3)}"
                  f" | solo T: {r[f'T_a{al}']:.5f} (Δ {r[f'T_a{al}'] - r['base']:+.5f})", flush=True)


if __name__ == "__main__":
    main()
