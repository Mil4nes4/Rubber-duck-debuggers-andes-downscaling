"""Desglosa el error del ensamble de referencia por escala y condiciones."""

import argparse

import torch

import estudio
import ridge
import starter


SOURCES = {"hora_peso": 0.275, "peso_mayjun": 0.275, "residuo_gfs_hora_peso": 0.20}


def reference(cut, seed):
    label = f"{cut}_{seed}"
    linear = starter.read(estudio.RESULTS / cut / "lineal_validacion.pt")
    indices = linear["validation"]
    runs = {
        name: starter.read(estudio.RESULTS / "ablaciones" / name / label / "predicciones.pt")
        for name in SOURCES
    }
    if any(not torch.equal(run["indices"], indices) for run in runs.values()):
        raise ValueError(f"Índices inconsistentes en {label}")
    output = {"indices": indices, "horas": runs["hora_peso"]["horas"]}
    for scenario in ("normal", "desfase"):
        leader = runs["hora_peso"][scenario]
        base = linear[scenario].reshape_as(leader).clone()
        base[..., 0].clamp_(0, 100)
        output[scenario] = (0.25 * base
                            + sum(run[scenario] * SOURCES[name] for name, run in runs.items()))
    return output


def rmse(error):
    return error.reshape(-1, 4).square().mean(0).sqrt().tolist()


def metrics(pred, target, speed_threshold, dem, hours):
    error = pred - target
    blocks = error.reshape(len(error), 14, 5, 7, 5, 4)
    regional = blocks.mean(dim=(2, 4), keepdim=True)
    local = blocks - regional
    speed = torch.linalg.vector_norm(target[..., 2:], dim=-1)
    predicted_speed = torch.linalg.vector_norm(pred[..., 2:], dim=-1)
    strong = speed >= speed_threshold
    return {
        "rmse": rmse(error),
        "rmse_media_bloques_5x5": rmse(regional),
        "rmse_detalle_en_bloques_5x5": rmse(local),
        "por_hora": {str(h): rmse(error[hours == h]) for h in hours.unique().tolist()},
        "por_altitud": {label: rmse(error[:, selected])
                        for label, selected in (
                            ("menos_3000", dem < 3000),
                            ("3000_a_4500", (dem >= 3000) & (dem < 4500)),
                            ("4500_o_mas", dem >= 4500),
                        ) if selected.any()},
        "viento_fuerte": {"n": int(strong.sum()),
                          "rmse": rmse(error[strong]),
                          "sesgo_rapidez": float((predicted_speed-speed)[strong].mean())},
        "viento_resto": {"n": int((~strong).sum()), "rmse": rmse(error[~strong])},
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--modelo", help="Nombre de una variante CNN con predicciones guardadas")
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    grid = ridge.interpolation_grid(data.grid)
    summary = []
    for cut in ridge.CUTS:
        train, val = data.split(cut)
        threshold = torch.linalg.vector_norm(
            torch.from_numpy(data.y[train, ..., 2:]), dim=-1
        ).flatten().quantile(0.9)
        mask = data.hours[val] % 3 == 0
        target = torch.from_numpy(data.y[val[mask]])
        original = ridge.interpolate(torch.from_numpy(data.x[val[mask]]), grid).reshape_as(target)
        for seed in starter.SEEDS:
            run = reference(cut, seed)
            if not torch.equal(run["indices"], torch.from_numpy(val)):
                raise ValueError(f"Corte inconsistente en {cut}")
            hours = run["horas"][mask]
            item = {"corte": cut, "semilla": seed, "umbral_viento_ms": float(threshold)}
            predictions = {"gfs_interpolado": original, "referencia": run["normal"][mask]}
            if args.modelo:
                path = estudio.RESULTS / "ablaciones" / args.modelo / f"{cut}_{seed}" / "predicciones.pt"
                if path.exists():
                    candidate = starter.read(path)
                    if not torch.equal(candidate["indices"], run["indices"]):
                        raise ValueError(f"Predicciones desalineadas en {cut}_{seed}")
                    predictions[args.modelo] = candidate["normal"][mask]
            for name, pred in predictions.items():
                item[name] = metrics(pred, target, threshold, data.grid["dem"], hours)
            summary.append(item)
    suffix = args.modelo or "referencia"
    starter.write_json({"variables": ["RH", "T", "U", "V"], "corridas": summary},
                       estudio.RESULTS / f"diagnostico_{suffix}.json")


if __name__ == "__main__":
    main()
