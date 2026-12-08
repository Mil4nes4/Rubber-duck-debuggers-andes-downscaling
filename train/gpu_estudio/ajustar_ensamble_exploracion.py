"""Entrena con todos los datos el ensamble seleccionado en la exploración."""

import argparse
from functools import partial
import time

import numpy as np
import torch

import prueba_residuo_gfs
import ridge
import starter


RECIPES = {
    "doble_cnn": {"hora_peso": 0.375, "peso_mayjun": 0.375},
    "triple_cnn_residual": {
        "hora_peso": 0.275, "peso_mayjun": 0.275, "residuo_gfs_hora_peso": 0.20,
    },
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("recipe", choices=RECIPES)
    args = parser.parse_args()
    if starter.DEV != "cuda":
        raise RuntimeError("Este ajuste requiere CUDA")
    torch.set_num_threads(4)
    torch.set_num_interop_threads(1)
    starter.VARIANTS.update(
        hora_peso={"onehot": True, "recent": True},
        residuo_gfs_hora_peso={"onehot": True, "recent": True, "residual_gfs": True},
    )
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    root = starter.RESULTS.parent / "ajuste_exploracion"
    root.mkdir(parents=True, exist_ok=True)
    data = starter.Data(starter.DATA)
    rows = np.arange(len(data.times))
    seed = starter.SEEDS[0]
    end = time.monotonic() + 90 * 60

    def deadline():
        if time.monotonic() >= end:
            raise TimeoutError("Límite de 90 minutos alcanzado")

    recipe = RECIPES[args.recipe]
    members = {}
    for name in recipe:
        folder = root / name
        folder.mkdir(exist_ok=True)
        path = folder / "modelo.pt"
        if not path.exists():
            checkpoint = starter.fit(data, folder, rows, seed, deadline, name)
            starter.save(checkpoint, path)
        members[name] = starter.read(path)
    folder = root / args.recipe
    folder.mkdir(exist_ok=True)
    deadline()
    linear_data = ridge.Dataset(starter.DATA)
    linear = ridge.fit(linear_data, rows)
    path = folder / "modelo.pt"
    starter.save({
        "schema": 1, "semilla": seed, "n_horas": len(rows),
        "cnn": members, "pesos_cnn": recipe, "lineal": linear,
        "peso_lineal": 1 - sum(recipe.values()),
    }, path)
    saved = starter.read(path)
    assert set(saved["cnn"]) == set(recipe)
    # Comprueba que los parámetros guardados permiten reconstruir la mezcla.
    example = rows[-4:]
    mixed = None
    for name, weight in saved["pesos_cnn"].items():
        checkpoint = saved["cnn"][name]
        stats = checkpoint["normalizacion"]
        options = checkpoint["opciones"]
        model = starter.build(checkpoint["grilla"], stats, options)
        model.load_state_dict(checkpoint["state_dict"])
        forecast = starter.predict(model, data.inputs(stats, example, options), stats)
        mixed = forecast * weight if mixed is None else mixed + forecast * weight
    forecast = ridge.predict(linear_data, saved["lineal"], example).reshape_as(mixed)
    forecast[..., 0].clamp_(0, 100)
    mixed += saved["peso_lineal"] * forecast
    if mixed.shape != (4, 70, 35, 4) or not mixed.isfinite().all():
        raise RuntimeError("Predicciones de comprobación inválidas")
    print(f"Modelo guardado y verificado en {path}")


if __name__ == "__main__":
    main()
