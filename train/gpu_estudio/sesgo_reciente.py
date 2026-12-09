"""Corrección de sesgo reciente: sesgo por celda y hora de cada fuente en sus últimas 2 semanas de ajuste.

Ningún modelo recibe la fecha, así que un sesgo lento (persistente durante semanas) queda en los residuos
de las últimas semanas de ajuste. Aquí se mide ese sesgo dentro de la muestra (modelos ajustados hasta c,
evaluados en el tramo anterior a c) y se aplica como corrección al tramo siguiente (fuera de muestra).
No usa WRF del tramo evaluado.

Paso 1 (GPU): python sesgo_reciente.py --generar   -> results/adelanto_fuentes/<corte>_en_<tramo previo>.pt
Paso 2 (CPU): python sesgo_reciente.py             -> tabla de scores con y sin corrección
"""
import argparse
from functools import partial

import numpy as np
import torch

import adelanto_fuentes as af
import ridge
import starter
import unet_residual as u

PREVIO = {"may16": u.INNER, "jun01": "may16", "jun16": "jun01"}


def generate():
    import ajustar_unet as au
    import prueba_residuo_gfs
    import ridge_futuro as rf
    starter.VARIANTS.update(au.OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    data = starter.Data(starter.DATA)
    linear = ridge.Dataset(starter.DATA)
    linear.lags = rf.lag_table(linear.times, af.FUTUROS)
    ridge.LAM = 0.05
    for cut, window in PREVIO.items():
        path = af.ROOT / f"{cut}_en_{window}.pt"
        if path.exists():
            continue
        train = u.split(data, cut)[0]
        rows = u.split(data, window)[1]
        assert max(data.times[rows]) <= max(data.times[train])
        model = ridge.fit(linear, train)
        sources = []
        for name, seeds in af.UNETS.items():
            sources.append(sum(u.predict(starter.read(u.RESULTS / name / f"{cut}_{s}" / "modelo.pt"), data.x, data.times, rows)
                               for s in seeds) / len(seeds))
        for name in af.CNNS:
            sources.append(sum(af.cnn(data, name, cut, s, rows) for s in starter.SEEDS) / len(starter.SEEDS))
        p = ridge.predict(linear, model, rows).reshape(len(rows), 70, 35, 4).clone()
        p[..., 0].clamp_(0, 100)
        sources.append(p.float())
        st = torch.stack([s.float().cpu() for s in sources])
        starter.save({"indices": torch.from_numpy(rows), "horas": torch.from_numpy(data.hours[rows]),
                      "nombres": af.NOMBRES, "st": st}, path)
        y = torch.as_tensor(data.y[rows]).float()
        hours = torch.from_numpy(data.hours[rows])
        print(f"{cut} en {window} (dentro de muestra): " +
              " ".join(f"{n}={starter.measures(s, y, hours)['cada3h']['score']:.4f}" for n, s in zip(af.NOMBRES, st)), flush=True)


def evaluate():
    import analisis_adelanto as aa
    import mezcla_unet as mz
    import prueba_mas_semillas as ms
    import prueba_pesos_region as pr
    import prueba_stacking as ps
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    near = {}
    for w in af.ORDEN:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        near[w] = {"st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(), "hours": hours}
    table = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        weights = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN[:k]])     # origen móvil
        n = near[cut]
        inside = starter.read(af.ROOT / f"{cut}_en_{PREVIO[cut]}.pt")
        prev = near[PREVIO[cut]]
        err = inside["st"] - prev["y"]                                    # fuentes x horas x 70 x 35 x 4
        bias_src = torch.stack([torch.stack([e[prev["hours"] == h].mean(0) for h in range(24)]) for e in err])
        base = mz.blend(n["st"], weights)
        row = {"base": aa.score(base, n["y"], n["hours"])}
        full = mz.blend(bias_src.transpose(0, 1), weights) if False else (bias_src * weights[:, None, None, None, :]).sum(0)
        unet_only = (bias_src[:3] * weights[:3, None, None, None, :]).sum(0)
        for f in (0.25, 0.5, 0.75, 1.0):
            row[f"todas x{f}"] = aa.score(base - f * full[n["hours"]], n["y"], n["hours"])
        for f in (0.5, 1.0, 1.5):
            row[f"unet x{f}"] = aa.score(base - f * unet_only[n["hours"]], n["y"], n["hours"])
        truth = aa.cell_hour_bias(base - n["y"], n["hours"])
        row["corr"] = [round(float(np.corrcoef(full[..., v].flatten(), truth[..., v].flatten())[0, 1]), 2) for v in range(4)]
        table[cut] = row
        print(cut, {k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in row.items()}, flush=True)
    keys = [k for k in table["may16"] if k != "corr"]
    print("media de los 3 cortes:", {k: round(float(np.mean([table[c][k] for c in table])), 5) for k in keys})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true")
    args = parser.parse_args()
    torch.set_num_threads(4)
    generate() if args.generar else evaluate()
