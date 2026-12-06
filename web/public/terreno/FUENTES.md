# Fuentes del relieve y la imagen

Generados con `web/scripts/hornear_terreno.py`.

- `alto.png`: AWS Terrain Tiles (formato Terrarium; SRTM, GMTED y otras fuentes abiertas). Alturas en metros = R·256 + G, fila 0 = norte, en una grilla regular de latitud y longitud con un margen de 0,16° alrededor del dominio del modelo.
- `sat.jpg`: Sentinel-2 cloudless 2020 by EOX IT Services GmbH (https://s2maps.eu), licencia CC BY-NC-SA 4.0. Contiene datos modificados de Copernicus Sentinel 2020. Uso no comercial y con atribución.
- `celdas.json`: relieve medio de cada celda de 3 km de la grilla del modelo (70 × 35, fila 0 = sur), calculado con 8 × 8 muestras de `alto.png` por celda. No usa el archivo estático de la competencia.
