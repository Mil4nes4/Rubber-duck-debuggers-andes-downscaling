"""Corrige U y V con predicciones fuera de muestra anteriores a cada corte."""

import csv
from functools import partial
import time

import torch

from diagnostico_dos_etapas import SOURCES, metrics, reference
import estudio
from prueba_residuo_gfs import build
import ridge
import starter


INNER = "abr30_calibracion"
CALIBRATION = {"may16": INNER, "jun01": "may16", "jun16": "jun01"}
SHRINKAGE = 0.5
PENALTY = 0.02


def features(prediction, gfs, hours, dem):
    u, v = prediction[..., 2:].unbind(-1)
    gu, gv = gfs[..., 2:].unbind(-1)
    speed = torch.hypot(u, v)
    large_scale_speed = torch.hypot(gu, gv)
    north, east = torch.gradient(dem, spacing=(3000.0, 3000.0))
    phase = hours[:, None, None] * (2 * torch.pi / 24)
    altitude = (dem - dem.mean()) / dem.std()
    fast = (speed - 2).clamp_min(0)
    terms = (
        u, v, gu, gv, gu - u, gv - v, speed, large_scale_speed,
        phase.sin(), phase.cos(), altitude, north, east,
        u * fast, v * fast, gu * altitude, gv * altitude,
        gu * east + gv * north, u * phase.sin(), v * phase.cos(),
    )
    return torch.stack(torch.broadcast_tensors(*terms), dim=-1)


def calibrate(prediction, target, gfs, hours, dem):
    x = features(prediction, gfs, hours, dem).flatten(0, 2).double()
    y = (target[..., 2:] - prediction[..., 2:]).reshape(-1, 2).double()
    mean = x.mean(0)
    scale = x.std(0).clamp_min(1e-6)
    x = (x - mean) / scale
    offset = y.mean(0)
    gram = x.T @ x / len(x)
    gram.diagonal().add_(PENALTY)
    weights = torch.linalg.solve(gram, x.T @ (y - offset) / len(x))
    return mean, scale, offset, weights


def apply(prediction, gfs, hours, dem, params):
    mean, scale, offset, weights = params
    corrected = prediction.clone()
    x = (features(prediction, gfs, hours, dem).double() - mean) / scale
    corrected[..., 2:] += (SHRINKAGE * (x @ weights + offset)).to(corrected.dtype)
    return corrected


def prepare_inner_linear(deadline):
    folder = estudio.RESULTS / INNER
    folder.mkdir(parents=True, exist_ok=True)
    evaluation = folder / "lineal_validacion.pt"
    if evaluation.exists():
        return
    deadline()
    data = ridge.Dataset(starter.DATA)
    train, _, _, val = ridge.split(data, INNER)
    model = ridge.fit(data, train)
    starter.save({
        "validation": torch.as_tensor(val),
        "normal": ridge.predict(data, model, val),
        "desfase": ridge.predict(data, model, val, ridge.shifted(data, val)),
    }, evaluation)


def main():
    if starter.DEV != "cuda":
        raise RuntimeError("Se requiere CUDA para generar la calibración interna")
    torch.set_num_threads(4)
    torch.set_num_interop_threads(1)
    outer_cuts = tuple(ridge.CUTS)
    ridge.CUTS[INNER] = ("2024043000", "2024051600")
    starter.VARIANTS.update(
        hora_peso={"onehot": True, "recent": True},
        residuo_gfs_hora_peso={"onehot": True, "recent": True, "residual_gfs": True},
    )
    starter.build = partial(build, fallback=starter.build)
    end = time.monotonic() + 90 * 60

    def deadline():
        if time.monotonic() >= end:
            raise TimeoutError("Límite de 90 minutos alcanzado")

    data = starter.Data(starter.DATA)
    prepare_inner_linear(deadline)
    for seed in starter.SEEDS:
        for name in SOURCES:
            starter.run(data, INNER, seed, deadline, name)

    grid = ridge.interpolation_grid(data.grid)
    dem = data.grid["dem"]
    for cut in outer_cuts:
        train, _ = data.split(cut)
        threshold = torch.linalg.vector_norm(
            torch.from_numpy(data.y[train, ..., 2:]), dim=-1
        ).flatten().quantile(0.9)
        previous_cut = CALIBRATION[cut]
        for seed in starter.SEEDS:
            deadline()
            calibration = reference(previous_cut, seed)
            run = reference(cut, seed)
            past_rows, val_rows = calibration["indices"].numpy(), run["indices"].numpy()
            if max(data.times[past_rows]) >= min(data.times[val_rows]):
                raise ValueError("La calibración debe preceder al corte evaluado")
            keep = calibration["horas"] % 3 == 0
            before = torch.from_numpy(data.y[past_rows])
            target = torch.from_numpy(data.y[val_rows])
            coarse_before = ridge.interpolate(torch.from_numpy(data.x[past_rows]), grid).reshape_as(before)
            coarse_val = ridge.interpolate(torch.from_numpy(data.x[val_rows]), grid).reshape_as(target)
            start = time.monotonic()
            params = calibrate(calibration["normal"][keep], before[keep], coarse_before[keep],
                               calibration["horas"][keep], dem)
            elapsed = time.monotonic() - start
            preds = {key: apply(run[key], coarse_val, run["horas"], dem, params)
                     for key in ("normal", "desfase")}
            scores = {key: starter.measures(forecast, target, run["horas"])
                      for key, forecast in preds.items()}
            base = starter.measures(run["normal"], target, run["horas"])
            keep = run["horas"] % 3 == 0
            strong_wind = {key: metrics(value[keep], target[keep], threshold, dem, run["horas"][keep])["viento_fuerte"]
                           for key, value in (("base", run["normal"]), ("corregido", preds["normal"]))}
            cnn_times = {}
            for source_cut in (previous_cut, cut):
                seconds = 0.0
                for model in SOURCES:
                    path = estudio.RESULTS / "ablaciones" / model / f"{source_cut}_{seed}" / "epocas.csv"
                    with path.open(encoding="utf-8", newline="") as file:
                        seconds += sum(float(row["segundos"]) for row in csv.DictReader(file))
                cnn_times[source_cut] = seconds
            folder = estudio.RESULTS / "ensambles" / "calibracion_viento" / f"{cut}_{seed}"
            folder.mkdir(parents=True, exist_ok=True)
            starter.save({"params": params, "penalidad": PENALTY, "mezcla": SHRINKAGE}, folder / "calibracion.pt")
            starter.write_json({
                "modelo": "ensamble_calibracion_viento", "corte": cut, "semilla": seed, "epocas": 25,
                "corte_calibracion": previous_cut, "segundos_calibracion_cpu": elapsed,
                "segundos_entrenamiento_cnn_por_corte": cnn_times,
                "penalidad": PENALTY, "mezcla": SHRINKAGE, "viento_fuerte": strong_wind,
                "referencia_cada3h": base["cada3h"], **scores,
            }, folder / "metricas.json")
            print(f"{cut}/{seed} score={scores['normal']['cada3h']['score']:.6f} "
                  f"base={base['cada3h']['score']:.6f} desfase={scores['desfase']['cada3h']['score']:.6f}",
                  flush=True)


if __name__ == "__main__":
    main()
