# Página: Cordillera a 3 km

Página del producto: muestra el pronóstico afinado a 3 km sobre el relieve real de la Cordillera Blanca, con una portada oscura y cinco vistas de uso (Mi chacra, Voy a subir, Voy a viajar, Mi distrito, Cómo funciona).

## Correr en local

Requisitos: Node 22 o más reciente y Python 3.12 con numpy (y torch para usar el modelo).

```bash
cd web
npm install
npm run dev            # http://localhost:5173 con los datos de ejemplo
```

Con el pronóstico real (necesita el checkpoint del modelo):

```bash
# desde la raíz del repo
python app/generar_pronostico.py --modelo models/modelo_final.pt   # escribe web/public/datos/
cd web && npm run dev
```

La página lee `datos/pronostico.json`; si no existe, usa `ejemplo/pronostico.json` y lo indica en la barra superior.

Con el backend FastAPI (genera el pronóstico al vuelo y lo renueva cada 3 horas):

```bash
cd web && npm run build && cd ..
python -m uvicorn app.servidor:app --port 8000   # http://127.0.0.1:8000/pagina/
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | servidor de desarrollo |
| `npm run build` | revisa tipos y compila en `web/dist/` |
| `npm test` | pruebas de la capa de datos (Vitest) |
| `npm run typecheck` | solo revisión de tipos |
| `npm run datos:ejemplo` | regenera `public/ejemplo/` con `app/generar_pronostico.py --ejemplo` |

## Estructura

```text
web/
├── index.html
├── public/
│   ├── terreno/        relieve (alto.png), imagen satelital (sat.jpg), relieve por celda (celdas.json)
│   ├── ejemplo/        pronóstico de ejemplo en el formato real (se versiona)
│   └── datos/          pronóstico real (lo escribe el generador; no se versiona)
├── scripts/hornear_terreno.py   descarga y prepara public/terreno/ (una sola vez)
└── src/
    ├── datos/          lectura del pronóstico y reglas (heladas, semáforo, ruta, distritos) + pruebas
    ├── motor/          motor 3D en WebGL (relieve, capas, malla de 27 km, viento, cámara)
    ├── ui/             componentes React (portada, vistas, barra, carga, efectos)
    ├── escena.ts       coreografía: desplazamiento, vuelos, etiquetas sobre el mapa
    ├── estado.ts       estado de la interfaz
    └── sonido.ts       sonido sintetizado (apagado por defecto)
```

El formato de los datos está descrito en `app/formato_pronostico.py` y `src/datos/formato.ts`, que deben cambiar juntos. La arquitectura y las alternativas están en `ARQUITECTURA.md`.
