# Copia de tools/ridge_fisico.py de la rama model_piero (Piero), commit 9319330. Solo se usan build_extra y make_features.
"""Fase 03 — Piloto 4': ridge f1_2_3_6 (λ=0,05) + columnas físicas no lineales / no locales.

Compuerta A: el ridge físico debe superar al ridge f1_2_3_6 reproducido en may16, jun01 y jun16.
Grupos (ablación con --grupos):
  viento : |V|, U·V, U², V², forzamiento orográfico U·∂z/∂x + V·∂z/∂y
  tend   : T(t)−T(t−3), T(t+3)−T(t)
  brisa  : contraste T costa(<1000 m) − sierra(>3500 m) del GFS interpolado, y × cos/sin(2πh/24)
  q      : humedad específica GFS en la celda (columna adicional, RH se mantiene)
Guarda results_fases/ridge_<etiqueta>_<corte>.npz (pred (N,70,35,4), indices).
Uso: .venv/Scripts/python.exe tools/ridge_fisico.py [--grupos viento tend brisa q] [--base]
"""
import argparse
import sys
import time
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))
import ridge  # noqa: E402
import ridge_futuro as rf  # noqa: E402  (sustituye ridge.features por la versión con lags arbitrarios)

REF = np.array([25.360, 2.0652, 2.6776, 2.0876])
CUTS = ["may16", "jun01", "jun16"]
OUT = ROOT / "results_fases"
# (sin crear carpetas al importar)
ALL_GROUPS = ["viento", "tend", "brisa", "q"]


def lag_col(times, k):
    """Índice de t+k (k puede ser negativo); si falta, se acerca a t."""
    import datetime as dt
    dates = [dt.datetime.strptime(str(s), "%Y%m%d%H") for s in times]
    where = {d: i for i, d in enumerate(dates)}
    step = -1 if k > 0 else 1
    col = []
    for d in dates:
        h = k
        while d + dt.timedelta(hours=h) not in where:
            h += step
        col.append(where[d + dt.timedelta(hours=h)])
    return torch.tensor(col)


def build_extra(data, groups):
    loc = data.prepared["local"]  # (N, 2450, 4) GFS bilineal: RH, T, U, V
    rh, t, uu, vv = loc[..., 0], loc[..., 1], loc[..., 2], loc[..., 3]
    dem = data.grid["dem"].double().numpy()
    cols = []
    if "viento" in groups:
        dy = np.abs(np.diff(data.grid["wrf_lats"].numpy()).mean()) * 111_000
        dx = np.abs(np.diff(data.grid["wrf_lons"].numpy()).mean()) * 111_000 * np.cos(
            np.deg2rad(data.grid["wrf_lats"].numpy().mean()))
        gy, gx = np.gradient(dem, dy, dx)  # fila 0 = sur → gy = ∂z/∂norte
        gx = torch.from_numpy(gx.ravel()).float()[None]
        gy = torch.from_numpy(gy.ravel()).float()[None]
        cols += [torch.sqrt(uu ** 2 + vv ** 2), uu * vv, uu ** 2, vv ** 2, uu * gx + vv * gy]
    if "tend" in groups:
        m3, p3 = lag_col(data.times, -3), lag_col(data.times, 3)
        cols += [t - t[m3], t[p3] - t]
    if "brisa" in groups:
        flat = torch.from_numpy(dem.ravel())
        low, high = flat < 1000, flat > 3500
        c = (t[:, low].mean(1) - t[:, high].mean(1))[:, None].expand(-1, t.shape[1])
        ang = 2 * np.pi * data.hours.float() / 24
        cols += [c, c * torch.cos(ang)[:, None], c * torch.sin(ang)[:, None]]
    if "adveccion" in groups or "inversion" in groups:
        x = data.x.double().numpy() if torch.is_tensor(data.x) else np.asarray(data.x, np.float64)  # (N,17,13,4)
        gl, go = data.grid["gfs_lats"].double().numpy(), data.grid["gfs_lons"].double().numpy()
        dyg = (gl[1] - gl[0]) * 111_000.0
        dxg = (go[1] - go[0]) * 111_000.0 * np.cos(np.deg2rad(gl.mean()))
    if "adveccion" in groups:
        u_, v_ = x[..., 2], x[..., 3]
        f = []
        for k in (1, 0):  # T, RH
            ddx, ddy = np.gradient(x[..., k], dxg, axis=2), np.gradient(x[..., k], dyg, axis=1)
            f += [-(u_ * ddx + v_ * ddy) * 3600.0, np.hypot(ddx, ddy) * 1000.0]  # advección por hora, gradiente por km
        g = ridge.interpolate(torch.from_numpy(np.stack(f, -1)).float(), data.grid["interpolation"])
        cols += [g[..., i] for i in range(4)]
    if "inversion" in groups:
        day = np.array([str(s)[:8] for s in data.times])
        tm = x[..., 1].mean((1, 2))
        amp = np.zeros(len(day))
        for d in np.unique(day):
            amp[day == d] = tm[day == d].max() - tm[day == d].min()
        night = (data.hours.numpy() <= 12).astype(np.float64)
        # Δz = DEM WRF − proxy del DEM GFS (media del DEM WRF en la caja de 0,25° de cada nodo, bilineal)
        wl, wo = data.grid["wrf_lats"].numpy(), data.grid["wrf_lons"].numpy()
        LA, LO = np.meshgrid(wl, wo, indexing="ij")
        dg = np.full((len(gl), len(go)), np.nan)
        for i, la in enumerate(gl):
            for j, lo in enumerate(go):
                m = (np.abs(LA - la) <= 0.125) & (np.abs(LO - lo) <= 0.125)
                if m.sum() >= 4:
                    dg[i, j] = dem[m].mean()
        gi, gj = np.where(np.isfinite(dg))
        for i in range(len(gl)):
            for j in range(len(go)):
                if not np.isfinite(dg[i, j]):
                    k = np.argmin((gi - i) ** 2 + (gj - j) ** 2)
                    dg[i, j] = dg[gi[k], gj[k]]
        dzp = dem.ravel() - ridge.interpolate(torch.from_numpy(dg[None, :, :, None]).float(),
                                              data.grid["interpolation"])[0, :, 0].double().numpy()
        cols += [torch.from_numpy(np.outer(amp * night, dzp / 1000.0)).float()]
    if "q" in groups:
        p = 1013.25 * torch.exp(-torch.from_numpy(dem.ravel()).float() / 8000.0)[None]
        tc = t - 273.15
        e = rh / 100 * 6.112 * torch.exp(17.67 * tc / (tc + 243.5))
        cols += [1000 * 0.622 * e / (p - 0.378 * e)]
    return torch.stack(cols, -1).contiguous() if cols else None


def make_features(extra):
    def features(data, p, rows, cells, projection):
        base = rf.features(data, p, rows, cells, projection)
        if extra is None:
            return base
        return torch.cat([base, extra[rows][:, cells].transpose(0, 1)], -1)
    return features


def score(pred, y, hours):
    m = hours % 3 == 0
    r = np.sqrt(((pred[m] - y[m]) ** 2).mean((0, 1, 2)))
    return float(1 - (r / REF).mean()), r


def run(data, groups, tag):
    extra = build_extra(data, groups)
    ridge.features = make_features(extra)
    old, ridge.LAM = ridge.LAM, 0.05
    out = {}
    try:
        for cut in CUTS:
            f = OUT / f"ridge_{tag}_{cut}.npz"
            idx = torch.load(ROOT / f"{cut}.pt", weights_only=True)["indices"].numpy()
            if f.exists():
                p = np.load(f)["pred"].astype(np.float64)
            else:
                t0 = time.time()
                train = np.flatnonzero(data.times < ridge.CUTS[cut][0])
                assert max(data.times[train]) < min(data.times[idx])
                model = ridge.fit(data, train)
                p = ridge.predict(data, model, idx).reshape(len(idx), 70, 35, 4).numpy().astype(np.float64)
                p[..., 0] = np.clip(p[..., 0], 0, 100)
                np.savez_compressed(f, pred=p.astype(np.float32), indices=idx)
                print(f"   [{tag}] {cut} ajustado en {time.time() - t0:.0f}s", flush=True)
            y = data.y[idx].reshape(len(idx), 70, 35, 4).numpy().astype(np.float64)
            out[cut] = score(p, y, data.hours[idx].numpy())
    finally:
        ridge.LAM = old
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--grupos", nargs="*", default=ALL_GROUPS)
    ap.add_argument("--ablacion", action="store_true", help="además, quitar un grupo cada vez")
    a = ap.parse_args()
    torch.set_num_threads(8)
    data = ridge.Dataset(ROOT / "data")
    data.lags = rf.lag_table(list(data.times), [1, 2, 3, 6])

    configs = [("f1_2_3_6", [])] + [("fis_" + "_".join(a.grupos), a.grupos)]
    if a.ablacion:
        configs += [("fis_sin_" + g, [x for x in a.grupos if x != g]) for g in a.grupos]
        configs += [("fis_solo_" + g, [g]) for g in a.grupos]
    res = {}
    for tag, groups in configs:
        res[tag] = run(data, groups, tag)
        s = res[tag]
        print(f"{tag:28s} " + " ".join(f"{c} {s[c][0]:.5f}" for c in CUTS) +
              f" | media {np.mean([s[c][0] for c in CUTS]):.5f}", flush=True)
    base = res["f1_2_3_6"]
    print("\nΔ frente a f1_2_3_6 (may16 / jun01 / jun16 | media) y RMSE jun16:")
    for tag, s in res.items():
        d = [s[c][0] - base[c][0] for c in CUTS]
        ok = all(x > 0 for x in d)
        print(f"{tag:28s} {d[0]:+.5f} / {d[1]:+.5f} / {d[2]:+.5f} | {np.mean(d):+.5f}  "
              f"{'PASA' if ok else 'no pasa'} | RMSE jun16 {np.round(s['jun16'][1], 3)}")


if __name__ == "__main__":
    main()
