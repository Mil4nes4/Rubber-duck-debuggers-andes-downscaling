"""Ridge por celda con GFS futuro y peso por recencia exponencial (vida media en días).

Propuesta del equipo: en el ridge f1_2_3_6 la recencia de 30 días mejora en los cortes de junio.
Aquí se implementa como mínimos cuadrados ponderados (misma estructura que ridge.fit_cell_ridge) y se
guardan las predicciones por tramo para medir el efecto dentro de la mezcla.
Guarda results/ridge_futuro/<tramo>_f1_2_3_6_r<vida>.pt. Uso: python ridge_recencia.py --vida 30
"""
import argparse
import datetime as dt

import numpy as np
import torch

import ridge
import ridge_futuro as rf
import starter
import unet_residual as u

FUTUROS = [1, 2, 3, 6]


def recency(times, rows, half_life):
    end = dt.datetime.strptime(max(times[rows]), "%Y%m%d%H")
    age = np.array([(end - dt.datetime.strptime(t, "%Y%m%d%H")).total_seconds() / 86400 for t in times[rows]])
    w = np.power(0.5, age / half_life)
    return torch.from_numpy((w / w.mean()).astype(np.float32))


def fit_cell_ridge(shared, local, target, hours, w):
    """Como ridge.fit_cell_ridge, con pesos por fila w (media 1)."""
    cells, n, width = shared.shape
    wr = w[None, :, None]
    root = wr.sqrt()
    mean = (shared * wr).sum(1, keepdim=True) / n
    sd = (((shared - mean) ** 2 * wr).sum(1, keepdim=True) / n).sqrt() + 1e-6
    z = (shared - mean) / sd
    z = torch.cat([torch.ones_like(z[..., :1]), z], dim=-1)
    target_mean = (target * wr).sum(1, keepdim=True) / n
    target = target - target_mean
    local_mean = (local * wr).sum(1, keepdim=True) / n
    local = local - local_mean
    zw, tw = z * root, target * root
    gram = zw.mT @ zw
    gram[:, 1:, 1:].diagonal(dim1=-2, dim2=-1).add_(ridge.LAM * n)
    rhs = zw.mT @ tw
    blocks = []
    hourly_sd = local.new_ones((cells, 24, 5))
    for hour in range(24):
        selected = hours == hour
        if not selected.any():
            blocks.append(None)
            continue
        x = local[:, selected]
        x = torch.cat([torch.ones_like(x[..., :1]), x], dim=-1)
        ws = wr[:, selected]
        scale = ((x.square() * ws).sum(1) / n - ((x * ws).sum(1) / n).square()).clamp_min(0).sqrt() + 1e-6
        hourly_sd[:, hour] = scale
        x = x / scale[:, None]
        xw = x * ws.sqrt()
        cross = xw.mT @ zw[:, selected]
        system = xw.mT @ xw
        system.diagonal(dim1=-2, dim2=-1).add_(ridge.LAM * n)
        hour_rhs = xw.mT @ tw[:, selected]
        solution = torch.linalg.solve(system, torch.cat([cross, hour_rhs], dim=-1))
        effect, direct = solution.split([width + 1, 4], dim=-1)
        gram -= cross.mT @ effect
        rhs -= cross.mT @ direct
        blocks.append((effect, direct))
    beta = torch.linalg.solve(gram, rhs)
    hourly = local.new_zeros((cells, 24, 5, 4))
    for hour, block in enumerate(blocks):
        if block is not None:
            effect, direct = block
            hourly[:, hour] = direct - effect @ beta
    return {"mean": mean, "sd": sd, "local_mean": local_mean, "hourly_sd": hourly_sd,
            "intercept": target_mean + beta[:, :1], "beta": beta[:, 1:], "hourly": hourly}


def fit(data, rows, half_life):
    w = recency(data.times, rows, half_life)
    pca = ridge.fit_pca(data.prepared["field"][rows])
    projection = ridge.project(data.prepared["field"], pca)
    fitted = []
    for start in range(0, data.y.shape[1], 64):
        cells = slice(start, start + 64)
        shared = ridge.features(data, data.prepared, rows, cells, projection)
        local = shared[..., :4]
        target = data.y[rows, cells].transpose(0, 1) - local
        fitted.append(fit_cell_ridge(shared, local, target, data.hours[rows], w))
    return {"pca": pca, "ridge": {key: torch.cat([item[key] for item in fitted]) for key in fitted[0]},
            "lambda": ridge.LAM, "vida_media": half_life}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--vida", type=float, default=30)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    args = parser.parse_args()
    torch.set_num_threads(6)
    ridge.LAM = 0.05
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, FUTUROS)
    plain = starter.Data(starter.DATA)
    for cut in args.cortes:
        path = rf.ROOT / f"{cut}_f1_2_3_6_r{args.vida:g}.pt"
        train, val = u.split(plain, cut)
        if not path.exists():
            model = fit(data, train, args.vida)
            p = ridge.predict(data, model, val).reshape(len(val), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
            starter.save({"indices": torch.from_numpy(val), "normal": p, "desfase": p, "futuros": FUTUROS}, path)
        new = starter.read(path)["normal"]
        old = starter.read(rf.ROOT / f"{cut}_f1_2_3_6.pt")["normal"].reshape(len(val), 70, 35, 4)
        y = torch.as_tensor(plain.y[val]).float()
        hours = torch.from_numpy(plain.hours[val])
        a = starter.measures(old, y, hours)["cada3h"]["score"]
        b = starter.measures(new, y, hours)["cada3h"]["score"]
        print(f"{cut}: ridge sin peso {a:.4f} | recencia {args.vida:g} d {b:.4f} ({b - a:+.4f})", flush=True)


if __name__ == "__main__":
    main()
