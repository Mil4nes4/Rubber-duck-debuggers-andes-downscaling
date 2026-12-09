"""auditoria_especialistas.py con el ridge físico (variable de entorno RIDGE_TAG; por defecto f1_2_3_6_fisico) en lugar de f1_2_3_6."""
import os
import runpy

import mascara_viento
import prueba_pesos_region as pr

if __name__ == "__main__":
    original = pr.patch_ridge

    def patch_ridge():
        pr.RIDGE = os.environ.get("RIDGE_TAG", "f1_2_3_6_fisico")
        original()

    pr.patch_ridge = patch_ridge
    print("fuentes de solo viento (sin peso en RH ni T):", mascara_viento.instalar())
    runpy.run_module("auditoria_mezcla_final", run_name="__main__")
