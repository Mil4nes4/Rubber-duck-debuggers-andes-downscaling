#!/usr/bin/env bash
# Pilotos de la cuarta ronda en el tramo interno (3 semillas), uno a la vez.
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
$PY -u unet_variantes2.py ures_e60 ures_e45_dia ures_e45_w112 ures_e45_lr2 --cortes abr30_calibracion
echo COLA2_FIN
