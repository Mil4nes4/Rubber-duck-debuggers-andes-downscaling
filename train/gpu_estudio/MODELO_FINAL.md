# Modelo final: mezcla U-Net residual + CNN + ridge con GFS futuro

**Score de validación: 0,50715** (media de los cortes 16 may, 1 jun y 16 jun de 2024; horas 00, 03, …, 21 UTC; referencias oficiales). El starter oficial da 0,4422 con la misma validación y la mezcla anterior del equipo, 0,486357.

| Corte | Score | RMSE RH (%) | RMSE T (K) | RMSE U (m/s) | RMSE V (m/s) |
|---|---:|---:|---:|---:|---:|
| 16 may – 31 may | 0,5213 | 8,677 | 0,772 | 1,500 | 1,333 |
| 1 jun – 15 jun | 0,5068 | 8,564 | 0,837 | 1,524 | 1,379 |
| 16 jun – 30 jun | 0,4934 | 8,802 | 0,827 | 1,532 | 1,476 |

Cada corte se evalúa con modelos ajustados solo con fechas anteriores. Los pesos de la mezcla de cada corte salen de las predicciones fuera de muestra de los tramos anteriores (origen móvil, desde el tramo 30 abr – 15 may). No se usan datos externos.

## Componentes

| Fuente | Qué es | Semillas | Peso RH / T / U / V |
|---|---|---|---|
| `ures_e45` | U-Net con FiLM por hora; predice la anomalía WRF menos la anomalía del GFS interpolado; GFS en t−2, t−1, t; 45 épocas | 0, 37, 73, 11, 23 | 0,15 / 0,19 / 0,32 / 0,30 |
| `ures_e45_dia` | Igual, con GFS desde las 00 UTC del día (−9, −6, −3, −2, −1, 0) sin cruzar el reinicio diario del WRF | 12 semillas | 0,46 / 0,39 / 0,34 / 0,30 |
| `residuo_gfs_hora_peso` | CNN previa del equipo (residuo sobre GFS, hora one-hot, peso ×2 desde mayo) | 0, 37, 73 | 0,20 / 0,10 / 0,16 / 0,20 |
| `hora_peso`, `peso_mayjun` | CNN previas del equipo | 0, 37, 73 | pequeños |
| ridge `f1_2_3_6` | Ridge por celda (λ=0,05) con GFS en t, t−1, t−2 **y t+1, t+2, t+3, t+6** | — | 0,15 / 0,18 / 0,14 / 0,13 |
| `ures_w48` | U-Net angosta | 0, 37, 73, 11 | ~0 |

Sobre el GFS futuro: el GFS es un pronóstico. En `test.npz` y en el producto (Open-Meteo) las horas siguientes a la hora objetivo ya están disponibles. Solo se usan entradas GFS, nunca WRF, así que no hay fuga del objetivo.

## Cómo reproducir el CSV de Kaggle

Desde `train/gpu_estudio/`, con `data/` completo (train.npz, test.npz, static.npz, sample_submission.csv):

```bash
# 1) Predicciones de validación (tramo interno + 3 cortes) de cada miembro
python unet_variantes2.py ures_e45 --semillas 0 37 73 11 23
python unet_variantes2.py ures_e45_dia --semillas 0 37 73 11 23 5 61 97 3 17 29 41
python unet_residual.py ures_w48 --semillas 0 37 73 11
python cnn_semillas_extra.py --semillas 0 37 73   # las 3 CNN previas (25 épocas)
python ridge_lambda.py                 # ridge λ=0,05 (base)
python ridge_futuro.py --futuros 1 2 3 6

# 2) Pesos, validación y ajuste final con todo train -> CSV
python ajustar_final.py --nombre final_r6d12 --ridge f1_2_3_6 \
  --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11
python ../../tools/verificar_submission.py results/ajuste_exploracion/final_r6d12/submission_final_r6d12.csv
```

`ajustar_final.py --solo_pesos` calcula solo los pesos y el score de validación, sin entrenar. Con una RTX 4070 de laptop cada U-Net tarda unos 2–3 minutos por ajuste. Hay que correr un entrenamiento a la vez: con 16 GB de RAM, tres en paralelo se quedan sin memoria.

Los pesos `.pt`, las predicciones y los CSV no se versionan (`.gitignore`). Quedan en la laptop de Wilson, en `results/ajuste_exploracion/` y `results/ablaciones/`.

## Qué se probó y no sirvió

El detalle de los 67 experimentos, con la métrica antes y después, está en [`results/registro_experimentos.md`](results/registro_experimentos.md). En resumen, no mejoraron:
- canales extra en la U-Net (GFS futuro, GFS de las 00 UTC, quitar el residuo);
- stacking con LightGBM, o LightGBM como miembro;
- pesos por hora o por banda de altitud y correcciones de sesgo;
- MC-dropout, suavizado espacial o temporal;
- 60 épocas, ancho 112, lr 2e-3;
- más semillas de las CNN previas.

Un oráculo que elimina todo el error de escala ≥30 km queda en ~0,58–0,59, así que el margen restante sin datos externos es pequeño.

## Archivos principales

- `ajustar_final.py`: pesos, validación, ajuste final y CSV.
- `unet_residual.py`, `unet_variantes2.py`: U-Net residual y sus variantes.
- `ridge_futuro.py`: ridge con GFS de horas posteriores.
- `mezcla_unet.py`, `prueba_mas_semillas.py`, `prueba_stacking.py`: carga de fuentes y pesos por variable (simplex).
- `resumen_pilotos.py`: compara variantes por semilla en un tramo.

## Actualización del 8 de diciembre: secuencia diaria y corrección de sesgo reciente

**Validación: 0,50981** (0,5236 / 0,5085 / 0,4973). En Kaggle, `final_r6d12` dio 0,51147 y la versión con la corrección simple (`sesgo04`) dio 0,51253.

Qué se añadió sobre la mezcla anterior:

| Paso | Validación | Archivo |
|---|---:|---|
| Mezcla anterior (`final_r6d12`) | 0,50715 | — |
| + `useq_e45_d3`: U-Net que predice el día WRF completo, con pesos compartidos entre horas, convolución temporal y 3 h de GFS posterior; 5 semillas | 0,50781 | `unet_secuencia.py` |
| + corrección de sesgo reciente, dentro de muestra (factor 0,4) | 0,50879 | `sesgo_reciente.py`, `corregir_sesgo_final.py` |
| + corrección de sesgo reciente por ajuste cruzado (factor 0,3) | 0,50981 | `sesgo_cruzado.py`, `corregir_sesgo_cruzado_final.py` |

Hallazgo que motiva la corrección: los modelos pierden ~0,04 de score por cada 2 semanas que se alejan de su fecha de ajuste, y esa caída es un sesgo lento por celda y hora, común a todas las fuentes y persistente durante semanas. El test llega a 5 semanas después del ajuste y la validación solo cubre 2. Ese sesgo no se predice con el GFS ni con la tendencia previa (registro #79–#88); lo único que ayuda es medirlo en las últimas 2 semanas de ajuste y restarlo.

Cómo reproducir, después de los pasos de arriba:

```bash
python unet_secuencia.py useq_e45_d3 --semillas 0 37 73 11 23
python ajustar_final_fable.py --nombre final_fable_s5 --ridge f1_2_3_6   --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11 useq_e45_d3=0,37,73,11,23
python sesgo_cruzado.py --generar --corte todo
python corregir_sesgo_cruzado_final.py --nombre final_fable_s5 --factor 0.3
```

No mejoraron: pseudo-etiquetas, búsqueda de hiperparámetros de la secuencia, código de régimen por quincena, pesos de mezcla según el alejamiento y amortiguar la corrección. El detalle está en el registro, #68–#90.


## Actualización del 8 de diciembre (tarde): miembros del equipo en la mezcla

Validación 0,50977 → **0,51224** (may16 0,5241 / jun01 0,5117 / jun16 0,5009), con la corrección de sesgo aplicada a la mezcla completa.

| Paso | Validación |
|---|---|
| Mezcla con secuencia y sesgo cruzado (sección anterior) | 0,50977 |
| + `udv_e45`: `ures_e45` con el viento como velocidad y dirección (idea y piloto del equipo, `x_dirvel.py`; módulo `unet_dirvel.py`), 5 semillas | 0,51129 |
| + `oro_v2`: modelo orográfico V2 del equipo (`train/modelo_orografico_v2.py`, vía `orografico_fuente.py`), 3 semillas en validación | **0,51224** |

Pesos finales (RH, T, U, V): `udv_e45` 0,136 / 0,228 / 0,460 / 0,325; `oro_v2` 0,348 / 0,313 / 0,138 / 0,135; `ures_e45_dia` 0,051 / 0,073 / 0,134 / 0,134;
`useq_e45_d3` 0,205 / 0 / 0,074 / 0,067; `ures_e45` 0 / 0 / 0 / 0,078; `residuo_gfs_hora_peso` 0,145 / 0,076 / 0,073 / 0,127; ridge 0,116 / 0,165 / 0,115 / 0,119;
`hora_peso` 0 / 0,145 / 0,005 / 0; `peso_mayjun` 0 / 0 / 0 / 0,016.

Cómo reproducirlo (después de los pasos de la sección anterior):

```bash
python unet_dirvel.py --semillas 0 37 73 11 23        # udv_e45 en los 4 tramos
python orografico_fuente.py --semillas 0 37 73        # oro_v2 en los 4 tramos
python sesgo_cruzado_miembros.py --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 \
  ures_w48=0,37,73,11 useq_e45_d3=0,37,73,11,23 udv_e45=0,37,73,11,23 oro_v2=0,37,73          # tabla de validación
python ajustar_final_apilado.py --nombre final_fable_udv_oro --ridge f1_2_3_6 \
  --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11 \
  useq_e45_d3=0,37,73,11,23 udv_e45=0,37,73,11,23 oro_v2=0,17,37,73,101
python corregir_sesgo_cruzado_final.py --nombre final_fable_udv_oro --factor 0.3
```

Para el test, `oro_v2` usa el modelo que su autor ajustó con todo train (5 semillas: 0, 17, 37, 73, 101; `modelo_orografico_v2_final.pt`), separado en
`results/ajuste_exploracion/modelos_finales/oro_v2_<semilla>/modelo.pt`. Si esos archivos no existen, `ajustar_final_apilado.py` lo reentrena con `fit_v2`.

Probado y descartado en esta tanda (registro #97–#103): recencia en el ridge, U-Net apilada sobre el ridge, entrenar sin autocast.

### Cuarta fuente del equipo: `udv_oro` (validación 0,51224 → **0,51304**; may16 0,5254 / jun01 0,5124 / jun16 0,5013)

`udv_oro` es la arquitectura orográfica V2 con la salida de velocidad y dirección (`orografico_dirvel.py` de la rama `modelo/mezcla-orografico-dirvel`;
equivale a `python unet_dirvel.py --variante udv_oro`). La entrenó el equipo en otra máquina; `importar_udv_oro.py` copia sus predicciones de validación
(tras comprobar índices y score) y arma los checkpoints de test, que reproducen sus predicciones (diferencia media 0,0003).

Pesos finales (RH, T, U, V): `udv_oro` 0,264 / 0,402 / 0,165 / 0,190; `udv_e45` 0,098 / 0,159 / 0,368 / 0,202; `oro_v2` 0,189 / 0,058 / 0,076 / 0,062;
`useq_e45_d3` 0,184 / 0 / 0,071 / 0,068; `ures_e45_dia` 0 / 0 / 0,099 / 0,090; `ures_e45` 0 / 0 / 0,032 / 0,145; el resto, CNN previas y ridge.

```bash
python importar_udv_oro.py <carpeta_validacion> <carpeta_test>      # o: python unet_dirvel.py --variante udv_oro --semillas 0 37 73
python ajustar_final_apilado.py --nombre final_equipo_udv_oro --ridge f1_2_3_6   --unet ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11   useq_e45_d3=0,37,73,11,23 udv_e45=0,37,73,11,23 oro_v2=0,17,37,73,101 udv_oro=0,37,73,11,23
python corregir_sesgo_cruzado_final.py --nombre final_equipo_udv_oro --factor 0.3
```

**CSV final: `results/ajuste_exploracion/final_equipo_udv_oro/submission_final_equipo_udv_oro_cruzado03.csv`.**
Descartado después (registro #108): la salida de velocidad y dirección sobre el miembro diario (`udv_e45_dia`) mejora suelta pero no aporta a la mezcla.

## Especialista de las 00 UTC (8 de diciembre, noche)

La auditoría de la mezcla (`auditoria_mezcla_final.py`) mostró que a las 00 UTC el error es 4–6 veces menor que en el resto del día: el WRF se reinicia cada día a esa hora desde el GFS, así que el campo WRF de las 00 es casi una interpolación fija del GFS. Las U-Net no aprovechan del todo esa estructura (RMSE/REF de T/U/V a las 00: 0,13 / 0,10 / 0,12).

`especialista_00utc.py` ajusta un ridge por celda solo con las filas de las 00 UTC. Entradas: el GFS interpolado en la celda y las 4 variables en los 9 nodos GFS más cercanos. La configuración (9 nodos, λ = 0,3, sin componentes principales) se eligió en el tramo interno abr30. En las filas de las 00 UTC la predicción final es `(1 − w)·mezcla + w·especialista`, con `w` por variable ajustado en las 00 UTC de los tramos anteriores (origen móvil). RH se deja sin tocar porque el especialista de RH empeora con semanas de adelanto (`especialista_00utc_adelanto.py`); T, U y V se mantienen estables.

| Receta | may16 | jun01 | jun16 | media |
|---|---:|---:|---:|---:|
| Mezcla #107 con sesgo cruzado ×0,3 | 0,52543 | 0,51241 | 0,50129 | 0,51304 |
| + especialista de las 00 UTC (T, U, V) | 0,52615 | 0,51345 | 0,50185 | **0,51381** |

Comandos (CPU, unos 2 minutos):

```bash
python auditoria_mezcla_final.py --guardar auditoria.pt
python especialista_00utc.py --auditoria auditoria.pt --nombre final_equipo_udv_oro --tope 0 1 1 1
```

CSV: `results/ajuste_exploracion/final_equipo_udv_oro/submission_final_equipo_udv_oro_cruzado03_h00.csv`. Solo cambian las 80 850 filas de las 00 UTC; el resto es idéntico al CSV anterior. Solo usa entradas GFS; no usa WRF de test.

## Receta vigente (8 de diciembre, 21:00): miembro de solo viento y RH a las 00 UTC

Dos cambios más sobre la sección anterior, medidos con `medir_receta_final.py`:

| Paso | may16 | jun01 | jun16 | media |
|---|---:|---:|---:|---:|
| Mezcla #107 + sesgo ×0,3 + especialista de las 00 UTC | 0,52615 | 0,51345 | 0,50185 | 0,51381 |
| + factor 0,8 del sesgo solo para RH a las 00 UTC (`prueba_rh00_factor.py`) | 0,52624 | 0,51363 | 0,50201 | 0,51396 |
| + `udv_oro_w`: `udv_oro` entrenado solo con la pérdida de viento (`unet_dirvel_especialistas.py`) | 0,52633 | 0,51469 | 0,50225 | **0,51442** |

`udv_oro_w` no tiene peso en RH ni T (`mascara_viento.py`): esas salidas no se entrenan. Pesos finales en U / V: 0,295 / 0,210.

```bash
S=auditoria_w.pt
M="ures_e45=0,37,73,11,23 ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41 ures_w48=0,37,73,11 useq_e45_d3=0,37,73,11,23 udv_e45=0,37,73,11,23"
python unet_dirvel_especialistas.py --variante udv_oro_w --semillas 0 37 73          # 4 tramos
python entrenar_finales.py --variante udv_oro_w --semillas 0 37 73 11 23              # todo train
python auditoria_especialistas.py --guardar $S --unet $M oro_v2=0,37,73 udv_oro=0,37,73 udv_oro_w=0,37,73
python medir_receta_final.py $S                                                        # tabla de validación
python ajustar_final_especialistas.py --nombre final_equipo_w --ridge f1_2_3_6 --unet $M oro_v2=0,17,37,73,101 udv_oro=0,37,73,11,23 udv_oro_w=0,37,73,11,23
python corregir_sesgo_cruzado_final.py --nombre final_equipo_w --factor 0.3
python especialista_00utc.py --auditoria $S --nombre final_equipo_w --tope 0 1 1 1
python prueba_rh00_factor.py $S final_equipo_w 0.8
```

CSV: `results/ajuste_exploracion/final_equipo_w/submission_final_equipo_w_cruzado03_h00_rh08.csv`.

## Receta vigente (8 de diciembre, 21:45): + ridge físico de Piero — validación 0,51474

Igual que la receta de las 21:00, pero con el ridge físico de Piero (`tools/ridge_fisico.py` de `model_piero`: f1_2_3_6 + viento, tendencias, brisa, advección e inversión) en lugar de f1_2_3_6. Validación 0,51442 → **0,51474** (0,52668 / 0,51516 / 0,50236; registro #125). CSV: `results/ajuste_exploracion/final_equipo_wf/submission_final_equipo_wf_cruzado03_h00_rh08.csv`.

```bash
python ridge_fisico_mezcla.py                       # ridge por tramo -> results/ridge_futuro/<corte>_f1_2_3_6_fisico.pt
python auditoria_ridge_fisico.py --guardar $S --unet $M oro_v2=0,37,73 udv_oro=0,37,73 udv_oro_w=0,37,73
python medir_receta_final.py $S
python ajustar_final_ridge_fisico.py --nombre final_equipo_wf --ridge f1_2_3_6_fisico --unet $M oro_v2=0,17,37,73,101 udv_oro=0,37,73,11,23 udv_oro_w=0,37,73,11,23
python corregir_sesgo_cruzado_final.py --nombre final_equipo_wf --factor 0.3
python especialista_00utc.py --auditoria $S --nombre final_equipo_wf --tope 0 1 1 1
python prueba_rh00_factor.py $S final_equipo_wf 0.8
```

## Experimento en curso (8 de diciembre, 22:05): `udv_oro_w3` — pasos para continuar

Ganó el piloto de abr30 (registro #131). Se mide como miembro extra de la mezcla con el ridge físico (receta de las 21:45, base 0,51474). Desde `train/gpu_estudio`, con `S`=archivo de auditoría y `M` como arriba:

```bash
# 1. Matriz de validación (GPU, ~30 min; salta las corridas que ya tienen metricas.json)
python unet_dirvel_especialistas2.py --variante udv_oro_w3 --semillas 0 37 73
# 2. Medir en la mezcla (CPU, ~2 min): adoptar solo si la media sube y no baja en ningún corte
RIDGE_TAG=f1_2_3_6_fisico python auditoria_ridge_fisico.py --guardar $S --unet $M oro_v2=0,37,73 udv_oro=0,37,73 udv_oro_w=0,37,73 udv_oro_w3=0,37,73
python medir_receta_final.py $S
# 3. Solo si sube: modelos con todo train (GPU, ~20 min) y CSV
python entrenar_finales.py --variante udv_oro_w3 --semillas 0 37 73 11 23
python ajustar_final_ridge_fisico.py --nombre final_equipo_wf3 --ridge f1_2_3_6_fisico --unet $M oro_v2=0,17,37,73,101 udv_oro=0,37,73,11,23 udv_oro_w=0,37,73,11,23 udv_oro_w3=0,37,73,11,23
python corregir_sesgo_cruzado_final.py --nombre final_equipo_wf3 --factor 0.3
python especialista_00utc.py --auditoria $S --nombre final_equipo_wf3 --tope 0 1 1 1
python prueba_rh00_factor.py $S final_equipo_wf3 0.8
```
Nota: `udv_oro_w3` ya está registrado en `unet_dirvel_especialistas.py`, así que `entrenar_finales.py` y `ajustar_final_ridge_fisico.py` lo reconocen sin cambios. `udv_oro_wv` solo existe en `unet_dirvel_especialistas2.py`.

## Receta vigente (8 de diciembre, 22:20): + calibración de RH alta y de T — validación 0,51545

Sobre la receta de las 21:45, sin entrenar nada (registro #133): RH predicha entre 86 y 100 % + residuo medio por tramo de 2 %, y T − 0,5 × sesgo medio (−0,049 K). Mejora los 3 cortes: 0,52752 / 0,51541 / 0,50342.
CSV definitivo: `results/ajuste_exploracion/final_equipo_wf/submission_final_equipo_wf_cruzado03_h00_rh08_rhcal_t05.csv`.

```bash
python receta_predicciones.py $S pred.pt          # predicción de validación de la receta completa
python calibracion_rh_alta.py pred.pt final_equipo_wf --t_factor 0.5 --t_hora 0.5   # 0,51584 (#135); sin --t_hora: 0,51545, Kaggle 0,51832
python ajuste_cruzado_u.py final_equipo_wf _cruzado03_h00_rh08_rhcal_t05_h05          # 0,51595 (#138)
python calibracion_t_por_rh.py pred.pt final_equipo_wf _cruzado03_h00_rh08_rhcal_t05_h05_u015   # ≈0,51625 (#140)
```
`udv_oro_w3` (sección anterior) quedó a medias por decisión (1 de 12 corridas); se puede retomar con el mismo comando.
