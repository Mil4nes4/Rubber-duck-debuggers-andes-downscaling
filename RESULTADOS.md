# Registro de resultados

Cada experimento relevante se anota aquí. Validación: corte temporal (últimas dos semanas de junio de 2024). El score es 1 − promedio(RMSE / RMSE de la climatología); 0 equivale a la climatología y 1 a un resultado perfecto.

| Fecha | Responsable | Rama / notebook | Descripción del cambio | RMSE RH | RMSE T | RMSE U | RMSE V | Score validación | Score Kaggle (público) | Pesos | Conclusión |
|---|---|---|---|---|---|---|---|---|---|---|---|
| | | `train/starter_notebook.ipynb` | Baseline oficial (CNN pequeña con relieve) | | | | | | ≈ 0.40 | `models/modelo.pt` | Línea base |
| 2026-12-05 | Wilson | `modelo/wilson-mezcla-final`, `train/gpu_estudio/MODELO_FINAL.md` | Mezcla: 2 U-Net residuales (45 épocas, 5 y 12 semillas) + 3 CNN previas + ridge con GFS t+1/2/3/6, pesos por variable con origen móvil | 8.80 | 0.827 | 1.532 | 1.476 | 0.4934 (corte 16 jun; media de 3 cortes 0.5072) | sin enviar | locales (no versionados) | Mejor validación del equipo; CSV `submission_final_r6d12.csv` |
| 2026-12-08 | Wilson | `modelo/wilson-fable` | + secuencia diaria (`useq_e45_d3`) + corrección de sesgo reciente ×0,4 (`final_fable_s5_sesgo04`) | | | | | 0.50879 (media 3 cortes) | **0.51253** | rama `modelo/wilson-fable` | Mejor envío medido en Kaggle |
| 2026-12-08 | Piero | `model_piero`, `tools/ridge_fisico.py` | Ridge `f1_2_3_6` + términos físicos (viento \|V\|, U·V, U², V², U·∂z/∂x+V·∂z/∂y; tendencias de T; contraste T costa–sierra) | 9.618 | 0.913 | 1.707 | 1.619 | ridge solo 0.45240 (frente a 0.44844) | — | ridge, ~15 s por corte | Mejora los 3 cortes; q como columna empeora (descartada) |
| 2026-12-08 | Piero | `tools/mezcla_oof.py` | `final_r6d12` con el ridge sustituido por `ridge_fisico` + OrographicV2 (3 semillas fuera de muestra) | 8.719 (jun16) | 0.813 | 1.525 | 1.470 | 0.50976 (LOCO; 0.52443 / 0.50766 / 0.49720) | sin enviar | — | +0.00262 frente a `final_r6d12` |
| 2026-12-08 | Wilson | `modelo/wilson-fable` | Mezcla `final_equipo_udv_oro` (+ udv_e45, oro_v2, udv_oro) + sesgo cruzado ×0,3 + especialista de las 00 UTC + RH a las 00 con factor 0,8 | | | | | 0.51396 (validación de Wilson) | sin enviar | rama `modelo/wilson-fable` (.pt) | Regenerada en local y verificada contra `receta.json` (diferencia ≤ 5·10⁻⁵) |
| 2026-12-08 | Piero | `train/submission_notebook.ipynb` | Lo anterior + ridge sustituido por `ridge_fisico` con advección (T, RH, \|∇T\|, \|∇RH\|) e inversión nocturna (amplitud del día × Δz × noche) | | | | | ~0.5141 (estimado: 0.51396 + ganancia de la sustitución) | sin enviar | — | **Envío oficial**: `submission_wilson_fable_swap_fisico_adveccion_inversion_h00_rh08.csv` |

Métrica de validación en las filas desde el 2026-12-08: referencias oficiales (`1 − mean(RMSE/REF)`, REF = 25.360 / 2.0652 / 2.6776 / 2.0876), RMSE global por variable, horas UTC múltiplo de 3 y cortes may16, jun01 y jun16. La bitácora completa está en `docs/bitacora_fases/`.

## Decisiones del equipo

| Fecha | Decisión | Justificación | Responsable | Siguiente acción |
|---|---|---|---|---|
| 2026-12-08 | La línea base oficial es 0.50715, no 0.51799 / 0.52040 | `score_3h` en `train/modelo_orografico_v2.py:282` hace `mean(axis=(0,1))` sobre `(N,70,35,4)`: calcula un RMSE por columna de longitud y siempre sale inflado | Piero | Cambiar a `axis=(0,1,2)` |
| 2026-12-08 | No validar con `models/modelo_orografico_v2_final.pt` | Se entrenó con el 100 % de train (fuga). V2 se reentrenó por corte (`tools/v2_oof.py`) | Piero | — |
| 2026-12-08 | Descartados: termodinámica (`T_adiab`, q), climatología con decaimiento, U-Net 2D+T, calibración por hora o altitud, pesos día/noche, MLP residual de viento | Fases 01, 02, 05 y 07: no mejoran o empeoran fuera de muestra; el viento depende del tiempo de cada día a escala menor que el GFS | Piero | — |
| 2026-12-08 | Envío oficial: `submission_wilson_fable_swap_fisico_adveccion_inversion_h00_rh08.csv`; respaldo: `submission_wilson_fable_swap_fisico_h00_rh08.csv` | Advección + inversión: ridge solo +0.00092 / +0.00013 / +0.00044 frente a `ridge_fisico`; en la mezcla +0.00025 / +0.00014 / +0.00006 | Piero | Subir a Kaggle |
