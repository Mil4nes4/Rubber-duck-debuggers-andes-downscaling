#!/usr/bin/env bash
# Cola secuencial (un solo proceso GPU a la vez, para no agotar la RAM).
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
$PY -u unet_variantes2.py ures_e45 --cortes may16 jun01 jun16
$PY -u unet_residual.py ures_dia --semillas 23 5 --horas 3
$PY -u unet_variantes2.py ures_e45 --semillas 11 23
echo COLA1_FIN
