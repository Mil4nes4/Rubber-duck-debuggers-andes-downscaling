"""Prueba contexto de hasta 12 horas con máscara de observaciones faltantes."""

from prueba_dos_etapas import run_variant


if __name__ == "__main__":
    run_variant("dos_etapas_historial", lags=(12, 6, 2, 1, 0), recent=True)
