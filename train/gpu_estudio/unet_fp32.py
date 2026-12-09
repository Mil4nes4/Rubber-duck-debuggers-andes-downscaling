"""Variantes U-Net entrenadas sin autocast (precisión completa en vez de bfloat16).

El piloto de velocidad + dirección (udv_e45) entrena sin autocast y supera a ures_e45; aquí se separa
cuánto de esa mejora viene solo de quitar el autocast. Mismas opciones que la variante base.
Guarda en results/ablaciones/<variante>_fp32/. Uso: python unet_fp32.py ures_e45_fp32 --cortes jun01 --semillas 37
"""
import contextlib

import torch

torch.autocast = lambda *a, **k: contextlib.nullcontext()   # antes de importar los módulos de entrenamiento

import unet_residual as u      # noqa: E402
import unet_variantes2 as v2   # noqa: E402
import unet_secuencia as us    # noqa: E402,F401

for base in ("ures_e45", "ures_e45_dia", "useq_e45_d3"):
    u.VARIANTES[f"{base}_fp32"] = {**u.VARIANTES[base], "fp32": True}

if __name__ == "__main__":
    v2.main()
