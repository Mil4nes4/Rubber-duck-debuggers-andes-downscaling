"""Tests de los comandos del bot sin Telegram (cliente falso que guarda los mensajes)."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
sys.path.insert(0, str(AQUI))

import bot as b  # noqa: E402
from test_aviso import HORAS, idx_local, sintetico  # noqa: E402

import aviso as av  # noqa: E402


class Falso:
    def __init__(self, bloqueados=()):
        self.enviados: list[tuple] = []
        self.bloqueados = set(bloqueados)

    def enviar(self, chat, texto, botones=None):
        if chat in self.bloqueados:
            raise b.ErrorTelegram(403, "Forbidden: bot was blocked by the user")
        self.enviados.append((chat, texto, botones))

    def llamar(self, metodo, **params):
        return True


class TestBot(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        d = Path(self.tmp.name)
        meta, fino = sintetico(HORAS)
        meta["ejemplo"] = False
        f, c = av.celda(av.lugar("Carhuaz"), meta)
        fino[idx_local(4, True), 1, f, c] = -1.5
        (d / "pron").mkdir()
        (d / "pron" / "pronostico.json").write_text(json.dumps(meta), encoding="utf-8")
        (d / "pron" / "pronostico.bin").write_bytes(np.round(fino / 0.01).astype("<i2").tobytes())
        self.ruta = d / "datos" / "suscritos.json"
        self.tg = Falso()
        self.bot = b.Bot(self.tg, b.Suscritos(self.ruta), str(d / "pron"))
        # el pronóstico sintético es del 8 dic. 2026: se fija la hora para que la noche exista
        from datetime import datetime, timezone
        self._ahora = datetime(2026, 12, 8, 22, tzinfo=timezone.utc)
        self._orig = av.ahora_para
        av.ahora_para = lambda meta, ahora=None: self._ahora

    def tearDown(self):
        av.ahora_para = self._orig
        self.tmp.cleanup()

    def textos(self):
        return [t for _, t, _ in self.tg.enviados]

    def test_start_y_ayuda(self):
        self.bot.atender_texto(7, "/start")
        self.assertIn("/pueblo", self.textos()[-1])
        self.assertIn("Cómo usarlo", self.textos()[-1])

    def test_pueblo_suscribe_y_responde(self):
        self.bot.atender_texto(7, "/pueblo carhuaz")
        self.assertEqual(json.loads(self.ruta.read_text(encoding="utf-8"))["7"]["pueblo"], "Carhuaz")
        self.assertIn("se espera helada", self.textos()[-1])
        self.assertIn("mínima −2 °C hacia las 4 a. m.", self.textos()[-1])

    def test_varias_coincidencias_con_botones(self):
        self.bot.atender_texto(7, "/pueblo hua")
        _, texto, botones = self.tg.enviados[-1]
        self.assertIn("varios", texto)
        datos = [x["callback_data"] for fila in botones for x in fila]
        self.assertEqual(set(datos), {"pueblo:Huaraz", "pueblo:Huari"})
        self.bot.atender({"callback_query": {"id": "1", "data": "pueblo:Huari", "from": {"id": 7},
                                             "message": {"chat": {"id": 7}}}})
        self.assertEqual(self.bot.sus.de(7)["pueblo"], "Huari")

    def test_hoy_idioma_baja(self):
        self.bot.atender_texto(7, "/hoy")
        self.assertIn("Todavía no eligió", self.textos()[-1])
        self.bot.atender_texto(7, "Shilla")  # texto suelto con un pueblo
        self.bot.atender_texto(7, "/idioma qu")
        self.bot.atender_texto(7, "/hoy")
        self.assertIn("muyuriyninchaw", self.textos()[-1])
        self.bot.atender_texto(7, "/baja")
        self.assertEqual(self.bot.sus.de(7), {})
        self.bot.atender_texto(7, "/baja")
        self.assertIn("No tenía avisos activos", self.textos()[-1])  # tras la baja no queda ni el idioma

    def test_enviar_quita_bloqueados(self):
        self.bot.sus.poner(1, pueblo="Carhuaz", idioma="es")
        self.bot.sus.poner(2, pueblo="Huaraz", idioma="qu")
        self.tg.bloqueados = {2}
        fallos = b.enviar(self.bot, "@canal_prueba", pausa=0)
        self.assertEqual(fallos, 0)
        self.assertEqual(list(json.loads(self.ruta.read_text(encoding="utf-8"))), ["1"])
        canal = [t for chat, t, _ in self.tg.enviados if chat == "@canal_prueba"][0]
        self.assertIn("Se espera helada en: Carhuaz", canal)

    def test_sin_token(self):
        import os
        viejo = os.environ.pop("TELEGRAM_TOKEN", None)
        try:
            with self.assertRaises(SystemExit) as e:
                b.token_o_salir()
            self.assertIn("TELEGRAM_TOKEN", str(e.exception))
        finally:
            if viejo is not None:
                os.environ["TELEGRAM_TOKEN"] = viejo


if __name__ == "__main__":
    unittest.main()
