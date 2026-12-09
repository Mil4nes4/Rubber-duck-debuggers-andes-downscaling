"""U-Net con pesos de importancia hacia el periodo a predecir (corrección de desplazamiento de covariables).

Diagnóstico (#79-#85): los modelos pierden ~0,04 por cada 2 semanas de alejamiento y la recencia por fecha
no lo arregla. Aquí se pesa cada hora de ajuste por cuánto se parece su GFS al GFS del periodo objetivo:
un clasificador logístico (componentes principales del campo GFS) separa «ajuste» de «objetivo» y el peso
es la razón de probabilidades, recortada. Solo usa entradas GFS del periodo objetivo, nunca su WRF.

Se valida con adelanto: modelos ajustados hasta un corte c, pesados hacia un tramo posterior t, y se
compara con ures_e45 normal de c prediciendo t (results/adelanto/ures_e45/...).
Uso: python unet_peso_test.py --pares may16:jun01 jun01:jun16 may16:jun16 --semillas 0 37 73
"""
import argparse

import numpy as np
import torch

import diagnostico_adelanto as da
import starter
import unet_residual as u
import unet_variantes2 as v2

ROOT = starter.RESULTS.parent / "peso_test"
PCS, CLIP, L2 = 12, (0.25, 4.0), 1.0


def importance(x, train, target, pcs=PCS, clip=CLIP):
    """Pesos (len(train)) con media 1: razón de densidades objetivo/ajuste en el espacio de CP del GFS."""
    flat = torch.as_tensor(x).float().reshape(len(x), -1)
    mu, sd = flat[train].mean(0), flat[train].std(0) + 1e-6
    z = (flat - mu) / sd
    _, _, v = torch.pca_lowrank(z[train], q=pcs, center=True, niter=6)
    feats = z @ v
    feats = (feats - feats[train].mean(0)) / feats[train].std(0)
    a = torch.cat([feats[train], feats[target]]).double()
    label = torch.cat([torch.zeros(len(train)), torch.ones(len(target))]).double()
    w = torch.zeros(a.shape[1], dtype=torch.double, requires_grad=True)
    b = torch.zeros(1, dtype=torch.double, requires_grad=True)
    opt = torch.optim.LBFGS([w, b], max_iter=200)
    balance = torch.where(label > 0, len(train) / len(target), 1.0)     # clases equilibradas

    def closure():
        opt.zero_grad()
        loss = (torch.nn.functional.binary_cross_entropy_with_logits(a @ w + b, label, weight=balance)
                + L2 * (w ** 2).sum() / len(a))
        loss.backward()
        return loss

    opt.step(closure)
    with torch.no_grad():
        ratio = torch.exp(feats[train].double() @ w + b).float()        # p/(1-p) con clases equilibradas
    ratio = ratio / ratio.mean()
    ratio = ratio.clamp(*clip)
    return (ratio / ratio.mean()).numpy()


def fit_weighted(data, train, target, seed, opt, folder):
    weights = np.ones(len(data.times), np.float32)
    weights[train] = importance(data.x, train, target)
    original = v2.recency
    v2.recency = lambda times, o, last: original(times, o, last) * weights
    try:
        return v2.fit(data, train, seed, opt, folder), weights[train]
    finally:
        v2.recency = original


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pares", nargs="+", required=True, help="corte:tramo objetivo")
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73])
    parser.add_argument("--base", default="ures_e45")
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    opt = u.VARIANTES[args.base]
    for pair in args.pares:
        cut, window = pair.split(":")
        train, target = u.split(data, cut)[0], u.split(data, window)[1]
        assert max(data.times[train]) < min(data.times[target])
        preds = []
        for seed in args.semillas:
            folder = ROOT / f"{args.base}_{cut}_a_{window}_{seed}"
            path = folder / "predicciones.pt"
            if not path.exists():
                folder.mkdir(parents=True, exist_ok=True)
                ck, w = fit_weighted(data, train, target, seed, opt, folder)
                months = {m: round(float(w[np.char.startswith(data.times[train], m)].mean()), 2)
                          for m in ("202402", "202403", "202404", "202405", "202406") if np.char.startswith(data.times[train], m).any()}
                print(f"  pesos medios por mes {months}, tamaño efectivo {w.sum() ** 2 / (w ** 2).sum():.0f} de {len(w)}", flush=True)
                starter.save({"indices": torch.from_numpy(target), "normal": u.predict(ck, data.x, data.times, target)}, path)
            preds.append(starter.read(path)["normal"])
        y = torch.as_tensor(data.y[target]).float()
        hours = torch.from_numpy(data.hours[target])
        new = starter.measures(sum(preds) / len(preds), y, hours)["cada3h"]
        old = sum(da.lead(data, args.base, cut, window, s)["normal"] for s in args.semillas) / len(args.semillas)
        old = starter.measures(old, y, hours)["cada3h"]
        singles = [round(starter.measures(p, y, hours)["cada3h"]["score"], 4) for p in preds]
        olds = [round(starter.measures(da.lead(data, args.base, cut, window, s)["normal"], y, hours)["cada3h"]["score"], 4) for s in args.semillas]
        print(f"{args.base} hasta {cut} -> {window}: normal {old['score']:.4f} | con pesos hacia el tramo {new['score']:.4f} "
              f"({new['score'] - old['score']:+.4f}) | por semilla {olds} -> {singles}", flush=True)


if __name__ == "__main__":
    main()
