"""Sesgo reciente por ajuste cruzado: estimación fuera de muestra del sesgo por celda y hora en las
últimas 2 semanas de ajuste, sin el sobreajuste del sesgo medido dentro de muestra.

Para cada corte c se ajusta ures_e45 dos veces: una sin los días pares y otra sin los impares de los
últimos 14 días anteriores a c. Cada ajuste predice los días que no vio. El sesgo medio por celda y hora
de esas predicciones se aplica como corrección a la mezcla en el tramo siguiente (fuera de muestra).
Solo usa WRF anterior a c.

Uso: python sesgo_cruzado.py --generar [--corte may16 ...]   (GPU)
     python sesgo_cruzado.py                                  (tabla de scores)
"""
import argparse
import datetime as dt

import numpy as np
import torch

import ridge
import starter
import unet_residual as u
import unet_variantes2 as v2

ROOT = starter.RESULTS.parent / "sesgo_cruzado"
DIAS = 14
NOMBRE = "ures_e45"


def folds(data, train):
    end = dt.datetime.strptime(max(data.times[train]), "%Y%m%d%H")
    age = np.array([(end - dt.datetime.strptime(t, "%Y%m%d%H")).days for t in data.times[train]])
    recent = age < DIAS
    return [train[recent & (age % 2 == k)] for k in (0, 1)]


def tag(seed):
    return f"{NOMBRE}_{seed}" + ("" if DIAS == 14 else f"_d{DIAS}")


def generate(cuts, seed):
    data = starter.Data(starter.DATA)
    ROOT.mkdir(parents=True, exist_ok=True)
    for cut in cuts:
        path = ROOT / f"{cut}_{tag(seed)}.pt"
        if path.exists():
            continue
        train = np.arange(len(data.times)) if cut == "todo" else u.split(data, cut)[0]
        idx, preds = [], []
        for k, held in enumerate(folds(data, train)):
            folder = ROOT / f"{cut}_{tag(seed)}_pliegue{k}"
            folder.mkdir(parents=True, exist_ok=True)
            ck = v2.fit(data, np.setdiff1d(train, held), seed, u.VARIANTES[NOMBRE], folder)
            preds.append(u.predict(ck, data.x, data.times, held))
            idx.append(held)
        idx, pred = np.concatenate(idx), torch.cat(preds)
        hours = torch.from_numpy(data.hours[idx])
        y = torch.as_tensor(data.y[idx]).float()
        bias = torch.stack([(pred - y)[hours == h].mean(0) for h in range(24)])
        starter.save({"indices": torch.from_numpy(idx), "pred": pred, "sesgo": bias}, path)
        print(f"{cut}: ajuste cruzado en {len(idx)} horas, score fuera de muestra "
              f"{starter.measures(pred, y, hours)['cada3h']['score']:.4f}", flush=True)


def evaluate(seed):
    import adelanto_fuentes as af
    import analisis_adelanto as aa
    import mezcla_unet as mz
    import prueba_mas_semillas as ms
    import prueba_pesos_region as pr
    import prueba_stacking as ps
    import sesgo_reciente as sr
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
        path = ROOT / f"{cut}_{tag(seed)}.pt"
        if not path.exists():
            continue
        weights = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN[:k]])
        n = near[cut]
        base = mz.blend(n["st"], weights)
        cross = starter.read(path)["sesgo"]
        prev = near[sr.PREVIO[cut]]
        inside = starter.read(af.ROOT / f"{cut}_en_{sr.PREVIO[cut]}.pt")
        err = inside["st"] - prev["y"]
        ins = torch.stack([torch.stack([e[prev["hours"] == h].mean(0) for h in range(24)]) for e in err])
        ins = (ins * weights[:, None, None, None, :]).sum(0)
        truth = aa.cell_hour_bias(base - n["y"], n["hours"])
        row = {"base": aa.score(base, n["y"], n["hours"])}
        for f in (0.15, 0.25, 0.35, 0.5):
            row[f"cruzado x{f}"] = aa.score(base - f * cross[n["hours"]], n["y"], n["hours"])
        row["dentro x0.4"] = aa.score(base - 0.4 * ins[n["hours"]], n["y"], n["hours"])
        for f in (0.15, 0.25):
            row[f"cruzado x{f} + dentro x0.25"] = aa.score(base - (f * cross + 0.25 * ins)[n["hours"]], n["y"], n["hours"])
        row["corr cruzado"] = [round(float(np.corrcoef(cross[..., v].flatten(), truth[..., v].flatten())[0, 1]), 2) for v in range(4)]
        row["corr dentro"] = [round(float(np.corrcoef(ins[..., v].flatten(), truth[..., v].flatten())[0, 1]), 2) for v in range(4)]
        table[cut] = row
        print(cut, {k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in row.items()}, flush=True)
    if table:
        keys = [k for k in next(iter(table.values())) if not k.startswith("corr")]
        print("media:", {k: round(float(np.mean([table[c][k] for c in table])), 5) for k in keys})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true")
    parser.add_argument("--corte", nargs="+", default=list(ridge.CUTS))
    parser.add_argument("--semilla", type=int, default=0)
    parser.add_argument("--dias", type=int, default=14, help="días finales del ajuste que se reparten en dos pliegues")
    args = parser.parse_args()
    DIAS = args.dias
    torch.set_num_threads(4)
    generate(args.corte, args.semilla) if args.generar else evaluate(args.semilla)
