"""Ajuste final de la mejor receta medida y escritura del CSV de competencia.

- Miembros U-Net y semillas por miembro configurables (--unet ures_w80=0,37,73,11,23,5 ...).
- CNN previas (hora_peso, peso_mayjun, residuo_gfs_hora_peso) con semillas 0/37/73 y ridge λ=0,05.
- Pesos por variable ('mov'): simplex sobre las predicciones fuera de muestra de los 4 tramos
  (abr30, may16, jun01, jun16), con las mismas fuentes promediadas por semilla que en validación.
- Cada modelo se ajusta con todo train.npz. Reutiliza checkpoints de results/ajuste_exploracion/unet_residual
  si existen (mismas recetas y semillas); los nuevos van a results/ajuste_exploracion/<nombre>/.
"""
import argparse
from functools import partial
import json
import time

import numpy as np
import pandas as pd
import torch

import unet_residual as u
ORIGINAL_FIT = u.fit
import unet_variantes2 as v2   # noqa: E402  (registra variantes nuevas y sustituye u.fit)
import ajustar_unet as au      # noqa: E402
import mezcla_unet as mz       # noqa: E402
import prueba_mas_semillas as ms  # noqa: E402
import prueba_residuo_gfs      # noqa: E402
import prueba_stacking as ps   # noqa: E402
import prueba_mc_dropout as mc  # noqa: E402
import ridge                   # noqa: E402
import starter                 # noqa: E402

ORIGINALES = {"ures_w80", "ures_dia", "ures_w48", "ures_rmse", "ures_drop35", "ures_w112", "ures_tlejos", "ures_sinmix"}


def parse_members(items):
    out = {}
    for item in items:
        name, seeds = item.split("=")
        out[name] = [int(x) for x in seeds.split(",")]
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unet", nargs="+", required=True)
    parser.add_argument("--nombre", required=True)
    parser.add_argument("--ridge", default="", help="etiqueta de ridge_futuro (p. ej. f1_2_3_6); vacío = ridge05 original")
    parser.add_argument("--ridge_extra", nargs="*", default=[], help="solo validación: archivos extra de ridge_lambda/ridge_futuro como fuentes (p. ej. ridge_lambda:0.05)")
    parser.add_argument("--solo_pesos", action="store_true", help="calcula pesos y score de validación sin entrenar")
    args = parser.parse_args()
    torch.set_num_threads(6)
    members = parse_members(args.unet)
    ahead = []
    if args.ridge:
        import ridge_futuro as rf
        tokens = args.ridge[1:].split("_")
        ahead = [int(k) for k in tokens if k.isdigit()]
        ridge_lam = float(next((k[1:] for k in tokens if k.startswith("l")), 0.05))
        original_linear = mz.linear

        def linear(cut, kind):
            if kind != "ridge05":
                return original_linear(cut, kind)
            r = starter.read(rf.ROOT / f"{cut}_{args.ridge}.pt")
            out = {}
            for k in ("normal", "desfase"):
                q = r[k].reshape(len(r["indices"]), 70, 35, 4).clone()
                q[..., 0].clamp_(0, 100)
                out[k] = q
            return r["indices"], out
        mz.linear = linear
    ms.POR_MIEMBRO.update(members)
    names = [*members, *mz.PREVIAS, "ridge05"]
    if args.ridge_extra:
        assert args.solo_pesos, "--ridge_extra solo para validación"
        original_cut_sources = ms.cut_sources

        def cut_sources(cut, *a, **k):
            idx, hours, st = original_cut_sources(cut, *a, **k)
            extra = []
            for item in args.ridge_extra:
                folder, suffix = item.split(":")
                r = starter.read(mz.RES / folder / f"{cut}_{suffix}.pt")
                assert torch.equal(r["indices"], idx)
                q = r["normal"].reshape(len(idx), 70, 35, 4).clone()
                q[..., 0].clamp_(0, 100)
                extra.append(q)
            return idx, hours, torch.cat([st, torch.stack(extra)])
        ms.cut_sources = cut_sources
        names += args.ridge_extra
    data = starter.Data(starter.DATA)
    # Pesos con los 4 tramos fuera de muestra; además score de validación con origen móvil (comprobación)
    cache = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, sorted({s for v in members.values() for s in v}), unames=list(members))
        cache[w] = {"hours": hours, "st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float()}
    scores = []
    for k, cut in enumerate(ridge.CUTS, start=1):
        wk = ps.gram_weights([cache[w]["st"] - cache[w]["y"] for w in ps.WINDOWS[:k]])
        p = mz.blend(cache[cut]["st"], wk)
        p[..., 0].clamp_(0, 100)
        scores.append(starter.measures(p, cache[cut]["y"], cache[cut]["hours"])["cada3h"]["score"])
    weights = ps.gram_weights([cache[w]["st"] - cache[w]["y"] for w in ps.WINDOWS])
    del cache
    print("validación origen móvil:", np.round(scores, 5), f"media={np.mean(scores):.5f}")
    print("pesos finales (RH T U V):")
    for n, row in zip(names, weights):
        print(f"  {n:24s}", np.round(row.numpy(), 3))
    root = mz.RES / "ajuste_exploracion" / args.nombre
    root.mkdir(parents=True, exist_ok=True)
    meta = {"ridge": args.ridge or "ridge05", "miembros_unet": members, "fuentes": names, "pesos": weights.tolist(),
            "validacion_origen_movil": {"por_corte": dict(zip(ridge.CUTS, scores)), "media": float(np.mean(scores))}}
    if args.solo_pesos:
        starter.write_json(meta, root / "receta.json")
        return
    old = mz.RES / "ajuste_exploracion" / "unet_residual"
    rows = np.arange(len(data.times))
    with np.load(starter.DATA / "test.npz") as z:
        x, times = z["X"], z["times"].astype(str)
    every = np.arange(len(times))
    tdata = au.test_starter(data, x, times)
    starter.VARIANTS.update(au.OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    mixed = torch.zeros(len(times), 70, 35, 4)
    for i, name in enumerate(names):
        w = weights[i]
        if float(w.max()) < 1e-4:
            print(f"{name}: peso ~0, se omite")
            continue
        if name == "ridge05":
            linear_data = ridge.Dataset(starter.DATA)
            ridge.LAM = 0.05
            if ahead:
                ridge.LAM = ridge_lam
                linear_data.lags = rf.lag_table(linear_data.times, ahead)
                path = root / f"ridge_{args.ridge}.pt"
                if not path.exists():
                    starter.save(ridge.fit(linear_data, rows), path)
                model = starter.read(path)
            else:
                path = old / "ridge05.pt"
                model = starter.read(path) if path.exists() else ridge.fit(linear_data, rows)
            test = au.test_ridge(linear_data, x, times)
            if ahead:
                test.lags = rf.lag_table(times, ahead)
            test.y = torch.empty(0, linear_data.y.shape[1], 4)
            p = ridge.predict(test, model, every).reshape(len(times), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
        else:
            seeds = members.get(name, list(starter.SEEDS))
            base_name, passes = name, 0
            if "_mc" in name:
                base_name, passes = name.rsplit("_mc", 1)[0], int(name.rsplit("_mc", 1)[1])
            p = 0
            for seed in seeds:
                start = time.monotonic()
                path = old / f"{base_name}_{seed}" / "modelo.pt"
                if not path.exists():
                    path = root / f"{base_name}_{seed}" / "modelo.pt"
                if not path.exists():
                    path = mz.RES / "ajuste_exploracion" / "modelos_finales" / f"{base_name}_{seed}" / "modelo.pt"
                    folder = path.parent
                    folder.mkdir(parents=True, exist_ok=True)
                    path = folder / "modelo.pt"
                if base_name in u.VARIANTES:
                    if not path.exists():
                        fit = ORIGINAL_FIT if base_name in ORIGINALES else v2.fit
                        starter.save(fit(data, rows, seed, u.VARIANTES[base_name], path.parent), path)
                    if passes:
                        one = mc.predict_mc(starter.read(path), x, times, every, passes, seed)
                    else:
                        one = u.predict(starter.read(path), x, times, every)
                else:
                    if not path.exists():
                        starter.save(starter.fit(data, path.parent, rows, seed, lambda: None, name), path)
                    ck = starter.read(path)
                    stats = ck["normalizacion"]
                    model = starter.build(ck["grilla"], stats, ck["opciones"])
                    model.load_state_dict(ck["state_dict"])
                    # sin recorte individual: igual que sus predicciones de validación
                    one = starter.predict(model, tdata.inputs(stats, every, ck["opciones"]), stats)
                p = p + one / len(seeds)
                print(f"{name}_{seed} {time.monotonic() - start:.0f}s  ({path})", flush=True)
        mixed += p * w
    mixed[..., 0].clamp_(0, 100)
    if not mixed.isfinite().all():
        raise RuntimeError("Predicciones no finitas")
    sample = pd.read_csv(starter.DATA / "sample_submission.csv", dtype={"id": str})
    parts = sample["id"].str.split("_", expand=True)
    where = {t: i for i, t in enumerate(times)}
    t = parts[0].map(where)
    if t.isna().any():
        raise RuntimeError("Hay ids sin hora en test")
    picked = mixed.numpy()[t.astype(int).to_numpy(), parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()]
    sub = pd.DataFrame({"id": sample["id"]})
    for k, v in enumerate(("RH", "T", "U", "V")):
        sub[v] = picked[:, k].round(3)
    path = root / f"submission_{args.nombre}.csv"
    sub.to_csv(path, index=False)
    meta.update({"media_test": picked.mean(0).tolist(), "de_test": picked.std(0).tolist(), "csv": str(path)})
    starter.write_json(meta, root / "receta.json")
    print(path, sub.shape, picked.mean(0), picked.std(0))


if __name__ == "__main__":
    main()
