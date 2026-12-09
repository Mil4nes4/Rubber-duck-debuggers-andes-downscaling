"""Tabla de sesgo_cruzado.py con otra variante de ridge en la mezcla (p. ej. f1_2_3_6_r20).

Uso: python sesgo_cruzado_ridge.py --ridge f1_2_3_6_r20
"""
import argparse

import torch

import prueba_pesos_region as pr
import sesgo_cruzado as sc

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ridge", required=True)
    parser.add_argument("--semilla", type=int, default=0)
    args = parser.parse_args()
    pr.RIDGE = args.ridge
    torch.set_num_threads(4)
    sc.evaluate(args.semilla)
