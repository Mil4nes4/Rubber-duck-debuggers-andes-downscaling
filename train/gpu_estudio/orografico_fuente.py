"""Modelo orográfico V2 del equipo (train/modelo_orografico_v2.py, rama model_piero) como fuente de la mezcla.

No cambia el modelo: usa fit_v2 y predict_v2 tal cual (42 épocas, ancho 80, GFS de t+1..t+3) y solo guarda
el checkpoint y las predicciones por tramo con el formato de las demás fuentes U-Net.
Guarda en results/ablaciones/oro_v2/<corte>_<semilla>/. Uso: python orografico_fuente.py --semillas 0 37 73
"""
import argparse
import sys
import time
from pathlib import Path

import numpy as np
import torch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import modelo_orografico_v2 as oro   # noqa: E402
import ridge                          # noqa: E402
import starter                        # noqa: E402
import unet_residual as u             # noqa: E402

NOMBRE = "oro_v2"
OPT = {"orografico": True, "epocas": oro.EPOCHS}


def fit(data, rows, seed, opt=OPT, folder=None):
    ck = oro.fit_v2(data, rows, seed)
    ck["opciones"] = dict(opt)
    ck["n_horas"] = len(rows)
    return ck


def predict(checkpoint, x, times, rows):
    return torch.from_numpy(oro.predict_v2(checkpoint, np.asarray(x), np.asarray(times), np.asarray(rows))).float()


def run(data, cut, seed):
    folder = u.RESULTS / NOMBRE / f"{cut}_{seed}"
    metrics = folder / "metricas.json"
    if metrics.exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    path = folder / "modelo.pt"
    begin = time.monotonic()
    if not path.exists():
        starter.save(fit(data, train, seed), path)
    p = predict(starter.read(path), data.x, data.times, val)
    target, hours = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
    starter.save({"normal": p, "desfase": p, "indices": torch.from_numpy(val), "horas": hours,
                  "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
    result = starter.measures(p, target, hours)
    starter.write_json({"modelo": NOMBRE, "corte": cut, "semilla": seed, "epocas": oro.EPOCHS, "opciones": OPT,
                        "segundos": time.monotonic() - begin, "normal": result, "desfase": result}, metrics)
    r = result["cada3h"]
    print(f"{NOMBRE} {cut}_{seed} score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} "
          f"V={r['V']:.3f} {time.monotonic() - begin:.0f}s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    if u.DEV != "cuda":
        raise RuntimeError("Este experimento requiere CUDA")
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for seed in args.semillas:
        for cut in args.cortes:
            run(data, cut, seed)
