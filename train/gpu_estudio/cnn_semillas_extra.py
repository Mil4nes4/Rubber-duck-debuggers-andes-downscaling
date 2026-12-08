"""Entrena las tres CNN previas del ensamble con semillas adicionales en el tramo interno y los tres cortes.

Misma receta que prueba_hora_peso.py / prueba_residuo_gfs.py / peso_mayjun (25 épocas).
Uso: python cnn_semillas_extra.py --semillas 11 23
"""
import argparse
from functools import partial

import torch

import prueba_residuo_gfs
import ridge
import starter
import unet_residual as u
from ajustar_unet import OPCIONES_CNN


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--semillas", nargs="+", type=int, required=True)
    args = parser.parse_args()
    torch.set_num_threads(4)
    ridge.CUTS[u.INNER] = u.INNER_RANGE
    starter.VARIANTS.update(OPCIONES_CNN)
    starter.build = partial(prueba_residuo_gfs.build, fallback=starter.build)
    starter.EPOCHS = 25
    data = starter.Data(starter.DATA)
    for seed in args.semillas:
        for name in OPCIONES_CNN:
            for cut in (u.INNER, "may16", "jun01", "jun16"):
                starter.run(data, cut, seed, lambda: None, name)


if __name__ == "__main__":
    main()
