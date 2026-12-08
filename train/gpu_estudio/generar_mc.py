"""Genera predicciones MC-dropout para los checkpoints de validación como pseudo-miembro <miembro>_mc<N>.

Escribe results/ablaciones/<miembro>_mc<N>/<tramo>_<semilla>/predicciones.pt con las mismas claves
que las predicciones normales, para poder mezclarlas con prueba_stacking2.py / ajustar_final.py --solo_pesos.
"""
import argparse

import torch

import prueba_mc_dropout as mc
import starter
import unet_residual as u

TRAMOS = [u.INNER, "may16", "jun01", "jun16"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--miembros", nargs="+", required=True, help="ures_e45=0,37,73,11,23")
    parser.add_argument("--pasadas", type=int, default=16)
    args = parser.parse_args()
    data = starter.Data(starter.DATA)
    for item in args.miembros:
        name, seeds = item.split("=")
        for seed in [int(s) for s in seeds.split(",")]:
            for cut in TRAMOS:
                src = u.RESULTS / name / f"{cut}_{seed}"
                dst = u.RESULTS / f"{name}_mc{args.pasadas}" / f"{cut}_{seed}"
                if (dst / "predicciones.pt").exists():
                    continue
                base = starter.read(src / "predicciones.pt")
                p = mc.predict_mc(starter.read(src / "modelo.pt"), data.x, data.times, base["indices"].numpy(),
                                  args.pasadas, seed)
                dst.mkdir(parents=True, exist_ok=True)
                starter.save({"normal": p, "desfase": p, "indices": base["indices"], "horas": base["horas"],
                              "fechas": base["fechas"]}, dst / "predicciones.pt")
                target = torch.as_tensor(data.y[base["indices"].numpy()]).float()
                s0 = starter.measures(base["normal"], target, base["horas"])["cada3h"]["score"]
                s1 = starter.measures(p, target, base["horas"])["cada3h"]["score"]
                print(f"{name} {cut}_{seed} det={s0:.4f} mc={s1:.4f}", flush=True)


if __name__ == "__main__":
    main()
