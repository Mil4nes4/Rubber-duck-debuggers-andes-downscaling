"""Bot de Telegram «Tamya Willay · Cordillera a 3 km»: aviso de helada por pueblo (prototipo).

Uso (desde la raíz del repo):
    python app/bot_telegram/bot.py --escuchar               # atiende comandos (long polling)
    python app/bot_telegram/bot.py --enviar                 # manda el aviso a cada suscrito
    python app/bot_telegram/bot.py --enviar --canal @canal  # además, resumen en un canal público
    python app/bot_telegram/bot.py --simular --mostrar Shilla Huaraz   # ver mensajes sin Telegram
    python app/bot_telegram/bot.py --escuchar --simular     # probar los comandos escribiendo en la consola

El token se lee solo de la variable de entorno TELEGRAM_TOKEN (nunca de un archivo del repo).
Solo usa requests y numpy; habla con la API HTTP de Telegram directamente.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import aviso as av  # noqa: E402

AQUI = Path(__file__).resolve().parent
SUSCRITOS_POR_DEFECTO = AQUI / "datos" / "suscritos.json"
PAUSA = 0.1          # s entre mensajes a chats distintos (Telegram: unos 30 por segundo como máximo)
CACHE_PRONOSTICO = 15 * 60  # s: en --escuchar se vuelve a descargar el pronóstico cada 15 min

# ---------------------------------------------------------------- textos del bot
# Español: trato de usted. Quechua: traducción provisional (frases nuevas salvo donde se indica).
TX = {
    "bienvenida": {
        "es": ("Le damos la bienvenida a Tamya Willay · Cordillera a 3 km.\n"
               "Le aviso si se espera helada la noche siguiente en su pueblo del Callejón de Huaylas, "
               "con el pronóstico afinado a 3 km.\n\n"
               "Cómo usarlo:\n"
               "/pueblo Shilla: elija su pueblo y reciba el aviso de esta noche\n"
               "/hoy: el aviso de su pueblo\n"
               "/idioma qu: mensajes en quechua (/idioma es para volver)\n"
               "/baja: dejar de recibir avisos\n"
               "/ayuda: esta ayuda\n\n"
               "Cada día, hacia las 5 p. m., le llega el aviso de la noche. Es una estimación para una zona "
               "de 3 km: no reemplaza los avisos del SENAMHI.\n"
               "Runa simipi: /idioma qu"),
        "qu": ("Allillanchu. Kayqa Tamya Willay · Cordillera a 3 km.\n"
               "Shamuq paqas markaykichaw qasanqa o manatsu willashqayki, Callejón de Huaylaschaw "
               "3 km-paq allichashqa pronósticowan.\n\n"
               "Imanaw usanapaq:\n"
               "/pueblo Shilla: markaykita akray, kanan paqaspa willakuyninta chaskinki\n"
               "/hoy: markaykipa willakuynin\n"
               "/idioma es: kastilla simichaw (/idioma qu runa simipaq)\n"
               "/baja: manana willakuykunata chaskinaykipaq\n"
               "/ayuda: kay yanapakuy\n\n"
               "Sapa hunaq, chisi 5 horanaw, paqaspa willakuynin chaamunqa. 3 km kuchupaq yupaymi: "
               "SENAMHI-pa willakuyninkunatapis wiyakuy.\n" + av.NOTA_QU),
    },
    "pide_pueblo": {
        "es": "Escriba su pueblo, por ejemplo: /pueblo Shilla. O elija uno:",
        "qu": "Markaykita qillqay, kaynaw: /pueblo Shilla. O hukta akray:",  # «Markaykita ashiy» (v.chacra.buscar)
    },
    "no_encontrado": {
        "es": "No encontré «{q}» entre los pueblos del pronóstico. Elija uno de la lista:",
        "qu": "«{q}» markata manam tarirqaatsu. Listapita hukta akray:",
    },
    "varios": {
        "es": "Hay varios pueblos parecidos a «{q}». ¿Cuál es el suyo?",
        "qu": "«{q}»-naw achka markakuna kan. ¿Mayqantaq markayki?",
    },
    "suscrito": {
        "es": "Listo: recibirá el aviso de {pueblo} cada día hacia las 5 p. m. Para dejar de recibirlo: /baja.",
        "qu": "Allinmi: sapa hunaq chisi 5 horanaw {pueblo}pa willakuyninta chaskinki. Manana chaskinaykipaq: /baja.",
    },
    "sin_pueblo": {
        "es": "Todavía no eligió su pueblo. Escriba, por ejemplo: /pueblo Carhuaz",
        "qu": "Manaraqmi markaykita akrankitsu. Kaynaw qillqay: /pueblo Carhuaz",
    },
    "baja": {
        "es": "Ya no recibirá avisos. Si quiere volver: /pueblo y el nombre de su pueblo.",
        "qu": "Manam willakuykunata chaskinkinatsu. Kutimuyta munaptiykiqa: /pueblo y markaykipa shutin.",
    },
    "baja_no": {
        "es": "No tenía avisos activos.",
        "qu": "Manam willakuykuna kaptsu.",
    },
    "idioma": {
        "es": "Mensajes en español.",
        "qu": "Willakuykuna runa simichaw. " + av.NOTA_QU,
    },
    "elige_idioma": {
        "es": "Elija el idioma / Simita akray:",
        "qu": "Simita akray / Elija el idioma:",  # ent.idioma.aria
    },
    "sin_datos": {
        "es": "No pude leer el pronóstico en este momento. Inténtelo más tarde o vea la página: {enlace}",
        "qu": "Kanan pronósticota manam liyiyta puedirqaatsu. Mas qipata yapay o páginata rikay: {enlace}",
    },
    "sin_noche": {
        "es": "El pronóstico publicado todavía no cubre la próxima noche. Vuelva a intentarlo más tarde.",
        "qu": "Pronósticoqa manaraqmi shamuq paqasta yupantsu. Mas qipata yapay.",
    },
    "no_entiendo": {
        "es": "No entendí. Escriba /ayuda para ver los comandos.",
        "qu": "Manam intindirqaatsu. /ayuda qillqay.",
    },
}


def tx(clave: str, idioma: str, **k) -> str:
    return TX[clave].get(idioma, TX[clave]["es"]).format(**k)


# ---------------------------------------------------------------- suscripciones (JSON local)


class Suscritos:
    """{"<chat_id>": {"pueblo": "Shilla", "idioma": "es", "desde": "2026-12-08T22:00:00Z"}}"""

    def __init__(self, ruta: Path):
        self.ruta = Path(ruta)
        self.datos: dict[str, dict] = {}
        if self.ruta.exists():
            self.datos = json.loads(self.ruta.read_text(encoding="utf-8") or "{}")

    def guardar(self) -> None:
        self.ruta.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.ruta.with_suffix(".tmp")
        tmp.write_text(json.dumps(self.datos, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self.ruta)

    def de(self, chat: int | str) -> dict:
        return self.datos.get(str(chat), {})

    def poner(self, chat: int | str, **campos) -> None:
        d = self.datos.setdefault(str(chat), {"idioma": "es"})
        d.update(campos)
        d.setdefault("desde", datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        self.guardar()

    def quitar(self, chat: int | str) -> bool:
        if self.datos.pop(str(chat), None) is None:
            return False
        self.guardar()
        return True


# ---------------------------------------------------------------- Telegram


class ErrorTelegram(Exception):
    def __init__(self, codigo: int, descripcion: str):
        super().__init__(f"{codigo}: {descripcion}")
        self.codigo = codigo


class Telegram:
    """Cliente mínimo de la API HTTP de Telegram (https://core.telegram.org/bots/api)."""

    def __init__(self, token: str):
        import requests

        self._s = requests.Session()
        self._url = f"https://api.telegram.org/bot{token}/"
        self._token = token

    def llamar(self, metodo: str, tiempo: float = 40, **params):
        import requests

        for intento in range(3):
            try:
                r = self._s.post(self._url + metodo, json=params, timeout=tiempo)
            except requests.RequestException as e:
                # sin el token en el mensaje (la URL lo lleva)
                raise ErrorTelegram(0, type(e).__name__ + ": " + str(e).replace(self._token, "***")) from None
            try:
                d = r.json()
            except ValueError:
                raise ErrorTelegram(r.status_code, "respuesta no JSON") from None
            if d.get("ok"):
                return d["result"]
            codigo = int(d.get("error_code", r.status_code))
            espera = (d.get("parameters") or {}).get("retry_after")
            if codigo == 429 and espera and intento < 2:  # demasiados mensajes: esperar lo que pide
                time.sleep(float(espera) + 0.5)
                continue
            raise ErrorTelegram(codigo, d.get("description", ""))
        raise ErrorTelegram(429, "demasiados reintentos")

    def enviar(self, chat, texto: str, botones=None) -> None:
        p = {"chat_id": chat, "text": texto, "disable_web_page_preview": True}
        if botones:
            p["reply_markup"] = {"inline_keyboard": botones}
        self.llamar("sendMessage", **p)


class Consola:
    """Sustituto de Telegram para --simular: imprime en vez de enviar."""

    def enviar(self, chat, texto: str, botones=None) -> None:
        print(f"\n── a {chat} ──\n{texto}")
        if botones:
            for fila in botones:
                print("   " + "  ".join(f"[{b['text']} → {b['callback_data']}]" for b in fila))

    def llamar(self, metodo: str, **params):
        return True


def token_o_salir() -> str:
    t = os.environ.get("TELEGRAM_TOKEN", "").strip()
    if not t:
        sys.exit("Falta la variable de entorno TELEGRAM_TOKEN (el token que da @BotFather). "
                 "Para probar sin token use --simular.")
    return t


# ---------------------------------------------------------------- lógica del bot


class Bot:
    def __init__(self, tg, suscritos: Suscritos, fuente: str):
        self.tg, self.sus, self.fuente = tg, suscritos, fuente
        self._pron: av.Pronostico | None = None
        self._pron_t = 0.0

    def pronostico(self) -> av.Pronostico:
        if self._pron is None or time.time() - self._pron_t > CACHE_PRONOSTICO:
            self._pron = av.leer_pronostico(self.fuente)
            self._pron_t = time.time()
        return self._pron

    def mensaje_aviso(self, pueblo: str, idioma: str) -> str:
        try:
            p = self.pronostico()
            return av.redactar(av.aviso_noche_siguiente(p, pueblo), p.meta, idioma)
        except av.SinNoche:
            return tx("sin_noche", idioma)
        except Exception as e:  # red, archivo, formato
            print(f"[aviso] no se pudo leer el pronóstico: {type(e).__name__}: {e}", file=sys.stderr)
            return tx("sin_datos", idioma, enlace=av.ENLACE_CHACRA)

    @staticmethod
    def botones_pueblos(lista: list[str], por_fila: int = 3):
        b = [{"text": p, "callback_data": f"pueblo:{p}"} for p in lista]
        return [b[i:i + por_fila] for i in range(0, len(b), por_fila)]

    def elegir_pueblo(self, chat, q: str, idioma: str) -> None:
        if not q.strip():
            self.tg.enviar(chat, tx("pide_pueblo", idioma), self.botones_pueblos(av.pueblos()))
            return
        hallados = av.buscar_pueblo(q)
        if len(hallados) == 1:
            self.suscribir(chat, hallados[0], idioma)
        elif hallados:
            self.tg.enviar(chat, tx("varios", idioma, q=q.strip()), self.botones_pueblos(hallados, 2))
        else:
            self.tg.enviar(chat, tx("no_encontrado", idioma, q=q.strip()), self.botones_pueblos(av.pueblos()))

    def suscribir(self, chat, pueblo: str, idioma: str) -> None:
        self.sus.poner(chat, pueblo=pueblo, idioma=idioma)
        self.tg.enviar(chat, tx("suscrito", idioma, pueblo=pueblo))
        self.tg.enviar(chat, self.mensaje_aviso(pueblo, idioma))

    def poner_idioma(self, chat, valor: str) -> None:
        if valor not in ("es", "qu"):
            botones = [[{"text": "Español", "callback_data": "idioma:es"},
                        {"text": "Runa simi (quechua)", "callback_data": "idioma:qu"}]]
            self.tg.enviar(chat, tx("elige_idioma", self.sus.de(chat).get("idioma", "es")), botones)
            return
        self.sus.poner(chat, idioma=valor)
        self.tg.enviar(chat, tx("idioma", valor))

    def atender_texto(self, chat, texto: str) -> None:
        d = self.sus.de(chat)
        idioma = d.get("idioma", "es")
        texto = (texto or "").strip()
        if not texto:
            return
        if texto.startswith("/"):
            cmd, _, arg = texto.partition(" ")
            cmd = cmd.split("@")[0].lower()  # /pueblo@MiBot en grupos
            arg = arg.strip()
            if cmd == "/start":
                self.tg.enviar(chat, tx("bienvenida", idioma))
            elif cmd in ("/ayuda", "/help"):
                self.tg.enviar(chat, tx("bienvenida", idioma))
            elif cmd == "/pueblo":
                self.elegir_pueblo(chat, arg, idioma)
            elif cmd == "/hoy":
                if d.get("pueblo"):
                    self.tg.enviar(chat, self.mensaje_aviso(d["pueblo"], idioma))
                else:
                    self.tg.enviar(chat, tx("sin_pueblo", idioma), self.botones_pueblos(av.pueblos()))
            elif cmd == "/idioma":
                self.poner_idioma(chat, arg.lower()[:2])
            elif cmd in ("/baja", "/stop"):
                self.tg.enviar(chat, tx("baja" if self.sus.quitar(chat) else "baja_no", idioma))
            else:
                self.tg.enviar(chat, tx("no_entiendo", idioma))
            return
        # Texto suelto: si es un pueblo, se toma como /pueblo
        if av.buscar_pueblo(texto):
            self.elegir_pueblo(chat, texto, idioma)
        else:
            self.tg.enviar(chat, tx("no_entiendo", idioma))

    def atender_boton(self, chat, dato: str) -> None:
        idioma = self.sus.de(chat).get("idioma", "es")
        tipo, _, valor = (dato or "").partition(":")
        if tipo == "pueblo" and valor in av.pueblos():
            self.suscribir(chat, valor, idioma)
        elif tipo == "idioma":
            self.poner_idioma(chat, valor)

    def atender(self, upd: dict) -> None:
        if "message" in upd:
            m = upd["message"]
            self.atender_texto(m["chat"]["id"], m.get("text", ""))
        elif "callback_query" in upd:
            q = upd["callback_query"]
            try:
                self.tg.llamar("answerCallbackQuery", callback_query_id=q["id"])
            except ErrorTelegram:
                pass
            chat = (q.get("message") or {}).get("chat", {}).get("id") or q["from"]["id"]
            self.atender_boton(chat, q.get("data", ""))


# ---------------------------------------------------------------- modos


def escuchar(bot: Bot) -> None:
    """Long polling con getUpdates. Ctrl+C para salir."""
    try:
        bot.tg.llamar("deleteWebhook")  # getUpdates no funciona si hay un webhook puesto
    except ErrorTelegram as e:
        print(f"[aviso] deleteWebhook: {e}", file=sys.stderr)
    yo = bot.tg.llamar("getMe")
    print(f"Escuchando como @{yo.get('username')} (Ctrl+C para salir)…")
    offset = None
    while True:
        try:
            ups = bot.tg.llamar("getUpdates", tiempo=40, timeout=30, offset=offset,
                                allowed_updates=["message", "callback_query"])
        except ErrorTelegram as e:
            if e.codigo == 401:
                sys.exit("Telegram rechazó el token (401). Revise TELEGRAM_TOKEN.")
            print(f"[aviso] getUpdates: {e}; reintento en 5 s", file=sys.stderr)
            time.sleep(5)
            continue
        for u in ups:
            offset = u["update_id"] + 1
            try:
                bot.atender(u)
            except ErrorTelegram as e:
                print(f"[aviso] al responder: {e}", file=sys.stderr)
            except Exception as e:  # que un mensaje raro no tumbe el bot
                print(f"[error] {type(e).__name__}: {e}", file=sys.stderr)


def escuchar_simulado(bot: Bot) -> None:
    """Lee comandos de la consola como si los escribiera el chat 1. «boton:pueblo:Huaraz» pulsa un botón."""
    print("Modo simulado: escriba comandos (/start, /pueblo shilla, /hoy, /idioma qu, /baja) o "
          "boton:pueblo:Huaraz. Ctrl+Z / Ctrl+D para salir.")
    for linea in sys.stdin:
        linea = linea.strip()
        if not linea:
            continue
        print(f"\n>> {linea}")
        if linea.startswith("boton:"):
            bot.atender_boton(1, linea[len("boton:"):])
        else:
            bot.atender_texto(1, linea)


def enviar(bot: Bot, canal: str | None, pausa: float = PAUSA) -> int:
    """Manda el aviso de la noche siguiente a cada suscrito y, si hay canal, el resumen. Devuelve
    cuántos envíos fallaron."""
    p = bot.pronostico()
    fallos = enviados = bajas = 0
    for chat, d in list(bot.sus.datos.items()):
        pueblo, idioma = d.get("pueblo"), d.get("idioma", "es")
        if not pueblo:
            continue
        try:
            texto = av.redactar(av.aviso_noche_siguiente(p, pueblo), p.meta, idioma)
        except av.SinNoche:
            print("El pronóstico no cubre la próxima noche: no se envía nada.", file=sys.stderr)
            return 1
        try:
            bot.tg.enviar(int(chat) if chat.lstrip("-").isdigit() else chat, texto)
            enviados += 1
        except ErrorTelegram as e:
            if e.codigo in (400, 403) and ("blocked" in str(e) or "deactivated" in str(e) or "not found" in str(e)):
                bot.sus.datos.pop(chat, None)  # bloqueó el bot o borró la cuenta: se quita
                bajas += 1
            else:
                fallos += 1
                print(f"[aviso] chat {chat}: {e}", file=sys.stderr)
        time.sleep(pausa)
    if bajas:
        bot.sus.guardar()
    print(f"Suscritos: {enviados} avisos enviados, {bajas} quitados (bloquearon el bot), {fallos} fallos.")
    if canal:
        try:
            bot.tg.enviar(canal, av.resumen_canal(p))
            print(f"Resumen publicado en {canal}.")
        except av.SinNoche:
            print("El pronóstico no cubre la próxima noche: no se publica en el canal.", file=sys.stderr)
            fallos += 1
        except ErrorTelegram as e:
            print(f"[error] canal {canal}: {e} (¿el bot es administrador del canal?)", file=sys.stderr)
            fallos += 1
    return fallos


def mostrar(bot: Bot, nombres: list[str], idiomas: list[str]) -> None:
    for n in nombres:
        hallados = av.buscar_pueblo(n)
        if not hallados:
            print(f"\n(no se encontró el pueblo «{n}»)")
            continue
        for i in idiomas:
            print(f"\n===== {hallados[0]} · {i} =====")
            print(bot.mensaje_aviso(hallados[0], i))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Bot de Telegram de Tamya Willay (aviso de helada por pueblo).")
    modo = ap.add_mutually_exclusive_group()
    modo.add_argument("--escuchar", action="store_true", help="atender comandos con long polling")
    modo.add_argument("--enviar", action="store_true", help="mandar el aviso a cada suscrito (5 p. m.)")
    modo.add_argument("--mostrar", nargs="+", metavar="PUEBLO", help="imprimir el aviso de esos pueblos")
    ap.add_argument("--canal", help="con --enviar: publicar el resumen en este canal (@nombre)")
    ap.add_argument("--simular", action="store_true", help="no llamar a Telegram: imprimir los mensajes")
    ap.add_argument("--pronostico", default=os.environ.get("TAMYA_PRONOSTICO", av.URL_PRONOSTICO),
                    help="carpeta con pronostico.json/.bin o URL publicada (por defecto, la de la página)")
    ap.add_argument("--suscritos", default=os.environ.get("TAMYA_SUSCRITOS", str(SUSCRITOS_POR_DEFECTO)),
                    help="archivo JSON de suscripciones (por defecto app/bot_telegram/datos/suscritos.json)")
    ap.add_argument("--idioma", choices=["es", "qu", "ambos"], default="ambos", help="con --mostrar")
    ap.add_argument("--pausa", type=float, default=PAUSA, help="segundos entre mensajes en --enviar")
    a = ap.parse_args(argv)

    if a.mostrar:
        a.simular = True
    if not (a.escuchar or a.enviar or a.mostrar):
        ap.error("indique --escuchar, --enviar o --mostrar")
    if a.canal and not a.enviar:
        ap.error("--canal va con --enviar")

    tg = Consola() if a.simular else Telegram(token_o_salir())
    bot = Bot(tg, Suscritos(Path(a.suscritos)), a.pronostico)
    if a.mostrar:
        mostrar(bot, a.mostrar, ["es", "qu"] if a.idioma == "ambos" else [a.idioma])
        return 0
    if a.escuchar:
        try:
            escuchar_simulado(bot) if a.simular else escuchar(bot)
        except KeyboardInterrupt:
            print("\nListo.")
        return 0
    return 1 if enviar(bot, a.canal, 0 if a.simular else a.pausa) else 0


if __name__ == "__main__":
    sys.exit(main())
