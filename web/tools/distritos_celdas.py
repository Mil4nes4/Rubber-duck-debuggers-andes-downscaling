"""Precalcula qué celdas de la grilla de 3 km caen dentro de cada distrito.

Uso (desde web/):
    python -I tools/distritos_celdas.py RUTA/distritos_zona.geojson

Lee public/terreno/celdas.json (grilla 70 x 35, fila 0 = sur) y el GeoJSON de límites
distritales (WGS84, propiedades ubigeo, distrito, provincia). Para cada distrito guarda:
- las celdas cuyo centro cae dentro del polígono (punto en polígono, con huecos);
- el anillo exterior simplificado en coordenadas de grilla (x = columna, y = fila), para dibujar.
Escribe public/terreno/distritos_celdas.json y copia el GeoJSON a public/terreno/distritos.geojson.
Sin librerías GIS: solo la biblioteca estándar de Python.
"""
import json
import shutil
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent
TERRENO = WEB / "public" / "terreno"

# nombres con tildes (el archivo oficial viene en mayúsculas y sin tildes)
TILDES = {
    "MARCARA": "Marcará", "CATAC": "Cátac", "CHIQUIAN": "Chiquián", "CHAVIN DE HUANTAR": "Chavín de Huántar",
    "HUANTAR": "Huántar", "ANTONIO RAYMONDI": "Antonio Raymondi", "ASUNCION": "Asunción", "PARIAHUANCA": "Pariahuanca",
    "SAN MIGUEL DE ACO": "San Miguel de Aco", "SAN MIGUEL DE CORPANQUI": "San Miguel de Corpanqui", "HUACLLAN": "Huacllán",
    "PACLLON": "Pacllón", "SAN NICOLAS": "San Nicolás", "SAN LUIS": "San Luis", "MASIN": "Masín", "CACERES DEL PERU": "Cáceres del Perú",
    "ELEAZAR GUZMAN BARRON": "Eleazar Guzmán Barrón", "FIDEL OLIVAS ESCUDERO": "Fidel Olivas Escudero", "LUCMA": "Lucma",
    "LLACLLIN": "Llacllín", "PARARIN": "Pararín", "TARICA": "Taricá", "HUAYAN": "Huayán", "CHACCHO": "Chaccho",
    "MARAÑON": "Marañón", "MARANON": "Marañón", "SAN MARCOS": "San Marcos", "LA LIBERTAD": "La Libertad", "YURACMARCA": "Yuracmarca",
}
MINUSCULAS = {"de", "del", "la", "las", "los", "y"}


def nombre(s: str) -> str:
    s = s.strip()
    if s in TILDES:
        return TILDES[s]
    partes = s.lower().split()
    return " ".join(p if (i and p in MINUSCULAS) else p.capitalize() for i, p in enumerate(partes))


def dentro(x: float, y: float, anillo: list) -> bool:
    """Punto en polígono (par-impar) para un anillo [[x, y], ...]."""
    res = False
    n = len(anillo)
    j = n - 1
    for i in range(n):
        xi, yi = anillo[i]
        xj, yj = anillo[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            res = not res
        j = i
    return res


def en_poligono(x: float, y: float, rings: list) -> bool:
    return dentro(x, y, rings[0]) and not any(dentro(x, y, h) for h in rings[1:])


def dist_seg(p, a, b) -> float:
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == 0 and dy == 0:
        return ((p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2) ** 0.5
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return ((p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2) ** 0.5


def simplificar(pts: list, tol: float) -> list:
    """Douglas-Peucker iterativo."""
    if len(pts) < 3:
        return pts
    marca = [False] * len(pts)
    marca[0] = marca[-1] = True
    pila = [(0, len(pts) - 1)]
    while pila:
        i0, i1 = pila.pop()
        dmax, k = 0.0, -1
        for i in range(i0 + 1, i1):
            d = dist_seg(pts[i], pts[i0], pts[i1])
            if d > dmax:
                dmax, k = d, i
        if k >= 0 and dmax > tol:
            marca[k] = True
            pila += [(i0, k), (k, i1)]
    return [p for p, m in zip(pts, marca) if m]


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("uso: python -I tools/distritos_celdas.py RUTA/distritos_zona.geojson")
    origen = Path(sys.argv[1])
    gj = json.loads(origen.read_text(encoding="utf-8"))
    cel = json.loads((TERRENO / "celdas.json").read_text(encoding="utf-8"))
    F, C, lats, lons = cel["filas"], cel["cols"], cel["lats"], cel["lons"]
    assert cel["fila0"] == "sur"
    lat0, dlat = lats[0], (lats[-1] - lats[0]) / (F - 1)
    lon0, dlon = lons[0], (lons[-1] - lons[0]) / (C - 1)
    a_grilla = lambda lon, lat: [round((lon - lon0) / dlon, 3), round((lat - lat0) / dlat, 3)]

    salida = []
    for ft in gj["features"]:
        pr, g = ft["properties"], ft["geometry"]
        polis = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        polis_g = [[[a_grilla(lon, lat) for lon, lat in r] for r in p] for p in polis]
        celdas = []
        for f in range(F):
            for c in range(C):
                if any(en_poligono(c, f, p) for p in polis_g):
                    celdas.append(f * C + c)
        # anillo exterior del polígono más grande, simplificado a 0,12 celdas (unos 360 m)
        mayor = max(polis_g, key=lambda p: len(p[0]))
        anillo = simplificar(mayor[0], 0.12)
        xs = [p[0] for p in anillo]
        ys = [p[1] for p in anillo]
        if max(xs) < -0.5 or min(xs) > C - 0.5 or max(ys) < -0.5 or min(ys) > F - 0.5:
            continue  # fuera del dominio
        salida.append({
            "ubigeo": pr["ubigeo"], "distrito": nombre(pr["distrito"]), "provincia": nombre(pr["provincia"]),
            "celdas": celdas, "anillo": anillo,
        })
    salida.sort(key=lambda d: d["ubigeo"])
    meta = {
        "fuente": gj.get("attribution") or "Instituto Geográfico Nacional del Perú (IGN), Límites Distritales",
        "licencia": "ODC-BY 1.0",
        "grilla": {"filas": F, "cols": C, "fila0": "sur"},
        "nota": "celdas: índices fila*cols+col cuyo centro cae dentro del distrito; anillo: exterior simplificado en coordenadas de grilla [col, fila].",
        "distritos": salida,
    }
    (TERRENO / "distritos_celdas.json").write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    shutil.copyfile(origen, TERRENO / "distritos.geojson")
    print(f"{len(salida)} distritos; {sum(len(d['celdas']) for d in salida)} celdas asignadas de {F * C}")


if __name__ == "__main__":
    main()
