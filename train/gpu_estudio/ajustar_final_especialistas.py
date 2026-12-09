"""ajustar_final_apilado.py con las variantes especialistas de udv_oro registradas (udv_oro_w, udv_e45_w, ...).

Los miembros de solo viento («_w») quedan fuera de la mezcla de RH y T (mascara_viento.py).
Mismos argumentos que ajustar_final.py.
"""
import unet_dirvel_especialistas  # noqa: F401  (registra las variantes antes de que se copien a u.VARIANTES)
import ajustar_final_apilado as afa
import mascara_viento

if __name__ == "__main__":
    print("fuentes de solo viento (sin peso en RH ni T):", mascara_viento.instalar())
    afa.af.main()
