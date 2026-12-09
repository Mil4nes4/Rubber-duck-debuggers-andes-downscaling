"""Regenera el CSV de Wilson `final_equipo_udv_oro` (+ sesgo cruzado ×0,3) con los pesos fijos de receta.json.

Replica el bucle de test de train/gpu_estudio/ajustar_final.py (vía ajustar_final_apilado), pero sin recalcular los
pesos (las predicciones de validación de los miembros no están en la rama). Verifica contra media_test / de_test de
la receta y aplica corregir_sesgo_cruzado_final (factor 0,3).
Salidas:
  submission_base_wilson_fable.csv                    (raíz; con sesgo cruzado ×0,3)
  results_fases/wilson_fable_test.npz                 (mezcla cruda sin corrección, ridge f1_2_3_6 de test, sesgo)
"""
import json
import os
import sys
import time
from functools import partial
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
GPU = ROOT / "train" / "gpu_estudio"
sys.path.insert(0, str(GPU))
os.chdir(GPU)
import types  # noqa: E402
sys.modules.setdefault("lightgbm", types.ModuleType("lightgbm"))  # solo lo importa prueba_stacking; no se usa en test
import ajustar_final_apilado  # noqa: E402,F401  (registra variantes y sustituye u.predict)
import ajustar_final as af  # noqa: E402
import ajustar_unet as au  # noqa: E402
import mezcla_unet as mz  # noqa: E402
import prueba_residuo_gfs  # noqa: E402
import ridge  # noqa: E402
import ridge_futuro as rf  # noqa: E402
import sesgo_cruzado as sc  # noqa: E402
import starter  # noqa: E402
import unet_residual as u  # noqa: E402

NOMBRE = "final_equipo_udv_oro"
FACTOR = 0.3
rec_dir = mz.RES / "ajuste_exploracion" / NOMBRE
rec = json.loads((rec_dir / "receta.json").read_text(encoding="utf-8"))
names, weights, members = rec["fuentes"], torch.tensor(rec["pesos"]).float(), rec["miembros_unet"]
torch.set_num_threads(6)

data = starter.Data(starter.DATA)
with np.load(starter.DATA / "test.npz") as z:
    x, times = z["X"], z["times"].astype(str)
every = np.arange(len(times))
tdata = au.test_starter(data, x, times)
starter.VARIANTS.update(au.OPCIONES_CNN)
starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
old = mz.RES / "ajuste_exploracion" / "unet_residual"

mixed = torch.zeros(len(times), 70, 35, 4)
ridge_test = None
for i, name in enumerate(names):
    w = weights[i]
    if float(w.max()) < 1e-4:
        print(f"{name}: peso ~0, se omite", flush=True)
        continue
    t0 = time.monotonic()
    if name == "ridge05":
        assert rec["ridge"] == "f1_2_3_6"
        ld = ridge.Dataset(starter.DATA)
        ridge.LAM = 0.05
        ld.lags = rf.lag_table(ld.times, [1, 2, 3, 6])
        model = starter.read(rec_dir / "ridge_f1_2_3_6.pt")
        test = au.test_ridge(ld, x, times)
        test.lags = rf.lag_table(times, [1, 2, 3, 6])
        test.y = torch.empty(0, ld.y.shape[1], 4)
        p = ridge.predict(test, model, every).reshape(len(times), 70, 35, 4).clone()
        p[..., 0].clamp_(0, 100)
        ridge_test = p.clone()
    else:
        seeds = members.get(name, list(starter.SEEDS))
        p = 0
        for seed in seeds:
            path = next(d / f"{name}_{seed}" / "modelo.pt" for d in
                        (old, rec_dir, mz.RES / "ajuste_exploracion" / "modelos_finales")
                        if (d / f"{name}_{seed}" / "modelo.pt").exists())
            if name in u.VARIANTES:
                one = u.predict(starter.read(path), x, times, every)
            else:
                ck = starter.read(path)
                stats = ck["normalizacion"]
                model = starter.build(ck["grilla"], stats, ck["opciones"])
                model.load_state_dict(ck["state_dict"])
                one = starter.predict(model, tdata.inputs(stats, every, ck["opciones"]), stats)
            p = p + torch.as_tensor(one) / len(seeds)
    mixed += p * w
    pm = torch.as_tensor(p).double().mean((0, 1, 2)).numpy()
    print(f"{name}: {time.monotonic() - t0:.0f}s  peso {np.round(w.numpy(), 3)}  media {np.round(pm, 3)}", flush=True)
mixed[..., 0].clamp_(0, 100)
assert mixed.isfinite().all()

sample = pd.read_csv(starter.DATA / "sample_submission.csv", dtype={"id": str})
parts = sample["id"].str.split("_", expand=True)
where = {t: i for i, t in enumerate(times)}
ti = parts[0].map(where).astype(int).to_numpy()
ii, jj = parts[1].astype(int).to_numpy(), parts[2].astype(int).to_numpy()
picked = mixed.numpy()[ti, ii, jj]
print("\nVerificación contra receta.json (antes del sesgo):")
for k, v in enumerate(["RH", "T", "U", "V"]):
    print(f"  {v}: media {picked[:, k].mean():.6f} vs {rec['media_test'][k]:.6f} | "
          f"de {picked[:, k].std():.6f} vs {rec['de_test'][k]:.6f}")

bias = starter.read(sc.ROOT / f"todo_{sc.NOMBRE}_0.pt")["sesgo"].numpy()  # (24,70,35,4)
h = parts[0].str[-2:].astype(int).to_numpy()
vals = picked.round(3) - FACTOR * bias[h, ii, jj]  # mismo orden que el original: CSV redondeado → corrección
vals[:, 0] = np.clip(vals[:, 0], 0, 100)
out = pd.DataFrame({"id": sample["id"]})
for k, c in enumerate(["RH", "T", "U", "V"]):
    out[c] = vals[:, k].round(3)
out.to_csv(ROOT / "submission_base_wilson_fable.csv", index=False)
np.savez_compressed(ROOT / "results_fases" / "wilson_fable_test.npz", mixed=mixed.numpy(),
                    ridge_f1_2_3_6=ridge_test.numpy(), bias=bias, times=times)
print("OK ->", ROOT / "submission_base_wilson_fable.csv", out.shape)
