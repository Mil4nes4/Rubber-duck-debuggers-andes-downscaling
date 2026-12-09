"""Aviso de helada por pueblo para el bot de Telegram (funciones puras, sin Telegram).

Replica en Python la lógica de «Mi chacra» de la página:

- web/src/datos/modelo.ts: ``calcularNoches`` (noche local de 6 p. m. a 7 a. m., UTC−5; solo cuentan
  las noches con al menos tres horas entre las 2 y las 6 a. m.), ``minimaNoche`` (mínima de la celda
  de 3 km del pueblo en esas horas), ``tipoHelada`` (≤ 0 °C; blanca si HR ≥ 80 %, si no negra) y la
  celda de cada lugar (la más cercana en la grilla).
- web/src/datos/consultas.ts: ``pueblos`` (capitales y zonas agrícolas bajo 4 000 m), ``calcChacra``
  (helada fuerte ≤ −3 °C, helada ≤ 0 °C), ``CERCA_CERO`` (3 °C) y ``modeloProvisional``.
- web/src/i18n/textos*.ts: frases en español y quechua. Las que no existen en el catálogo de la página
  están marcadas con «NUEVA» y son traducción provisional.

Formato del pronóstico: app/formato_pronostico.py (esquema 1).
"""
from __future__ import annotations

import difflib
import json
import math
import re
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np

URL_PAGINA = "https://mil4nes4.github.io/Rubber-duck-debuggers-andes-downscaling/"
URL_PRONOSTICO = URL_PAGINA + "datos/"
ENLACE_CHACRA = URL_PAGINA + "#chacra"

MARCA = "Tamya Willay"
ZONA_PERU = -5            # Perú: UTC−5, sin horario de verano
HELADA = 0.0              # °C: helada si la mínima es ≤ 0 °C
FUERTE = -3.0             # °C: helada fuerte (consultas.ts calcChacra)
CERCA_CERO = 3.0          # °C: «cerca de 0 °C» (consultas.ts)
UMBRAL_LIMITE = 2.0       # °C: hora límite para proteger = primera hora de la noche bajo este valor
HR_BLANCA = 80.0          # % : helada blanca (escarcha) si la humedad es al menos esta
ALT_MAX_PUEBLO = 4000     # m : pueblos con chacras (consultas.ts pueblos)

# Copia de web/src/datos/lugares.ts (un test comprueba que siga igual).
LUGARES = [
    {"n": "Huaraz", "t": "capital_provincia", "alt": 3052, "lat": -9.533333, "lon": -77.533333},
    {"n": "Marcará", "t": "capital_distrito / zona_agricola", "alt": 2767, "lat": -9.322589, "lon": -77.603908},
    {"n": "Carhuaz", "t": "capital_provincia", "alt": 2688, "lat": -9.281389, "lon": -77.646389},
    {"n": "Shilla", "t": "capital_distrito", "alt": 3036, "lat": -9.231452, "lon": -77.625237},
    {"n": "Mancos", "t": "capital_distrito / zona_agricola", "alt": 2542, "lat": -9.190335, "lon": -77.712321},
    {"n": "Yungay", "t": "capital_provincia", "alt": 2458, "lat": -9.138889, "lon": -77.744444},
    {"n": "Caraz", "t": "capital_provincia", "alt": 2256, "lat": -9.048333, "lon": -77.810833},
    {"n": "Recuay", "t": "capital_provincia", "alt": 3422, "lat": -9.722222, "lon": -77.455833},
    {"n": "Cátac", "t": "capital_distrito", "alt": 3579, "lat": -9.80178, "lon": -77.43111},
    {"n": "Aija", "t": "capital_provincia", "alt": 3147, "lat": -9.766667, "lon": -77.633333},
    {"n": "Chiquián", "t": "capital_provincia", "alt": 3374, "lat": -10.151, "lon": -77.156},
    {"n": "Huari", "t": "capital_provincia", "alt": 3149, "lat": -9.347222, "lon": -77.170833},
    {"n": "Chavín de Huántar", "t": "atractivo_turistico", "alt": 3180, "lat": -9.592775, "lon": -77.178453},
    {"n": "Chacas", "t": "capital_distrito", "alt": 3359, "lat": -9.161944, "lon": -77.366111},
    {"n": "Yanama", "t": "capital_distrito", "alt": 3389, "lat": -9.020943, "lon": -77.471023},
    {"n": "Piscobamba", "t": "capital_provincia", "alt": 3281, "lat": -8.883333, "lon": -77.35},
    {"n": "Laguna 69", "t": "atractivo_turistico", "alt": 4625, "lat": -9.009722, "lon": -77.612222},
    {"n": "Lagunas de Llanganuco", "t": "atractivo_turistico", "alt": 3850, "lat": -9.0675, "lon": -77.638056},
    {"n": "Laguna Churup", "t": "atractivo_turistico", "alt": 4450, "lat": -9.485306, "lon": -77.432863},
    {"n": "Laguna Querococha", "t": "atractivo_turistico", "alt": 3980, "lat": -9.716111, "lon": -77.324167},
    {"n": "Glaciar Pastoruri", "t": "atractivo_turistico", "alt": 4883, "lat": -9.92, "lon": -77.182222},
    {"n": "Túnel Punta Olímpica", "t": "ruta_carretera", "alt": 4735, "lat": -9.13889, "lon": -77.5083},
    {"n": "Refugio Ishinca", "t": "refugio", "alt": 4350, "lat": -9.36763, "lon": -77.4269},
    {"n": "Huascarán", "t": "cumbre_andinismo", "alt": 6768, "lat": -9.116667, "lon": -77.6},
    {"n": "Alpamayo (cumbre)", "t": "cumbre_andinismo", "alt": 5947, "lat": -8.879167, "lon": -77.653333},
]


def pueblos() -> list[str]:
    """Pueblos con chacras, como en «Mi chacra»: capitales y zonas agrícolas bajo 4 000 m."""
    sel = [L["n"] for L in LUGARES if re.search(r"capital|zona_agricola", L["t"]) and L["alt"] < ALT_MAX_PUEBLO]
    return sorted(sel, key=_clave_orden)


def _clave_orden(s: str) -> str:
    return sin_tildes(s).lower()


def lugar(nombre: str) -> dict:
    for L in LUGARES:
        if L["n"] == nombre:
            return L
    raise KeyError(f"lugar desconocido: {nombre}")


# ---------------------------------------------------------------- pronóstico


@dataclass
class Pronostico:
    meta: dict
    T: np.ndarray    # (H, filas, cols) °C, fila 0 = sur
    RH: np.ndarray   # (H, filas, cols) %

    @property
    def horas(self) -> list[str]:
        return self.meta["horas_utc"]


def decodificar(meta: dict, binario: bytes) -> Pronostico:
    """Pronóstico a partir del JSON de metadatos y los bytes de pronostico.bin (solo el bloque fino)."""
    if meta.get("esquema") != 1:
        raise ValueError(f"esquema {meta.get('esquema')} no soportado")
    h, g = len(meta["horas_utc"]), meta["grilla"]
    n = h * 4 * g["filas"] * g["cols"]
    datos = np.frombuffer(binario, dtype="<i2", count=n).astype(np.float32) * float(meta["escala"])
    fino = datos.reshape(h, 4, g["filas"], g["cols"])
    v = list(meta.get("variables", ["RH", "T", "U", "V"]))
    return Pronostico(meta=meta, T=fino[:, v.index("T")], RH=fino[:, v.index("RH")])


def leer_pronostico(fuente: str | Path = URL_PRONOSTICO, tiempo: float = 60) -> Pronostico:
    """Lee el pronóstico de una carpeta local o de la URL publicada (carpeta con pronostico.json/.bin)."""
    s = str(fuente)
    if s.startswith(("http://", "https://")):
        import requests

        base = s if s.endswith("/") else s + "/"
        if base.endswith("pronostico.json/"):
            base = base[: -len("pronostico.json/")]
        r = requests.get(base + "pronostico.json", timeout=tiempo)
        r.raise_for_status()
        meta = r.json()
        b = requests.get(base + meta["binario"]["archivo"], timeout=tiempo)
        b.raise_for_status()
        return decodificar(meta, b.content)
    carpeta = Path(s)
    if carpeta.is_file():
        carpeta = carpeta.parent
    meta = json.loads((carpeta / "pronostico.json").read_text(encoding="utf-8"))
    return decodificar(meta, (carpeta / meta["binario"]["archivo"]).read_bytes())


def _redondear(x: float) -> int:
    """Math.round de JavaScript (la mitad sube)."""
    return int(math.floor(x + 0.5))


def celda(L: dict, meta: dict) -> tuple[int, int]:
    """Fila (0 = sur) y columna de la celda de 3 km más cercana (igual que modelo.ts)."""
    g = meta["grilla"]
    F, C = g["filas"], g["cols"]
    lat0, lon0 = g["lats"][0], g["lons"][0]
    dlat = (g["lats"][F - 1] - lat0) / (F - 1)
    dlon = (g["lons"][C - 1] - lon0) / (C - 1)
    f = max(0, min(F - 1, _redondear((L["lat"] - lat0) / dlat)))
    c = max(0, min(C - 1, _redondear((L["lon"] - lon0) / dlon)))
    return f, c


# ---------------------------------------------------------------- horas y noches


def utc_de(h: str) -> datetime:
    return datetime(int(h[0:4]), int(h[4:6]), int(h[6:8]), int(h[8:10]), tzinfo=timezone.utc)


def hora_local(h: str) -> int:
    return (int(h[8:10]) + ZONA_PERU) % 24


def dia_local(h: str) -> int:
    """Día local de Perú (días desde 1970) de una hora 'YYYYMMDDHH' UTC."""
    return math.floor((utc_de(h).timestamp() + ZONA_PERU * 3600) / 86400)


def fecha_de_dia(dia: int) -> datetime:
    return datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(days=dia)


@dataclass
class Noche:
    clave: int          # día local en que empieza, relativo al día local de la primera hora
    horas: list[int]    # índices de horas del pronóstico (6 p. m. a 7 a. m. local)


def calcular_noches(horas_utc: list[str], maximo: int = 2) -> list[Noche]:
    """Igual que calcularNoches de modelo.ts."""
    if not horas_utc:
        return []
    d0 = dia_local(horas_utc[0])
    grupos: dict[int, list[int]] = {}
    for i, h in enumerate(horas_utc):
        hl, d = hora_local(h), dia_local(h) - d0
        clave = d if hl >= 18 else d - 1 if hl <= 7 else None
        if clave is None:
            continue
        grupos.setdefault(clave, []).append(i)
    out: list[Noche] = []
    for clave in sorted(grupos):
        idx = grupos[clave]
        madrugada = sum(1 for i in idx if 2 <= hora_local(horas_utc[i]) <= 6)
        if madrugada < 3 or len(out) >= maximo:
            continue
        out.append(Noche(clave, idx))
    return out


def noche_siguiente(horas_utc: list[str], ahora: datetime) -> Noche | None:
    """Primera noche del pronóstico cuya madrugada no ha pasado (6 a. m. local del día siguiente
    posterior a ``ahora``). A las 5 p. m. es la noche que empieza; a las 3 a. m., la que está en curso."""
    d0 = dia_local(horas_utc[0]) if horas_utc else 0
    for n in calcular_noches(horas_utc, maximo=99):
        fin = fecha_de_dia(d0 + n.clave + 1) + timedelta(hours=6 - ZONA_PERU)
        if fin > ahora:
            return n
    return None


def ahora_para(meta: dict, ahora: datetime | None = None) -> datetime:
    """Hora de referencia: la actual, salvo en datos de ejemplo o de un caso pasado, donde se usa la
    primera hora del pronóstico (si no, nunca habría «noche siguiente»)."""
    if meta.get("ejemplo") or meta.get("pasado"):
        return utc_de(meta["horas_utc"][0])
    return ahora or datetime.now(timezone.utc)


# ---------------------------------------------------------------- cálculo por pueblo


@dataclass
class Aviso:
    pueblo: str
    dia_noche: int           # día local (desde 1970) en que empieza la noche
    T: float                 # mínima de la noche (°C)
    RH: float                # humedad a la hora de la mínima (%)
    h: int                   # índice de la hora de la mínima
    hora_min: int            # hora local de la mínima (0–23)
    tipo: str | None         # "blanca" | "negra" | None
    cat: str                 # "fuerte" | "helada" | "no"
    hora_limite: int | None  # hora local de la primera hora de la noche bajo 2 °C (None si no baja)
    f: int
    c: int
    limite_pasado: bool = False  # la hora límite ya pasó cuando se calculó (p. ej. /hoy de madrugada)

    @property
    def hiela(self) -> bool:
        return self.cat != "no"


def tipo_helada(t: float, rh: float) -> str | None:
    if t > HELADA:
        return None
    return "blanca" if rh >= HR_BLANCA else "negra"


def categoria(t: float) -> str:
    return "fuerte" if t <= FUERTE else "helada" if t <= HELADA else "no"


def minima_noche(p: Pronostico, f: int, c: int, noche: Noche) -> tuple[float, float, int]:
    """(T, RH, h) de la hora más fría de la noche en la celda; a igual T, la primera (como modelo.ts)."""
    mejor = None
    for h in noche.horas:
        t = float(p.T[h, f, c])
        if mejor is None or t < mejor[0]:
            mejor = (t, float(p.RH[h, f, c]), h)
    return mejor


def calcular_aviso(p: Pronostico, pueblo: str, noche: Noche, ahora: datetime | None = None) -> Aviso:
    L = lugar(pueblo)
    f, c = celda(L, p.meta)
    T, RH, h = minima_noche(p, f, c, noche)
    k = next((k for k in noche.horas if float(p.T[k, f, c]) < UMBRAL_LIMITE), None)
    return Aviso(pueblo=pueblo, dia_noche=dia_local(p.horas[0]) + noche.clave, T=T, RH=RH, h=h,
                 hora_min=hora_local(p.horas[h]), tipo=tipo_helada(T, RH), cat=categoria(T),
                 hora_limite=None if k is None else hora_local(p.horas[k]), f=f, c=c,
                 limite_pasado=bool(ahora and k is not None and utc_de(p.horas[k]) <= ahora))


class SinNoche(Exception):
    """El pronóstico no cubre ninguna noche que no haya pasado ya."""


def aviso_noche_siguiente(p: Pronostico, pueblo: str, ahora: datetime | None = None) -> Aviso:
    ref = ahora_para(p.meta, ahora)
    n = noche_siguiente(p.horas, ref)
    if n is None:
        raise SinNoche("el pronóstico no cubre la próxima noche")
    return calcular_aviso(p, pueblo, n, None if (p.meta.get("ejemplo") or p.meta.get("pasado")) else ref)


# ---------------------------------------------------------------- textos

MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre",
         "octubre", "noviembre", "diciembre"]

NOTA_QU = "(Runa simipi: traducción provisional, sin revisar.)"


def fmt0(x: float) -> str:
    """Entero con signo menos tipográfico, como fmt(x, 0) de la página («−0» no se escribe)."""
    s = str(int(math.floor(abs(x) + 0.5)))
    return ("−" if x < 0 and re.search(r"[1-9]", s) else "") + s


def hora_ap(hl: int, idioma: str = "es") -> str:
    """«5 a. m.» / «tutapa 5 hora» (textos.ts horaAP)."""
    if hl == 0:
        return "12 a. m." if idioma == "es" else "chawpi paqas"
    if hl == 12:
        return "12 m." if idioma == "es" else "chawpi hunaq"
    h = hl % 12
    if idioma == "es":
        return f"{h} a. m." if hl < 12 else f"{h} p. m."
    momento = "paqas" if hl <= 3 else "tutapa" if hl < 12 else "chisi" if hl < 18 else "paqas"
    return f"{momento} {h} hora"


def _las(hl: int) -> str:
    return "la" if hl % 12 == 1 else "las"


def hacia_las(hl: int, idioma: str = "es") -> str:
    """«hacia las 5 a. m.» / «yaqa tutapa 5 horachaw» (textos.ts haciaLas)."""
    if idioma == "es":
        return f"hacia {_las(hl)} {hora_ap(hl)}"
    return f"yaqa {hora_ap(hl, 'qu')}chaw"


def hasta_las(hl: int, idioma: str = "es") -> str:
    """«hasta la 1 a. m.» / «paqas 1 horayaq» (-yaq = hasta, como en v.sello)."""
    if idioma == "es":
        return f"hasta {_las(hl)} {hora_ap(hl)}"
    return f"{hora_ap(hl, 'qu')}yaq"


def fecha_noche(dia: int, idioma: str = "es") -> str:
    """«noche del 9 de dic.» / «9/12 paqas» (v.caso.noche)."""
    d = fecha_de_dia(dia)
    if idioma == "es":
        return f"noche del {d.day} de {MESES[d.month - 1][:3]}."
    return f"{d.day}/{d.month} paqas"


def fecha_hora_peru(iso: str, idioma: str = "es") -> str:
    """«8 dic., 8:40 p. m.» / «8/12, paqas 8:40 hora» (ui/texto.ts fechaHoraPeruI)."""
    try:
        t = datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return str(iso)
    p = t + timedelta(hours=ZONA_PERU)
    if idioma == "es":
        if p.minute:  # horaMinAPde: «12:30 p. m.» al mediodía
            h12 = 12 if p.hour % 12 == 0 else p.hour % 12
            hora = f"{h12}:{p.minute:02d} {'a. m.' if p.hour < 12 else 'p. m.'}"
        else:
            hora = hora_ap(p.hour)
        return f"{p.day} {MESES[p.month - 1][:3]}., {hora}"
    hora = hora_ap(p.hour, idioma)
    if p.minute:
        hora = re.sub(r"\d+", lambda m: f"{m.group(0)}:{p.minute:02d}", hora, count=1)
    return f"{p.day}/{p.month}, {hora}"


def modelo_provisional(meta: dict) -> bool:
    if meta.get("ejemplo"):
        return False
    return not re.search(r"modelo_final\.pt$", (meta.get("modelo") or {}).get("archivo") or "")


def etiqueta_modelo(meta: dict, idioma: str = "es") -> str:
    if meta.get("ejemplo"):
        return "de ejemplo" if idioma == "es" else "rikatsinapaq"
    if modelo_provisional(meta):
        return "provisional"
    return "final"


def sello(meta: dict, idioma: str = "es") -> str:
    """Fecha de emisión y modelo («Pronóstico del 8 dic., 8:40 p. m. · modelo provisional.»)."""
    fecha = fecha_hora_peru(meta.get("generado_utc", ""), idioma)
    modelo = etiqueta_modelo(meta, idioma)
    if idioma == "es":
        return f"Pronóstico del {fecha} · modelo {modelo}."
    return f"{fecha} pronóstico · modelo {modelo}."


def rotulo_datos(meta: dict, idioma: str = "es") -> str | None:
    """Advertencia si no es el pronóstico de hoy (datos de ejemplo o un caso pasado)."""
    if meta.get("ejemplo"):
        return ("DATOS DE EJEMPLO: no usar para decidir." if idioma == "es"
                # NUEVA (traducción provisional)
                else "RIKATSINAPAQ DATOKUNA: ama kaywan decidiytsu.")
    if meta.get("pasado"):
        return ("Ejemplo de un día pasado: no es el pronóstico de hoy." if idioma == "es"
                # NUEVA (traducción provisional)
                else "Pasashqa hunaqpa rikatsinan: manam kanan pronósticotsu.")
    return None


def _punto(s: str) -> str:
    """Punto final, sin duplicarlo tras «a. m.»."""
    return s if s.endswith(".") else s + "."


def redactar(a: Aviso, meta: dict, idioma: str = "es", enlace: str = ENLACE_CHACRA) -> str:
    """Mensaje corto para una persona (un pueblo, la noche siguiente)."""
    es = idioma == "es"
    L = a.pueblo
    lineas: list[str] = []
    r = rotulo_datos(meta, idioma)
    if r:
        lineas.append(r)
    temp, hacia = fmt0(a.T), hacia_las(a.hora_min, idioma)
    if a.hiela:
        if es:
            tipo = {"blanca": " blanca", "negra": " negra"}.get(a.tipo, "")
            clase = f"helada fuerte{', ' + tipo.strip() if tipo else ''}" if a.cat == "fuerte" else f"helada{tipo}"
            lineas.append(f"{MARCA} · {L}, {fecha_noche(a.dia_noche)}: se espera {clase}, "
                          f"mínima {temp} °C {_punto(hacia)}")
            if a.tipo == "negra":
                # chacra.consejo.ojo + chacra.consejo.negra
                lineas.append("Ojo: con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente.")
            elif a.tipo == "blanca":
                lineas.append("Al amanecer habrá escarcha visible sobre las hojas.")  # chacra.consejo.blanca
            lim = hasta_las(a.hora_limite if a.hora_limite is not None else a.hora_min)
            # NUEVA: «Tiene hasta … para proteger»; los consejos son los de chacra.consejo.*
            if a.limite_pasado:
                lineas.append("Ya está haciendo frío: proteja cuanto antes, cubra los almácigos y "
                              "abrigue a los animales tiernos.")
            else:
                lineas.append(f"Tiene {lim} para proteger: riegue en la tarde, cubra los almácigos, "
                              "abrigue a los animales tiernos.")
        else:
            # v.caso.noche + v.chacra.titulo.si; tipo: chacra.tipo.* ; fuerte: v.chacra.voz.fuerte
            tipo = {"blanca": " (yuraq qasa)", "negra": " (yana qasa)"}.get(a.tipo, "")
            lineas.append(f"{MARCA} · {fecha_noche(a.dia_noche, 'qu')}: {L} muyuriyninchaw qasanqam{tipo}. "
                          + ("Hinchi qasam. " if a.cat == "fuerte" else "")
                          + f"Mas chiri kaqqa {temp} °C kanqa, {_punto(hacia)}")
            if a.tipo == "negra":
                lineas.append("Paqta: yana qasam, tsaki wayrawan. Escarcha mana rikakuptinpis, "
                              "chakra malograkushqanqa waraantinmi rikakun.")  # v.chacra.voz.negra
            elif a.tipo == "blanca":
                lineas.append("Patsa waraptinqa rapikunapa hananchaw escarcha rikakunqa.")  # chacra.consejo.blanca
            lim = hasta_las(a.hora_limite if a.hora_limite is not None else a.hora_min, "qu")
            # NUEVA: «{hora}yaq chakraykita waqaychay» / «Kananpacha waqaychay»; consejos de chacra.consejo.*
            if a.limite_pasado:
                lineas.append("Kananpacha waqaychay: almácigokunata qatay, uña uywakunata qasapita waqaychay.")
            else:
                lineas.append(f"{lim[0].upper() + lim[1:]} chakraykita waqaychay: chisichaw parquy, "
                              "almácigokunata qatay, uña uywakunata qasapita waqaychay.")
    else:
        if es:
            # v.chacra.aviso.noSeEspera + v.nohiela.dato
            lineas.append(f"{MARCA} · {L}, {fecha_noche(a.dia_noche)}: no se espera helada. "
                          f"La mínima será de {temp} °C {_punto(hacia)}")
            lineas.append("Estará cerca de 0 °C: vigile los almácigos." if a.T <= CERCA_CERO else
                          "Si su chacra está en una hondonada o en una ladera fría, esté atento: "
                          "ahí puede helar aunque el pronóstico no lo marque.")
        else:
            lineas.append(f"{MARCA} · {fecha_noche(a.dia_noche, 'qu')}: {L} muyuriyninchaw manam qasanqatsu. "
                          f"Mas chiri kaqqa {temp} °C kanqa, {_punto(hacia)}")
            lineas.append("Yaqa 0 °C kanqa: almácigokunata allinlla rikay." if a.T <= CERCA_CERO else
                          "Chakraykiqa uchkuchaw o chiri waqtachaw kaptinqa, allinlla rikay: "
                          "tsaychawqa qasanmanmi pronóstico mana nikaptinpis.")
    if es:
        lineas.append(f"Estimación para una zona de 3 km alrededor de {L}; siga también los avisos del SENAMHI.")
        lineas.append(sello(meta))
        lineas.append(f"Más: {enlace}")
    else:
        lineas.append(f"{L} muyuriyninpa 3 km kuchunpaq yupaymi; SENAMHI-pa willakuyninkunatapis wiyakuy.")
        lineas.append(sello(meta, "qu"))
        lineas.append(f"Mas willakuy: {enlace}")  # NUEVA
        lineas.append(NOTA_QU)
    return "\n".join(lineas)


def resumen_canal(p: Pronostico, ahora: datetime | None = None, enlace: str = ENLACE_CHACRA) -> str:
    """Resumen de la noche siguiente para todos los pueblos (es + qu), para un canal público."""
    n = noche_siguiente(p.horas, ahora_para(p.meta, ahora))
    if n is None:
        raise SinNoche("el pronóstico no cubre la próxima noche")
    av = [calcular_aviso(p, x, n) for x in pueblos()]
    con = sorted([a for a in av if a.hiela], key=lambda a: a.T)
    cerca = sorted([a for a in av if not a.hiela and a.T <= CERCA_CERO], key=lambda a: a.T)
    dia = av[0].dia_noche

    def item(a: Aviso, i: str) -> str:
        return f"{a.pueblo} ({fmt0(a.T)} °C, {hacia_las(a.hora_min, i)})"

    es: list[str] = []
    qu: list[str] = []
    for lista, i in ((es, "es"), (qu, "qu")):
        r = rotulo_datos(p.meta, i)
        if r:
            lista.append(r)
    es.append(f"{MARCA} · {fecha_noche(dia)[0].upper() + fecha_noche(dia)[1:]}")
    qu.append(f"{MARCA} · {fecha_noche(dia, 'qu')}")
    if con:
        es.append("Se espera helada en: " + "; ".join(item(a, "es") for a in con) + ".")
        es.append("Riegue en la tarde, cubra los almácigos y abrigue a los animales tiernos.")
        qu.append("Kay markakunachaw qasanqam: " + "; ".join(item(a, "qu") for a in con) + ".")
        qu.append("Chisichaw parquy, almácigokunata qatay, uña uywakunata qasapita waqaychay.")
    else:
        es.append(f"No se espera helada en los {len(av)} pueblos de la lista.")
        qu.append(f"Listapa {len(av)} markankunachaw manam qasanqatsu.")  # NUEVA
    if cerca:
        es.append("Cerca de 0 °C (vigile los almácigos): " + "; ".join(item(a, "es") for a in cerca) + ".")
        qu.append("Yaqa 0 °C (almácigokunata allinlla rikay): " + "; ".join(item(a, "qu") for a in cerca) + ".")
    es.append("Estimación por zonas de 3 km; en hondonadas puede helar aunque no lo marque. "
              "Siga también los avisos del SENAMHI.")
    qu.append("3 km kuchukunapaq yupaymi. SENAMHI-pa willakuyninkunatapis wiyakuy.")
    es.append(sello(p.meta))
    qu.append(sello(p.meta, "qu"))
    es.append(f"Su pueblo: {enlace}")
    qu.append(NOTA_QU)
    return "\n".join(es) + "\n\n" + "\n".join(qu)


# ---------------------------------------------------------------- búsqueda de pueblos


def sin_tildes(s: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", sin_tildes(s).lower()).strip()


def buscar_pueblo(texto: str, lista: list[str] | None = None) -> list[str]:
    """Pueblos que coinciden con lo escrito: sin tildes ni mayúsculas, por inicio de palabra o
    contenido y, si no hay, por parecido (faltas de ortografía: «huaras» → Huaraz)."""
    lista = lista or pueblos()
    q = _norm(texto)
    if not q:
        return []
    normal = {p: _norm(p) for p in lista}
    exacto = [p for p, n in normal.items() if n == q]
    if exacto:
        return exacto
    inicio = [p for p, n in normal.items() if n.startswith(q) or any(w.startswith(q) for w in n.split())]
    if inicio:
        return inicio
    dentro = [p for p, n in normal.items() if q in n]
    if dentro:
        return dentro
    # por parecido: se quedan los que están cerca del mejor (así «huaras» da Huaraz y no también Huari)
    notas = sorted(((difflib.SequenceMatcher(None, q, n).ratio(), p) for p, n in normal.items()), reverse=True)
    if not notas or notas[0][0] < 0.7:
        return []
    return [p for r, p in notas if r >= max(0.7, notas[0][0] - 0.08)][:4]
