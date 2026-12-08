"""Extiende el starter a 50 épocas y ajusta la duración de OneCycleLR."""

from prueba_hora_peso import run_experiment


if __name__ == "__main__":
    run_experiment("starter_50", {}, epochs=50)
