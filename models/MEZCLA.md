# Mezcla del envío final en la página (versión para GFS en vivo)

`models/mezcla/` contiene un archivo por miembro (`<miembro>.pt`, schema `mezcla/1`) con sus semillas, exportados con `tools/exportar_mezcla.py` desde `train/gpu_estudio/results/ajuste_exploracion/modelos_finales/` de la rama `modelo/wilson-fable` (modelos ajustados con todo train). Los pesos de las redes van en float16 para que pesen la mitad; la grilla y la normalización van en float32. `app/modelo_mezcla.py` los carga, corre el código de inferencia original (copia en `app/mezcla_src/`; el único cambio es que `pandas` es opcional) y combina los miembros con un peso por variable.

`app/generar_pronostico.py` prueba en orden `models/mezcla/` → `modelo_udv_e45.pt` → `modelo_final.pt` → `modelo_provisional.pt` y usa el primero que cargue y dé valores físicamente razonables. Para la mezcla pide al GFS 24 h pasadas (los miembros diarios usan el GFS desde las 00 UTC del día) y 6 h de más al final (los orográficos usan t+1..t+3); solo publica desde la hora actual.

## Qué es igual al envío de Kaggle y qué no

| Componente del envío final | En la página | Motivo |
|---|---|---|
| `udv_oro`, `udv_e45`, `oro_v2` (5 semillas) | Igual | Solo usan GFS |
| `udv_oro_w`, `ures_e45`, `ures_e45_dia` | Igual, con 3 semillas (Kaggle: 5, 5 y 12) | Para que el total de pesos quede por debajo de ~150 MB |
| `useq_e45_d3` (secuencia diaria) | No incluido | Viable en vivo (solo GFS del día + 3 h), pero falta exportar su módulo (`unet_secuencia.py`) y sus pesos |
| CNN previas (`residuo_gfs_hora_peso`, `hora_peso`, `peso_mayjun`) | No incluidas | Su normalización se calcula con `train.npz` al cargar; habría que exportarla |
| Ridge físico `f1_2_3_6_fisico` (GFS t+1, t+2, t+3, t+6) | No incluido | Sus rasgos se calculan con `ridge.Dataset`, que lee `train.npz`; habría que exportar esas estadísticas. En vivo, las últimas 6 h del horizonte no tienen t+6 |
| Corrección de sesgo reciente (ajuste cruzado ×0,3) | No incluida | Es una tabla fija por celda y hora medida en las últimas semanas de train (may–jun 2024), pensada para julio 2024. En vivo solo podría aplicarse como constante y fuera de esa temporada puede empeorar |
| Especialista 00 UTC, factor RH 00 UTC ×0,8, calibraciones de RH alta, T, U y T según RH | No incluidos | Ajustes finos pequeños, ajustados sobre la receta completa |

Pesos por variable: los de `final_equipo_wf/receta.json` (el envío final) para los miembros incluidos, renormalizados para que cada variable sume 1 (ver `PESOS_RECETA` en `app/modelo_mezcla.py`). Los miembros que faltan pesan, en el envío, 0,46 / 0,40 / 0,27 / 0,31 de RH / T / U / V.
