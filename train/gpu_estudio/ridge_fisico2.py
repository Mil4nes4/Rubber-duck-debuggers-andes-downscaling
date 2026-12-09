"""Ridge físico de Piero + grupos nuevos (solo GFS):
  tend_vrh : tendencias de U, V y RH: X(t)−X(t−3) y X(t+3)−X(t) (aceleración del viento, cambio de humedad)
  vortdiv  : vorticidad y divergencia del viento GFS (malla 0,25°, interpolada a la malla WRF)
Mismos tramos y partición que ridge_fisico_mezcla.py. λ con --lam (elegir en abr30).
Uso: python ridge_fisico2.py --grupos tend_vrh vortdiv --tag f1_2_3_6_fis2 [--lam 0.05] [--cortes ...]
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


def nuevas(data, grupos):
    loc = data.prepared["local"].float()
    cols = []
    if "tend_vrh" in grupos:
        m3, p3 = rp.lag_col(data.times, -3), rp.lag_col(data.times, 3)
        for k in (0, 2, 3):
            v = loc[..., k]
            cols += [v - v[m3], v[p3] - v]
    if "vortdiv" in grupos:
        x = data.x.double().numpy() if torch.is_tensor(data.x) else np.asarray(data.x, np.float64)
        gl, go = data.grid["gfs_lats"].double().numpy(), data.grid["gfs_lons"].double().numpy()
        dy = (gl[1] - gl[0]) * 111_000.0
        dx = (go[1] - go[0]) * 111_000.0 * np.cos(np.deg2rad(gl.mean()))
        uu, vv = x[..., 2], x[..., 3]
        vort = np.gradient(vv, dx, axis=2) - np.gradient(uu, dy, axis=1)
        div = np.gradient(uu, dx, axis=2) + np.gradient(vv, dy, axis=1)
        g = ridge.interpolate(torch.from_numpy(np.stack([vort, div], -1) * 1e5).float(), data.grid["interpolation"])
        cols += [g[..., 0], g[..., 1]]
    return torch.stack(cols, -1) if cols else data.prepared["local"].float()[..., :0]


def build(data, grupos):
    return torch.cat([rp.build_extra(data, rfm.GRUPOS), nuevas(data, grupos)], -1).contiguous()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--grupos", nargs="*", default=["tend_vrh", "vortdiv"])
    parser.add_argument("--tag", default="f1_2_3_6_fis2")
    parser.add_argument("--lam", type=float, default=0.05)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = ridge.Dataset(starter.DATA)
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
        r0 = np.array([m0["rmse"][v] for v in ("RH", "T", "U", "V")]) if isinstance(m0.get("rmse"), dict) else None
        print(f"{cut} fisico={m0['score']:.5f} {args.tag}={m1['score']:.5f} dif={m1['score'] - m0['score']:+.5f}", flush=True)
