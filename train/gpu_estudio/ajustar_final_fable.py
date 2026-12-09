"""Igual que ajustar_final.py, pero admite miembros de secuencia diaria (unet_secuencia.py).

Uso: los mismos argumentos que ajustar_final.py, por ejemplo
  python ajustar_final_fable.py --nombre final_fable --ridge f1_2_3_6 \
    --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11 useq_e45_d3=0,37,73,11,23
"""
import ajustar_final as af      # primero: guarda el fit original de unet_residual
import unet_secuencia as us     # registra las variantes useq_* y sustituye u.fit / u.predict

af.v2.fit = us.fit_any          # las variantes no originales se ajustan con el despachador

if __name__ == "__main__":
    af.main()
