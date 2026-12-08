"""Prueba 40 épocas con la configuración ganadora de hora y peso doble."""

from prueba_hora_peso import run_experiment


if __name__ == "__main__":
    run_experiment("hora_peso_40", {"onehot": True, "recent": True}, epochs=40)
