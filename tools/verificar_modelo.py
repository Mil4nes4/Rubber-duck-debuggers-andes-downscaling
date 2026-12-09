"""Comprueba la carga y la inferencia de un checkpoint local de confianza."""

import argparse
import sys
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("modelo", type=Path, help="checkpoint .pt de confianza")
    args = parser.parse_args()

    try:
        import numpy as np
        import torch

        sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
        from modelo_ensamble import ModeloEnsamble

        torch.set_num_threads(2)
        modelo = ModeloEnsamble(args.modelo)
        # Campos sintéticos en unidades GFS y horas consecutivas para probar los rezagos.
        entrada = np.empty((3, 17, 13, 4), dtype=np.float32)
        entrada[:] = [60, 280, 2, -1]
        salida = modelo.predecir(entrada, ["2024060100", "2024060101", "2024060102"])
        if salida.shape != (3, 70, 35, 4):
            raise ValueError(f"forma de salida inesperada: {salida.shape}")
        if not np.isfinite(salida).all():
            raise ValueError("la salida contiene NaN o infinitos")
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1

    print(f"OK: {modelo.descripcion}; salida {salida.shape}, valores finitos")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
