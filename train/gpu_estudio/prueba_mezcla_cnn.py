"""Compara dos mezclas fijas con las predicciones ya entrenadas."""

import argparse
import csv

import torch

import estudio
import ridge
import starter


def run_blend(recipe, sources, weights):
    parser = argparse.ArgumentParser()
    parser.add_argument("--piloto", action="store_true")
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    cuts = ("jun16",) if args.piloto else ridge.CUTS
    seeds = starter.SEEDS[:1] if args.piloto else starter.SEEDS
    name = "ensamble_" + recipe
    cnn_weights = [torch.tensor(weight).expand(4) for weight in weights]
    ridge_weight = 1 - sum(cnn_weights)
    for cut in cuts:
        linear = starter.read(estudio.RESULTS / cut / "lineal_validacion.pt")
        for seed in seeds:
            label = f"{cut}_{seed}"
            folders = [estudio.RESULTS / "ablaciones" / source / label for source in sources]
            forecasts = [starter.read(folder / "predicciones.pt") for folder in folders]
            indices = linear["validation"]
            if any(not torch.equal(item["indices"], indices) for item in forecasts):
                raise RuntimeError(f"Índices desalineados en {label}")
            target = torch.as_tensor(data.y[indices.numpy()], dtype=torch.float32)
            hours = forecasts[0]["horas"]
            result = {}
            for scenario in ("normal", "desfase"):
                base = linear[scenario].reshape_as(target).clone()
                base[..., 0].clamp_(0, 100)
                mixed = base * ridge_weight + sum(
                    pred[scenario] * weight for pred, weight in zip(forecasts, cnn_weights)
                )
                result[scenario] = starter.measures(mixed, target, hours)
            seconds = 0.0
            for folder in folders:
                with (folder / "epocas.csv").open(encoding="utf-8", newline="") as file:
                    seconds += sum(float(row["segundos"]) for row in csv.DictReader(file))
            output = estudio.RESULTS / "ensambles" / recipe / label
            output.mkdir(parents=True, exist_ok=True)
            starter.write_json({
                "modelo": name, "corte": cut, "semilla": seed, "epocas": 25,
                "hiperparametros": {
                    "fuentes_cnn": sources,
                    "orden_variables": ["RH", "T", "U", "V"],
                    "pesos_cnn": [weight.tolist() for weight in cnn_weights],
                    "peso_ridge": ridge_weight.tolist(),
                },
                "segundos_entrenamiento_cnn": seconds,
                **result,
            }, output / "metricas.json")
            print(f"{name} {label} score={result['normal']['cada3h']['score']:.6f} "
                  f"desfase={result['desfase']['cada3h']['score']:.6f} CNN={seconds:.1f}s")


if __name__ == "__main__":
    run_blend("doble_cnn", ["hora_peso", "peso_mayjun"], [0.375, 0.375])
