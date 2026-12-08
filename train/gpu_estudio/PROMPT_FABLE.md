Actúa como investigador senior de ML para downscaling meteorológico y competidor de Kaggle. Tu objetivo es superar la mejor validación medida de este proyecto, **0,50715**, y acercarte lo más posible a **0,54**. Solo valen mejoras **medidas con el protocolo de abajo**. No inventes, no estimes y no uses atajos con fuga de datos. Si una meta no es alcanzable, dilo con números.

## 1. El problema

- Repositorio: `C:\Users\ASUS\Desktop\Prompt\Rubber-duck-debuggers-andes-downscaling`. Trabaja en `train/gpu_estudio/`.
- Python: `C:\Users\ASUS\Desktop\Prompt\andes-gpu-venv\Scripts\python.exe` (torch con CUDA y lightgbm; no hay sklearn).
- Hardware: RTX 4070 Laptop (8 GB) y 15,6 GB de RAM. **Un solo proceso GPU a la vez**: tres en paralelo agotaron la RAM y el sistema los mató.
- Competencia: downscaling del GFS (grilla 17×13) al WRF (70×35, 3 km, Andes). Variables RH, T, U y V.
- Datos en `data/`:
  - `train.npz`: X (2935, 17, 13, 4), Y (2935, 70, 35, 4); horas del 2024-02-18 al 2024-06-30, con 13 huecos.
  - `test.npz`: X (792, 17, 13, 4); del 2024-07-02 al 2024-08-04 (hueco el 31 de julio).
  - `static.npz`: DEM y coordenadas.
  - `sample_submission.csv`: 646 800 filas = 264 horas UTC múltiplo de 3 × 2450 celdas.
- Métrica: score = 1 − media_v(RMSE_v / REF_v), con REF = [25,360, 2,0652, 2,6776, 2,0876] para RH, T, U, V. Se evalúa solo en las horas UTC múltiplo de 3 (`starter.measures(...)["cada3h"]["score"]`).
- El WRF se reinicia cada día a las 00 UTC: el error es mínimo a las 00 UTC y crece durante el día.

## 2. Protocolo de validación (obligatorio, no lo cambies)

- Cortes temporales: may16, jun01 y jun16 (2 semanas cada uno; definidos en `ridge.CUTS`). Cada modelo se ajusta **solo con fechas anteriores al corte**.
- Tramo interno `abr30_calibracion` (30 abr – 15 may): se usa para pilotos y para elegir pesos.
- Semillas base 0, 37, 73. El score que cuenta es el **promedio de predicciones entre semillas**, media de los 3 cortes.
- Mezcla: pesos por variable en el simplex con **origen móvil**. El corte k usa las predicciones fuera de muestra de los tramos anteriores. Se mide con:
  `python ajustar_final.py --solo_pesos --nombre <x> --ridge f1_2_3_6 --unet <miembro>=<semillas> ...`
  La consola muestra "validación" con tilde y rompe el grep: usa `grep -a "media="`.
- Un miembro U-Net nuevo se registra en `u.VARIANTES` y se corre con `u.run(data, nombre, corte, semilla)`, que guarda `results/ablaciones/<nombre>/<corte>_<semilla>/predicciones.pt`. Así lo consume la mezcla. Ver `unet_variantes2.py` y `unet_futuro.py` como plantillas.
- Compara pilotos con `python resumen_pilotos.py base variante --corte abr30_calibracion --semillas 0 37 73`.
- Solo se promueve algo si mejora el promedio de semillas en el piloto. En la mezcla debe mejorar la media de los 3 cortes, y en al menos 2 de 3 cortes.

## 3. Estado actual (mejor modelo, 0,50715)

Mezcla con pesos por variable de:
- `ures_e45`: U-Net con FiLM por hora; predice la anomalía WRF menos la anomalía del GFS interpolado; GFS en t−2, t−1, t; ancho 80; 45 épocas; mixup en la misma hora; EMA; peso ×2 desde mayo. 5 semillas.
- `ures_e45_dia`: igual, con GFS desde las 00 UTC del día (−9, −6, −3, −2, −1, 0) sin cruzar el reinicio. 12 semillas. **Es el miembro con más peso**: 0,46 / 0,39 / 0,34 / 0,30.
- 3 CNN previas del equipo (`hora_peso`, `peso_mayjun`, `residuo_gfs_hora_peso`).
- Ridge por celda λ=0,05 con GFS en t, t−1, t−2 y **t+1, t+2, t+3, t+6** (`ridge_futuro.py`). Usar el GFS futuro es válido: el GFS es un pronóstico y está en `test.npz` y en el producto.

Resultados por corte:

| Corte | Score | RMSE/REF RH | T | U | V |
|---|---:|---:|---:|---:|---:|
| may16 | 0,5213 | 0,342 | 0,374 | 0,560 | 0,639 |
| jun01 | 0,5068 | 0,338 | 0,405 | 0,569 | 0,661 |
| jun16 | 0,4934 | 0,347 | 0,400 | 0,572 | 0,707 |

- **El viento es el cuello de botella**: U y V aportan cerca del 60 % del error normalizado. V a las 21 UTC llega a ~0,85.
- **Viento fuerte**: el GFS interpolado subestima el percentil 90 en −5,7 m/s; el ensamble lo deja en ~−2,1 a −3,4 m/s.
- **Escala del error**: alrededor de la mitad del error de viento está en escalas ≥15 km.
- **Deriva temporal**: el score cae de may16 a jun16, y el test (jul–ago, estación seca) está aún más lejos. En Kaggle el starter dio 0,428 frente a 0,442 en validación local.
- **Techo aproximado**: un oráculo que elimina todo el error de escala ≥30 km da ~0,58–0,59; uno que elimina el de ≥15 km, ~0,66. Llegar a 0,54 exige reducir el error normalizado ~7 % (de 0,493 a 0,460). Toda la sesión anterior logró ~4 %. **0,6 no es alcanzable de forma legítima**: no lo persigas con fugas.

## 4. Ya probado: no lo repitas (detalle en `results/registro_experimentos.md`, #1–#67)

- **Mezcla saturada**: no sumaron stacking LightGBM, pesos por hora o por banda de altitud, sesgos por hora o celda, suavizado espacial o temporal, MC-dropout, fuentes ridge extra ni calibración lineal del viento.
- **U-Net**: añadir canales de entrada **empeora siempre** (GFS futuro −0,007 a −0,011, GFS de las 00 UTC, quitar el residuo, historial a 12 h). También fallaron 60 épocas, ancho 112, lr 2e-3, pérdida RMSE o Huber, sin mixup, peso temporal exponencial, peso ×4 y peso ×2 en las horas de 3 h.
- **Semillas**: e45 se satura en 5 y e45_dia en ~12. Más semillas de las CNN no ayudan.
- **Otras familias**: LightGBM por celda como miembro (0,4554 solo; peso casi nulo en la mezcla); red de dos etapas (0,434–0,440); ridge con PCA del campo futuro.
- **Adaptación de entrada**: adaptar la media de entrada (α) al tramo no sirvió.

Lección: con ~2900 horas de entrenamiento, **más parámetros por entrada = sobreajuste**. Las mejoras vinieron de entrenar más (45 épocas), de explotar el ciclo diario del WRF (`_dia`) y de promediar semillas.

## 5. Direcciones no probadas, ordenadas por impacto esperado (una por experimento)

1. **Modelo de secuencia diaria.** Predice el día WRF completo (00–23 UTC) de una vez, con convolución temporal o atención sobre el eje del tiempo y **pesos compartidos entre horas**. Que el tiempo no sea más canales apilados, que es lo que sobreajustó. Condiciona en la secuencia GFS del día, más algunas horas siguientes. Explota el reinicio a las 00 UTC mejor que `_dia`.
2. **Auto-entrenamiento transductivo (pseudo-etiquetas).** El maestro (la mezcla actual, ajustada antes del corte) predice las entradas GFS del tramo a evaluar. Un alumno se entrena con train más esas pseudo-etiquetas. No usa WRF del tramo: es válido y apunta a la deriva estacional. En el protocolo, el maestro de cada corte solo ve datos anteriores al corte.
3. **Búsqueda sistemática de hiperparámetros** (Optuna o búsqueda aleatoria) sobre `ures_e45_dia`, en el tramo interno con 2 semillas por prueba (~95 s cada ajuste). Espacio: profundidad, ancho 48–96, dropout, wd, mixup α, EMA, épocas 35–55, tamaño de lote y conjunto de rezagos diarios. Nunca se hizo de forma sistemática; solo hubo cambios aislados.
4. **Viento específico.** Cabeza separada para U y V, pérdida con más peso en viento fuerte y en 15–21 UTC, o predicción en velocidad y dirección con reconstrucción. Evita las correcciones lineales sobre el ensamble, que ya fallaron.
5. **Regularización contra el sobreajuste.** SWA o promedio de pesos de las últimas épocas además de la EMA, dropout espacial, stochastic depth o mixup entre horas vecinas.
6. **Otra familia con sesgo inductivo distinto**, para diversidad real en la mezcla. Por ejemplo, un transformer ligero o atención cruzada de la grilla GFS a la WRF, o un modelo por parches con embedding de terreno. Hazle primero un piloto pequeño y descártalo rápido si va por debajo de ~0,46 solo.

Regla: si una dirección no mejora en 3 intentos seguidos, cambia de dirección. Después de cada experimento, anota una fila en `results/registro_experimentos.md` (idea, cambio, antes → después, decisión) y sigue sin preguntar.

## 6. Reglas del proyecto (obligatorias)

- Rama nueva `modelo/wilson-fable` creada desde `modelo/wilson-mezcla-final`. **Nunca trabajes en main**, no hagas merge, y no hagas commit ni push sin autorización explícita del usuario.
- Código solo en archivos **nuevos** dentro de `train/gpu_estudio/`. No modifiques los scripts existentes del estudio. Para variar comportamiento, importa y reemplaza funciones, como hacen `unet_variantes2.py` y `unet_futuro.py`.
- **Sin fuga de datos**:
  - nada de WRF de los tramos de validación ni del test;
  - estadísticas solo de las horas de ajuste;
  - prohibidos datos externos;
  - prohibido inferir etiquetas de test.
- Todo rasgo debe poder calcularse a partir del GFS, como en el producto con Open-Meteo.
- No subas CSV, `.npz`, `.pt` ni claves. No envíes nada a Kaggle.
- En Bash, los heredocs largos fallan en esta máquina: escribe los archivos con la herramienta Write.

## 7. Entregable

1. Diagnóstico inicial en 5 líneas: qué atacarás primero y por qué, con números del registro.
2. Experimentos con métricas reales: tabla antes → después por corte.
3. Si superas 0,50715 por al menos +0,002 de media y en al menos 2 de 3 cortes:
   - genera el CSV con un script nuevo que siga el flujo de `ajustar_final.py` (ajuste con todo train, mismos pesos de origen móvil);
   - verifícalo con `python ../../tools/verificar_submission.py <csv>`;
   - documenta la receta en un `.md` nuevo.
4. Informe final honesto: el mejor score medido, qué funcionó, qué no, y cuánto falta para 0,54. Si no se alcanza, explica por qué con evidencia.
