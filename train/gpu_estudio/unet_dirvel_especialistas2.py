"""Más especialistas de viento sobre udv_oro (mismos argumentos que unet_dirvel_especialistas.py).

udv_oro_wv : solo viento, con más peso en la dirección V (V es la variable con más error: RMSE/REF ~0,68)
udv_oro_w3 : ya registrado (viento x3 respecto de RH y T)
Uso: python unet_dirvel_especialistas2.py --variante udv_oro_wv --cortes abr30_calibracion --semillas 0
"""
import runpy

import unet_dirvel as ud
import unet_dirvel_especialistas  # noqa: F401  (registra udv_oro_w, udv_oro_w3, ...)

ud.VARIANTES.update({
    "udv_oro_wv": {**ud.VARIANTES["udv_oro"], "pesos_salida": [0.0, 0.0, 1.0, 0.5, 1.5]},
})

if __name__ == "__main__":
    runpy.run_module("unet_dirvel_especialistas", run_name="__main__")
