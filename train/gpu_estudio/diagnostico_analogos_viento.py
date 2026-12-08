"""Compara mapas WRF de horas con pronósticos GFS de similitud distinta."""

import numpy as np
import torch

import estudio
import ridge
import starter


def compare(data, cut, lags):
    train, val = data.split(cut)
    stats = data.stats(train, {})
    past = torch.from_numpy(train)
    rows = val[data.hours[val] % 3 == 0]
    options = {"lags": lags}
    x_cal, cal_hours, _ = data.inputs(stats, train, options)
    x_val, val_hours, _ = data.inputs(stats, rows, options)
    # Compara ambos historiales con las mismas horas y el mismo conjunto de candidatos.
    required = (12, 6, 2, 1)
    cal_valid = np.logical_and.reduce([data.lags[lag][train] != train for lag in required])
    val_valid = np.logical_and.reduce([data.lags[lag][rows] != rows for lag in required])
    target = torch.from_numpy(data.y[..., 2:])
    groups = {"mas_parecido": [], "distancia_mediana": []}
    for hour in val_hours.unique().tolist():
        eligible = (cal_hours == hour) & torch.from_numpy(cal_valid)
        selected = (val_hours == hour) & torch.from_numpy(val_valid)
        if not eligible.any() or not selected.any():
            continue
        a, b = x_val[selected].flatten(1), x_cal[eligible].flatten(1)
        distance = torch.cdist(a, b) / a.shape[1] ** 0.5
        order = distance.argsort(dim=1)
        query = torch.from_numpy(rows)[selected]
        for label, rank in (("mas_parecido", 0), ("distancia_mediana", b.shape[0] // 2)):
            index = order[:, rank]
            analog = past[eligible][index]
            error = target[query] - target[analog]
            groups[label].append((distance.gather(1, index[:, None]).flatten(), error))
    output = {}
    for name, pairs in groups.items():
        distances = torch.cat([item[0] for item in pairs])
        error = torch.cat([item[1] for item in pairs])
        output[name] = {"n": len(distances), "distancia_gfs": float(distances.mean()),
                        "rmse_uv_wrf": error.square().mean((0, 1, 2)).sqrt().tolist()}
    return output


def main():
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    result = {}
    for cut in ridge.CUTS:
        result[cut] = {"3_horas": compare(data, cut, (2, 1, 0)),
                       "hasta_12_horas": compare(data, cut, (12, 6, 2, 1, 0))}
        print(cut, result[cut], flush=True)
    starter.write_json(result, estudio.RESULTS / "diagnostico_analogos_viento.json")


if __name__ == "__main__":
    main()
