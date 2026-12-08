# Corrección convolucional sobre ridge por celda

## Referencia externa

Según el registro del equipo, el baseline oficial es el starter completo de 25 épocas. La fila `submission_baseline_cnn.csv` del leaderboard público registró 0,42782 en Kaggle sobre el test de julio y agosto. El equipo aún no había enviado una predicción. La variante C original se evaluó localmente en mayo y junio. La evaluación local del starter se limitó a una corrida de dos épocas. El presente estudio compara solo la lineal adaptada y su corrección CNN en los mismos cortes locales. El score de Kaggle se cita como contexto externo.

## Protocolo

Se comparó la variante C adaptada del ridge con una CNN residual en la grilla de 3 km.
El ridge usa GFS en t, t-1 y t-2, gradientes en t, PCA de 30 componentes del campo completo, 24 indicadores de hora UTC e interacciones entre cada indicador y el GFS local en t centrado por celda. Se ajusta al residuo sobre GFS bilineal con regularización de 0,01 por observación e intercepto libre.

Los cortes externos de 2024 comienzan el 16 de mayo, el 1 de junio y el 16 de junio. Cada corte termina al inicio del siguiente o al terminar junio. La lineal de evaluación usa todo el historial disponible anterior al corte. Para la CNN, el tramo de desarrollo se divide en cinco bloques contiguos. Cada predicción lineal de desarrollo excluye su bloque y al menos 24 horas a cada lado. Los ajustes de estos bloques pueden usar fechas posteriores al bloque dentro de desarrollo. Los siete días anteriores al corte se reservan para seleccionar la época con una separación adicional de un día. Su lineal se ajusta solo en desarrollo.

La CNN recibe la lineal, los tres campos GFS interpolados, el DEM, su diferencia con un promedio móvil de 9 × 9 y la proyección de la hora one-hot. Predice el residuo dividido por la RMSE climatológica oficial de cada variable. La capa de salida inicia en cero. Se combinan MSE normalizada y RMSE normalizada con peso uniforme o peso doble para observaciones de mayo y junio. Se usa AdamW, promedio exponencial de pesos y selección por score interno tras un mínimo de 40 épocas de entrenamiento, con un máximo de 64. Puede restaurarse un punto anterior a la época 40 si obtuvo el mejor score interno.

Se acota a [0, 100] la RH final de ambos modelos. En la prueba de desfase, todas las entradas GFS usadas por la validación se enfrían 1,5 K y se secan 8 puntos de RH, incluidos los rezagos. Se conservan las observaciones WRF y los parámetros ajustados. La prueba mide sensibilidad a una perturbación del GFS con WRF fijo.

## Reproducción

Desde PowerShell en la raíz del espacio de trabajo:

```powershell
$python = '.\Rubber-duck-debuggers-andes-downscaling\.venv\Scripts\python.exe'
& $python -B .\rdd-codex-cnn\experimento.py --experimento todos
& $python -B .\rdd-codex-cnn\experimento.py --experimento lineal
& $python -B .\rdd-codex-cnn\experimento.py --experimento mse
& $python -B .\rdd-codex-cnn\experimento.py --experimento rmse
& $python -B .\rdd-codex-cnn\experimento.py --experimento mse_mayjun
& $python -B .\rdd-codex-cnn\experimento.py --experimento rmse_mayjun
```

El primer comando de entrenamiento ejecuta la matriz completa. Los siguientes permiten ejecutar un solo experimento. Se omiten los resultados completos ya guardados y se reutilizan los ajustes lineales. Cada carpeta de corte guarda los checkpoints, las métricas por réplica y el seguimiento por época.

## Resultados

Las medias por corte ponderan por igual las semillas disponibles. La fila «media cortes» pondera cada corte por igual y se publica solo con todas las semillas configuradas. Δ CNN compara con la lineal del mismo corte y escenario. Δ desfase compara con el score nominal del mismo modelo.

| Modelo | Corte | Semillas | Score | Δ CNN | Score cada 3 h | RH | T | U | V | Score desfase | Δ desfase | Δ CNN con desfase |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lineal | may16 | 0 | 0.4408 | +0.0000 | 0.4583 | 10.495 | 0.902 | 1.742 | 1.535 | 0.2129 | -0.2279 | +0.0000 |
| lineal | jun01 | 0 | 0.4114 | +0.0000 | 0.4271 | 10.628 | 0.994 | 1.773 | 1.653 | 0.1435 | -0.2679 | +0.0000 |
| lineal | jun16 | 0 | 0.4234 | +0.0000 | 0.4330 | 9.882 | 0.935 | 1.771 | 1.675 | 0.2252 | -0.1982 | +0.0000 |
| lineal | media cortes | 0 | 0.4252 | +0.0000 | 0.4395 | 10.335 | 0.944 | 1.762 | 1.621 | 0.1939 | -0.2314 | +0.0000 |

### RMSE a las 00 UTC

| Modelo | Corte | RH | T | U | V |
|---|---|---:|---:|---:|---:|
| lineal | may16 | 5.633 | 0.428 | 0.771 | 0.720 |
| lineal | jun01 | 8.021 | 0.552 | 0.822 | 0.758 |
| lineal | jun16 | 6.962 | 0.430 | 0.603 | 0.589 |
| lineal | media cortes | 6.872 | 0.470 | 0.732 | 0.689 |

El [CSV de resultados](tabla_residual_previa.csv) incluye las 24 horas UTC, el subconjunto de cada tres horas, los valores por semilla, las medias y el detalle de ambos escenarios.

## Estado y recomendación

- mse. Pendientes may16/17, may16/37, may16/73, jun01/17, jun01/37, jun01/73, jun16/17, jun16/37, jun16/73.
- rmse. Pendientes may16/17, may16/37, may16/73, jun01/17, jun01/37, jun01/73, jun16/17, jun16/37, jun16/73.
- mse_mayjun. Pendientes may16/17, may16/37, may16/73, jun01/17, jun01/37, jun01/73, jun16/17, jun16/37, jun16/73.
- rmse_mayjun. Pendientes may16/17, may16/37, may16/73, jun01/17, jun01/37, jun01/73, jun16/17, jun16/37, jun16/73.

Aún no hay una configuración CNN completa en los tres cortes. La recomendación queda pendiente. El siguiente paso es completar las combinaciones indicadas arriba.
