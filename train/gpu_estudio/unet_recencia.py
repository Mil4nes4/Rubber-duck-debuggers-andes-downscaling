"""Variantes U-Net con peso por recencia de vida media 30 días sobre las recetas e45.

Propuesta del equipo: la recencia exponencial se descartó (#26) midiéndola solo en el tramo interno
(30 abr-15 may); en el ridge mejora en los cortes de junio. Aquí se prueba en las U-Net sin tocar
unet_variantes2.py (solo registra variantes nuevas; el ajuste es el mismo v2.fit).
Uso: python unet_recencia.py ures_e45_exp30 ures_e45_dia_exp30 --cortes jun01 jun16 --semillas 0 37 73
"""
import unet_residual as u
import unet_variantes2 as v2

E45 = v2.E45
u.VARIANTES.update({
    "ures_e45_exp30": {**E45, "reciente": ("exp", 30)},
    "ures_e45_dia_exp30": {**E45, "diario": True, "lags": ("init", -9, -6, -3, -2, -1, 0), "reciente": ("exp", 30)},
})

if __name__ == "__main__":
    v2.main()
