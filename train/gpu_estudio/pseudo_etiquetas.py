"""Auto-entrenamiento transductivo: un alumno se ajusta con train + pseudo-etiquetas del tramo a evaluar.

Maestro de cada tramo = mezcla actual (final_r6d12) con pesos de origen móvil: solo usa modelos
ajustados antes del tramo y pesos de tramos anteriores (en el tramo interno, sin tramos previos,
es la media de ures_e45 y ures_e45_dia). El maestro predice las entradas GFS del tramo; nunca
se usa WRF del tramo. El alumno recibe esas predicciones como etiquetas de las horas del tramo.

Uso:
  python pseudo_etiquetas.py --maestro                      # escribe results/pseudo/<tramo>.pt
  python pseudo_etiquetas.py ures_e45_ps --cortes abr30_calibracion --semillas 0 37 73
"""
import argparse
import copy

import numpy as np
import torch

import mezcla_unet as mz
import ridge
import starter
import unet_residual as u
import unet_variantes2 as v2
import unet_secuencia as us

ROOT = mz.RES / "pseudo"
MAESTRO = {"ures_e45": [0, 37, 73, 11, 23], "ures_e45_dia": [0, 37, 73, 11, 23, 5, 61, 97, 3, 17, 29, 41],
           "ures_w48": [0, 37, 73, 11]}
NUEVAS = {
    "ures_e45_ps": {**v2.E45, "pseudo": True},
    "ures_e45_dia_ps": {**u.VARIANTES["ures_e45_dia"], "pseudo": True},
    "useq_e45_d3_ps": {**us.NUEVAS["useq_e45_d3"], "pseudo": True},
}
STARTS = {u.INNER: u.INNER_RANGE[0], **{c: r[0] for c, r in ridge.CUTS.items()}}


def teachers():
    import prueba_mas_semillas as ms
    import prueba_pesos_region as pr
    import prueba_stacking as ps
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(MAESTRO)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in MAESTRO.values() for s in v})
    cache = {}
    ROOT.mkdir(parents=True, exist_ok=True)
    for k, w in enumerate(ps.WINDOWS):
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(MAESTRO))
        y = torch.as_tensor(data.y[idx.numpy()]).float()
        cache[w] = st - y
        if k == 0:
            p = st[:2].mean(0)
        else:
            p = mz.blend(st, ps.gram_weights([cache[q] for q in ps.WINDOWS[:k]]))
        p[..., 0].clamp_(0, 100)
        print(w, "maestro score=%.5f" % starter.measures(p, y, hours)["cada3h"]["score"], flush=True)
        starter.save({"indices": idx, "pred": p}, ROOT / f"{w}.pt")


ANTERIOR = u.fit


def fit(data, rows, seed, opt, folder, deadline=lambda: None):
    if not opt.get("pseudo"):
        return ANTERIOR(data, rows, seed, opt, folder, deadline)
    last = max(data.times[rows])
    window = min((w for w, s in STARTS.items() if s > last), key=STARTS.get)
    teacher = starter.read(ROOT / f"{window}.pt")
    idx = teacher["indices"].numpy()
    assert not np.intersect1d(idx, rows).size and min(data.times[idx]) > last
    extended = copy.copy(data)
    extended.y = data.y.copy()
    extended.y[idx] = teacher["pred"].numpy()
    return ANTERIOR(extended, np.concatenate([rows, idx]), seed, opt, folder, deadline)


u.VARIANTES.update(NUEVAS)
u.fit = fit


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variantes", nargs="*", choices=list(u.VARIANTES))
    parser.add_argument("--maestro", action="store_true")
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    torch.set_num_threads(4)
    if args.maestro:
        teachers()
    data = starter.Data(starter.DATA)
    for name in args.variantes:
        for seed in args.semillas:
            for cut in args.cortes:
                u.run(data, name, cut, seed)


if __name__ == "__main__":
    main()
