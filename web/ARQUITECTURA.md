# Arquitectura propuesta de la página

Propuesta para revisar en equipo. Los puntos abiertos están al final.

## Resumen

**Primero estático.** El pronóstico se calcula fuera del navegador cada 6 horas y se publica como dos archivos (`pronostico.json` y `pronostico.bin`) junto a una página compilada. La página no depende de un servidor encendido.

```text
GFS (Open-Meteo) ──► app/generar_pronostico.py ──► pronostico.json + pronostico.bin ──► página (React + WebGL)
                      (modelo: CNN + ajuste lineal)       ▲
GitHub Actions cada 6 h ──────────────────────────────────┘──► GitHub Pages
FastAPI (app/servidor.py) ──► mismos archivos en /api/pronostico, para uso local
```

## Piezas

| Pieza | Qué es | Por qué |
|---|---|---|
| `app/modelo_ensamble.py` | Inferencia del checkpoint del estudio GPU (CNN + ajuste lineal por celda). | Reutiliza el código de `train/gpu_estudio` sin duplicar la arquitectura. |
| `app/generar_pronostico.py` | GFS → modelo → archivos de la página. Modo `--ejemplo` sin red ni pesos. | Una sola fuente de verdad para el formato; el ejemplo y el real salen del mismo código. |
| `app/formato_pronostico.py` | Esquema 1: metadatos en JSON y valores en int16 (escala 0,01). | Unos 1 MB por 48 h (fino 3 km + entrada GFS 27 km); pesa la cuarta parte que en JSON. |
| `web/` | React 19 + TypeScript + Vite; motor WebGL propio. | El relieve 3D con capas y partículas pide control fino del dibujo; React solo pinta paneles. |
| `.github/workflows/pagina-publicar.yml` | Cada 6 h (y a mano): genera el pronóstico, compila y publica en Pages. | Gratis, sin servidor que mantener; si una corrida falla, queda publicada la anterior. |
| `.github/workflows/pagina-ci.yml` | Tipos, pruebas y compilación en cada cambio de `web/` o `app/`. | Evita romper la página sin darse cuenta. |
| `app/servidor.py` | Se agregan `/api/pronostico` y `/pagina/` sin tocar los endpoints existentes. | Permite mostrar la página con datos al vuelo en una laptop. |

## Decisiones de la página

- **Bloques de 27 km reales.** La portada y «Cómo funciona» muestran el GFS de la misma hora en su grilla de 0,25°, no un promedio del resultado: se ve exactamente lo que entra al modelo.
- **Relieve público.** El relieve por celda sale de AWS Terrain Tiles, así la página no redistribuye datos de la competencia. Difiere del relieve WRF en unos 120 m de media (correlación 0,99).
- **Hora de Perú.** Todo se muestra en UTC−5. Las noches van de 6 p. m. a 7 a. m. y solo cuentan si incluyen la madrugada (2–6 a. m.), cuando suele darse la mínima.
- **Correcciones por altura.** En cumbres, refugios y el túnel se corrige la celda con 6,5 °C por cada 1 000 m. Se indica en la página como estimación.
- **Navegación por hash** (`#chacra`, `#subir`…). Funciona en GitHub Pages sin reescritura de rutas y permite enlazar una vista.
- **Accesibilidad y rendimiento.** Respeta `prefers-reduced-motion`, baja la calidad sola si el equipo va lento (`?ligero` la fuerza) y el sonido está apagado por defecto.

## Alternativas evaluadas

| Opción | Ventaja | Por qué no por ahora |
|---|---|---|
| Servidor siempre encendido (Render gratis, 512 MB) | Pronóstico al vuelo. | Se duerme a los 15 min (casi 1 min para despertar) y torch apenas entra en 512 MB. |
| Hugging Face Spaces (Docker) | CPU gratis con más memoria. | Condiciones del plan gratuito poco claras para Docker; agrega otra cuenta que mantener. |
| Modelo en el navegador (onnxruntime-web) | Sin servidor ni Actions. | Exportar el ensamble (CNN + ridge por celda) a ONNX es trabajo extra; queda como mejora. |
| Next.js / Astro / SvelteKit | Renderizado en servidor, rutas. | La página es una sola escena 3D; no hay contenido que indexar ni rutas que renderizar. |
| three.js | Menos código propio de WebGL. | El motor ya existía y pesa menos; three.js sigue siendo opción si el equipo prefiere. |

## Puntos abiertos (para decidir en equipo)

1. **Activar GitHub Pages** con «Source: GitHub Actions» (Settings → Pages). El cron solo corre desde `main`.
2. **Modelo final**: subir `models/modelo_final.pt` (el checkpoint del estudio pesa unos pocos MB) y elegir cuál: el ensamble `peso_mayjun` (probado aquí) u otra variante. Checkpoints con rasgos derivados del GFS necesitan una línea más en `modelo_ensamble.py`.
3. **Licencia de la imagen satelital** (CC BY-NC-SA, no comercial): sirve para el concurso; para otro uso habría que cambiar de imagen.
4. **Celular**: la página se adapta, pero el relieve 3D es exigente en equipos modestos; falta probar en teléfonos reales.
5. **Página anterior** (`app/static/index.html`) sigue en `/`; definir si se reemplaza.
