# Contexto del proyecto para continuar en otra pestaña de Codex

## Prompt para pegar en una nueva pestaña

```text
Continúa el trabajo de downscaling meteorológico del repositorio Rubber-duck-debuggers-andes-downscaling. Lee primero el archivo CONTEXTO_CONTINUACION_CODEX.md completo y comprueba el estado actual de Git, porque puede haber trabajo local posterior al resumen.

El objetivo vigente es seguir analizando y mejorando el modelo de forma reproducible, con el mejor score local comprobado como referencia. El mejor resultado de validación hasta ahora es 0,486357, obtenido con el ensamble de tres CNN y ridge descrito en el Markdown. La meta 0,90 sigue sin alcanzarse. No afirmes que se alcanzó ni prometas que sea posible con los datos disponibles.

Trabaja en la rama modelo/wilson-exploracion, nunca en main. Respeta las reglas del usuario: no modificar scripts existentes en fases de estudio que hayan sido declaradas solo lectura, crear experimentos en archivos nuevos de train/gpu_estudio/, comparar con los mismos tres cortes y semillas, reutilizar funciones de datos y evaluación, y guardar JSON reproducibles. No subas datos, CSV, .npz, claves, .env ni pesos .pt. No hagas commit ni push sin autorización explícita para esa acción. No hagas merge.

Empieza inspeccionando git status, git diff y los archivos de resultados. El siguiente trabajo de entrega que quedó pendiente es estudiar cómo generar submission.csv desde test.npz con el ensamble final, revisando primero el esquema exacto de sample_submission.csv y las funciones de predicción de starter.py y ridge.py. No alteres el notebook de entrega ni escribas submission.csv hasta entender y comprobar el formato y el flujo de inferencia. También puedes continuar experimentos que respeten las reglas. El score 0,486357 es de validación local y aún falta medir el envío de esa versión en Kaggle.

Comunica avances de forma clara y comprensible. Informa métricas, variación entre semillas, errores y límites de cada conclusión. No inventes resultados. Usa la GPU local si está disponible y verifica que los experimentos terminen.
```

## Proyecto y objetivo

El repositorio pertenece al equipo de la competencia Kaggle **hackathon-ia-pucp-2026**. El reto consiste en convertir pronósticos GFS en mapas meteorológicos más detallados para la Cordillera Blanca.

- La entrada GFS tiene una cuadrícula de **17 × 13**.
- La salida objetivo WRF tiene una cuadrícula de **70 × 35**.
- Cada punto tiene cuatro variables: humedad relativa RH, temperatura T y componentes del viento U y V.
- El modelo del estudio usa información de la hora objetivo y horas anteriores. El producto debe poder usar entradas derivadas del GFS que ofrece Open-Meteo, además del relieve disponible.

La métrica es **1 menos el promedio de RMSE por variable normalizado por las referencias oficiales**. Un puntaje mayor es mejor. El estudio local usa validación temporal en tres cortes: `may16`, `jun01` y `jun16`, con semillas 0, 37 y 73. La comparación principal usa horas UTC divisibles por tres.

## Datos oficiales descargados

Los cuatro archivos están en `data/` en la raíz del repositorio local.

| Archivo | Contenido y función |
|---|---|
| `train.npz` | GFS, fechas y mapas WRF de referencia. Sirve para entrenar y validar. |
| `test.npz` | GFS de las fechas de competencia. Sirve para crear las predicciones. Kaggle guarda el WRF de estas fechas. |
| `static.npz` | Relieve y coordenadas de las dos grillas. |
| `sample_submission.csv` | Plantilla que define formato y orden de las predicciones para Kaggle. |

Los datos no deben subirse a Git.

## Preparación de la laptop

- Python instalado para el estudio: **3.12.10**.
- Entorno: `C:\Users\ASUS\Desktop\Prompt\andes-gpu-venv`.
- PyTorch: **2.14.1+cu130**.
- `torch.cuda.is_available()` devolvió `True`.
- GPU: NVIDIA RTX 4070 Laptop, driver 591.44, 8 GB VRAM.
- Benchmark del starter: alrededor de **0,8 s/época en GPU** y **37,1 s/época en CPU**.
- `verificar.py` pasó. `verificar_starter.py` falló porque resuelve incorrectamente la ruta del notebook. No se cambió código existente para arreglarlo.
- Los datos se descargaron manualmente porque la CLI de Kaggle no detectó autenticación.

## Resultados comprobados

| Modelo | Score local |
|---|---:|
| Starter CNN | 0,4422 |
| Ensamble base, 75 % CNN + 25 % ridge | 0,4657 |
| Mejor ensamble anterior | 0,4689 |
| Hora one-hot y peso doble desde mayo | 0,4707 |
| Dos CNN y ridge | 0,4773 |
| **Tres CNN y ridge** | **0,486357** |

El ensamble de tres CNN promedia 27,5 % de una CNN con hora one-hot y peso doble desde mayo, 27,5 % de una CNN con peso doble desde mayo, 20 % de una CNN residual sobre el GFS interpolado y 25 % de ridge. Su DE entre las tres semillas fue 0,001073. Ganó en las tres semillas frente al ensamble de 0,4707.

El ajuste de esta receta con los 2 935 ejemplos de `train.npz` se guardó en:

`train/gpu_estudio/results/ajuste_exploracion/triple_cnn_residual/modelo.pt`

Se comprobó que el checkpoint carga y produce salidas finitas con forma `(4, 70, 35, 4)`. El score 0,486357 es **validación local**. Todavía no se generó ni envió un `submission.csv` de esta receta.

## Pruebas que no mejoraron

- Entrenar el starter durante 50 épocas bajó el ensamble a 0,4642.
- Hora y peso doble durante 40 épocas obtuvo 0,4686.
- La red de dos etapas, la variante con 12 horas y la pérdida RMSE normalizada quedaron por debajo del baseline en sus pilotos. No se extendieron a los nueve casos.
- Un piloto con pesos distintos por variable quedó debajo del baseline.
- La calibración ridge de U y V sobre el ensamble de 0,486357 obtuvo media **0,485681**, peor en las tres semillas. Aumentó el sesgo de rapidez del viento fuerte de −2,14 a −2,20 m/s. La receta calibrada se descartó.
- En el diagnóstico, GFS interpolado tenía sesgo medio de −5,70 m/s en la rapidez de los vientos fuertes. El ensamble redujo el sesgo a −2,14 m/s.
- Se compararon 341 análogos GFS de la misma hora. Los más cercanos tenían WRF más parecido que análogos de distancia mediana, pero todavía quedaban diferencias de viento alrededor de 2 m/s por componente. Añadir historial de hasta 12 h no redujo esa diferencia. Esto es diagnóstico descriptivo y no establece un techo teórico.

Los detalles están en `train/gpu_estudio/results/diagnostico_meta_090.md` y `train/gpu_estudio/results/calibracion_viento.md`.

## Estado de Git y reglas del usuario

La rama de trabajo es `modelo/wilson-exploracion`, creada desde `main`. Los commits de la primera ronda se subieron a GitHub:

- `6e90858 Add hour and recency weighting experiment`
- `98624e0 Evaluate the starter with 50 epochs`
- `6ad67d3 Document model exploration results`

La rama remota existe. URL para crear el PR:

https://github.com/Mil4nes4/Rubber-duck-debuggers-andes-downscaling/pull/new/modelo/wilson-exploracion

Después del push inicial se crearon pruebas adicionales y diagnósticos locales que todavía no están comprometidos ni subidos. Al continuar, inspecciona `git status` y no asumas que el directorio está limpio.

Reglas explícitas:

- No hacer merge a `main`.
- No hacer commit o push salvo que el usuario lo pida explícitamente.
- No subir datos, `.env`, claves, `*.npz`, `*.csv` ni pesos `*.pt`. Excepción únicamente para `models/modelo_final.pt` si el usuario la pide.
- Las fases de experimentos anteriores permitían código nuevo solo en archivos nuevos dentro de `train/gpu_estudio/`. No editar scripts existentes para acomodar nuevas pruebas.
- Comparar con los mismos cortes, semillas, métrica y horas. Reutilizar `ridge.CUTS`, `starter.Data` y funciones existentes de evaluación.
- Mantener código, entorno, datos y cachés locales en el disco con espacio disponible.

## Trabajo pendiente y guía de continuación

La mejor receta local es el ensamble de 0,486357. El siguiente paso práctico para la competencia es entender y verificar la inferencia de esa receta sobre `test.npz`, producir un CSV conforme al formato de `sample_submission.csv` y, cuando el equipo lo decida, medir el envío en Kaggle. Primero inspecciona las funciones de carga y predicción en `starter.py` y `ridge.py` y el esquema CSV. Verifica cómo se guardan las normalizaciones, grillas, pesos CNN y parámetros ridge. No presupongas que el ajuste guardado se integra directamente con la app o el notebook oficial.

La meta 0,90 sigue sin lograrse. Las pruebas mencionadas arriba no justifican prometer que sea alcanzable con los datos actuales. Cualquier nueva mejora debe validarse contra 0,486357 en los tres cortes y las tres semillas, y reportar la variación entre semillas.
