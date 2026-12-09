# Reporte del producto · Rubber Duck Debuggers

**Integrantes:** Ariana Milagros Cardenas Huaman, Wilson Oswaldo Carrasco Farroñan, Bastian Arias Mandarachi, Piero Randy Abal Robles
**Producto:** Tamya Willay · Cordillera a 3 km — https://mil4nes4.github.io/Rubber-duck-debuggers-andes-downscaling/ (también se ejecuta en local, ver README)
**Video pitch:** [PENDIENTE: enlace]

---

## 1. ¿Qué modelo o arquitectura usaron?

[PENDIENTE DE CONFIRMAR CON QUIEN ARMÓ EL ENVÍO FINAL] El modelo final es una mezcla ponderada por variable de varias fuentes entrenadas solo con la data oficial: (a) la mezcla base del equipo (U-Net sobre la grilla de 3 km con el GFS interpolado, el relieve y una secuencia diaria de horas previas, combinada con un ajuste lineal por celda y corrección de sesgo reciente); (b) un modelo orográfico que usa derivados del relieve (pendiente, orientación, diferencia entre el relieve fino y el de 27 km); y (c) dos U-Net que predicen el viento como velocidad y dirección en lugar de U y V. Todos predicen el residuo respecto al GFS interpolado y la climatología horaria, lo que reduce el efecto del cambio de estación entre entrenamiento (feb–jun) y prueba (jul–ago).

Entradas: las 4 variables del GFS (RH, T, U, V) en la hora objetivo y horas previas, hora del día, relieve WRF y derivados. Pérdida: error cuadrático normalizado por la RMSE de la climatología de cada variable, alineado con la métrica oficial. Validación: cortes temporales (16 de mayo, 1 de junio y 16 de junio de 2024), nunca aleatorios; los pesos de la mezcla se eligieron dejando un corte fuera.

| | |
|---|---|
| Arquitectura | Mezcla ponderada por variable: U-Net + ajuste lineal por celda, modelo orográfico y U-Net de velocidad y dirección del viento [CONFIRMAR] |
| Parámetros / tamaño de los pesos | [PENDIENTE] |
| Score en el leaderboard público | [PENDIENTE: score del envío final] (mejor envío registrado a las 15 h del 8 dic: 0,51253; línea base del starter ≈ 0,40) |
| Score en tu validación local | [PENDIENTE] (mezcla con todas las fuentes: 0,511 en tres cortes temporales) |
| Tiempo de inferencia (24 horas de pronóstico) y hardware | [PENDIENTE] |

## 2. ¿Para quién es y qué problema le resuelve?

El usuario principal es el **agricultor del Callejón de Huaylas** (Áncash). La helada es la principal amenaza para sus cultivos y animales, y el pronóstico que recibe hoy viene de modelos globales de ~27 km: un solo valor para un cuadro que mezcla el fondo del valle, las laderas y los nevados, con diferencias de altura de más de 3 000 m. Por eso decide a ojo si cubrir las plantas, regar antes del amanecer o guardar a los animales. Con la página ve, para su pueblo y su cuadrito de 3 km, si esta noche bajará de 0 °C, a qué hora será lo más frío y qué tan seguro es.

La misma salida del modelo sirve a otros tres usuarios con decisiones concretas:
- **Montañistas y guías:** a qué hora subir a una laguna o nevado según el frío y el viento en la altura.
- **Conductores:** en qué tramos de la carretera Carhuaz – Punta Olímpica – Chacas puede haber hielo y a qué hora.
- **Municipalidades:** qué distritos priorizar ante una helada (con límites distritales oficiales del IGN/INEI).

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
2. `app/generar_pronostico.py` aplica el modelo (`models/modelo_final.pt`) a cada hora del pronóstico y obtiene los mapas de 3 km (70×35 celdas), en hora del Perú (UTC−5). Guarda `pronostico.json` y `pronostico.bin`; si una corrida falla, la página publicada sigue mostrando la última versión.
3. La página (React + TypeScript + WebGL, en GitHub Pages) lee esos mapas y calcula las respuestas de cada vista:
   - **Heladas:** temperatura mínima por pueblo y por celda agrícola, horas con helada y nivel de riesgo.
   - **Subir:** semáforo con frío, viento y sensación térmica, corregido por altura.
   - **Viajar:** temperatura y riesgo de hielo a lo largo de la ruta.
   - **Distrito:** prioridad por distrito según la proporción de celdas agrícolas con helada.

Herramientas adicionales: relieve AWS Terrain Tiles e imagen satelital EOX Sentinel-2 para el 3D, límites distritales del IGN/INEI, traducciones al quechua. Ninguna reemplaza al modelo: todo el downscaling lo hace el modelo de Kaggle con el GFS.

## 6. Limitaciones y próximos pasos

- **Cambio de estación:** el modelo se entrenó con datos de febrero a junio y se evaluó con julio y agosto; en épocas no vistas puede ser menos preciso. El error crece a lo largo del día, y es mayor hacia las 21 UTC.
- **Viento y humedad:** U, V y RH son las variables más difíciles; las heladas dependen sobre todo de T, que es la más precisa.
- **Umbrales de riesgo:** los niveles de helada y el semáforo usan umbrales generales; falta validarlos con agricultores, guías y municipalidades de la zona.
- **Quechua:** las traducciones son provisionales y deben revisarlas hablantes nativos de Áncash.
- **No pronostica lluvia** ni reemplaza a SENAMHI ni a las alertas oficiales.

Con más tiempo: validar con estaciones meteorológicas locales, avisos por WhatsApp o SMS para quien no tiene internet estable, más rutas y destinos, reentrenar con datos de todo el año, y pruebas con usuarios reales en el Callejón de Huaylas.
