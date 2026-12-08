# U-Net residual: resultados

## Resumen

| Receta (pesos elegidos en 30 abr - 15 may) | Media por semilla | DE | Promedio de 3 semillas |
|---|---:|---:|---:|
| Referencia anterior (tres CNN + ridge), reproducida | 0,486357 | 0,001073 | 0,4895 |
| **U-Net residual, pesos por variable (receta declarada)** | **0,499952** | 0,000553 | **0,5018** |
| U-Net residual, pesos comunes | 0,500435 | 0,000653 | 0,5022 |

Gana en las tres semillas (0,5006 / 0,4995 / 0,4998 frente a 0,4873 / 0,4852 / 0,4866). La meta de 0,90 no se alcanzó.

## Receta

Tres U-Net (`ures_w80`, `ures_dia`, `ures_w48`), las tres CNN anteriores y ridge con lambda 0,05. Todas usan el GFS de la hora objetivo y anteriores. Objetivo de las U-Net: anomalía WRF menos anomalía GFS interpolada. Código: `unet_residual.py`, `ridge_lambda.py`, `mezcla_unet.py`, `ajustar_unet.py`. Pesos exactos en `results/ensambles/unet_residual/resumen.json`.

RMSE con promedio de semillas (media de cortes):

| | RH | T | U | V |
|---|---:|---:|---:|---:|
| Referencia | 9,054 | 0,857 | 1,572 | 1,426 |
| Nueva | 8,827 | 0,821 | 1,536 | 1,406 |

## Extrapolación estacional

Ajuste hasta el 29 de abril, evaluación en junio (WRF real): **0,3433** frente a **0,3130** de la referencia, en las tres semillas. Ambos caen mucho respecto de los cortes contiguos, por lo que el score de Kaggle puede quedar por debajo de 0,50.

## Criterios y límites

- El score con desfase artificial bajó de 0,3562 a 0,3389. El plan pedía no bajar de 0,356: **criterio no cumplido**. Se siguió adelante porque la prueba con WRF real (extrapolación) mejora. El desfase deja fijo el WRF y por eso penaliza a todo modelo que siga al GFS.
- Las variantes, anchos y arquitectura se exploraron antes en pilotos sobre los mismos tres cortes. Los pesos y lambda salen de un tramo previo, pero el diseño no es totalmente ciego.
- El score es local y no se ha enviado a Kaggle.

## Probado y descartado

| Prueba | Resultado |
|---|---|
| Pérdida RMSE, dropout 0,35, rezagos -6/-3/0, sin mixup (tramo interno, 3 semillas) | 0,4730 / 0,4727 / 0,4711 / 0,4693 frente a 0,4727 de `ures_w80` |
| Ancho 112 | 0,4749, +0,0022, menor que la DE entre semillas y perdió en una |
| Mezcla solo residual | 0,4998 frente a 0,5004 (pesos comunes) |
| Adaptar la media de entrada al tramo, alpha=1 elegida en el tramo interno | 0,5005 frente a 0,5004 (comunes). Con alpha=0,5 da 0,5017, pero no es la que elige el protocolo |
| Historial desde 00 UTC en ridge, ruido de entrada, MOS local por celda | Peor que sus bases (pilotos en memoria) |

## Oráculos (usan la respuesta real)

Borrar todo el error de escala >= 30 km: 0,58-0,59. Borrar >= 15 km: 0,66-0,67. Proyectar el WRF real sobre 300 EOF del train: 0,83. No son un techo teórico.
