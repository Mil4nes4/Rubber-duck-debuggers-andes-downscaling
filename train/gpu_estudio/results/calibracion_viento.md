# Calibración del viento y análisis de pronósticos parecidos

## Corrección de U y V

Se corrigió únicamente el viento del ensamble de tres CNN y ridge. Una regresión ridge de penalidad 0,02 estimó el error de U y V usando la predicción del ensamble, el GFS interpolado, la hora y el relieve. Se aplicó el 50 % de la corrección estimada. Se conservaron las semillas 0, 37 y 73 y las horas UTC divisibles por tres.

La corrección se ajustó con predicciones fuera de muestra de un tramo que termina al empezar cada validación. Para el 16 de mayo se usó del 30 de abril al 15 de mayo. Para el 1 y el 16 de junio se usaron los cortes inmediatamente anteriores. El script comprueba la separación temporal antes de ajustar.

| Modelo | Score | Desfase | RMSE U | RMSE V | Sesgo de rapidez con viento fuerte |
|---|---:|---:|---:|---:|---:|
| Ensamble de referencia | 0,486357 | 0,356235 | 1,5804 m/s | 1,4335 m/s | −2,1429 m/s |
| Ensamble calibrado | 0,485681 | 0,355215 | 1,5819 m/s | 1,4380 m/s | −2,2046 m/s |

La diferencia pareada fue −0,000677. Las tres semillas empeoraron y la desviación estándar muestral de sus diferencias fue 0,000114. La calibración también empeoró el error de U y V en horas de viento fuerte. Se conserva el ensamble original.

Generar las predicciones del tramo interno requirió 114,4 segundos acumulados de épocas en la GPU, además del ajuste ridge. Ajustar las nueve correcciones tardó 1,16 segundos de CPU en total.

## Pronósticos parecidos

Se buscaron análogos GFS de la misma hora UTC anteriores a cada corte. Se evaluaron 341 horas con historial disponible para las dos variantes. El cálculo compara directamente los mapas WRF de la hora evaluada y su análoga, en m/s.

| Historial GFS | Análogo | Diferencia RMS U | Diferencia RMS V |
|---|---|---:|---:|
| 3 horas | Más parecido | 2,25 | 1,95 |
| 3 horas | Distancia mediana | 2,95 | 2,38 |
| Hasta 12 horas | Más parecido | 2,26 | 1,96 |
| Hasta 12 horas | Distancia mediana | 2,92 | 2,39 |

Los análogos más cercanos contienen señal útil y conservan diferencias considerables de viento en WRF. Añadir estos rezagos no redujo la diferencia en la comparación de análogos. El análisis describe la separación observada entre pares y no estima un límite teórico para el puntaje.

Los datos externos quedaron fuera del experimento. El repositorio indica que para entrenar y generar la entrega de Kaggle se usa la data oficial.
