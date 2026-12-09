"""auditoria_mezcla_final.py con la máscara de los miembros de solo viento (mismos argumentos)."""
import runpy

import mascara_viento

if __name__ == "__main__":
    print("fuentes de solo viento (sin peso en RH ni T):", mascara_viento.instalar())
    runpy.run_module("auditoria_mezcla_final", run_name="__main__")
