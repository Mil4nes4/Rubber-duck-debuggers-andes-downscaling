"""ajustar_final_apilado.py con las variantes especialistas de udv_oro registradas (udv_oro_w, udv_oro_rt, ...).

Mismos argumentos que ajustar_final.py.
"""
import unet_dirvel_especialistas  # noqa: F401  (registra las variantes antes de que se copien a u.VARIANTES)
import ajustar_final_apilado as afa

if __name__ == "__main__":
    afa.af.main()
