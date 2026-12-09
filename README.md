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

## Ejecutar en local

Hay dos recorridos. Ambos parten de un clon del repositorio.

```bash
git clone https://github.com/Mil4nes4/Rubber-duck-debuggers-andes-downscaling.git
cd Rubber-duck-debuggers-andes-downscaling
```

Si Git para Windows devuelve `schannel: SEC_E_NO_CREDENTIALS`, se puede repetir la clonación con OpenSSL para ese comando.

```powershell
git -c credential.helper= -c http.sslBackend=openssl clone https://github.com/Mil4nes4/Rubber-duck-debuggers-andes-downscaling.git
cd Rubber-duck-debuggers-andes-downscaling
```

### 1. Ver la página con datos de ejemplo

Se requiere Node.js 22.12 o posterior y acceso al registro de npm para instalar las dependencias.

```bash
cd web
npm ci
npm run dev
```

En PowerShell se usa `npm.cmd` para evitar que la política de ejecución bloquee `npm.ps1`.

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Se abre `http://localhost:5173`. En un clon limpio, la página lee los datos incluidos en `web/public/ejemplo/` y los identifica en la barra superior. Para compilar, se ejecuta `npm run build` desde `web/` (`npm.cmd run build` en PowerShell). Más detalles en [`web/README.md`](web/README.md).

En una verificación en Windows con Node.js 24, la instalación con `npm.cmd ci` tardó unos 32 s y la compilación unos 9 s.

### 2. Generar el pronóstico real con el modelo

Se requiere Python 3.12, PyTorch para CPU y conexión a Open-Meteo. Para ver el resultado en la página se requiere también Node.js 22.12 o posterior. Desde la raíz del repositorio, se crea un entorno virtual.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
```

En PowerShell se puede usar el intérprete del entorno directamente, sin ejecutar un script de activación.

```powershell
python -m venv .venv
```

En Linux o macOS se ejecuta lo siguiente con el entorno activado.

```bash
python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r app/requirements_web.txt
python tools/verificar_modelo.py models/modelo_provisional.pt
python app/generar_pronostico.py --modelo models/modelo_provisional.pt --estricto
```

En PowerShell se ejecuta lo siguiente.

```powershell
.\.venv\Scripts\python.exe -m pip install torch --index-url https://download.pytorch.org/whl/cpu
.\.venv\Scripts\python.exe -m pip install -r app/requirements_web.txt
.\.venv\Scripts\python.exe tools/verificar_modelo.py models/modelo_provisional.pt
.\.venv\Scripts\python.exe app/generar_pronostico.py --modelo models/modelo_provisional.pt --estricto
```

El verificador debe imprimir `OK`. Por defecto, el generador solicita 48 horas del GFS actual y escribe `web/public/datos/pronostico.json` y `web/public/datos/pronostico.bin`. Tras una ejecución exitosa, se comprueba que el JSON contiene `"ejemplo": false`. Con `--estricto`, un fallo de carga o descarga termina con error y evita generar datos simulados. Se puede abrir el resultado con el mismo servidor de desarrollo del primer recorrido.

En una verificación en Windows con Python 3.12.10, la descarga e instalación de PyTorch para CPU tardó cerca de 7 min y las demás dependencias, cerca de 2 min. El verificador del modelo provisional tardó unos 5 s y la generación de 48 horas con Open-Meteo, unos 11 s.

La página publicada usa hoy `models/modelo_provisional.pt`, un ensamble de 75 % CNN (`peso_mayjun`) y 25 % ajuste lineal por celda. El modelo del envío final está **[PENDIENTE]**. Cuando el equipo publique `models/modelo_final.pt`, [el workflow de publicación](.github/workflows/pagina-publicar.yml) lo seleccionará automáticamente en lugar del provisional.

## Qué hace y para quién

La página tiene una portada en 3D que explica el paso de 27 km a 3 km y cuatro usos:

| Vista | Usuario | Decisión que apoya |
|---|---|---|
| **Mi chacra** | Agricultor | Si esta noche helará en su pueblo y a qué hora; cuándo proteger cultivos y animales. |
| **Voy a subir** | Montañista, guía, turista | A qué hora subir a un destino de altura (laguna, nevado) según frío y viento. |
| **Voy a viajar** | Conductor, transportista | Dónde y a qué hora puede haber hielo en la carretera Carhuaz – Punta Olímpica – Chacas. |
| **Mi distrito** | Municipalidad, defensa civil | Qué distritos priorizar ante una helada, con sus límites oficiales. |

Además: «Cómo funciona» (explicación sencilla del modelo y sus límites), comparación en cada pueblo entre el pronóstico mundial de 27 km y el afinado a 3 km, guía de primera visita, versión liviana sin 3D para celulares modestos o conexiones lentas, y sonidos de fondo opcionales.

## Cómo funciona (de punta a punta)

```text
GFS actual (Open-Meteo)  →  app/gfs_forecast.py          (17×13 celdas, ~27 km)
                         →  app/generar_pronostico.py    (aplica el modelo: 70×35 celdas, 3 km)
                         →  web/public/datos/            (pronostico.json + pronostico.bin)
                         →  página web (React + WebGL)   (heladas, semáforo de altura, ruta, distritos)
```

Un flujo de GitHub Actions (`.github/workflows/pagina-publicar.yml`) descarga el GFS, ejecuta el modelo y publica la página en GitHub Pages cada 6 horas. La página funciona sin servidor: todo el cálculo del modelo ocurre en esa publicación.

## Reproducir el entrenamiento y la submission

### Obtener los datos oficiales

Se requiere una cuenta de Kaggle. En la [competencia](https://www.kaggle.com/competitions/hackathon-ia-pucp-2026) se debe aceptar el reglamento mediante **Join Competition**. En la configuración de la cuenta, bajo **Legacy API Credentials**, se genera y descarga `kaggle.json`, que se guarda en la carpeta personal `~/.kaggle/` (`$HOME\.kaggle\` en PowerShell). Las credenciales y los datos quedan fuera del repositorio público. [Autenticación de Kaggle CLI](https://github.com/Kaggle/kaggle-cli/blob/main/skills/references/auth.md).

Antes de instalar las dependencias de entrenamiento, se instala PyTorch en el entorno virtual. Para CPU se usa el comando del recorrido anterior. Para CUDA se elige la distribución según el equipo. [Instalación de PyTorch](https://pytorch.org/get-started/locally/).

Desde la raíz y con el entorno virtual activado se ejecuta lo siguiente.

```bash
python -m pip install -r requirements.txt kaggle
kaggle competitions download -c hackathon-ia-pucp-2026 -p data
python -m zipfile -e data/hackathon-ia-pucp-2026.zip data
```

En PowerShell se ejecuta lo siguiente desde la raíz.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt kaggle
.\.venv\Scripts\kaggle.exe competitions download -c hackathon-ia-pucp-2026 -p data
Expand-Archive -LiteralPath data/hackathon-ia-pucp-2026.zip -DestinationPath data
```

Al terminar, deben quedar directamente en `data/` los archivos `train.npz`, `test.npz`, `static.npz` y `sample_submission.csv`.

### Ejecutar la línea base y el estudio

- **Línea base de Kaggle.** Se abre [`train/starter_notebook.ipynb`](train/starter_notebook.ipynb) con Jupyter (`python -m jupyter notebook train/starter_notebook.ipynb`) y se ejecutan todas las celdas en orden. El cuaderno carga los datos oficiales, valida la climatología y la CNN de referencia, y escribe `submission.csv` en su directorio de ejecución. También exporta un `state_dict` simple en `models/modelo.pt`, que requiere el resto del checkpoint para integrarse a la página. En Kaggle se puede adjuntar el conjunto oficial y seleccionar el acelerador GPU T4.
- **Modelo provisional de la página.** Desde la raíz, se ejecuta el estudio completo con `python train/gpu_estudio/estudio.py --experimento todos --horas 6`. Se recomienda PyTorch con CUDA para este estudio. Cuando se completa la matriz de cortes y semillas, `final_fit` selecciona la variante según la validación, la ajusta con todos los datos de entrenamiento y guarda `train/gpu_estudio/results/final/modelo.pt` y `seleccion.json` en el mismo directorio. Si se alcanza el límite de seis horas por corrida, se conservan los resultados terminados y se repite el comando para continuar. La variante publicada es `ensamble_peso_mayjun`. El tiempo de entrenamiento y el hardware de una reproducción completa quedan **[PENDIENTE]**.

En PowerShell, con el entorno sin activar, se sustituye `python` por `.\.venv\Scripts\python.exe` en los comandos de Jupyter y del estudio.

### Envío final del equipo

**[PENDIENTE]** Publicar el cuaderno del envío final y su procedimiento de ejecución. Debe reproducir `submission.csv` a partir de los datos oficiales y exportar `models/modelo_final.pt` conforme al [contrato del modelo](models/CONTRATO_MODELO.md). La plantilla existente [`train/submission_notebook_plantilla.ipynb`](train/submission_notebook_plantilla.ipynb) exporta `state_dict`, `model_cfg`, `norm`, `contrato` y `meta`. Ese formato es incompatible con el cargador actual, que requiere `schema: 1` y la estructura del estudio GPU.

## Estructura del repositorio

```text
├── README.md                 esta guía
├── REPORTE_PRODUCTO.md       reporte del producto
├── RESULTADOS.md             registro de experimentos y scores
├── requirements.txt          dependencias del entrenamiento
├── data/                     data de Kaggle (no se sube a GitHub)
├── train/                    notebooks y scripts de entrenamiento
├── models/                   checkpoint provisional y contrato del modelo final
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
