"""Extrapolación estacional: modelos ajustados hasta el 29 de abril, evaluados en junio.

La distancia entre ajuste y evaluación (1 a 2 meses) imita la del test (julio y agosto)
y el WRF es el real, a diferencia de la prueba de desfase artificial.
"""
from functools import partial
import json

import numpy as np
import torch

import prueba_residuo_gfs
import ridge
import starter
import unet_residual as u
from ajustar_unet import OPCIONES_CNN
from mezcla_unet import PREVIAS, RES


def main():
    torch.set_num_threads(6)
    starter.VARIANTS.update(OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    summary = json.loads((RES / "ensambles" / "unet_residual" / "resumen.json").read_text(encoding="utf-8"))
    names = summary["fuentes"]
    weights = {k: torch.tensor(w) for k, w in summary["pesos"].items()}
    data = starter.Data(starter.DATA)
    rows = np.flatnonzero(data.times >= "2024060100")
    target, hours = torch.as_tensor(data.y[rows]).float(), torch.from_numpy(data.hours[rows])
    lin_data = ridge.Dataset(starter.DATA)
    train = np.flatnonzero(data.times < u.INNER_RANGE[0])
    lin = {}
    for lam in (0.01, 0.05):
        ridge.LAM = lam
        p = ridge.predict(lin_data, ridge.fit(lin_data, train), rows).reshape(target.shape).clone()
        p[..., 0].clamp_(0, 100)
        lin[lam] = p
    scores, sums = {}, {}
    for seed in starter.SEEDS:
        preds = {"ridge05": lin[0.05]}
        for name in names[:-1]:
            ck = starter.read(RES / "ablaciones" / name / f"{u.INNER}_{seed}" / "modelo.pt")
            if name in u.VARIANTES:
                preds[name] = u.predict(ck, data.x, data.times, rows)
            else:
                stats = ck["normalizacion"]
                model = starter.build(ck["grilla"], stats, ck["opciones"])
                model.load_state_dict(ck["state_dict"])
                preds[name] = starter.predict(model, data.inputs(stats, rows, ck["opciones"]), stats)
        out = {"referencia": sum(w * preds[n] for n, w in PREVIAS.items()) + 0.25 * lin[0.01]}
        for kind, w in weights.items():
            out[kind] = sum(preds[n] * w[i] for i, n in enumerate(names))
        out.update(preds)
        for k, p in out.items():
            scores.setdefault(k, []).append(starter.measures(p, target, hours)["cada3h"]["score"])
            sums[k] = sums.get(k, 0) + p / len(starter.SEEDS)
    result = {}
    for k in scores:
        m = starter.measures(sums[k], target, hours)["cada3h"]
        result[k] = {"por_semilla": scores[k], "media": float(np.mean(scores[k])), "prom3": m}
        print(f"{k:24s} media={np.mean(scores[k]):.4f} semillas={np.round(scores[k], 4)} "
              f"prom3={m['score']:.4f} RH={m['RH']:.2f} T={m['T']:.3f} U={m['U']:.3f} V={m['V']:.3f}")
    starter.write_json({"ajuste_hasta": u.INNER_RANGE[0], "evaluacion_desde": "2024060100", "resultados": result},
                       RES / "ensambles" / "unet_residual" / "extrapolacion.json")


if __name__ == "__main__":
    main()
