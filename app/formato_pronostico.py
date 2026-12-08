"""Formato del pronóstico que consume la página (esquema 1).

Se escriben dos archivos en la misma carpeta:

- ``pronostico.json``: metadatos (horas, grillas, origen, modelo, escala).
- ``pronostico.bin``: valores en int16 little-endian, en este orden:
    1. ``fino``  (H, 4, 70, 35): salida a 3 km, fila 0 = sur, columna 0 = oeste.
    2. ``gfs``   (H, 4, 17, 13): entrada GFS de 27 km de la misma hora, fila 0 = norte.
  Variables en el orden RH (%), T (°C), U (m/s), V (m/s). Valor real = entero * escala.

Mantener sincronizado con ``web/src/datos/cargar.ts``.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

ESQUEMA = 1
VARIABLES = ("RH", "T", "U", "V")
ESCALA = 0.01  # dos decimales: T entre -327 y 327 °C, de sobra


@dataclass
class Pronostico:
    horas_utc: list[str]                 # 'YYYYMMDDHH'
    fino: np.ndarray                     # (H, 70, 35, 4) RH %, T °C, U, V
    gfs: np.ndarray                      # (H, 17, 13, 4) RH %, T °C, U, V
    wrf_lats: np.ndarray                 # (70,) sur -> norte
    wrf_lons: np.ndarray                 # (35,) oeste -> este
    gfs_lats: np.ndarray                 # (17,) norte -> sur
    gfs_lons: np.ndarray                 # (13,) oeste -> este
    ejemplo: bool
    modelo: dict = field(default_factory=dict)
    origen_gfs: str = "open-meteo"
    avisos: list[str] = field(default_factory=list)
    # Solo para un caso pasado (``--desde``): {'desde_utc', 'fuente', 'nota'}. La página lo usa
    # para rotular que no es el pronóstico de hoy.
    pasado: dict | None = None


def _a_int16(x: np.ndarray) -> np.ndarray:
    q = np.round(np.nan_to_num(x, nan=0.0) / ESCALA)
    return np.clip(q, -32768, 32767).astype("<i2")


def escribir(p: Pronostico, carpeta: str | Path) -> Path:
    carpeta = Path(carpeta)
    carpeta.mkdir(parents=True, exist_ok=True)
    h = len(p.horas_utc)
    if p.fino.shape != (h, len(p.wrf_lats), len(p.wrf_lons), 4):
        raise ValueError(f"forma de fino inesperada: {p.fino.shape}")
    if p.gfs.shape != (h, len(p.gfs_lats), len(p.gfs_lons), 4):
        raise ValueError(f"forma de gfs inesperada: {p.gfs.shape}")
    fino = _a_int16(np.transpose(p.fino, (0, 3, 1, 2)))
    gfs = _a_int16(np.transpose(p.gfs, (0, 3, 1, 2)))
    binario = carpeta / "pronostico.bin"
    with open(binario, "wb") as f:
        f.write(fino.tobytes())
        f.write(gfs.tobytes())
    meta = {
        "esquema": ESQUEMA,
        "generado_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "ejemplo": bool(p.ejemplo),
        "modelo": p.modelo,
        "origen_gfs": p.origen_gfs,
        "avisos": p.avisos,
        **({"pasado": p.pasado} if p.pasado else {}),
        "horas_utc": list(p.horas_utc),
        "variables": list(VARIABLES),
        "unidades": {"RH": "%", "T": "°C", "U": "m/s", "V": "m/s"},
        "escala": ESCALA,
        "grilla": {"filas": int(len(p.wrf_lats)), "cols": int(len(p.wrf_lons)),
                   "lats": [round(float(v), 5) for v in p.wrf_lats],
                   "lons": [round(float(v), 5) for v in p.wrf_lons],
                   "fila0": "sur"},
        "gfs_grilla": {"filas": int(len(p.gfs_lats)), "cols": int(len(p.gfs_lons)),
                       "lats": [round(float(v), 4) for v in p.gfs_lats],
                       "lons": [round(float(v), 4) for v in p.gfs_lons],
                       "fila0": "norte"},
        "binario": {"archivo": binario.name, "tipo": "int16le",
                    "bloques": ["fino[h][v][fila][col]", "gfs[h][v][fila][col]"],
                    "bytes": int(fino.nbytes + gfs.nbytes)},
    }
    (carpeta / "pronostico.json").write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")),
                                             encoding="utf-8")
    return carpeta / "pronostico.json"


def leer(carpeta: str | Path) -> tuple[dict, np.ndarray, np.ndarray]:
    """Devuelve (meta, fino (H,70,35,4), gfs (H,17,13,4)) en unidades reales."""
    carpeta = Path(carpeta)
    meta = json.loads((carpeta / "pronostico.json").read_text(encoding="utf-8"))
    if meta.get("esquema") != ESQUEMA:
        raise ValueError(f"esquema {meta.get('esquema')} no soportado")
    datos = np.fromfile(carpeta / meta["binario"]["archivo"], dtype="<i2").astype(np.float32) * meta["escala"]
    h, g, q = len(meta["horas_utc"]), meta["grilla"], meta["gfs_grilla"]
    n_fino = h * 4 * g["filas"] * g["cols"]
    fino = datos[:n_fino].reshape(h, 4, g["filas"], g["cols"]).transpose(0, 2, 3, 1)
    gfs = datos[n_fino:].reshape(h, 4, q["filas"], q["cols"]).transpose(0, 2, 3, 1)
    return meta, fino, gfs
