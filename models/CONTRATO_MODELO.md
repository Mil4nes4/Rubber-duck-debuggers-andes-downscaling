# Contrato del checkpoint para la página

`models/modelo_final.pt` debe contener un diccionario guardado con `torch.save`, compatible con `ModeloEnsamble` en [`app/modelo_ensamble.py`](../app/modelo_ensamble.py). El exportador de referencia es `final_fit` en [`train/gpu_estudio/estudio.py`](../train/gpu_estudio/estudio.py). Se deben cargar únicamente checkpoints de confianza, porque el cargador usa `torch.load(..., weights_only=False)`.

## Claves del diccionario

| Clave | Contenido |
|---|---|
| `schema` | Entero `1`. |
| `state_dict` | Pesos de `starter.Net`, con el ancho interno de 64 que fija `starter.build`. Los nombres y las formas deben coincidir con la red reconstruida. |
| `arquitectura` | `rezagos` es una lista ordenada de horas anteriores, por ejemplo `[2, 1, 0]`. `hora` es `sincos` (2 canales) u `onehot` (24 canales). `canales` es `4 * len(rezagos)` más los canales horarios. La inferencia actual admite únicamente esos canales. `ancho: 64` queda como metadato del exportador. |
| `normalizacion` | Estadísticas de entrenamiento descritas abajo. |
| `grilla` | Coordenadas, relieve y rejilla de interpolación descritos abajo. |
| `modelo` | Nombre descriptivo opcional, como `peso_mayjun`. |
| `lineal` | Ajuste lineal opcional con `pca` y `ridge` según el formato de abajo. |
| `peso_cnn` | Fracción de la CNN entre 0 y 1 si se incluye `lineal`. El valor predeterminado es 1. El provisional usa 0,75. |

`referencia`, `semilla`, `epocas`, `opciones` e `hiperparametros` son metadatos adicionales del estudio. Se recomienda conservarlos para documentar el entrenamiento.

## Normalización y grillas

| Diccionario | Claves y formas |
|---|---|
| `normalizacion` | `mu_x` y `sd_x` `(4,)` para la entrada GFS, `dem_mean` y `dem_sd` escalares para el relieve, `clim` `(24, 70, 35, 4)` para la climatología por hora UTC, `anomaly_sd` `(4,)` para la escala del residuo. Las desviaciones usadas como divisor deben ser positivas. |
| `grilla` | `gfs_lats` `(17,)` norte a sur y `gfs_lons` `(13,)` oeste a este, en grados. `wrf_lats` `(70,)` sur a norte y `wrf_lons` `(35,)` oeste a este, en grados. `dem` `(70, 35)` en metros, alineado con WRF. `interpolation` `(1, 70, 35, 2)` con coordenadas normalizadas `(x, y)` de GFS para `grid_sample` con `align_corners=True`. |

Se usan las coordenadas oficiales de `static.npz`, que deben coincidir con los puntos GFS que solicita [`app/gfs_forecast.py`](../app/gfs_forecast.py). El cargador convierte la grilla y las estadísticas a `float32`. La CNN usa la interpolación almacenada, y el ajuste lineal la recalcula a partir de las coordenadas.

### Ajuste lineal opcional

Se exporta con `ridge.fit` en [`train/gpu_estudio/ridge.py`](../train/gpu_estudio/ridge.py). Los valores son tensores de CPU `float32`. Hay 2450 celdas WRF aplanadas en orden fila-columna y 50 rasgos compartidos (12 valores locales de tres horas, 8 gradientes y 30 componentes PCA).

| Diccionario | Claves y formas |
|---|---|
| `lineal.pca` | `mean` y `sd` `(884,)`, `axes` `(30, 884)`. |
| `lineal.ridge` | `mean` y `sd` `(2450, 1, 50)`, `local_mean` e `intercept` `(2450, 1, 4)`, `beta` `(2450, 50, 4)`, `hourly_sd` `(2450, 24, 5)`, `hourly` `(2450, 24, 5, 4)`. |

`ridge.fit` incluye también `lineal.lambda` como metadato. La salida del ensamble se calcula como `peso_cnn * CNN + (1 - peso_cnn) * lineal`.

## Entrada y salida

`predecir(X, horas_utc)` recibe `X` de forma `(N, 17, 13, 4)` y `N` marcas UTC distintas en formato `AAAAMMDDHH`, en el mismo orden que las muestras. Se incluyen las horas anteriores necesarias para los rezagos. La salida es `(N, 70, 35, 4)` en el orden de las horas de entrada. Los canales de entrada y salida son RH (humedad relativa en %), T (temperatura en kelvin), U (viento este-oeste en m/s), V (viento norte-sur en m/s). La humedad de salida se acota a `[0, 100]`.

## Verificación

Desde la raíz, con las dependencias de inferencia del [README](../README.md) instaladas:

```bash
python tools/verificar_modelo.py models/modelo_provisional.pt
python tools/verificar_modelo.py models/modelo_final.pt
```

El segundo comando corresponde al momento en que se publique el archivo final. La prueba carga el checkpoint en CPU y verifica forma y valores finitos con tres horas sintéticas, sin red ni datos de Kaggle. Un fallo imprime `ERROR` y devuelve código 1. Para verificar el recorrido completo después de publicar los pesos, se ejecuta `python app/generar_pronostico.py --modelo models/modelo_final.pt --estricto` y se comprueba que `web/public/datos/pronostico.json` contiene `"ejemplo": false`.
