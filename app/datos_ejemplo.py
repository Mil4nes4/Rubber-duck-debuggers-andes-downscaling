"""Pronóstico de ejemplo (sin red ni pesos) con el mismo formato que el real.

Sirve para desarrollar y mostrar la página cuando no hay modelo o no hay conexión.
Los campos son plausibles pero inventados: ciclo diario, 6,3 °C menos por cada 1 000 m,
aire frío en los valles de noche, humedad más alta de noche, viento que crece con la altura
y flujo de ladera. La página los marca como «datos de ejemplo».
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import numpy as np

from formato_pronostico import Pronostico

GFS_LATS = np.round(np.arange(-7.25, -11.25 - 1e-9, -0.25), 2)   # norte -> sur
GFS_LONS = np.round(np.arange(-79.0, -76.0 + 1e-9, 0.25), 2)


def _horas(desde: datetime, n: int) -> list[datetime]:
    t0 = desde.replace(minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
    return [t0 + timedelta(hours=k) for k in range(n)]


def generar(dem: np.ndarray, wrf_lats: np.ndarray, wrf_lons: np.ndarray, horas: int = 48,
            desde: datetime | None = None) -> Pronostico:
    F, C = dem.shape
    z = np.pad(dem.astype(np.float64), 3, mode="edge")
    vecindad = sum(z[3 + a:3 + a + F, 3 + b:3 + b + C] for a in range(-3, 4) for b in range(-3, 4)) / 49
    valle = np.maximum(0, vecindad - dem)
    gy, gx = np.gradient(dem.astype(np.float64), 3000.0)
    f, c = np.meshgrid(np.arange(F), np.arange(C), indexing="ij")
    ruido = np.sin(f * 0.37 + c * 0.21) * 0.8 + np.sin(f * 0.11 - c * 0.53 + 1.7) * 0.7
    ruido2 = np.sin(c * 0.37 + f * 0.21) * 0.8 + np.sin(c * 0.11 - f * 0.53 + 1.7) * 0.7

    tiempos = _horas(desde or datetime.now(timezone.utc), horas)
    fino = np.zeros((horas, F, C, 4), np.float32)
    for k, t in enumerate(tiempos):
        hl = (t.hour - 5) % 24                      # hora de Perú
        x = ((hl - 14) % 24) / 24
        cur = np.cos(np.pi * x / 0.65) if x < 0.65 else -np.cos(np.pi * (x - 0.65) / 0.35)
        base = 11.2 + 8.2 * cur - (1.6 if k >= 30 else 0.0)  # la segunda noche, más fría
        noc = 1.0 if (hl >= 19 or hl <= 6) else 0.5 if hl in (18, 7) else 0.0
        dianoche = -1.0 if noc > 0 else (1.0 if 10 <= hl <= 16 else 0.3)
        # 6,3 °C por cada 1 000 m; más suave en la costa, donde el aire marino modera
        T = base - 6.3 * (np.maximum(dem, 1500) - 3000) / 1000 - 3.0 * (np.minimum(dem, 1500) - 1500) / 1000 \
            + ruido * 0.9 - noc * valle * 0.0045
        RH = np.clip(52 + 30 * noc + (dem > 4200) * 8 + ruido2 * 9 - (0 if noc else 6), 15, 99)
        factor = 1.3 if 11 <= hl <= 18 else 0.62 if 6 <= hl <= 10 else 0.85
        vb = 1.8 + np.maximum(0, dem - 2800) * 0.0026 * factor + (1.5 if 12 <= hl <= 17 else 0)
        U = -vb * 0.8 + dianoche * gx * 9
        V = vb * 0.25 + dianoche * gy * 9 + np.sin(f * 0.2) * 0.8
        fino[k] = np.stack([RH, T, U, V], -1)

    # GFS de ejemplo: promedio del campo fino alrededor de cada punto de 0,25°
    gfs = np.zeros((horas, len(GFS_LATS), len(GFS_LONS), 4), np.float32)
    fi = np.interp(GFS_LATS, wrf_lats, np.arange(F))
    ci = np.interp(GFS_LONS, wrf_lons, np.arange(C))
    for a, ff in enumerate(fi):
        for b, cc in enumerate(ci):
            sel = (slice(max(0, int(ff) - 4), int(ff) + 5), slice(max(0, int(cc) - 4), int(cc) + 5))
            gfs[:, a, b] = fino[:, sel[0], sel[1]].mean((1, 2))
    gfs[:, :, :, 1] += 1.2

    return Pronostico(
        horas_utc=[t.strftime("%Y%m%d%H") for t in tiempos], fino=fino, gfs=gfs,
        wrf_lats=wrf_lats, wrf_lons=wrf_lons, gfs_lats=GFS_LATS, gfs_lons=GFS_LONS,
        ejemplo=True, modelo={"nombre": "datos de ejemplo", "descripcion": "campos simulados, no es el modelo"},
        origen_gfs="ejemplo", avisos=["Datos de ejemplo: no usar para decidir."])
