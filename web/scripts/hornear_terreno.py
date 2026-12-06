"""Descarga una sola vez el relieve real y la imagen satelital de la zona del modelo y los
guarda en ``web/public/terreno/`` para la página. Solo hace falta volver a correrlo si cambia
el dominio o la resolución.

Fuentes (gratuitas, con atribución; ver ``web/public/terreno/FUENTES.md``):
- Relieve: AWS Terrain Tiles (formato Terrarium; SRTM, GMTED y otros), datos abiertos.
- Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0,
  contiene datos modificados de Copernicus Sentinel 2020. Uso no comercial.

Salidas:
- ``alto.png``   alturas en metros (R*256 + G), fila 0 = norte, con margen alrededor del dominio.
- ``sat.jpg``    imagen satelital en la misma proyección (lat/lon regular).
- ``celdas.json`` relieve medio de cada celda de 3 km de la grilla del modelo (70 x 35, fila 0 = sur).
  Se calcula desde el relieve público, así la página no necesita el archivo estático de la competencia.

Uso (desde la raíz del repo):
    python web/scripts/hornear_terreno.py [--cache carpeta_teselas]
"""
from __future__ import annotations

import argparse
import json
import math
import time
from pathlib import Path

import numpy as np
import requests
from PIL import Image

# Grilla del modelo (centros de celda), igual a la del checkpoint
FILAS, COLS = 70, 35
LAT0, LAT1 = -10.2642, -8.4031      # sur, norte (centros)
LON0, LON1 = -78.033, -77.1036      # oeste, este (centros)
MARGEN = 0.16                        # contexto alrededor del dominio, en grados
S, N = LAT0 - MARGEN, LAT1 + MARGEN
W, E = LON0 - MARGEN, LON1 + MARGEN

ALTO_W, ALTO_H = 512, 1024           # ~265 m por píxel
SAT_W, SAT_H = 2048, 4096            # ~65 m por píxel

URL_ALTO = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
URL_SAT = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg"

RAIZ_WEB = Path(__file__).resolve().parent.parent
SES = requests.Session()
SES.headers["User-Agent"] = "pagina-academica/1.0"


def tesela(cache: Path, url: str, z: int, x: int, y: int, nombre: str) -> Image.Image:
    p = cache / f"{nombre}_{z}_{x}_{y}"
    if not p.exists():
        for intento in range(4):
            try:
                r = SES.get(url.format(z=z, x=x, y=y), timeout=30)
                r.raise_for_status()
                p.write_bytes(r.content)
                time.sleep(0.05)
                break
            except requests.RequestException:
                if intento == 3:
                    raise
                time.sleep(1.5)
    return Image.open(p).convert("RGB")


def merc(lat: float, lon: float, z: int) -> tuple[float, float]:
    n = 2 ** z
    s = math.sin(math.radians(lat))
    return (lon + 180) / 360 * n, (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n


def mosaico(cache: Path, url: str, z: int, nombre: str):
    x0, y0 = merc(N, W, z)
    x1, y1 = merc(S, E, z)
    tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
    img = Image.new("RGB", ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            img.paste(tesela(cache, url, z, tx, ty, nombre), ((tx - tx0) * 256, (ty - ty0) * 256))
        print(f"  {nombre} z{z}: fila {ty - ty0 + 1}/{ty1 - ty0 + 1}", flush=True)
    return np.asarray(img), tx0, ty0, z


def muestrear(arr, tx0, ty0, z, lats, lons):
    """Interpolación bilineal del mosaico Mercator en una grilla lat/lon (lats por filas)."""
    n = 2 ** z
    px = ((lons + 180) / 360 * n - tx0) * 256 - 0.5
    s = np.sin(np.radians(lats))
    py = ((0.5 - np.log((1 + s) / (1 - s)) / (4 * np.pi)) * n - ty0) * 256 - 0.5
    PX, PY = np.meshgrid(px, py)
    x0 = np.floor(PX).astype(int)
    y0 = np.floor(PY).astype(int)
    fx = (PX - x0)[..., None]
    fy = (PY - y0)[..., None]
    H, Wd = arr.shape[:2]
    x0c, x1c = np.clip(x0, 0, Wd - 1), np.clip(x0 + 1, 0, Wd - 1)
    y0c, y1c = np.clip(y0, 0, H - 1), np.clip(y0 + 1, 0, H - 1)
    a = arr.astype(np.float64)
    if a.ndim == 2:
        a = a[..., None]
    return (a[y0c, x0c] * (1 - fx) * (1 - fy) + a[y0c, x1c] * fx * (1 - fy)
            + a[y1c, x0c] * (1 - fx) * fy + a[y1c, x1c] * fx * fy)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--cache", default=str(RAIZ_WEB / "scripts" / "_cache_teselas"),
                    help="carpeta para guardar las teselas descargadas")
    ap.add_argument("--destino", default=str(RAIZ_WEB / "public" / "terreno"))
    args = ap.parse_args()
    cache, destino = Path(args.cache), Path(args.destino)
    cache.mkdir(parents=True, exist_ok=True)
    destino.mkdir(parents=True, exist_ok=True)

    print("Relieve (AWS Terrain Tiles, z11)…")
    arr, tx0, ty0, z = mosaico(cache, URL_ALTO, 11, "alto")
    a = arr.astype(np.float64)
    elev = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

    lats = N - (np.arange(ALTO_H) + 0.5) / ALTO_H * (N - S)
    lons = W + (np.arange(ALTO_W) + 0.5) / ALTO_W * (E - W)
    alto = np.clip(muestrear(elev, tx0, ty0, z, lats, lons)[..., 0], 0, 7000)
    q = np.round(alto).astype(np.uint16)
    rgb = np.zeros((ALTO_H, ALTO_W, 3), np.uint8)
    rgb[..., 0] = q >> 8
    rgb[..., 1] = q & 255
    Image.fromarray(rgb).save(destino / "alto.png", optimize=True)
    print(f"  alturas: {alto.min():.0f}–{alto.max():.0f} m")

    # Relieve medio por celda de 3 km: promedio de 8 x 8 muestras dentro de cada celda
    clat = np.linspace(LAT0, LAT1, FILAS)
    clon = np.linspace(LON0, LON1, COLS)
    dlat, dlon = clat[1] - clat[0], clon[1] - clon[0]
    sub = (np.arange(8) + 0.5) / 8 - 0.5
    mlat = (clat[:, None] + sub[None, :] * dlat).ravel()
    mlon = (clon[:, None] + sub[None, :] * dlon).ravel()
    m = muestrear(elev, tx0, ty0, z, mlat, mlon)[..., 0]
    dem = np.clip(m, 0, 7000).reshape(FILAS, 8, COLS, 8).mean((1, 3))
    celdas = {
        "filas": FILAS, "cols": COLS, "fila0": "sur",
        "lats": [round(float(v), 5) for v in clat], "lons": [round(float(v), 5) for v in clon],
        "dem": [int(round(v)) for v in dem.ravel()],
        "fuente": "AWS Terrain Tiles (Terrarium), promedio por celda",
        "marco": {"sur": round(S, 5), "norte": round(N, 5), "oeste": round(W, 5), "este": round(E, 5)},
        "alto": {"archivo": "alto.png", "ancho": ALTO_W, "alto": ALTO_H,
                 "hMin": int(alto.min()), "hMax": int(alto.max())},
        "sat": {"archivo": "sat.jpg", "ancho": SAT_W, "alto": SAT_H},
    }
    (destino / "celdas.json").write_text(json.dumps(celdas, separators=(",", ":")), encoding="utf-8")
    print(f"  celdas: {dem.min():.0f}–{dem.max():.0f} m")

    print("Imagen satelital (Sentinel-2 cloudless 2020, z12)…")
    arr, tx0, ty0, z = mosaico(cache, URL_SAT, 12, "sat")
    lats = N - (np.arange(SAT_H) + 0.5) / SAT_H * (N - S)
    lons = W + (np.arange(SAT_W) + 0.5) / SAT_W * (E - W)
    sat = muestrear(arr, tx0, ty0, z, lats, lons)
    Image.fromarray(np.clip(sat, 0, 255).astype(np.uint8)).save(
        destino / "sat.jpg", quality=80, optimize=True, progressive=True)
    print(f"Listo: {destino}")


if __name__ == "__main__":
    main()
