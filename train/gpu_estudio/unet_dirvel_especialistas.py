"""Tarea C: especialistas por variable sobre udv_oro (pérdida solo en viento, o solo en RH y T).

Registra variantes de unet_dirvel con multiplicadores de la pérdida por salida y las corre con el mismo CLI.
`udv_oro_base` es udv_oro sin cambios, para tener una referencia entrenada en esta misma máquina.
Uso: python unet_dirvel_especialistas.py --variante udv_oro_w --cortes abr30_calibracion --semillas 0
"""
import argparse

import torch

import ridge
import starter
import unet_dirvel as ud
import unet_residual as u

BASE = ud.VARIANTES["udv_oro"]
ud.VARIANTES.update({
    "udv_oro_base": {**BASE},
    "udv_oro_w": {**BASE, "pesos_salida": [0.0, 0.0, 1.0, 1.0, 1.0]},     # solo viento
    "udv_oro_rt": {**BASE, "pesos_salida": [1.0, 1.0, 0.0, 0.0, 0.0]},    # solo RH y T
    "udv_oro_w3": {**BASE, "pesos_salida": [0.33, 0.33, 1.0, 1.0, 1.0]},  # viento x3 respecto de RH y T
    "udv_oro_wuv": {**BASE, "pesos_salida": [0.0, 0.0, 1.0, 1.0, 1.0], "perdida_uv": 1.0},   # solo viento + error de U y V
    "udv_e45_w": {**ud.OPT, "pesos_salida": [0.0, 0.0, 1.0, 1.0, 1.0]},     # solo viento sobre la U-Net ures_e45
    "udv_e45_rt": {**ud.OPT, "pesos_salida": [1.0, 1.0, 0.0, 0.0, 0.0]},    # solo RH y T sobre la U-Net ures_e45
})

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variante", nargs="+", required=True, choices=list(ud.VARIANTES))
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    if ud.DEV != "cuda":
        raise RuntimeError("Este experimento requiere CUDA")
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for name in args.variante:
        for seed in args.semillas:
            for cut in args.cortes:
                ud.run(data, cut, seed, name)
