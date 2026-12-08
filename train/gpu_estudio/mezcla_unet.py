"""Mezcla U-Net residual, CNN previas y ridge con pesos elegidos antes de los tres cortes.

Los pesos (uno por fuente y variable, no negativos, suman 1) se calculan en el
tramo 30 abr - 15 may y quedan fijos para may16, jun01 y jun16.
"""
import argparse

import numpy as np
import torch

import ridge
import starter
import unet_residual as u

RES = starter.RESULTS.parent
PREVIAS = {"hora_peso": 0.275, "peso_mayjun": 0.275, "residuo_gfs_hora_peso": 0.20}
REFERENCIA = 0.486357


def load(name, cut, seed):
    return starter.read(RES / "ablaciones" / name / f"{cut}_{seed}" / "predicciones.pt")


def linear(cut, kind):
    if kind == "ridge05":
        r = starter.read(RES / "ridge_lambda" / f"{cut}_0.05.pt")
        idx = r["indices"]
    else:
        r = starter.read(RES / cut / "lineal_validacion.pt")
        idx = r["validation"]
    out = {}
    for k in ("normal", "desfase"):
        p = r[k].reshape(len(idx), 70, 35, 4).clone()
        p[..., 0].clamp_(0, 100)
        out[k] = p
    return idx, out


def sources(members, cut, seed):
    """Devuelve índices, horas y fuentes apiladas: escenario -> (fuentes, n, 70, 35, 4)."""
    idx, lin = linear(cut, "ridge05")
    stacks, hours = {"normal": [], "desfase": []}, None
    for name in (*members, *PREVIAS):
        item = load(name, cut, seed)
        if not torch.equal(item["indices"], idx):
            raise RuntimeError(f"Índices desalineados: {name} {cut}_{seed}")
        hours = item["horas"]
        for k in stacks:
            stacks[k].append(item[k])
    for k in stacks:
        stacks[k] = torch.stack([*stacks[k], lin[k]])
    return idx, hours, stacks


def simplex(gram, steps=4000):
    """min w'Gw con w >= 0 y suma 1, por descenso exponenciado."""
    w = torch.full((len(gram),), 1 / len(gram), dtype=torch.float64)
    eta = 1.0 / gram.abs().max()
    for _ in range(steps):
        w = w * torch.exp(-eta * 2 * gram @ w)
        w = w / w.sum()
    return w


def fit_weights(data, members):
    grams = torch.zeros(4, len(members) + 4, len(members) + 4, dtype=torch.float64)
    for seed in starter.SEEDS:
        idx, hours, st = sources(members, u.INNER, seed)
        keep = hours % 3 == 0
        err = (st["normal"] - torch.as_tensor(data.y[idx.numpy()]).float())[:, keep]
        for v in range(4):
            e = err[..., v].flatten(1).double()
            grams[v] += e @ e.T / e.shape[1] / len(starter.SEEDS)
    joint = sum(grams[v] / ridge.REF[v].double() ** 2 for v in range(4))
    return {"por_variable": torch.stack([simplex(g / g.mean()) for g in grams], 1).float(),
            "comun": simplex(joint / joint.mean())[:, None].expand(-1, 4).float()}


def blend(stack, weights):
    return (stack * weights[:, None, None, None, :]).sum(0)


def measure(p, target, hours):
    return starter.measures(p, target, hours)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--miembros", nargs="+", default=["ures_w80", "ures_dia", "ures_w48"])
    parser.add_argument("--nombre", default="unet_residual")
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = starter.Data(starter.DATA)
    names = [*args.miembros, *PREVIAS, "ridge05"]
    weights = fit_weights(data, args.miembros)
    out = {"fuentes": names, "tramo_pesos": u.INNER_RANGE, "variables": ["RH", "T", "U", "V"],
           "pesos": {k: w.tolist() for k, w in weights.items()}, "resultados": {}}
    print("pesos por variable (RH T U V)")
    for n, row in zip(names, weights["por_variable"]):
        print(f"  {n:24s}", np.round(row.numpy(), 3))
    table = {}
    for cut in ridge.CUTS:
        accum = {}
        for seed in starter.SEEDS:
            idx, hours, st = sources(args.miembros, cut, seed)
            target = torch.as_tensor(data.y[idx.numpy()]).float()
            _, old = linear(cut, "ridge01")
            for k in ("normal", "desfase"):
                base = {"referencia": sum(w * load(n, cut, seed)[k] for n, w in PREVIAS.items()) + 0.25 * old[k]}
                for m, w in weights.items():
                    base[m] = blend(st[k], w)
                for i, n in enumerate(args.miembros):
                    base[n] = st[k][i]
                base["ridge05"] = st[k][-1]
                for m, p in base.items():
                    table.setdefault(m, {}).setdefault(k, {})[f"{cut}_{seed}"] = measure(p, target, hours)
                    key = (m, k)
                    accum[key] = accum.get(key, 0) + p / len(starter.SEEDS)
        for (m, k), p in accum.items():
            table[m][k][f"{cut}_prom3"] = measure(p, target, hours)
    for m, scen in table.items():
        line = {}
        for k, runs in scen.items():
            per_seed = [np.mean([runs[f"{c}_{s}"]["cada3h"]["score"] for c in ridge.CUTS]) for s in starter.SEEDS]
            line[k] = {"por_semilla": [float(v) for v in per_seed], "media": float(np.mean(per_seed)),
                       "de": float(np.std(per_seed, ddof=1)),
                       "prom3_semillas": float(np.mean([runs[f"{c}_prom3"]["cada3h"]["score"] for c in ridge.CUTS])),
                       "prom3_por_corte": {c: runs[f"{c}_prom3"]["cada3h"]["score"] for c in ridge.CUTS},
                       "rmse_prom3": {v: float(np.mean([runs[f"{c}_prom3"]["cada3h"][v] for c in ridge.CUTS]))
                                      for v in ("RH", "T", "U", "V")}}
        out["resultados"][m] = line
        n, d = line["normal"], line["desfase"]
        print(f"{m:24s} media={n['media']:.6f} DE={n['de']:.6f} semillas={np.round(n['por_semilla'], 4)} "
              f"prom3={n['prom3_semillas']:.4f} desfase={d['media']:.4f} "
              f"{ {k: round(v, 3) for k, v in n['rmse_prom3'].items()} }")
    ref = out["resultados"]["referencia"]["normal"]["media"]
    print(f"referencia reproducida {ref:.6f} (esperado {REFERENCIA})")
    if abs(ref - REFERENCIA) > 5e-6:
        raise RuntimeError("La referencia no se reproduce")
    folder = RES / "ensambles" / args.nombre
    folder.mkdir(parents=True, exist_ok=True)
    starter.write_json(out, folder / "resumen.json")


if __name__ == "__main__":
    main()
