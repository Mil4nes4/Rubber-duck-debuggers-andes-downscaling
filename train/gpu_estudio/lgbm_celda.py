"""Miembro LightGBM por celda (una familia distinta para la mezcla, no stacking).

Fila = (hora, celda). Objetivo = WRF − GFS interpolado en t, un modelo por variable.
Rasgos: GFS local de las 4 variables en t, t−1, t−2, t+1, t+2, t+3, t+6 (el GFS es pronóstico),
gradientes en t, 10 componentes PCA del campo en t, hora UTC, terreno (DEM, DEM − media 9×9,
lat, lon) y climatología horaria WRF y GFS por celda calculadas solo con las horas de ajuste.
Ajuste con todas las horas anteriores al tramo (submuestreo aleatorio de filas), sin parada temprana.
Guarda results/lgbm_celda/<tramo>_<etiqueta>.pt con el formato de ridge_lambda.
Uso: python lgbm_celda.py --cortes abr30_calibracion
"""
import argparse
import time

import lightgbm as lgb
import numpy as np
import torch
import torch.nn.functional as F

import ridge
import ridge_futuro as rf
import starter
import unet_residual as u

ROOT = starter.RESULTS.parent / "lgbm_celda"
AHEAD = (1, 2, 3, 6)
PARAMS = {"objective": "l2", "learning_rate": 0.05, "num_leaves": 255, "min_data_in_leaf": 200,
          "feature_fraction": 0.8, "bagging_fraction": 0.8, "bagging_freq": 1, "lambda_l2": 1.0,
          "num_threads": 4, "verbose": -1, "seed": 0}


def static_features(data):
    dem = data.grid["dem"]
    smooth = F.avg_pool2d(F.pad(dem[None, None], (4,) * 4, mode="replicate"), 9, 1)[0, 0]
    lat, lon = torch.meshgrid(data.grid["wrf_lats"], data.grid["wrf_lons"], indexing="ij")
    return torch.stack([dem, dem - smooth, lat, lon], -1).reshape(-1, 4).numpy()


def hourly(values, hours, rows):
    """(24, celdas, 4) media por hora UTC sobre rows."""
    out = torch.zeros(24, values.shape[1], values.shape[2])
    hrs = hours.numpy()
    for h in range(24):
        sel = rows[hrs[rows] == h]
        out[h] = values[sel].mean(0)
    return out


def matrix(data, rows, pcs, clim_y, clim_g, stat):
    n, cells = len(rows), data.y.shape[1]
    p = data.prepared
    hours = data.hours[rows]
    parts = [p["local"][data.lags[rows, c]] for c in range(data.lags.shape[1])]     # 7 × (n, celdas, 4)
    parts += [p["gy"][rows], p["gx"][rows]]
    parts += [clim_y[hours], clim_g[hours], p["local"][rows] - clim_g[hours]]
    x = torch.cat(parts, -1).numpy()
    extra = np.concatenate([
        np.broadcast_to(pcs[rows][:, None, :], (n, cells, pcs.shape[1])),
        np.broadcast_to(hours.numpy()[:, None, None].astype(np.float32), (n, cells, 1)),
        np.broadcast_to(stat[None], (n, cells, stat.shape[1]))], -1)
    return np.concatenate([x, extra], -1).reshape(n * cells, -1).astype(np.float32)


def run(data, cut, frac, rounds, tag):
    path = ROOT / f"{cut}_{tag}.pt"
    if path.exists():
        return starter.read(path)
    ROOT.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    pca = ridge.fit_pca(data.prepared["field"][train])
    pcs = ridge.project(data.prepared["field"], pca)[:, -10:].numpy()   # ejes de mayor varianza al final
    clim_y = hourly(data.y, data.hours, train)
    clim_g = hourly(data.prepared["local"], data.hours, train)
    stat = static_features(data)
    rng = np.random.RandomState(0)
    xs, rs = [], []
    for s in range(0, len(train), 150):
        chunk = train[s:s + 150]
        x = matrix(data, chunk, pcs, clim_y, clim_g, stat)
        keep = rng.rand(len(x)) < frac
        xs.append(x[keep])
        rs.append((data.y[chunk] - data.prepared["local"][chunk]).reshape(-1, 4).numpy()[keep])
    xtr, resid = np.concatenate(xs), np.concatenate(rs)
    del xs, rs
    xva = matrix(data, val, pcs, clim_y, clim_g, stat)
    local_val = data.prepared["local"][val].reshape(-1, 4).numpy()
    pred = np.zeros_like(local_val)
    for v in range(4):
        start = time.monotonic()
        booster = lgb.train(PARAMS, lgb.Dataset(xtr, resid[:, v], free_raw_data=False), num_boost_round=rounds)
        pred[:, v] = local_val[:, v] + booster.predict(xva, num_threads=4)
        print(f"  {cut} var{v} filas={len(xtr)} {time.monotonic() - start:.0f}s", flush=True)
    p = torch.from_numpy(pred).reshape(len(val), 70, 35, 4).clone()
    p[..., 0].clamp_(0, 100)
    result = {"indices": torch.from_numpy(val), "normal": p, "rasgos": xtr.shape[1],
              "frac": frac, "rondas": rounds, "params": PARAMS}
    starter.save(result, path)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--frac", type=float, default=0.12)
    parser.add_argument("--rondas", type=int, default=600)
    parser.add_argument("--etiqueta", default="v1")
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, AHEAD)
    for cut in args.cortes:
        r = run(data, cut, args.frac, args.rondas, args.etiqueta)
        rows = r["indices"].numpy()
        target = data.y[rows].reshape(len(rows), 70, 35, 4)
        base = starter.read(starter.RESULTS.parent / "ridge_lambda" / f"{cut}_0.05.pt")
        m0 = starter.measures(base["normal"], target, data.hours[rows])["cada3h"]
        m1 = starter.measures(r["normal"], target, data.hours[rows])["cada3h"]
        print(f"{cut} ridge05={m0['score']:.4f} lgbm_{args.etiqueta}={m1['score']:.4f} "
              f"RMSE={np.round([m1[k] for k in ('RH', 'T', 'U', 'V')], 3) if 'RH' in m1 else ''}", flush=True)


if __name__ == "__main__":
    main()
