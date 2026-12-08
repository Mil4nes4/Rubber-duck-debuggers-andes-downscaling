"""Combina hora one-hot y peso doble desde mayo en la CNN del estudio."""

import argparse
import csv
import json
import time

import torch

import estudio
import ridge
import starter


def run_experiment(name, options, epochs):
    parser = argparse.ArgumentParser()
    parser.add_argument("--piloto", action="store_true", help="Solo jun16, semilla 0")
    args = parser.parse_args()
    if starter.DEV != "cuda":
        raise RuntimeError("Esta prueba requiere CUDA")
    torch.set_num_threads(4)
    torch.set_num_interop_threads(1)
    # Los scripts del estudio consultan estos valores en el proceso actual.
    starter.VARIANTS[name] = options
    starter.EPOCHS = epochs
    cuts = ("jun16",) if args.piloto else ridge.CUTS
    seeds = (starter.SEEDS[0],) if args.piloto else starter.SEEDS
    end = time.monotonic() + 90 * 60

    def deadline():
        if time.monotonic() >= end:
            raise TimeoutError("Límite de 90 minutos alcanzado")

    data = starter.Data(starter.DATA)
    estudio.prepare_linear(cuts, deadline)
    for cut in cuts:
        for seed in seeds:
            label = f"{cut}_{seed}"
            folder = estudio.RESULTS / "ablaciones" / name / label
            cnn_metrics = folder / "metricas.json"
            blend_metrics = estudio.RESULTS / "ensambles" / name / label / "metricas.json"
            starter.run(data, cut, seed, deadline, name)
            estudio.ensemble(data, cut, seed, name)

            # Las duraciones por época se guardan incluso si se reanuda la prueba.
            with (folder / "epocas.csv").open(encoding="utf-8", newline="") as file:
                seconds = sum(float(row["segundos"]) for row in csv.DictReader(file))
            checkpoint = starter.read(folder / "modelo.pt")
            for path in (cnn_metrics, blend_metrics):
                metric = json.loads(path.read_text(encoding="utf-8"))
                metric.update(segundos_entrenamiento_cnn=seconds,
                              hiperparametros=checkpoint["hiperparametros"],
                              opciones=options)
                starter.write_json(metric, path)
                print(f"{metric['modelo']} {label} score={metric['normal']['cada3h']['score']:.6f} "
                      f"desfase={metric['desfase']['cada3h']['score']:.6f} CNN={seconds:.1f}s")


if __name__ == "__main__":
    run_experiment("hora_peso", {"onehot": True, "recent": True}, epochs=25)
