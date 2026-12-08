#!/usr/bin/env bash
# Pilotos en el tramo interno: e45 + GFS de las 00 UTC, y e45 sin residuo (diversidad).
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
$PY -u unet_variantes2.py ures_e45_init ures_e45_sinres --cortes abr30_calibracion
echo COLA5_FIN
