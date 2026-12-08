"""Stacking con origen móvil sobre las predicciones fuera de muestra.

Tramos contiguos: abr30_calibracion (30 abr-15 may), may16, jun01, jun16. Las
predicciones de cada tramo vienen de modelos ajustados solo con fechas anteriores
a ese tramo. Para evaluar un corte se usan únicamente los tramos anteriores:
  may16 <- abr30 ; jun01 <- abr30 + may16 ; jun16 <- abr30 + may16 + jun01.

Variantes (cada una cambia una sola cosa frente a la base):
  base       pesos por variable congelados (elegidos en abr30) -> receta actual
  pesos_mov  pesos por variable reajustados con todos los tramos anteriores
  lgbm       base + corrección LightGBM del residuo (por variable), ajustada en tramos anteriores
Las U-Net promedian las semillas indicadas (--semillas); CNN previas 0/37/73.
"""
import argparse
import json
import time

import lightgbm as lgb
import numpy as np
import torch

import mezcla_unet as mz
import prueba_mas_semillas as ms
import ridge
import starter
import unet_residual as u

WINDOWS = [u.INNER, *ridge.CUTS]
VARS = ("RH", "T", "U", "V")


def gram_weights(errs):
    """errs: lista de (fuentes, n, 70, 35, 4) -> pesos por variable (fuentes, 4)."""
    out = []
    for v in range(4):
        g = sum((e[..., v].flatten(1).double() @ e[..., v].flatten(1).double().T) for e in errs)
        n = sum(e[..., v][0].numel() for e in errs)
        g = g / n
        out.append(mz.simplex(g / g.mean()))
    return torch.stack(out, 1).float()


def features(st, blend, gfs, hours, ter):
    """Matriz (n*70*35, f) por variable: miembros de esa variable + contexto."""
    n = st.shape[1]
    cells = 70 * 35
    common = [blend.reshape(n * cells, 4), gfs.reshape(n * cells, 4),
              hours[:, None].expand(n, cells).reshape(-1, 1).float(),
              ter.reshape(len(ter), cells).T.repeat(n, 1),
              torch.arange(cells).repeat(n)[:, None].float()]
    spread = st.std(0).reshape(n * cells, 4)
    common = torch.cat([*common, spread], 1)
    per_var = []
    for v in range(4):
        per_var.append(torch.cat([st[..., v].reshape(len(st), -1).T, common], 1).numpy().astype(np.float32))
    return per_var


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    parser.add_argument("--arboles", type=int, default=300)
    parser.add_argument("--submuestra", type=int, default=2, help="usa 1 de cada k horas para ajustar lgbm")
    parser.add_argument("--nombre", default="stacking")
    args = parser.parse_args()
    torch.set_num_threads(8)
    data = starter.Data(starter.DATA)
    summary = json.loads((mz.RES / "ensambles" / "unet_residual" / "resumen.json").read_text(encoding="utf-8"))
    frozen = torch.tensor(summary["pesos"]["por_variable"])
    ter = u.terrain(data.grid["dem"].float())
    grid = data.grid["interpolation"]
    cache = {}
    for w in WINDOWS:
        idx, hours, st = ms.cut_sources(w, args.semillas)
        target = torch.as_tensor(data.y[idx.numpy()]).float()
        gfs = u.interpolated(torch.as_tensor(data.x[idx.numpy()]).float(), grid)
        cache[w] = {"idx": idx, "hours": hours, "st": st, "y": target, "gfs": gfs}
    results = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        prior = WINDOWS[:k]
        c = cache[cut]
        preds = {"base": mz.blend(c["st"], frozen)}
        moving = gram_weights([cache[w]["st"] - cache[w]["y"] for w in prior])
        preds["pesos_mov"] = mz.blend(c["st"], moving)
        # LightGBM sobre el residuo de la base
        start = time.monotonic()
        corr = torch.zeros_like(preds["base"])
        test_x = features(c["st"], preds["base"], c["gfs"], c["hours"], ter)
        train_parts = []
        for w in prior:
            p = cache[w]
            sel = torch.arange(0, len(p["hours"]), args.submuestra)
            st, y = p["st"][:, sel], p["y"][sel]
            b = mz.blend(st, frozen)
            train_parts.append((features(st, b, p["gfs"][sel], p["hours"][sel], ter), (y - b).reshape(-1, 4).numpy()))
        for v in range(4):
            xtr = np.concatenate([t[0][v] for t in train_parts])
            ytr = np.concatenate([t[1][:, v] for t in train_parts])
            params = {"objective": "regression", "learning_rate": 0.05, "num_leaves": 63,
                      "min_data_in_leaf": 200, "bagging_fraction": 0.5, "bagging_freq": 1,
                      "feature_fraction": 0.8, "lambda_l2": 1.0, "verbose": -1, "num_threads": 8, "seed": 0}
            model = lgb.train(params, lgb.Dataset(xtr, ytr), num_boost_round=args.arboles)
            corr[..., v] = torch.from_numpy(model.predict(test_x[v])).float().reshape(corr.shape[:-1])
        preds["lgbm"] = preds["base"] + corr
        for p in preds.values():
            p[..., 0].clamp_(0, 100)
        for name, p in preds.items():
            results.setdefault(name, {})[cut] = starter.measures(p, c["y"], c["hours"])["cada3h"]
        print(cut, {n: round(r[cut]["score"], 5) for n, r in results.items()},
              f"lgbm {time.monotonic() - start:.0f}s", flush=True)
    out = {}
    for name, r in results.items():
        out[name] = {"score": float(np.mean([r[c]["score"] for c in ridge.CUTS])),
                     "por_corte": {c: r[c]["score"] for c in ridge.CUTS},
                     "rmse": {v: float(np.mean([r[c][v] for c in ridge.CUTS])) for v in VARS}}
        print(f"{name:10s} score={out[name]['score']:.5f} {out[name]['por_corte']} "
              f"{ {v: round(x, 3) for v, x in out[name]['rmse'].items()} }")
    folder = mz.RES / "ensambles" / args.nombre
    folder.mkdir(parents=True, exist_ok=True)
    starter.write_json({"semillas_unet": args.semillas, "arboles": args.arboles, "resultados": out}, folder / "resumen.json")


if __name__ == "__main__":
    main()
