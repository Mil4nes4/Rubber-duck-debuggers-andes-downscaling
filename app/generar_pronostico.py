"""Genera el pronóstico que publica la página (``pronostico.json`` + ``pronostico.bin``).

Modo real: baja el GFS de las próximas horas (Open-Meteo), corre el modelo y guarda la salida
a 3 km junto con la entrada de 27 km de cada hora (la página muestra las dos).
Modo ejemplo: campos simulados con el mismo formato, sin red ni pesos.

Uso (desde la raíz del repo):
    python app/generar_pronostico.py --ejemplo
    python app/generar_pronostico.py --modelo models/modelo_final.pt
    python app/generar_pronostico.py --estricto      # falla en vez de caer a datos de ejemplo
    python app/generar_pronostico.py --modelo models/modelo_provisional.pt --desde AAAAMMDDHH --salida web/public/ejemplo-helada
        # caso pasado: el GFS de archivo de Open-Meteo de esa fecha (ver web/public/ejemplo-helada/LEAME.md)

Si el modelo o el GFS fallan y no se pidió ``--estricto``, se conserva el último pronóstico
real que haya en la carpeta de salida; si no hay ninguno, se escriben datos de ejemplo.
"""
from __future__ import annotations

import argparse
import json
import sys
import traceback
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
sys.path.insert(0, str(AQUI))
import datos_ejemplo  # noqa: E402
import formato_pronostico as fmt  # noqa: E402

SALIDA = RAIZ / "web" / "public" / "datos"
CELDAS = RAIZ / "web" / "public" / "terreno" / "celdas.json"
MODELO = RAIZ / "models" / "modelo_final.pt"
# Orden de preferencia si no se pasa --modelo: el primero que exista, cargue y dé valores sanos.
# models/mezcla/ (carpeta) es la mezcla del envío final (app/modelo_mezcla.py); si falla o da valores
# fuera de rango se pasa a udv_e45 y luego a los demás.
MODELOS = [RAIZ / "models" / n for n in ("mezcla", "modelo_udv_e45.pt", "modelo_final.pt", "modelo_provisional.pt")]
# La mezcla usa el GFS desde las 00 UTC del día (miembros diarios) y hasta t+3 (orográficos):
# se piden 24 h pasadas y 6 h de más al final; solo se publica desde la hora actual y las horas pedidas.
HORAS_PASADAS = 24
HORAS_EXTRA = 6


def grilla_celdas(ruta: Path = CELDAS) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    c = json.loads(Path(ruta).read_text(encoding="utf-8"))
    dem = np.asarray(c["dem"], np.float32).reshape(c["filas"], c["cols"])
    return dem, np.asarray(c["lats"]), np.asarray(c["lons"])


def ejemplo(horas: int, celdas: Path = CELDAS) -> fmt.Pronostico:
    dem, lats, lons = grilla_celdas(celdas)
    return datos_ejemplo.generar(dem, lats, lons, horas=horas)


def _gfs_pasado(desde: datetime, horas: int):
    """GFS de una fecha pasada (archivo histórico de Open-Meteo), desde ``desde`` - HORAS_PASADAS."""
    from gfs_forecast import get_gfs_forecast

    ini = desde - timedelta(hours=HORAS_PASADAS)
    fin = desde + timedelta(hours=horas - 1 + HORAS_EXTRA)
    X, t = get_gfs_forecast(start_date=ini.strftime("%Y-%m-%d"), end_date=fin.strftime("%Y-%m-%d"))
    ok = (t >= ini.strftime("%Y%m%d%H")) & (t <= fin.strftime("%Y%m%d%H"))
    return X[ok], t[ok]


def _sano(y: np.ndarray) -> None:
    """Falla si la salida no es físicamente razonable (para caer al siguiente modelo)."""
    if not np.isfinite(y).all():
        raise ValueError("la salida tiene NaN o infinitos")
    t, rh, uv = y[..., 1], y[..., 0], y[..., 2:]
    if t.min() < 200 or t.max() > 330 or rh.min() < 0 or rh.max() > 100 or np.abs(uv).max() > 60:
        raise ValueError(f"salida fuera de rango: T {t.min():.1f}–{t.max():.1f} K, |viento| máx {np.abs(uv).max():.1f}")


def _aplicar(rutas: list[Path], X: np.ndarray, t: np.ndarray):
    """Corre el primer modelo de ``rutas`` que cargue y dé valores sanos; devuelve (modelo, ruta, y, avisos)."""
    from modelo_udv import cargar

    errores = []
    for ruta in rutas:
        if not Path(ruta).exists():
            continue
        try:
            if Path(ruta).is_dir():
                from modelo_mezcla import ModeloMezcla
                modelo = ModeloMezcla(ruta)
            else:
                modelo = cargar(ruta)
            y = modelo.predecir(X, t)
            _sano(y)
            if errores:
                print("Modelos descartados:", "; ".join(errores))
            return modelo, Path(ruta), y, errores
        except Exception as e:  # noqa: BLE001 - se prueba el siguiente
            traceback.print_exc()
            errores.append(f"{Path(ruta).name}: {e}")
    raise RuntimeError("ningún modelo sirvió: " + ("; ".join(errores) or "no hay archivos de modelo"))


def real(rutas: Path | list[Path], horas: int, desde: datetime | None = None) -> fmt.Pronostico:
    from gfs_forecast import LATS, LONS, get_gfs_forecast

    rutas = [rutas] if isinstance(rutas, (str, Path)) else list(rutas)
    if not any(Path(r).exists() for r in rutas):
        raise FileNotFoundError(f"no existe ningún modelo: {', '.join(str(r) for r in rutas)}")
    if desde is None:
        X, t = get_gfs_forecast(forecast_hours=horas + HORAS_EXTRA, past_hours=HORAS_PASADAS)
        inicio = datetime.now(timezone.utc).strftime("%Y%m%d%H")
    else:
        X, t = _gfs_pasado(desde, horas)
        inicio = desde.strftime("%Y%m%d%H")
    publicar = np.flatnonzero(t >= inicio)[:horas]
    if len(publicar) == 0:
        raise RuntimeError(f"el GFS devolvió solo {len(t)} horas, ninguna desde {inicio}")
    modelo, ruta_modelo, y, descartados = _aplicar(rutas, X, t)
    print(f"Modelo: {ruta_modelo.name} · {modelo.descripcion}")
    # las horas pasadas y las de más al final solo sirven de rezago; se publica desde la hora actual
    X, y, t = X[publicar], y[publicar], t[publicar]
    gfs = X.copy()
    gfs[..., 1] -= 273.15
    y = y.copy()
    y[..., 1] -= 273.15
    avisos = [f"Se descartó {d}" for d in descartados]
    if len(t) < horas:
        avisos.append(f"El GFS trajo {len(t)} de {horas} horas pedidas.")
    return fmt.Pronostico(
        horas_utc=[str(h) for h in t], fino=y.astype(np.float32), gfs=gfs.astype(np.float32),
        wrf_lats=modelo.wrf_lats, wrf_lons=modelo.wrf_lons, gfs_lats=LATS, gfs_lons=LONS,
        ejemplo=False, modelo={"nombre": modelo.nombre, "descripcion": modelo.descripcion,
                               "archivo": Path(ruta_modelo).name},
        origen_gfs="open-meteo (GFS 0,25°)" if desde is None else
        "open-meteo, archivo histórico del pronóstico (GFS 0,25°)", avisos=avisos,
        pasado=None if desde is None else {
            "desde_utc": desde.strftime("%Y%m%d%H"),
            "fuente": "historical-forecast-api.open-meteo.com (models=gfs_global)",
            "nota": "Caso pasado para mostrar un día con helada: mismo modelo y mismo GFS de "
                    "Open-Meteo, pero de esa fecha. No es el pronóstico de hoy."})


def hay_real_vigente(carpeta: Path) -> bool:
    """True si en ``carpeta`` hay un pronóstico real que todavía cubre horas futuras."""
    try:
        meta = json.loads((carpeta / "pronostico.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    if meta.get("ejemplo", True) or not meta.get("horas_utc"):
        return False
    ultima = datetime.strptime(meta["horas_utc"][-1], "%Y%m%d%H").replace(tzinfo=timezone.utc)
    return ultima > datetime.now(timezone.utc)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Genera el pronóstico de la página.")
    ap.add_argument("--ejemplo", action="store_true", help="escribir datos de ejemplo")
    ap.add_argument("--modelo", type=Path, default=None,
                    help="checkpoint del modelo (.pt); sin él se prueban en orden " +
                    ", ".join(r.name for r in MODELOS))
    ap.add_argument("--horas", type=int, default=48, help="horas hacia adelante (máx. ~120)")
    ap.add_argument("--salida", type=Path, default=SALIDA)
    ap.add_argument("--celdas", type=Path, default=CELDAS, help="relieve por celda (modo ejemplo)")
    ap.add_argument("--desde", help="fecha pasada 'YYYYMMDDHH' (UTC): corre el modelo con el GFS de "
                    "archivo de esa fecha en vez del pronóstico actual")
    ap.add_argument("--estricto", action="store_true",
                    help="terminar con error si falla el modo real (para la publicación automática)")
    a = ap.parse_args(argv)
    if a.desde:
        a.estricto = True  # un caso pasado nunca se reemplaza por datos simulados

    if a.ejemplo:
        p = ejemplo(a.horas, a.celdas)
    else:
        try:
            desde = (datetime.strptime(a.desde, "%Y%m%d%H").replace(tzinfo=timezone.utc)
                     if a.desde else None)
            p = real(a.modelo if a.modelo else MODELOS, a.horas, desde)
        except Exception as e:  # noqa: BLE001 - se informa y se decide qué publicar
            traceback.print_exc()
            if a.estricto:
                return 1
            if hay_real_vigente(a.salida):
                print(f"Falló el modo real ({e}); se conserva el pronóstico real anterior.")
                return 0
            print(f"Falló el modo real ({e}); se escriben datos de ejemplo.")
            p = ejemplo(a.horas, a.celdas)
            p.avisos.append(f"No se pudo correr el modelo: {e}")

    ruta = fmt.escribir(p, a.salida)
    print(f"{'Ejemplo' if p.ejemplo else 'Pronóstico'}: {len(p.horas_utc)} horas "
          f"({p.horas_utc[0]}–{p.horas_utc[-1]} UTC) -> {ruta}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
