"""Elige alpha de adaptación en el tramo interno y la evalúa congelada en los tres cortes (mezcla 'comun')."""
import json

import numpy as np
import torch

import mezcla_unet as mz
import ridge
import starter
import unet_residual as u
from prueba_adaptacion import adapted, score

U_NAMES = ["ures_w80", "ures_dia", "ures_w48"]
ALPHAS = (0.0, 0.25, 0.5, 0.75, 1.0)


def blended(data, cut, seed, weights, alpha):
    idx, hours, st = mz.sources(U_NAMES, cut, seed)
    rows = idx.numpy()
    stack = st["normal"].clone()
    if alpha:
        for i, name in enumerate(U_NAMES):
            ck = starter.read(u.RESULTS / name / f"{cut}_{seed}" / "modelo.pt")
            stack[i] = adapted(ck, data.x, data.times, rows, alpha)
    return mz.blend(stack, weights), torch.as_tensor(data.y[rows]).float(), hours


def main():
    torch.set_num_threads(6)
    data = starter.Data(starter.DATA)
    summary = json.loads((mz.RES / "ensambles" / "unet_residual" / "resumen.json").read_text(encoding="utf-8"))
    out = {}
    for kind in ("comun", "por_variable"):
        w = torch.tensor(summary["pesos"][kind])
        inner = {}
        for a in ALPHAS:
            v = [score(*blended(data, u.INNER, s, w, a)) for s in starter.SEEDS]
            inner[a] = float(np.mean(v))
            print(f"{kind} interno alpha={a} {np.mean(v):.4f} {np.round(v, 4)}", flush=True)
        best = max(inner, key=inner.get)
        out[kind] = {"interno": inner, "alpha_elegida": best, "cortes": {}}
        for a in sorted({0.0, best, 0.5}):
            v = [float(np.mean([score(*blended(data, c, s, w, a)) for c in ridge.CUTS])) for s in starter.SEEDS]
            p3 = []
            for c in ridge.CUTS:
                parts = [blended(data, c, s, w, a) for s in starter.SEEDS]
                p3.append(score(sum(x[0] for x in parts) / 3, parts[0][1], parts[0][2]))
            out[kind]["cortes"][a] = {"por_semilla": v, "media": float(np.mean(v)), "prom3": float(np.mean(p3)), "prom3_por_corte": p3}
            print(f"{kind} cortes alpha={a}{' (elegida)' if a == best else ''} media={np.mean(v):.4f} "
                  f"{np.round(v, 4)} prom3={np.mean(p3):.4f} {np.round(p3, 4)}", flush=True)
    starter.write_json(out, mz.RES / "ensambles" / "unet_residual" / "adaptacion_alpha.json")


if __name__ == "__main__":
    main()
