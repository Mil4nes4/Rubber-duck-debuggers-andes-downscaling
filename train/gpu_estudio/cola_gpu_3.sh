#!/usr/bin/env bash
# Más semillas para ures_e45 (el miembro con más peso), un proceso a la vez.
cd "$(dirname "$0")"
PY=../../../andes-gpu-venv/Scripts/python.exe
set -x
$PY -u unet_variantes2.py ures_e45 --semillas 5 61 97
echo COLA3_FIN
