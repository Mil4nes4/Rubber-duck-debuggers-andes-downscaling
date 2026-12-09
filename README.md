# Tamya Willay · Cordillera a 3 km

**El pronóstico de su chacra, su camino y su montaña.**

Equipo **Rubber Duck Debuggers** · Hackathon IA PUCP 2026 (DSC PUCP × IA-PUCP)

Tamya Willay toma el pronóstico mundial del tiempo (GFS, cuadros de ~27 km) y lo afina a cuadritos de 3 km con un modelo de inteligencia artificial entrenado con simulaciones WRF, quebrada por quebrada. La página lo muestra sobre el relieve real de la Cordillera Blanca y el Callejón de Huaylas, en español y quechua, para que agricultores, conductores, montañistas y municipalidades sepan si helará en su chacra, si habrá hielo en la carretera o a qué hora conviene subir.

*Tamya Willay* significa en quechua «aviso del tiempo».

| | |
|---|---|
| Página publicada | https://mil4nes4.github.io/Rubber-duck-debuggers-andes-downscaling/ |
| Video pitch | [PENDIENTE: enlace al video] |
| Reporte del producto | [`REPORTE_PRODUCTO.md`](REPORTE_PRODUCTO.md) |
| Competencia en Kaggle | https://www.kaggle.com/competitions/hackathon-ia-pucp-2026 |

**Integrantes:** Ariana Milagros Cardenas Huaman, Wilson Oswaldo Carrasco Farroñan, Bastian Arias Mandarachi, Piero Randy Abal Robles

## Qué hace y para quién

La página tiene una portada en 3D que explica el paso de 27 km a 3 km y cuatro usos:

| Vista | Usuario | Decisión que apoya |
|---|---|---|
| **Mi chacra** | Agricultor | Si esta noche helará en su pueblo y a qué hora; cuándo proteger cultivos y animales. |
| **Voy a subir** | Montañista, guía, turista | A qué hora subir a un destino de altura (laguna, nevado) según frío y viento. |
| **Voy a viajar** | Conductor, transportista | Dónde y a qué hora puede haber hielo en la carretera Carhuaz – Punta Olímpica – Chacas. |
| **Mi distrito** | Municipalidad, defensa civil | Qué distritos priorizar ante una helada, con sus límites oficiales. |

Además: «Cómo funciona» (explicación sencilla del modelo y sus límites), guía de primera visita, modo día y noche, y sonidos de fondo opcionales.

## Cómo funciona (de punta a punta)

```text
GFS actual (Open-Meteo)  →  app/gfs_forecast.py          (17×13 celdas, ~27 km)
                         →  app/generar_pronostico.py    (aplica el modelo: 70×35 celdas, 3 km)
                         →  web/public/datos/            (pronostico.json + pronostico.bin)
                         →  página web (React + WebGL)   (heladas, semáforo de altura, ruta, distritos)
```

Un flujo de GitHub Actions (`.github/workflows/pagina-publicar.yml`) descarga el GFS, ejecuta el modelo y publica la página en GitHub Pages cada 6 horas. La página funciona sin servidor: todo el cálculo del modelo ocurre en esa publicación.

## Ejecutar en local

Requisitos: Python 3.12, Node 22 o más reciente.

```bash
git clone https://github.com/Mil4nes4/Rubber-duck-debuggers-andes-downscaling.git
cd Rubber-duck-debuggers-andes-downscaling

# 1. Dependencias de Python (torch en versión CPU basta para la página)
pip install -r app/requirements_web.txt
pip install torch --index-url https://download.pytorch.org/whl/cpu

# 2. Generar el pronóstico real con el modelo (descarga el GFS actual)
python app/generar_pronostico.py --modelo models/modelo_final.pt   # escribe web/public/datos/

# 3. Levantar la página
cd web
npm install
npm run dev          # abre http://localhost:5173
```

Sin conexión o sin el modelo, la página usa el pronóstico de ejemplo de `web/public/ejemplo/` y lo indica en la barra superior. Más detalles en [`web/README.md`](web/README.md).

## Reproducir el modelo y la submission

1. Descargar la data oficial de Kaggle en `data/` (`train.npz`, `test.npz`, `static.npz`, `sample_submission.csv`):

   ```bash
   pip install -r requirements.txt kaggle
   kaggle competitions download -c hackathon-ia-pucp-2026 -p data
   cd data && unzip hackathon-ia-pucp-2026.zip && cd ..
   ```

2. Ejecutar [PENDIENTE: `train/submission_notebook.ipynb`] de principio a fin. Usa solo la data oficial, entrena el modelo final, guarda los pesos en `models/modelo_final.pt` y genera `submission.csv`.

Tiempo aproximado: [PENDIENTE] en [PENDIENTE: GPU usada].

## Estructura del repositorio

```text
├── README.md                 esta guía
├── REPORTE_PRODUCTO.md       reporte del producto
├── RESULTADOS.md             registro de experimentos y scores
├── requirements.txt          dependencias del entrenamiento
├── data/                     data de Kaggle (no se sube a GitHub)
├── train/                    notebooks y scripts de entrenamiento
├── models/                   pesos del modelo (modelo_final.pt y modelo_provisional.pt)
├── app/                      GFS → modelo → pronóstico para la página (y servidor FastAPI opcional)
├── web/                      página del producto (React + TypeScript + Vite, motor 3D en WebGL)
└── .github/workflows/        revisión y publicación automática de la página
```

## Fuentes y créditos

- Pronóstico GFS: NOAA, a través de Open-Meteo.
- Relieve: AWS Terrain Tiles. Imagen satelital: EOX Sentinel-2 cloudless (CC BY-NC-SA 4.0).
- Límites distritales: IGN / INEI, Plataforma Nacional de Datos Abiertos (ODC-By 1.0).
- Fotos de la pantalla de inicio: Wikimedia Commons; autores y licencias en la propia página.
- Detalle de fuentes del terreno: [`web/public/terreno/FUENTES.md`](web/public/terreno/FUENTES.md).

Las traducciones al quechua son provisionales y están pendientes de revisión por hablantes nativos de Áncash.
