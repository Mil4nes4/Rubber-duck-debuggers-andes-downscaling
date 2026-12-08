#!/usr/bin/env bash
# Pilotos en el tramo interno: GFS de horas posteriores como entrada extra.
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
$PY -u unet_futuro.py ures_e45_fut3 ures_e45_fut6 ures_e45_dia_fut3 --cortes abr30_calibracion
echo COLA6_FIN
