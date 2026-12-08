"""Ajusta la mezcla elegida con todo el train y escribe el CSV de competencia.

Usa los pesos congelados de results/ensambles/<nombre>/resumen.json.
El CSV y los .pt quedan en results/ (ignorados por Git).
"""
import argparse
import datetime as dt
from functools import partial
import json
import time

import numpy as np
import pandas as pd
import torch

import prueba_residuo_gfs
import ridge
import starter
import unet_residual as u

RES = starter.RESULTS.parent
OPCIONES_CNN = {
    "hora_peso": {"onehot": True, "recent": True},
    "peso_mayjun": {"recent": True},
    "residuo_gfs_hora_peso": {"onehot": True, "recent": True, "residual_gfs": True},
}


def test_starter(data, x, times):
    """Objeto con la interfaz de starter.Data.inputs para las horas de test."""
    out = object.__new__(starter.Data)
    out.x, out.times, out.grid = x, times, data.grid
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    out.lags = {lag: np.array([where.get(d - dt.timedelta(hours=lag), i) for i, d in enumerate(dates)])
                for lag in (0, 1, 2)}
    out.hours = np.array([d.hour for d in dates], dtype=np.int64)
    return out


def test_ridge(data, x, times):
    out = object.__new__(ridge.Dataset)
    out.grid, out.x, out.times = data.grid, torch.from_numpy(x).float(), times
    out.y = data.y[:0]
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    first = [where.get(d - dt.timedelta(hours=1), i) for i, d in enumerate(dates)]
    second = [where.get(d - dt.timedelta(hours=2), first[i]) for i, d in enumerate(dates)]
    out.hours = torch.tensor([d.hour for d in dates])
    out.lags = torch.tensor(np.column_stack([np.arange(len(dates)), first, second]))
    out.prepared = out.prepare(out.x)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nombre", default="unet_residual")
    parser.add_argument("--pesos", choices=("comun", "por_variable"), default="por_variable")
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    parser.add_argument("--minimo", type=float, default=0.005, help="fuentes con peso menor se omiten")
    args = parser.parse_args()
    torch.set_num_threads(6)
    summary = json.loads((RES / "ensambles" / args.nombre / "resumen.json").read_text(encoding="utf-8"))
    weights = dict(zip(summary["fuentes"], torch.tensor(summary["pesos"][args.pesos])))
    weights = {k: w for k, w in weights.items() if w.max() >= args.minimo}
    total = sum(weights.values())
    weights = {k: w / total for k, w in weights.items()}
    root = RES / "ajuste_exploracion" / args.nombre
    root.mkdir(parents=True, exist_ok=True)
    data = starter.Data(starter.DATA)
    rows = np.arange(len(data.times))
    with np.load(starter.DATA / "test.npz") as z:
        x, times = z["X"], z["times"].astype(str)
    every = np.arange(len(times))
    tdata = test_starter(data, x, times)
    starter.VARIANTS.update(OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    mixed = torch.zeros(len(times), 70, 35, 4)
    for name, w in weights.items():
        if name == "ridge05":
            linear_data = ridge.Dataset(starter.DATA)
            ridge.LAM = 0.05
            model = ridge.fit(linear_data, rows)
            starter.save(model, root / "ridge05.pt")
            test = test_ridge(linear_data, x, times)
            # predict recorre las celdas según data.y; se le da la forma correcta.
            test.y = torch.empty(0, linear_data.y.shape[1], 4)
            p = ridge.predict(test, model, every).reshape(len(times), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
        else:
            p = 0
            for seed in args.semillas:
                folder = root / f"{name}_{seed}"
                folder.mkdir(exist_ok=True)
                path = folder / "modelo.pt"
                start = time.monotonic()
                if name in u.VARIANTES:
                    if not path.exists():
                        starter.save(u.fit(data, rows, seed, u.VARIANTES[name], folder), path)
                    one = u.predict(starter.read(path), x, times, every)
                else:
                    if not path.exists():
                        starter.save(starter.fit(data, folder, rows, seed, lambda: None, name), path)
                    ck = starter.read(path)
                    stats = ck["normalizacion"]
                    model = starter.build(ck["grilla"], stats, ck["opciones"])
                    model.load_state_dict(ck["state_dict"])
                    one = starter.predict(model, tdata.inputs(stats, every, ck["opciones"]), stats)
                p = p + one / len(args.semillas)
                print(f"{name}_{seed} {time.monotonic() - start:.0f}s", flush=True)
        mixed += p * w
    mixed[..., 0].clamp_(0, 100)
    if not mixed.isfinite().all():
        raise RuntimeError("Predicciones no finitas")
    sample = pd.read_csv(starter.DATA / "sample_submission.csv", dtype={"id": str})
    parts = sample["id"].str.split("_", expand=True)
    where = {t: i for i, t in enumerate(times)}
    t = parts[0].map(where).to_numpy()
    if pd.isna(t).any():
        raise RuntimeError("Hay ids sin hora en test")
    picked = mixed.numpy()[t.astype(int), parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()]
    sub = pd.DataFrame({"id": sample["id"]})
    for k, v in enumerate(("RH", "T", "U", "V")):
        sub[v] = picked[:, k].round(3)
    path = root / f"submission_{args.nombre}.csv"
    sub.to_csv(path, index=False)
    starter.write_json({"pesos": {k: w.tolist() for k, w in weights.items()}, "semillas": args.semillas,
                        "n_horas_ajuste": len(rows), "media": picked.mean(0).tolist(),
                        "de": picked.std(0).tolist()}, root / "resumen.json")
    print(path, sub.shape, picked.mean(0), picked.std(0))


if __name__ == "__main__":
    main()
