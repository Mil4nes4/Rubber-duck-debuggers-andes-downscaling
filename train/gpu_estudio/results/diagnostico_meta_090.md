# Exploración de la meta de 0,90

La referencia es el ensamble de tres CNN y ridge, con 0,486357 en los cortes del 16 de mayo, 1 de junio y 16 de junio de 2024 y las semillas 0, 37 y 73. Llegar a 0,90 requeriría reducir el error normalizado restante en un 80,5 %. Si se eliminaran por completo los errores de humedad y temperatura del ensamble actual, el error del viento aún dejaría el puntaje en aproximadamente 0,68.

## Diagnóstico

Los valores de la tabla son medias de RMSE por caso y se calculan con las horas UTC divisibles por tres.

| Predicción o componente del error | RH, puntos porcentuales | T, K | U, m/s | V, m/s |
|---|---:|---:|---:|---:|
| GFS interpolado directamente | 15,9497 | 3,6060 | 2,4567 | 2,4612 |
| Ensamble de referencia | 9,1272 | 0,8627 | 1,5804 | 1,4335 |
| Referencia, error medio dentro de cada bloque 5 × 5 | 7,7431 | 0,6655 | 1,1122 | 1,0228 |
| Referencia, variación del error dentro de cada bloque 5 × 5 | 4,8302 | 0,5487 | 1,1225 | 1,0039 |

Los dos últimos renglones descomponen el error cuadrático por escala. Los bloques de la malla fina son una aproximación diagnóstica de escala regional. Ambos componentes del viento conservan un error considerable en las dos escalas. Este contraste describe la escala del error y no prueba su causa física.

El viento fuerte se definió por el percentil 90 de rapidez de WRF en el entrenamiento de cada corte. En ese grupo, la rapidez del GFS interpolado presentó un sesgo de −5,70 m/s. El ensamble redujo el sesgo a −2,14 m/s. Los JSON de diagnóstico registran también los errores por hora y franja de altura.

## Pilotos en GPU

Se usó el corte del 16 de junio, semilla 0, y las referencias oficiales. Los puntajes de la tabla corresponden a la mezcla de cada CNN con 25 % ridge. Los tiempos corresponden a la CNN.

| Variante | Score normal | Score con desfase | Tiempo GPU |
|---|---:|---:|---:|
| Referencia de tres CNN y ridge | 0,471344 | 0,330324 | 63,3 s |
| Dos etapas con historial hasta 12 h | 0,440359 | 0,264579 | 24,8 s |
| Dos etapas con rezagos 0, 1 y 2 h | 0,436935 | 0,268528 | 25,3 s |
| Dos etapas con pérdida RMSE relativa | 0,433747 | 0,266439 | 25,0 s |

La red aprende una corrección del GFS en su grilla original y refina su interpolación con altura, pendiente y orientación del terreno en la grilla WRF. Usa 25 épocas y lote 32, con AdamW de tasa máxima 0,002, decaimiento 0,0001 y OneCycleLR. Las dos primeras variantes aplican peso doble desde mayo. La última lo sustituye por la pérdida RMSE normalizada con las referencias oficiales. Las entradas con desfase conservan la perturbación del estudio de −1,5 K y −8 puntos de RH.

Las tres CNN también empeoraron el viento fuerte en el piloto. El RMSE de V pasó de 2,61 m/s en la referencia a entre 2,83 y 2,92 m/s. Los pilotos cerraron sin promoción a la matriz completa ni ajuste de pesos por variable. El ensamble de 0,486357 conserva la mejor validación local.
