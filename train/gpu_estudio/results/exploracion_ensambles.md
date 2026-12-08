# Segunda ronda de exploración

Se conservaron los cortes del 16 de mayo, 1 de junio y 16 de junio de 2024, las semillas 0, 37 y 73 y el puntaje oficial cada tres horas UTC. El desfase resta 1,5 K y 8 puntos de RH al GFS. Los pesos de las mezclas se fijaron para cada receta y se conservaron en todos los cortes y escenarios.

## Resultados completos

| Modelo | Score | Desfase | DE entre semillas | Tiempo GPU acumulado |
|---|---:|---:|---:|---:|
| Tres CNN y ridge | 0,486357 | 0,356235 | 0,001073 | 508,9 s |
| Dos CNN y ridge | 0,477298 | 0,359036 | 0,001204 | 328,4 s |
| CNN residual y ridge | 0,475356 | 0,298785 | 0,001286 | 180,5 s |
| Hora y peso doble con ridge, referencia de fase 5 | 0,470731 | 0,351916 | 0,001162 | 159,3 s |
| Hora y peso doble, 40 épocas, con ridge | 0,468581 | 0,340965 | 0,001605 | 262,5 s |
| CNN residual sola | 0,456777 | 0,282701 | 0,001806 | 180,5 s |
| CNN de hora y peso doble sola, 40 épocas | 0,442064 | 0,321318 | 0,003094 | 262,5 s |

Cada semilla se promedió sobre los tres cortes antes de calcular su desviación estándar muestral. El ganador mejoró en 0,015626 sobre la referencia de fase 5, con DE de diferencias pareadas de 0,001092. Ganó por 0,009059 sobre las dos CNN, con DE de diferencias de 0,000259 y mejoras en las tres semillas. La mezcla con dos CNN obtuvo 0,002802 más con desfase.

El tiempo GPU suma las épocas de los miembros CNN para los nueve casos. Las mezclas reaprovecharon las predicciones guardadas y el ridge de la fase 4.

## Pilotos

| Ensamble, corte del 16 de junio y semilla 0 | Score | Desfase | Tiempo CNN |
|---|---:|---:|---:|
| Tres CNN y ridge | 0,471344 | 0,330324 | 63,3 s |
| Dos CNN y ridge | 0,465066 | 0,330964 | 39,5 s |
| CNN residual y ridge | 0,461940 | 0,292772 | 23,8 s |
| Hora y peso doble, 40 épocas, con ridge | 0,459410 | 0,313259 | 34,0 s |
| Hora y peso doble con ridge, referencia | 0,456421 | 0,313913 | 17,4 s |
| Peso por variable y ridge | 0,455708 | 0,317153 | 17,4 s |
| CNN de contexto multiescala y ridge | 0,448650 | 0,340392 | 25,5 s |

Los dos últimos pilotos quedaron por debajo de la referencia nominal y no se extendieron a toda la matriz. El contexto multiescala mejoró en sensibilidad. El piloto por variable usó proporciones CNN de 85 %, 75 %, 65 % y 65 %, en orden RH, T, U y V. Las demás proporciones pertenecen a ridge.

## Configuración

- Las dos CNN mezclan 37,5 % de la predicción con hora y peso doble y 37,5 % de la predicción con peso doble. Ridge aporta el 25 % restante.
- La mezcla ganadora usa 27,5 % de la CNN con hora y peso doble, 27,5 % de la CNN con peso doble y 20 % de la CNN residual sobre GFS interpolado. Ridge aporta 25 %. Cada CNN usa 25 épocas, lote de 32 y AdamW con OneCycleLR, tasa máxima de 0,002 y decaimiento de 0,0001.
- La CNN residual aprende a corregir el GFS de la hora objetivo, interpolado a la grilla fina. También utiliza hora one-hot y ponderación doble desde mayo.
- La prueba multiescala agregó una rama de menor resolución con reconexión al encoder. Usó 25 épocas y el resto de la configuración de hora y peso doble.
- Los JSON se guardan en el formato del estudio. Sus métricas incluyen los escenarios nominal y con desfase, los tiempos y los parámetros de cada prueba.
