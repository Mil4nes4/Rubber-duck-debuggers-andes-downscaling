"""¿Cuánto mejora la mezcla si cada U-Net promedia 5 semillas en vez de 3?

Imita el ajuste final (ajustar_unet.py promedia semillas por miembro). En cada corte:
- U-Net: promedio de K semillas (todas las combinaciones de 3 de las 5, y las 5).
- CNN previas: promedio de sus semillas 0/37/73 (como en el ajuste final).
- ridge05.
Pesos: (a) congelados de results/ensambles/unet_residual/resumen.json;
(b) reajustados en el tramo 30 abr - 15 may con las fuentes ya promediadas (mismo
protocolo: el tramo es anterior a los tres cortes).
Requiere haber corrido: unet_residual.py ures_w80 ures_dia ures_w48 --semillas 11 23
"""
from itertools import combinations
import json

import numpy as np
import torch

import mezcla_unet as mz
import ridge
import starter
import unet_residual as u

U_NAMES = ["ures_w80", "ures_dia", "ures_w48"]
ALL = [*U_NAMES, *mz.PREVIAS, "ridge05"]
SEEDS5 = (0, 37, 73, 11, 23)


POR_MIEMBRO = {}   # nombre -> semillas; si está, sustituye a useeds para ese miembro


def cut_sources(cut, useeds, kind="normal", pseeds=starter.SEEDS, unames=None):
    """(fuentes, n, 70, 35, 4) con U-Net promediadas en useeds y previas en 0/37/73."""
    idx, lin = mz.linear(cut, "ridge05")
    stack, hours = [], None
    for name in (unames or U_NAMES):
        have = [s for s in POR_MIEMBRO.get(name, useeds) if (mz.RES / "ablaciones" / name / f"{cut}_{s}" / "predicciones.pt").exists()]
        assert len(have) >= 3, (name, cut, have)
        p = 0
        for s in have:
            item = mz.load(name, cut, s)
            assert torch.equal(item["indices"], idx), (name, cut, s)
            hours = item["horas"]
            p = p + item[kind] / len(have)
        stack.append(p)
    for name in mz.PREVIAS:
        p = 0
        for s in pseeds:
            item = mz.load(name, cut, s)
            assert torch.equal(item["indices"], idx), (name, cut, s)
            p = p + item[kind] / len(pseeds)
        stack.append(p)
    stack.append(lin[kind])
    return idx, hours, torch.stack(stack)


def refit(data, useeds):
    idx, hours, st = cut_sources(u.INNER, useeds)
    keep = hours % 3 == 0
    err = (st - torch.as_tensor(data.y[idx.numpy()]).float())[:, keep]
    grams = []
    for v in range(4):
        e = err[..., v].flatten(1).double()
        grams.append(e @ e.T / e.shape[1])
    joint = sum(g / ridge.REF[v].double() ** 2 for v, g in enumerate(grams))
    return {"por_variable": torch.stack([mz.simplex(g / g.mean()) for g in grams], 1).float(),
            "comun": mz.simplex(joint / joint.mean())[:, None].expand(-1, 4).float()}


def main():
    torch.set_num_threads(8)
    data = starter.Data(starter.DATA)
    summary = json.loads((mz.RES / "ensambles" / "unet_residual" / "resumen.json").read_text(encoding="utf-8"))
    assert summary["fuentes"] == ALL
    frozen = {k: torch.tensor(w) for k, w in summary["pesos"].items()}
    configs = {f"3sem_{'-'.join(map(str, c))}": c for c in combinations(SEEDS5, 3)}
    configs["5sem"] = SEEDS5
    out = {"fuentes": ALL, "configs": {}}
    for label, useeds in configs.items():
        weights = {f"congelado_{k}": w for k, w in frozen.items()}
        weights.update({f"reajuste_{k}": w for k, w in refit(data, useeds).items()})
        res = {}
        for cut in ridge.CUTS:
            for kind in ("normal", "desfase"):
                idx, hours, st = cut_sources(cut, useeds, kind)
                target = torch.as_tensor(data.y[idx.numpy()]).float()
                for wname, w in weights.items():
                    p = mz.blend(st, w)
                    p[..., 0].clamp_(0, 100)
                    m = starter.measures(p, target, hours)["cada3h"]
                    res.setdefault(wname, {}).setdefault(kind, {})[cut] = m
        summ = {}
        for wname, r in res.items():
            summ[wname] = {"score": float(np.mean([r["normal"][c]["score"] for c in ridge.CUTS])),
                           "por_corte": {c: r["normal"][c]["score"] for c in ridge.CUTS},
                           "desfase": float(np.mean([r["desfase"][c]["score"] for c in ridge.CUTS])),
                           "rmse": {v: float(np.mean([r["normal"][c][v] for c in ridge.CUTS]))
                                    for v in ("RH", "T", "U", "V")}}
        out["configs"][label] = {"semillas_unet": list(useeds), "resultados": summ,
                                 "pesos_reajuste_por_variable": weights["reajuste_por_variable"].tolist()}
        print(label, {k: round(v["score"], 5) for k, v in summ.items()}, flush=True)
    threes = [k for k in configs if k.startswith("3sem")]
    print("\nResumen (media de cortes may16/jun01/jun16, horas cada 3 h)")
    for wname in out["configs"]["5sem"]["resultados"]:
        s3 = [out["configs"][k]["resultados"][wname]["score"] for k in threes]
        s5 = out["configs"]["5sem"]["resultados"][wname]["score"]
        orig = out["configs"]["3sem_0-37-73"]["resultados"][wname]["score"]
        print(f"{wname:24s} 3 sem (0/37/73)={orig:.5f}  3 sem (10 combinaciones) media={np.mean(s3):.5f} "
              f"min={np.min(s3):.5f} max={np.max(s3):.5f}  5 sem={s5:.5f}")
    folder = mz.RES / "ensambles" / "unet_mas_semillas"
    folder.mkdir(parents=True, exist_ok=True)
    starter.write_json(out, folder / "resumen.json")


if __name__ == "__main__":
    main()
