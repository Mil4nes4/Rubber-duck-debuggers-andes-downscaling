# Caso pasado con helada (ejemplo rotulado)

`pronostico.json` + `pronostico.bin` (mismo formato que `datos/`, esquema 1) son la **salida real del modelo
provisional** (`models/modelo_provisional.pt`, el mismo que usa la página publicada) con el **GFS real de
archivo** de Open-Meteo (`historical-forecast-api`, `models=gfs_global`) desde el **11 de julio de 2025,
12 m. hora de Perú** (`2025071117` UTC), 48 horas. No hay datos simulados ni retocados.

La página lo ofrece en «Mi distrito» con el botón «Ver un día con helada (caso pasado: noche del …)». Mientras
está activo, «Mi chacra» y «Mi distrito» muestran el rótulo «Caso pasado: noche del 11 al 12 de julio de 2025. No
es el pronóstico de hoy.» y el sello «Caso pasado: noche del 11 al 12 de julio de 2025 · modelo provisional» (en
vez de la fecha en que se generó). La fecha es la primera noche completa de `horas_utc` (6 p. m. del 11 a 7 a. m.
del 12, hora de Perú). El mapa 3D de esas dos vistas también muestra ese día, con el rótulo «Mostrando: …».
«Mi distrito» compara además cuántos distritos tenían helada según el GFS de 27 km (celda más cercana) y según
el afinado a 3 km, con las mismas celdas agrícolas y el mismo umbral (en la página: 26 frente a 19 esa noche).

## Cómo se reproduce

Desde la raíz del repo, con torch (CPU), numpy y requests:

```
python app/generar_pronostico.py --modelo models/modelo_provisional.pt --desde 2025071117 --salida web/public/ejemplo-helada
```

Tarda unos 2 minutos (casi todo es la descarga: 221 puntos GFS). `--desde` siempre trabaja en modo estricto:
si falla la descarga o el modelo, termina con error y no escribe datos de ejemplo.

## Por qué esa fecha

Se corrió el mismo modelo sobre el GFS de archivo de abril–agosto de 2026 y de junio–agosto de 2025, y se midió
cada noche con las reglas de la página (mínima de 6 p. m. a 7 a. m., celdas agrícolas bajo 4 300 m, cuadro de
5 × 5 celdas por distrito). La noche del 11 al 12 de julio de 2025 es la de más helada de todo ese periodo:

- 11 % de las celdas agrícolas llegan a 0 °C o menos (la siguiente noche más fría: 7 %).
- Parte de la zona agrícola de Huari (28 %), Chacas (21 %) y Cátac (14 %) hiela, con mínimas de −0,4 a −0,7 °C en esa zona.
- Con los límites oficiales de los distritos (como se ve ahora en la página), ningún distrito llega a prioridad
  «Alta» y 5 llegan a «Media» (Huari, Chacas, Shilla, Yungar y Yuracmarca). La celda de ningún pueblo de
  «Mi chacra» baja de 0 °C. Por eso el botón está solo en «Mi distrito».

Es una fecha fuera de los datos de la competencia (entrenamiento feb–jun de 2024, prueba jul–ago de 2024). Los datos WRF de entrenamiento tampoco tienen
heladas extensas en los valles: en su noche más fría solo el 6 % de las celdas agrícolas llega a 0 °C.
