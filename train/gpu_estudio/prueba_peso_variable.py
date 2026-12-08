"""Aumenta el aporte de ridge para viento y lo reduce para humedad."""

from prueba_mezcla_cnn import run_blend


if __name__ == "__main__":
    run_blend("peso_variable", ["hora_peso"], [[0.85, 0.75, 0.65, 0.65]])
