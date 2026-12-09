"""Tests de aviso.py (unittest, sin red ni Telegram).

    python -m unittest discover -s app/bot_telegram/tests -v

- Pronóstico sintético: casos armados a mano (helada blanca, negra, fuerte, sin helada, hora límite).
- Pronósticos del repo (web/public/ejemplo y web/public/ejemplo-helada): se comparan con lo que
  calcula el código TypeScript de la página (tests/referencia/*.json, ver referencia.mjs).
"""
from __future__ import annotations

import json
import re
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))

import aviso as av  # noqa: E402

RAIZ = AQUI.parents[2]
REF = AQUI / "referencia"


def sintetico(horas_utc: list[str], T: float = 10.0, RH: float = 50.0, ejemplo: bool = False) -> tuple[dict, np.ndarray]:
    """Meta con la grilla real del repo (si está) y campos constantes T/RH; devuelve (meta, fino (H,4,F,C))."""
    base = RAIZ / "web/public/ejemplo/pronostico.json"
    if base.exists():
        g = json.loads(base.read_text(encoding="utf-8"))["grilla"]
    else:
        F, C = 70, 35
        g = {"filas": F, "cols": C, "lats": list(np.linspace(-10.3, -8.6, F)), "lons": list(np.linspace(-77.95, -77.1, C)),
             "fila0": "sur"}
    meta = {"esquema": 1, "generado_utc": "2026-12-08T22:00:00Z", "ejemplo": ejemplo,
            "modelo": {"nombre": "prueba", "archivo": "modelo_provisional.pt"},
            "horas_utc": horas_utc, "variables": ["RH", "T", "U", "V"], "escala": 0.01, "grilla": g,
            "binario": {"archivo": "pronostico.bin"}}
    fino = np.zeros((len(horas_utc), 4, g["filas"], g["cols"]), dtype=np.float32)
    fino[:, 0] = RH
    fino[:, 1] = T
    return meta, fino


def a_pronostico(meta: dict, fino: np.ndarray) -> av.Pronostico:
    q = np.round(fino / meta["escala"]).astype("<i2")
    return av.decodificar(meta, q.tobytes())


def horas_desde(inicio: datetime, n: int) -> list[str]:
    return [(inicio + timedelta(hours=k)).strftime("%Y%m%d%H") for k in range(n)]


# 8 dic. 2026, 5 p. m. de Perú = 22 UTC; 48 horas
INICIO = datetime(2026, 12, 8, 22, tzinfo=timezone.utc)
HORAS = horas_desde(INICIO, 48)


def idx_local(hl: int, dia_siguiente: bool) -> int:
    """Índice en HORAS de la hora local hl de la primera noche (8→9 dic.)."""
    for i, h in enumerate(HORAS):
        d = av.utc_de(h) + timedelta(hours=-5)
        if d.hour == hl and d.day == (9 if dia_siguiente else 8):
            return i
    raise ValueError(hl)


class TestSintetico(unittest.TestCase):
    def setUp(self):
        self.meta, self.fino = sintetico(HORAS)
        self.f, self.c = av.celda(av.lugar("Shilla"), self.meta)

    def poner(self, hl: int, siguiente: bool, T: float, RH: float | None = None):
        i = idx_local(hl, siguiente)
        self.fino[i, 1, self.f, self.c] = T
        if RH is not None:
            self.fino[i, 0, self.f, self.c] = RH

    def test_helada_negra_con_hora_limite(self):
        self.poner(23, False, 3.0)
        self.poner(1, True, 1.5)     # primera hora bajo 2 °C → límite 1 a. m.
        self.poner(3, True, 0.5)
        self.poner(5, True, -2.2, RH=40)
        p = a_pronostico(self.meta, self.fino)
        a = av.aviso_noche_siguiente(p, "Shilla", INICIO)
        self.assertEqual((a.cat, a.tipo, a.hora_min, a.hora_limite), ("helada", "negra", 5, 1))
        self.assertAlmostEqual(a.T, -2.2, places=2)
        es = av.redactar(a, p.meta, "es")
        self.assertIn("Tamya Willay · Shilla, noche del 8 de dic.: se espera helada negra, mínima −2 °C hacia las 5 a. m.", es)
        self.assertIn("Tiene hasta la 1 a. m. para proteger: riegue en la tarde, cubra los almácigos", es)
        self.assertIn("zona de 3 km", es)
        self.assertIn("Pronóstico del 8 dic., 5 p. m. · modelo provisional.", es)
        self.assertIn("Más: " + av.ENLACE_CHACRA, es)
        self.assertNotIn("..", es)
        qu = av.redactar(a, p.meta, "qu")
        self.assertIn("8/12 paqas: Shilla muyuriyninchaw qasanqam (yana qasa)", qu)
        self.assertIn("Mas chiri kaqqa −2 °C kanqa, yaqa tutapa 5 horachaw.", qu)
        self.assertIn("Paqas 1 horayaq chakraykita waqaychay", qu)
        self.assertIn("traducción provisional", qu)

    def test_hora_limite_ya_pasada(self):
        self.poner(1, True, 1.5)
        self.poner(5, True, -1.0)
        p = a_pronostico(self.meta, self.fino)
        a = av.aviso_noche_siguiente(p, "Shilla", datetime(2026, 12, 9, 8, tzinfo=timezone.utc))  # 3 a. m.
        self.assertTrue(a.limite_pasado)
        self.assertIn("Ya está haciendo frío: proteja cuanto antes", av.redactar(a, p.meta))
        self.assertNotIn("Tiene hasta", av.redactar(a, p.meta))
        self.assertIn("Kananpacha waqaychay", av.redactar(a, p.meta, "qu"))
        self.assertFalse(av.aviso_noche_siguiente(p, "Shilla", INICIO).limite_pasado)

    def test_helada_fuerte_blanca(self):
        self.poner(4, True, -3.6, RH=90)
        p = a_pronostico(self.meta, self.fino)
        a = av.aviso_noche_siguiente(p, "Shilla", INICIO)
        self.assertEqual((a.cat, a.tipo, a.hora_min, a.hora_limite), ("fuerte", "blanca", 4, 4))
        es = av.redactar(a, p.meta)
        self.assertIn("se espera helada fuerte, blanca, mínima −4 °C hacia las 4 a. m.", es)
        self.assertIn("escarcha visible sobre las hojas", es)
        self.assertIn("Hinchi qasam.", av.redactar(a, p.meta, "qu"))

    def test_limite_cero_es_helada_y_hr_80_es_blanca(self):
        self.poner(2, True, 0.0, RH=80)
        a = av.aviso_noche_siguiente(a_pronostico(self.meta, self.fino), "Shilla", INICIO)
        self.assertEqual((a.cat, a.tipo), ("helada", "blanca"))
        self.assertEqual(av.fmt0(a.T), "0")

    def test_sin_helada_cerca_de_cero(self):
        self.poner(5, True, 1.4)
        p = a_pronostico(self.meta, self.fino)
        a = av.aviso_noche_siguiente(p, "Shilla", INICIO)
        self.assertFalse(a.hiela)
        self.assertEqual(a.hora_limite, 5)
        es = av.redactar(a, p.meta)
        self.assertIn("no se espera helada. La mínima será de 1 °C hacia las 5 a. m.\n", es)
        self.assertIn("Estará cerca de 0 °C: vigile los almácigos.", es)
        self.assertNotIn("Tiene hasta", es)

    def test_sin_helada_lejos(self):
        p = a_pronostico(self.meta, self.fino)
        a = av.aviso_noche_siguiente(p, "Shilla", INICIO)
        self.assertIsNone(a.hora_limite)
        self.assertIn("hondonada", av.redactar(a, p.meta))
        self.assertIn("manam qasanqatsu", av.redactar(a, p.meta, "qu"))

    def test_otra_celda_no_cambia(self):
        self.poner(5, True, -5.0)
        a = av.aviso_noche_siguiente(a_pronostico(self.meta, self.fino), "Huaraz", INICIO)
        self.assertEqual(a.cat, "no")

    def test_noche_siguiente(self):
        # a las 5 p. m. del 8: la noche del 8; a las 3 a. m. del 9: sigue siendo la del 8 (en curso);
        # a las 7 a. m. del 9: la del 9
        self.assertEqual(av.noche_siguiente(HORAS, INICIO).clave, 0)
        self.assertEqual(av.noche_siguiente(HORAS, datetime(2026, 12, 9, 8, tzinfo=timezone.utc)).clave, 0)
        self.assertEqual(av.noche_siguiente(HORAS, datetime(2026, 12, 9, 12, tzinfo=timezone.utc)).clave, 1)
        self.assertIsNone(av.noche_siguiente(HORAS, datetime(2026, 12, 12, tzinfo=timezone.utc)))
        p = a_pronostico(self.meta, self.fino)
        with self.assertRaises(av.SinNoche):
            av.aviso_noche_siguiente(p, "Shilla", datetime(2026, 12, 12, tzinfo=timezone.utc))

    def test_noches_como_la_pagina(self):
        # empieza a las 2 a. m. local: la madrugada en curso cuenta (5 horas entre 2 y 6 a. m.)
        hs = horas_desde(datetime(2026, 12, 9, 7, tzinfo=timezone.utc), 48)
        n = av.calcular_noches(hs)
        self.assertEqual([x.clave for x in n], [-1, 0])
        self.assertEqual([av.hora_local(hs[i]) for i in n[0].horas], [2, 3, 4, 5, 6, 7])
        # empieza a las 5 a. m.: solo 2 horas de madrugada, esa noche no cuenta
        hs = horas_desde(datetime(2026, 12, 9, 10, tzinfo=timezone.utc), 48)
        self.assertEqual([x.clave for x in av.calcular_noches(hs)], [0, 1])

    def test_datos_de_ejemplo_rotulados(self):
        meta, fino = sintetico(HORAS, ejemplo=True)
        p = a_pronostico(meta, fino)
        a = av.aviso_noche_siguiente(p, "Shilla", datetime(2030, 1, 1, tzinfo=timezone.utc))  # usa la 1.ª hora
        es = av.redactar(a, p.meta)
        self.assertTrue(es.startswith("DATOS DE EJEMPLO"))
        self.assertIn("modelo de ejemplo", es)

    def test_resumen_canal(self):
        self.poner(5, True, -1.2, RH=50)
        p = a_pronostico(self.meta, self.fino)
        r = av.resumen_canal(p, INICIO)
        self.assertIn("Se espera helada en: Shilla (−1 °C, hacia las 5 a. m.).", r)
        self.assertIn("Kay markakunachaw qasanqam: Shilla (−1 °C, yaqa tutapa 5 horachaw).", r)
        p2 = a_pronostico(*sintetico(HORAS))
        self.assertIn("No se espera helada en los 15 pueblos", av.resumen_canal(p2, INICIO))

    def test_lectura_de_archivo(self):
        q = np.round(self.fino / 0.01).astype("<i2")
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "pronostico.json").write_text(json.dumps(self.meta), encoding="utf-8")
            (Path(d) / "pronostico.bin").write_bytes(q.tobytes())
            p = av.leer_pronostico(d)
        self.assertEqual(p.T.shape, (48, self.meta["grilla"]["filas"], self.meta["grilla"]["cols"]))


class TestTextos(unittest.TestCase):
    def test_fmt0(self):
        self.assertEqual([av.fmt0(x) for x in (-2.2, -0.4, -0.5, 0.0, 2.5, 3.49)], ["−2", "0", "−1", "0", "3", "3"])

    def test_horas(self):
        self.assertEqual(av.hacia_las(1), "hacia la 1 a. m.")
        self.assertEqual(av.hacia_las(13), "hacia la 1 p. m.")
        self.assertEqual(av.hacia_las(0), "hacia las 12 a. m.")
        self.assertEqual(av.hora_ap(12), "12 m.")
        self.assertEqual(av.hora_ap(5, "qu"), "tutapa 5 hora")
        self.assertEqual(av.hora_ap(2, "qu"), "paqas 2 hora")
        self.assertEqual(av.hora_ap(20, "qu"), "paqas 8 hora")
        self.assertEqual(av.hasta_las(23, "qu"), "paqas 11 horayaq")

    def test_fecha_emision(self):
        self.assertEqual(av.fecha_hora_peru("2026-12-09T01:40:50Z"), "8 dic., 8:40 p. m.")
        self.assertEqual(av.fecha_hora_peru("2026-12-09T01:40:50Z", "qu"), "8/12, paqas 8:40 hora")
        self.assertEqual(av.fecha_hora_peru("2026-12-08T17:30:00Z"), "8 dic., 12:30 p. m.")

    def test_modelo(self):
        self.assertTrue(av.modelo_provisional({"modelo": {"archivo": "modelo_provisional.pt"}}))
        self.assertFalse(av.modelo_provisional({"modelo": {"archivo": "models/modelo_final.pt"}}))
        self.assertTrue(av.modelo_provisional({"modelo": {}}))


class TestBuscar(unittest.TestCase):
    def test_busqueda(self):
        self.assertEqual(av.buscar_pueblo("catac"), ["Cátac"])
        self.assertEqual(av.buscar_pueblo("  CHIQUIAN "), ["Chiquián"])
        self.assertEqual(av.buscar_pueblo("huaras"), ["Huaraz"])
        self.assertEqual(av.buscar_pueblo("Marcara"), ["Marcará"])
        self.assertEqual(av.buscar_pueblo("shila"), ["Shilla"])
        self.assertEqual(set(av.buscar_pueblo("hua")), {"Huaraz", "Huari"})
        self.assertEqual(av.buscar_pueblo("car"), ["Caraz", "Carhuaz"])
        self.assertEqual(av.buscar_pueblo("lima"), [])
        self.assertEqual(av.buscar_pueblo(""), [])

    def test_pueblos_como_la_pagina(self):
        self.assertEqual(len(av.pueblos()), 15)
        self.assertNotIn("Chavín de Huántar", av.pueblos())  # atractivo turístico, no capital

    def test_lugares_sincronizados(self):
        ts = RAIZ / "web/src/datos/lugares.ts"
        if not ts.exists():
            self.skipTest("sin web/src/datos/lugares.ts")
        filas = re.findall(r'\{ n: "([^"]+)", t: "([^"]+)", alt: (\d+), lat: ([-\d.]+), lon: ([-\d.]+) \}',
                           ts.read_text(encoding="utf-8"))
        esperado = [{"n": n, "t": t, "alt": int(a), "lat": float(la), "lon": float(lo)} for n, t, a, la, lo in filas]
        self.assertEqual(av.LUGARES, esperado, "aviso.LUGARES no coincide con web/src/datos/lugares.ts")


class TestContraLaPagina(unittest.TestCase):
    """Mismos números que el código TypeScript de la página, con pronósticos reales del repo."""

    def comparar(self, carpeta: str):
        ref_ruta, datos = REF / f"{carpeta}.json", RAIZ / "web/public" / carpeta
        if not (ref_ruta.exists() and (datos / "pronostico.json").exists()):
            self.skipTest(f"sin {carpeta}")
        ref = json.loads(ref_ruta.read_text(encoding="utf-8"))
        p = av.leer_pronostico(datos)
        noches = av.calcular_noches(p.horas)
        self.assertEqual([(n.clave, n.horas) for n in noches], [(n["clave"], n["horas"]) for n in ref["noches"]])
        self.assertEqual(sorted(av.pueblos()), sorted(ref["pueblos"]))
        hielan = 0
        for pueblo, r in ref["pueblos"].items():
            for k, n in enumerate(noches):
                a = av.calcular_aviso(p, pueblo, n)
                e = r["noches"][k]
                with self.subTest(pueblo=pueblo, noche=k):
                    self.assertEqual((a.f, a.c), (r["f"], r["c"]))
                    self.assertAlmostEqual(a.T, e["T"], delta=0.006)
                    self.assertAlmostEqual(a.RH, e["RH"], delta=0.006)
                    self.assertEqual(a.h, e["h"])
                    self.assertEqual(a.tipo, e["tipo"])
                    hielan += a.hiela
        return hielan

    def test_ejemplo(self):
        # datos simulados de la página: varias noches con helada en pueblos
        self.assertGreater(self.comparar("ejemplo"), 0)

    def test_ejemplo_helada(self):
        # salida real del modelo (11-12 jul. 2025): la helada fue en zonas altas, no en las capitales
        self.comparar("ejemplo-helada")


if __name__ == "__main__":
    unittest.main()
