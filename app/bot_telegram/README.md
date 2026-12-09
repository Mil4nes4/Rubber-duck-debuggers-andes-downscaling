# Bot de Telegram · Tamya Willay (prototipo)

Aviso de helada por pueblo en Telegram, con el mismo pronóstico afinado a 3 km que publica la página
(`web/public/datos/pronostico.json` + `pronostico.bin`, cada 6 horas). Mensajes en español y en quechua
(el quechua es **traducción provisional**: reutiliza frases del catálogo de la página, `web/src/i18n/textos*.ts`,
y las frases nuevas están marcadas con `NUEVA` en `aviso.py`).

Ejemplo de mensaje (noche con helada):

```
Tamya Willay · Shilla, noche del 9 de dic.: se espera helada negra, mínima −2 °C hacia las 5 a. m.
Ojo: con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente.
Tiene hasta la 1 a. m. para proteger: riegue en la tarde, cubra los almácigos, abrigue a los animales tiernos.
Estimación para una zona de 3 km alrededor de Shilla; siga también los avisos del SENAMHI.
Pronóstico del 9 dic., 1:40 p. m. · modelo provisional.
Más: https://mil4nes4.github.io/Rubber-duck-debuggers-andes-downscaling/#chacra
```

## Qué hace

- **`aviso.py`** (funciones puras, sin Telegram): lee el pronóstico (carpeta local o la URL publicada),
  toma la noche siguiente de cada pueblo y redacta el mensaje. Replica la lógica de «Mi chacra»
  (`web/src/datos/modelo.ts` y `consultas.ts`):
  - noche local (UTC−5) de 6 p. m. a 7 a. m.; solo cuentan las noches con al menos 3 horas entre las 2 y las 6 a. m.;
  - mínima de la celda de 3 km más cercana al pueblo; helada si es ≤ 0 °C, fuerte si es ≤ −3 °C;
    blanca (escarcha) si la humedad a esa hora es ≥ 80 %, si no negra;
  - **hora límite** para proteger = primera hora de la noche con menos de 2 °C;
  - los 15 pueblos de «Mi chacra» (capitales y zonas agrícolas bajo 4 000 m de `web/src/datos/lugares.ts`).
  - «Noche siguiente»: la primera cuya madrugada (6 a. m.) todavía no pasó. A las 5 p. m. es la que empieza;
    a las 3 a. m., la que está en curso (y entonces el mensaje dice «proteja cuanto antes»).
- **`bot.py`**:
  - `--escuchar`: atiende comandos con *long polling* (`getUpdates`), sin servidor ni webhook.
  - `--enviar`: manda el aviso a cada suscrito (pensado para las 5 p. m. de Perú). Pausa de 0,1 s entre
    mensajes, reintenta si Telegram pide esperar (429) y quita a quien bloqueó el bot.
  - `--enviar --canal @nombre`: además publica en un canal público el resumen de todos los pueblos
    (con helada, cerca de 0 °C o ninguno). No necesita guardar nada: es lo que corre en GitHub Actions.
  - `--simular`: no llama a Telegram; imprime los mensajes (sirve sin token).
  - `--mostrar Shilla Huaraz …`: imprime el aviso de esos pueblos en es y qu.
  - `--pronostico`: carpeta local (p. ej. `web/public/ejemplo`) o URL; por defecto, el pronóstico publicado.
  - `--suscritos`: archivo JSON de suscripciones; por defecto `app/bot_telegram/datos/suscritos.json`
    (ignorado en `.gitignore`: guarda los chat_id de las personas).

Comandos del bot:

| Comando | Qué hace |
|---|---|
| `/start`, `/ayuda` | Bienvenida y cómo usarlo |
| `/pueblo Shilla` | Suscribe al pueblo y responde al momento con el aviso de la noche. Sin tildes y tolerante a faltas («catac», «huaras»). Si hay varias coincidencias («hua», «car») muestra botones. Sin nombre, muestra los 15 pueblos como botones. Escribir solo el nombre del pueblo también sirve. |
| `/hoy` | Aviso de la noche para su pueblo |
| `/idioma es` / `/idioma qu` | Idioma de los mensajes (sin argumento, botones) |
| `/baja` | Deja de recibir avisos y borra la suscripción |

Dependencias: solo `requests` y `numpy` (Python 3.10 o más). Usa la API HTTP de Telegram directamente.

## 1. Crear el bot (lo hace usted, una sola vez)

1. En Telegram, abra una conversación con **@BotFather** y envíe `/newbot`.
2. Elija el nombre visible (p. ej. `Tamya Willay · Cordillera a 3 km`) y un usuario que termine en `bot`
   (p. ej. `tamya_willay_bot`).
3. BotFather le da un **token** (`123456:ABC…`). Es una clave: no la suba al repo ni la pegue en un chat.
4. Opcional, para que aparezcan los comandos en el menú: a @BotFather, `/setcommands`, elija el bot y pegue:

   ```
   pueblo - Elegir su pueblo y recibir el aviso
   hoy - Aviso de esta noche para su pueblo
   idioma - Cambiar idioma (es / qu)
   baja - Dejar de recibir avisos
   ayuda - Cómo usar el bot
   ```

## 2. Probar sin token

Desde la raíz del repo:

```
python app/bot_telegram/bot.py --mostrar Shilla Carhuaz Recuay Huaraz                 # pronóstico publicado
python app/bot_telegram/bot.py --mostrar Recuay Cátac --pronostico web/public/ejemplo  # datos de ejemplo con helada
python app/bot_telegram/bot.py --escuchar --simular     # escriba /start, /pueblo car, boton:pueblo:Carhuaz, /hoy…
python app/bot_telegram/bot.py --enviar --simular --canal @prueba
python -m unittest discover -s app/bot_telegram/tests -v
```

## 3. Correrlo en su computadora (demo o video)

El token va solo en la variable de entorno `TELEGRAM_TOKEN`; si falta, el bot se detiene con un mensaje claro.

PowerShell:

```
$env:TELEGRAM_TOKEN = "<token de BotFather>"
python app/bot_telegram/bot.py --escuchar
```

Bash: `TELEGRAM_TOKEN="<token>" python app/bot_telegram/bot.py --escuchar`

Mientras la ventana esté abierta, el bot responde. Abra su bot en Telegram, envíe `/start` y luego
`/pueblo Shilla`. Para mandar a mano el aviso de las 5 p. m. a quienes se suscribieron:

```
python app/bot_telegram/bot.py --enviar
```

Para el video, si el pronóstico del día no tiene heladas (en temporada de lluvias es lo común),
puede mostrar los datos de ejemplo de la página, que vienen rotulados «DATOS DE EJEMPLO»:
`--escuchar --pronostico web/public/ejemplo`.

## 4. Envío diario automático (canal público, opcional)

`.github/workflows/telegram-aviso.yml` corre todos los días a las 22:00 UTC (5 p. m. de Perú) y publica el
resumen en un canal. Para activarlo:

1. Cree un canal público en Telegram (p. ej. `@tamya_willay`) y agregue su bot como **administrador**
   con permiso para publicar.
2. En GitHub: *Settings > Secrets and variables > Actions*:
   - pestaña *Secrets*: `TELEGRAM_TOKEN` = el token;
   - pestaña *Variables*: `TELEGRAM_CANAL` = `@tamya_willay`.
3. Pruébelo desde *Actions > Telegram · aviso diario > Run workflow*.

Si falta el secreto o la variable, el flujo termina en verde con un aviso y no envía nada.

## Límites (es un prototipo)

- Las suscripciones viven en un JSON local: solo funcionan donde corre `--escuchar`/`--enviar`. GitHub Actions
  no guarda archivos entre corridas, por eso ahí solo se publica en el canal. Para avisos personales en
  producción haría falta un servidor siempre encendido (o una función con webhook) y una base de datos.
- `--escuchar` atiende un mensaje a la vez; para muchas personas convendría un webhook.
- El aviso es una estimación del modelo para una celda de 3 km alrededor del pueblo: en hondonadas o
  laderas frías puede helar aunque no lo marque. No reemplaza los avisos del SENAMHI.
- El quechua es traducción provisional, sin revisar por hablantes de Huaylas.
- Las fórmulas copian las de la página; `tests/test_aviso.py` compara los resultados con el código TypeScript
  (`tests/referencia/referencia.mjs`, se regenera con `node tests/referencia/referencia.mjs <repo> <carpeta>`).
  Si cambia `web/src/datos/lugares.ts`, hay que copiar el cambio en `aviso.LUGARES` (un test lo avisa).
