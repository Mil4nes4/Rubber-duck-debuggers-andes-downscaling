"""Ajusta con todo train las semillas de una variante de unet_dirvel y las deja donde las busca ajustar_final.py.

Uso: python entrenar_finales.py --variante udv_oro_w --semillas 0 37 73 11 23
"""
import argparse
import time

import numpy as np
import torch

import mezcla_unet as mz
import starter
import unet_dirvel as ud
import unet_dirvel_especialistas  # noqa: F401

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variante", required=True, choices=list(ud.VARIANTES))
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73, 11, 23])
    args = parser.parse_args()
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    rows = np.arange(len(data.times))
    for seed in args.semillas:
        path = mz.RES / "ajuste_exploracion" / "modelos_finales" / f"{args.variante}_{seed}" / "modelo.pt"
        if path.exists():
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        start = time.monotonic()
        starter.save(ud.fit(data, rows, seed, ud.VARIANTES[args.variante], path.parent), path)
        print(f"final {args.variante}_{seed} {time.monotonic() - start:.0f}s", flush=True)
