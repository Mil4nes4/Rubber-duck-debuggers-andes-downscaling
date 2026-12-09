"""sesgo_cruzado_miembros.py con las variantes especialistas de udv_oro registradas."""
import runpy

import unet_dirvel_especialistas  # noqa: F401

if __name__ == "__main__":
    runpy.run_module("sesgo_cruzado_miembros", run_name="__main__")
