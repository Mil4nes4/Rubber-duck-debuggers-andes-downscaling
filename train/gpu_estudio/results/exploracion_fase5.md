# Exploración de modelos

Se usaron los cortes del 16 de mayo, 1 de junio y 16 de junio de 2024 y las semillas 0, 37 y 73. El score usa las referencias oficiales y las horas 00, 03, …, 21 UTC. Para la prueba de sensibilidad se enfría el GFS 1,5 K y se le quitan 8 puntos de RH, con el WRF observado fijo.

## Piloto

Se usó el corte del 16 de junio con semilla 0. Ambos ensambles pasaron a la matriz completa al superar al ensamble base en el puntaje normal y con desfase.

| Ensamble | Score | Desfase |
|---|---:|---:|
| Hora one-hot y peso doble | 0,456421 | 0,313913 |
| Starter de 50 épocas | 0,460471 | 0,312009 |
| Ensamble base | 0,455749 | 0,306160 |

## Matriz completa

La DE es la desviación estándar muestral del puntaje de las tres semillas, cada una promediada sobre los tres cortes. La diferencia pareada toma la misma semilla y los mismos cortes en ambos modelos. Se considera que una ganancia supera la variación observada si excede tanto la DE de cada modelo como la DE de la diferencia pareada. Con tres semillas, esta comparación es descriptiva.

| Modelo | Score | Desfase | DE | Δ frente a su base | DE de Δ | Tiempo GPU |
|---|---:|---:|---:|---:|---:|---:|
| Ensamble hora one-hot y peso doble | 0,470731 | 0,351916 | 0,001162 | +0,005052 | 0,000870 | 159,3 s |
| Ensamble peso doble, fase 4 | 0,468850 | 0,343392 | 0,001317 | +0,003171 | 0,001712 | 169,1 s |
| Ensamble base, fase 4 | 0,465679 | 0,339211 | 0,000553 | — | — | 158,8 s |
| Ensamble starter de 50 épocas | 0,464198 | 0,335517 | 0,002389 | −0,001481 | 0,002176 | 296,1 s |
| CNN hora one-hot y peso doble | 0,448037 | 0,338470 | 0,001854 | +0,005868 | 0,001672 | 159,3 s |
| Starter, fase 4 | 0,442169 | 0,324917 | 0,001783 | — | — | 158,8 s |
| Starter de 50 épocas | 0,436161 | 0,315483 | 0,003330 | −0,006008 | 0,002997 | 296,1 s |

Cada CNN se compara con el starter y cada ensamble con el ensamble base. El tiempo suma las épocas de las nueve corridas de la CNN. El ensamble reutiliza el mismo entrenamiento CNN y los ajustes ridge guardados en la fase 4.

El ensamble de hora one-hot y peso doble superó en 0,001881 al mejor de la fase 4, con DE pareada de 0,001632. La ganancia fue positiva para las tres semillas. El score con desfase subió de 0,343392 a 0,351916. La CNN combinada también superó la variación frente al starter. Se descarta el cambio a 50 épocas para esta configuración por su menor score medio y mayor tiempo de entrenamiento.

## Configuración y reproducción

- `prueba_hora_peso.py` usa la CNN de 64 canales del estudio, 25 épocas, codificación one-hot de 24 horas y peso doble para muestras desde el 1 de mayo de 2024 en el entrenamiento.
- `prueba_starter_50.py` conserva la CNN y las entradas del starter y extiende el entrenamiento y el calendario OneCycleLR a 50 épocas.
- Ambas pruebas usan lote 32, AdamW con tasa máxima 0,002 y decaimiento de pesos 0,0001. Los ensambles usan 75 % CNN y 25 % ridge en las cuatro variables.
- Desde `train/gpu_estudio/`, ejecutar cada script con el Python del entorno y `--piloto` para reproducir solo el piloto. Sin ese argumento se ejecuta la matriz completa y se reutilizan las corridas terminadas.
- Los JSON por corte y semilla están en `results/ablaciones/` y `results/ensambles/`. El generador del estudio los recoge en el CSV. Este documento incluye las variantes nuevas porque la tabla Markdown del estudio usa una lista fija de modelos.

Quedaron sin evaluar la U-Net, el residual sobre GFS interpolado, los pesos de ensamble por variable y las pérdidas específicas para viento fuerte y RH alta.
