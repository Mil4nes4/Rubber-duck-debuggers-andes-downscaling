#!/usr/bin/env bash
# Un proceso GPU a la vez.
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
# 1) CSV de respaldo con la mejor receta medida (0,50485)
$PY -u ajustar_final.py --nombre final_e45 --unet ures_e45=0,37,73,11,23 ures_dia=0,37,73,11,23,5 ures_w48=0,37,73,11
$PY ../../tools/verificar_submission.py results/ajuste_exploracion/final_e45/submission_final_e45.csv
# 2) ures_e45_dia en los 3 cortes (3 semillas) y semillas 11/23 en los 4 tramos
$PY -u unet_variantes2.py ures_e45_dia --cortes may16 jun01 jun16
$PY -u unet_variantes2.py ures_e45_dia --semillas 11 23
# 3) más semillas para ures_e45
$PY -u unet_variantes2.py ures_e45 --semillas 5 61 97
echo COLA4_FIN
