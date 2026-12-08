"""Prueba la pérdida RMSE normalizada por las referencias oficiales."""

from prueba_dos_etapas import run_variant


if __name__ == "__main__":
    run_variant("dos_etapas_rmse", rmse=True)
