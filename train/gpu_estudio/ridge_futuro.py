"""Ridge por celda (λ=0,05) con GFS de horas posteriores además de t, t-1, t-2.

Solo cambia las columnas de rezago: (t, t-1, t-2) -> (t, t-1, t-2, t+k...). Si t+k no existe
se usa la hora disponible más cercana a t por arriba. No usa datos WRF fuera del ajuste.
Guarda predicciones como ridge_lambda: results/ridge_futuro/<tramo>_<etiqueta>.pt
Uso: python ridge_futuro.py --futuros 1 3
"""
import argparse
import datetime as dt

import numpy as np
import torch

import ridge
import starter
import unet_residual as u

ROOT = starter.RESULTS.parent / "ridge_futuro"
LAM = 0.05
PCA_COLS = []   # columnas de data.lags cuyo campo completo también se proyecta con la PCA


def lag_table(times, ahead):
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    first = [where.get(d - dt.timedelta(hours=1), i) for i, d in enumerate(dates)]
    second = [where.get(d - dt.timedelta(hours=2), first[i]) for i, d in enumerate(dates)]
    cols = [np.arange(len(dates)), first, second]
    for k in ahead:
        col = []
        for d in dates:
            h = k
            while d + dt.timedelta(hours=h) not in where:
                h -= 1
            col.append(where[d + dt.timedelta(hours=h)])
        cols.append(col)
    return torch.tensor(np.column_stack(cols))


def features(data, p, rows, cells, projection):
    local = p["local"][:, cells]
    history = [local[data.lags[rows, i]].transpose(0, 1) for i in range(data.lags.shape[1])]
    gy = p["gy"][rows, cells].transpose(0, 1)
    gx = p["gx"][rows, cells].transpose(0, 1)
    shared = [projection[rows]] + [projection[data.lags[rows, c]] for c in PCA_COLS]
    shared = torch.cat(shared, -1)
    return torch.cat([*history, gy, gx, shared.expand(len(history[0]), -1, -1)], -1)


ridge.features = features   # idéntica a la original cuando data.lags tiene 3 columnas


def tag(ahead):
    t = "f" + "_".join(str(k) for k in ahead)
    if PCA_COLS:
        t += "_p" + "".join(str(c) for c in PCA_COLS)
    return t if LAM == 0.05 else f"{t}_l{LAM}"


def predictions(data, cut, ahead):
    path = ROOT / f"{cut}_{tag(ahead)}.pt"
    if path.exists():
        return starter.read(path)
    ROOT.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    old, ridge.LAM = ridge.LAM, LAM
    try:
        model = ridge.fit(data, train)
        result = {"indices": torch.from_numpy(val), "futuros": list(ahead)}
        for name, prepared in (("normal", None), ("desfase", ridge.shifted(data, val))):
            p = ridge.predict(data, model, val, prepared).reshape(len(val), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
            result[name] = p
    finally:
        ridge.LAM = old
    starter.save(result, path)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--futuros", nargs="+", type=int, required=True)
    parser.add_argument("--pca_cols", nargs="*", type=int, default=[])
    parser.add_argument("--lam", type=float, default=0.05)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    args = parser.parse_args()
    global LAM
    LAM = args.lam
    PCA_COLS.extend(args.pca_cols)
    torch.set_num_threads(4)
    data = ridge.Dataset(starter.DATA)
    data.lags = lag_table(data.times, args.futuros)
    for cut in args.cortes:
        r = predictions(data, cut, args.futuros)
        base = starter.read(starter.RESULTS.parent / "ridge_lambda" / f"{cut}_0.05.pt")
        rows = r["indices"].numpy()
        assert np.array_equal(rows, base["indices"].numpy())
        target = data.y[rows].reshape(len(rows), 70, 35, 4)
        m0 = starter.measures(base["normal"], target, data.hours[rows])["cada3h"]
        m1 = starter.measures(r["normal"], target, data.hours[rows])["cada3h"]
        print(f"{cut} ridge05={m0['score']:.4f} {tag(args.futuros)}={m1['score']:.4f} "
              f"dif={m1['score'] - m0['score']:+.4f}", flush=True)


if __name__ == "__main__":
    main()
