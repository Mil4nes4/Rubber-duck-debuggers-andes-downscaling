# Registro de resultados

Cada experimento relevante se anota aquí. Validación: corte temporal (últimas dos semanas de junio de 2024). El score es 1 − promedio(RMSE / RMSE de la climatología); 0 equivale a la climatología y 1 a un resultado perfecto.

| Fecha | Responsable | Rama / notebook | Descripción del cambio | RMSE RH | RMSE T | RMSE U | RMSE V | Score validación | Score Kaggle (público) | Pesos | Conclusión |
|---|---|---|---|---|---|---|---|---|---|---|---|
| | | `train/starter_notebook.ipynb` | Baseline oficial (CNN pequeña con relieve) | | | | | | ≈ 0.40 | `models/modelo.pt` | Línea base |
| 2026-12-05 | Wilson | `modelo/wilson-mezcla-final`, `train/gpu_estudio/MODELO_FINAL.md` | Mezcla: 2 U-Net residuales (45 épocas, 5 y 12 semillas) + 3 CNN previas + ridge con GFS t+1/2/3/6, pesos por variable con origen móvil | 8.80 | 0.827 | 1.532 | 1.476 | 0.4934 (corte 16 jun; media de 3 cortes 0.5072) | 0.51147 | locales (no versionados) | Mejor validación del equipo; CSV `submission_final_r6d12.csv` |
| 2026-12-08 | Wilson | `modelo/wilson-fable`, `train/gpu_estudio/MODELO_FINAL.md` | Mezcla anterior + U-Net de secuencia diaria (5 semillas) + corrección de sesgo reciente por celda y hora | 8.76 | 0.823 | 1.523 | 1.470 | 0.4973 (corte 16 jun; media de 3 cortes 0.5098) | 0.51253 con la corrección simple (`sesgo04`); la de ajuste cruzado (`cruzado03`) pendiente de envío | locales (no versionados) | Mejor validación; CSV `submission_final_fable_s5_cruzado03.csv` |

## Decisiones del equipo

| Fecha | Decisión | Justificación | Responsable | Siguiente acción |
|---|---|---|---|---|
| | | | | |
