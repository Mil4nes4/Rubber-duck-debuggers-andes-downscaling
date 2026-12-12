# Reporte del producto · Rubber Duck Debuggers

**Integrantes:** Ariana Milagros Cardenas Huaman, Wilson Oswaldo Carrasco Farroñan, Bastian Arias Mandarachi, Piero Randy Abal Robles
**Producto:** Tamya Willay · Cordillera a 3 km — https://mil4nes4.github.io/Rubber-duck-debuggers-andes-downscaling/ (también se ejecuta en local, ver README)
**Video pitch:** https://youtu.be/HCD-kTqk1Gg

---

## 1. ¿Qué modelo o arquitectura usaron?

La página publicada usa la U-Net `udv_e45` del envío del equipo (U-Net residual de 45 épocas que predice el viento como velocidad y dirección; la mejor sola en validación), en `models/modelo_udv_e45.pt` con el promedio de 5 semillas (0, 37, 11, 23 y 73). Si ese archivo falla o da valores fuera de rango, el flujo pasa solo a `models/modelo_provisional.pt` (ensamble 75 % CNN `peso_mayjun` + 25 % ajuste lineal). La inferencia de 48 horas tarda unos 8 s en CPU. La mezcla del envío final no cabe en el contrato de la página, así que la página usa su mejor miembro individual. El formato requerido se describe en el [contrato del modelo](models/CONTRATO_MODELO.md).

El modelo del envío final es una mezcla, con pesos por variable, de unos doce modelos entrenados solo con datos oficiales y con entradas únicamente del GFS: U-Net residuales (`ures_e45`, `ures_e45_dia`, `useq_e45_d3`); U-Net que predicen el viento como velocidad y dirección en lugar de U y V (`udv_e45`, `udv_oro`, `udv_oro_w`); el modelo orográfico V2 (`oro_v2`); CNN previas del equipo; y un ridge físico por celda con GFS de horas vecinas. Sobre la mezcla se aplica una corrección de sesgo reciente por ajuste cruzado (×0,3), un especialista para las 00 UTC y calibraciones de RH alta y de T. Las U-Net predicen la anomalía del WRF menos la del GFS interpolado, lo que reduce el efecto del cambio de estación entre entrenamiento (feb–jun) y prueba (jul–ago). Detalle y comandos de reproducción: rama `modelo/wilson-fable`, archivo [`train/gpu_estudio/MODELO_FINAL.md`](https://github.com/Mil4nes4/Rubber-duck-debuggers-andes-downscaling/blob/modelo/wilson-fable/train/gpu_estudio/MODELO_FINAL.md).

Entradas: las 4 variables del GFS (RH, T, U, V) en la hora objetivo y horas previas, hora del día, relieve WRF y derivados. Pérdida: error cuadrático normalizado por la RMSE de la climatología de cada variable, alineado con la métrica oficial. Validación: cortes temporales (16 de mayo, 1 de junio y 16 de junio de 2024), nunca aleatorios; los modelos de cada corte se ajustan solo con fechas anteriores, y los pesos de la mezcla salen de predicciones fuera de muestra de tramos anteriores.

| | |
|---|---|
| Arquitectura | Mezcla ponderada por variable de unos doce modelos (U-Net residuales, U-Net de velocidad y dirección del viento, modelo orográfico V2, CNN previas y ridge por celda con GFS de horas vecinas), con corrección de sesgo reciente, especialista de las 00 UTC y calibraciones de RH alta y de T |
| Parámetros / tamaño de los pesos | Cada U-Net pesa unos 9 MB por semilla; la mezcla usa decenas de semillas. |
| Score en el leaderboard público | 0,51842 (segundo envío final: 0,51832). Línea base del starter ≈ 0,40 |
| Score en tu validación local | ≈ 0,5162 (media de 3 cortes temporales: 16 may, 1 jun, 16 jun de 2024, con modelos ajustados solo con fechas anteriores; el starter da 0,4422 con la misma validación) |
| Tiempo de inferencia (48 horas de pronóstico) y hardware | Entrenamiento en GPU de laptop (RTX 4070). La página publica con el modelo provisional en CPU de GitHub Actions: unos 11 s para 48 horas de pronóstico. |

## 2. ¿Para quién es y qué problema le resuelve?

El usuario principal es el **agricultor del Callejón de Huaylas** (Áncash). La helada es la principal amenaza para sus cultivos y animales, y el pronóstico que recibe hoy viene de modelos globales de ~27 km: un solo valor para un cuadro que mezcla el fondo del valle, las laderas y los nevados, con diferencias de altura de más de 3 000 m. Por eso decide a ojo si cubrir las plantas, regar antes del amanecer o guardar a los animales. Con la página ve, para su pueblo y su cuadrito de 3 km, si esta noche bajará de 0 °C, a qué hora será lo más frío y qué tan seguro es.

El nivel de riesgo (helada fuerte, cerca de 0 °C, sin helada) se obtiene aplicando umbrales agronómicos a la temperatura mínima pronosticada a 3 km; todavía no está validado con estaciones locales del Callejón.

La misma salida del modelo sirve a otros tres usuarios con decisiones concretas:
- **Montañistas y guías:** a qué hora subir a una laguna o nevado según el frío y el viento en la altura.
- **Conductores:** en qué tramos de la carretera Carhuaz – Punta Olímpica – Chacas puede haber hielo y a qué hora.
- **Municipalidades:** qué distritos priorizar ante una helada (con límites distritales oficiales del IGN/INEI).

### Evidencia del problema

En diciembre de 2025, una helada afectó nueve hectáreas de cultivos y los medios de vida de 55 familias en Yungay; entre los cultivos dañados hubo papa y maíz [1]. CENEPRED clasificó 24 distritos de Áncash en riesgo muy alto de heladas, con 193 310 personas expuestas; en sectores de Recuay se estiman de 10 a 15 días con helada en julio. En noches de helada, la acumulación de aire frío puede dejar los terrenos bajos de 4 a 8 °C más fríos que las laderas elevadas [2]: diferencias que un cuadro de 27 km no distingue. La exposición alcanza también al transporte: en 2025 se informó del riesgo por hielo dentro del túnel Punta Olímpica [3]. En Yungay, el 74,85 % de la población censada de cinco años a más aprendió a hablar en quechua [4].

Con los datos oficiales de la competencia (15 pueblos del Callejón, 123 noches de febrero a junio de 2024), el GFS de 27 km interpolado anunciaba helada (mínima ≤ 0 °C) en 154 noches-pueblo, mientras que la simulación WRF de 3 km, referencia de la competencia, la mostraba en una sola: 153 falsas alarmas, el 8,3 % de las noches, con un error medio de 2,9 °C en la mínima de cada pueblo. Es el error que el afinado busca corregir, traducido a la decisión del agricultor. WRF es una simulación, no una observación de estación, y ese periodo tuvo pocas heladas reales; la validación con observaciones locales queda pendiente.

1. [COEN–INDECI, *Descenso de temperatura en el distrito de Yungay – Áncash*, 2026](https://portal.indeci.gob.pe/wp-content/uploads/2025/12/REPORTE-COMPLEMENTARIO-N.%C2%BA-2148-18FEB2026-DESCENSO-DE-TEMPERATURA-EN-EL-DISTRITO-DE-YUNGAY-%C3%81NCASH-3.pdf#page=2)
2. [CENEPRED, *Escenario de riesgo por bajas temperaturas del departamento de Áncash*, 2022](https://sigrid.cenepred.gob.pe/sigridv3/storage/biblioteca/14565_escenario-de-riesgo-por-bajas-temperaturas-del-departamento-de-ancash.pdf)
3. [El Comercio, *Túnel Punta Olímpica: advierten riesgo por estalactitas de hielo durante heladas*, 2025](https://elcomercio.pe/peru/ancash/tunel-punta-olimpica-advierten-riesgo-por-estalactitas-de-hielo-durante-heladas-ultimas-noticia/)
4. [INEI, *Áncash: Resultados definitivos de los Censos Nacionales 2017*, 2018, cuadro 2.16](https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1552/02TOMO_01.pdf#page=39)

## 3. ¿Cuál es la propuesta de valor del producto?

**El pronóstico de su chacra, su camino y su montaña.** El usuario pasa de un dato regional de 27 km a uno de su propio sector de 3 km, en español o quechua, con una respuesta directa («esta noche hiela entre las 4 y las 6 a. m.») en lugar de un mapa que tiene que interpretar. Eso permite actuar a tiempo ante una helada, elegir la hora más segura para subir o viajar, y que una municipalidad concentre su ayuda donde el riesgo es mayor.

## 4. ¿Por qué tu producto es diferente a algo usual?

- **Respuestas por usuario, no un mapa con números:** cuatro vistas, cada una con la pregunta y la decisión de ese usuario.
- **Pensado para la gente andina:** español y quechua, lenguaje sencillo, funciona en celular y explica sus límites.
- **El relieve en 3D explica el valor del modelo:** la portada muestra el mismo lugar con los cuadros de 27 km del GFS y con los cuadritos de 3 km, sobre el relieve real, para que se entienda por qué el valle y la cumbre tienen temperaturas distintas.
- **Usa el detalle de 3 km donde importa:** corrección por altura en la ruta de montaña y en la carretera, celdas agrícolas por distrito con límites oficiales.
- **Honesta sobre la incertidumbre:** muestra qué tan seguro es el pronóstico y qué no hace (no pronostica lluvia ni reemplaza las alertas oficiales).

## 5. ¿Cómo usa el producto la salida de tu modelo?

1. Un flujo de GitHub Actions corre cada 6 horas. `app/gfs_forecast.py` descarga de Open-Meteo el GFS actual (17×13 celdas, RH, T, U y V).
2. `app/generar_pronostico.py` aplica `models/modelo_udv_e45.pt` (o el provisional si falla) a cada hora del pronóstico y obtiene los mapas de 3 km (70×35 celdas), en hora del Perú (UTC−5). Guarda `pronostico.json` y `pronostico.bin`. Si una corrida falla, la página publicada sigue mostrando la última versión.
3. La página (React + TypeScript + WebGL, en GitHub Pages) lee esos mapas y calcula las respuestas de cada vista:
   - **Heladas:** temperatura mínima por pueblo y por celda agrícola, horas con helada y nivel de riesgo.
   - **Subir:** semáforo con frío, viento y sensación térmica, corregido por altura.
   - **Viajar:** temperatura y riesgo de hielo a lo largo de la ruta.
   - **Distrito:** prioridad por distrito según la proporción de celdas agrícolas con helada.

La página usa relieve AWS Terrain Tiles e imagen satelital EOX Sentinel-2 para el 3D, límites distritales del IGN/INEI y traducciones al quechua. Ninguna de estas fuentes reemplaza al modelo: todo el afinado de 27 a 3 km lo hace el modelo con el GFS actual. En «Mi chacra», cada pueblo muestra lado a lado la mínima del pronóstico mundial (27 km) y la del afinado (3 km), e indica si el afinado cambia la decisión de helada.

## 6. Limitaciones y próximos pasos

- **Cambio de estación:** el modelo se entrenó con datos de febrero a junio y se evaluó con julio y agosto; en épocas no vistas puede ser menos preciso. El error crece a lo largo del día, y es mayor hacia las 21 UTC.
- **Viento y humedad:** U, V y RH son las variables más difíciles; las heladas dependen sobre todo de T, que es la más precisa.
- **Umbrales de riesgo:** los niveles de helada y el semáforo usan umbrales generales; falta validarlos con agricultores, guías y municipalidades de la zona.
- **Quechua:** las traducciones son provisionales y deben revisarlas hablantes nativos de Áncash.
- **No pronostica lluvia** ni reemplaza a SENAMHI ni a las alertas oficiales.

Con más tiempo: validar con estaciones meteorológicas locales, avisos por WhatsApp o SMS para quien no tiene internet estable, más rutas y destinos, reentrenar con datos de todo el año, y pruebas con usuarios reales en el Callejón de Huaylas.

## Referencia

**Artículo base del reto.** Carhuancho, C., Villanueva, E., Yarleque, C., Principe, R. y Castromonte, M. (2025). *Generating high-resolution climate data in the Andes using artificial intelligence: A lightweight alternative to the WRF model*. Artificial Intelligence in Geosciences, 6. https://doi.org/10.1016/j.aiig.2025.100143. El reto parte de ese trabajo del equipo IA-PUCP (downscaling del GFS a 3 km en los Andes como alternativa liviana al WRF); este proyecto usa los datos oficiales derivados de él y lo lleva a un producto para usuarios concretos.
