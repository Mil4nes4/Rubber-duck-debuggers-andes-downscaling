"""Añade una tercera CNN que corrige directamente el GFS interpolado."""

from prueba_mezcla_cnn import run_blend


if __name__ == "__main__":
    run_blend("triple_cnn_residual",
              ["hora_peso", "peso_mayjun", "residuo_gfs_hora_peso"],
              [0.275, 0.275, 0.20])
