# Revisión de la traducción al quechua de Áncash

El catálogo de Quechua I toma como referencia la variedad Huaylas. Contiene 293 entradas, con 67 de certeza alta, 109 media y 117 baja. Se actualizaron 162 entradas, incluidas las que solo recibieron cambios de certeza o de nota. Los textos en español se conservaron íntegros.

La certeza alta corresponde a formas documentadas o formatos inequívocos. La media identifica borradores con respaldo léxico o gramatical. La baja señala una formulación pendiente de validar, incluidas las que usan apoyo provisional en español. La composición en pantalla y en los mensajes reenviados requiere lectura con hablantes de Huaylas.

## Convenciones y fuentes

- Se emplean a, i, u y vocales largas dobles (aa, ii, uu), con distinción entre ch, sh y ts. Las grafías de préstamos, topónimos, siglas y unidades se conservan según su uso. El causativo -tsi- y el locativo -chaw siguen los usos registrados para Áncash–Huailas. [Gramática de Parker](https://repositorio.minedu.gob.pe/handle/20.500.12799/10388) · [Normas de escritura del Minedu](https://repositorio.minedu.gob.pe/handle/20.500.12799/7196)
- Se usan las formas documentadas *tsaki*, *uqu*, *pitsqa*, *waray* y *waraatin*. En nombres, el numeral puede preceder al singular, como en *2 tramo*. [Diccionario de Carranza](https://dokumen.pub/diccionario-quechua-ancashino-castellano-edicion-y-prologo-de-wolf-lustig-9783964565112.html) · [Diccionario escolar del Minedu](https://repositorio.minedu.gob.pe/handle/20.500.12799/10375)
- Las horas críticas usan 24 horas, con *05:00-chaw* para la hora exacta y *yaqa 05:00-chaw* para la aproximada. Los rangos que cruzan medianoche incluyen ambos días. La madrugada del día siguiente indica *Waray*. Las funciones reciben índices relativos. Para reenviar avisos con una fecha de calendario, el consumidor debe aportar la fecha en `{noche}`.
- Los avisos declaran el origen pronosticado, el carácter estimado de la temperatura mínima y la condición de demostración cuando corresponde. En carretera se usa «hielo en la carretera» como apoyo provisional. En montaña se distinguen sensación térmica, viento, horas de luz y estimación frente a medición. Los porcentajes municipales se refieren a superficie agrícola.
- Los valores de datos que se interpolan deben revisarse en el mensaje compuesto, en especial `{tipo}`, `{riesgo}`, `{lista}` y `{ejemplo}`. Las fechas y los textos procedentes del modelo pueden llegar en español según el componente.

## Cambios del catálogo

El símbolo ␣ representa un espacio inicial. La tabla incluye las actualizaciones de certeza o nota con el texto conservado.

| Clave | Quechua antes | Quechua después | Motivo o validación |
|---|---|---|---|
| `html.noscript` | Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikachinanpaq. | Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikatsinanpaq. | Parker: causativo -tsi- para mostrar. |
| `app.error.webgl` | Kay navegadorqa manam 3D hirkakunata rikachiyta puedintsu (WebGL). | Kay navegadorqa manam 3D hirkakunata rikatsiyta puedintsu (WebGL). | Parker: causativo -tsi- para mostrar. |
| `carga.frase.relieve` | Hirkakunapa rasun kayninta leeykaa… | Hirkakunapa rasun kayninta rikaykaa… | Validar rikay para consultar el relieve real y la longitud del progresivo. |
| `carga.frase.afinar` | 3 km-man allichaykaa, wayqu wayqu… | 3 km-man allichaykaa, raqra raqra… | Validar raqra como accidente topográfico y la longitud en la forma progresiva. |
| `carga.frase.listo` | Listunam. Akray imanaw yaykunaykipaq. | Listunam. Akray imanaw yaykunaykipaq. | Validar una instrucción directa para elegir cómo entrar y revisar el valor de finalidad de -naykipaq. |
| `carga.btn.sonido` | Sonidowan yaykuy | Sonidowan yaykuy | Validar que el botón se entienda como entrada con el sonido de la página activado. |
| `carga.btn.silencio` | Upalla yaykuy | Mana sonidoyuq yaykuy | Validar que el botón controle el sonido de la página. |
| `portada.titulo.resalte` | 3 km-chaw. | a 3 km de resolución. | El valor indica la resolución de celda. |
| `portada.bajada` | Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, wayqu wayqu, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, carreterachaw chullunku kanqa o manatsu yachanaykipaq. | Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, raqra raqra, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, y hielo en la carretera kanqa o manatsu yachanaykipaq. | Validar raqra, hielo adherido a la calzada, chaay y las preguntas indirectas de helada, viento y hielo. |
| `portada.btn.elige` | ¿Imapaqtaq kayta munanki? | ¿Imapaqtaq kayta usanki? | Validar el préstamo usay y que la pregunta exprese para qué va a usar la página. |
| `portada.btn.ver` | Imanaw allichakunqanta rikay | Imanaw allichakunqanta rikay | Validar la pregunta indirecta sobre cómo se afina el modelo. |
| `portada.res.frase` | Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk pampa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta. | Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk qichwa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta. | Minedu: qichwa, valle interandino. Validar concordancia y la subordinada sobre cómo se afina el modelo. |
| `portada.res.nota.gfs` | Llapan pachapaq pronóstico (GFS) · huk cuadro ≈ 85 ichik celda | Llapan pachapaq pronóstico (GFS) · huk cuadro ≈ 85 celda de 3 km | El valor indica la resolución de las celdas finas. |
| `portada.ve.ceja` | 02 · Modelo ima rikanqan | 02 · Modelopa rikanqan | Parker: validar la nominalización con -nqa-n para lo que ve el modelo. |
| `portada.ve.bajada` | Cursorta hirkakunapa hananpa apay, maypis puntuta leenaykipaq. Variableta trukay, y rikay imanaw mapa yapay churakunqanta. | Cursorta hirkakunapa hananpa apay, maypis puntuta leenaykipaq. Variableta trukay, y rikay imanaw mapa yapay churakunqanta. | Validar rikay en el sentido de consultar un dato, la finalidad con -na-yki-paq y la pregunta indirecta al cambiar de variable. |
| `portada.ve.grupo.aria` | Mapapa variablin | Mapapa variablen | Minedu: conservar la raíz del préstamo y añadir el sufijo de forma reconocible. |
| `reloj.pausar` | Sayachiy | Sayatsiy | Parker: causativo -tsi-. Validar el verbo para pausar la reproducción. |
| `reloj.reproducirHoras` | {n} horata purichiy | {n} horata puritsiy | Parker: causativo -tsi-. Validar el verbo para reproducir el eje de horas. |
| `reloj.reproducir` | Purichiy | Puritsiy | Parker: causativo -tsi-. Validar el verbo para iniciar la reproducción. |
| `portada.cinta2` | Chakraa · Witsashaq · Aywakushaq · Distritoo · Imanaw rurakun · Huk cordillera, pichqa tapukuy ·  | Chakraa · Witsashaq · Aywakushaq · Mi distrito · Imanaw rurakun · Huk cordillera, pitsqa tapukuy ·  | Carranza: pitsqa, cinco. Validar los rótulos de viaje, distrito y funcionamiento en su contexto. |
| `portada.elige.ceja` | 03 · Huk cordillera, pichqa tapukuy | 03 · Huk cordillera, pitsqa tapukuy | Carranza registra pitsqa y marca pichqa como Q II. |
| `portada.creditos` | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente} | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente} | Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `portada.fuente.ejemplo` | Pronóstico: ejemplo datokuna. | Pronóstico: Datos de ejemplo. | Validar el rótulo que distingue un ejemplo de una salida del modelo. |
| `leyenda.humedad` | HUMEDAD RELATIVA · % | HUMEDAD RELATIVA · % | Validar la comprensión de humedad relativa, distinta de una medida absoluta de humedad. |
| `leyenda.helada` | SHAMUQ PAQASPA QASAN · chakrakuna | SHAMUQ PAQASCHAW QASA · zona agrícola | Parker: locativo temporal -chaw. Validar el rótulo de zona agrícola. |
| `leyenda.helada.blanca` | yuraq (escarcha) | yuraq (escarcha) | Validar el préstamo escarcha en la leyenda. |
| `leyenda.helada.negra` | yana (chaki wayra) | yana (tsaki wayra) | Carranza: tsaki, seco. |
| `vista.chacra.desc` | Kanan paqas qasanqa o manatsu, y puntata imata ruranaykita yachay. | Kanan paqas qasanqa o manatsu, y puntata imata ruranaykita yachay. | Validar la pregunta indirecta sobre si se prevé helada y qué hacer antes. |
| `vista.subir.desc` | Chiri, wayra, y hirkaman witsanapaq mas alli horakuna. | Alaq, wayra, y hirkaman witsanapaq semáforopa mas alli horakuna. | Carranza: alaq, frío. Validar la descripción de la franja más favorable según el semáforo. |
| `vista.viajar.t` | Aywakushaq | Aywakushaq | Validar aywakushaq con el subtítulo de carretera para que se entienda como viaje. |
| `vista.viajar.desc` | Punta Olímpica carreterachaw chullunku. | Punta Olímpica · hielo en la carretera. | Validar el término local para hielo adherido a la calzada. |
| `vista.distrito.t` | Distritoo | Mi distrito | Validar un posesivo de primera persona transparente para distrito en Huaylas. |
| `vista.como.t` | Imanaw rurakun | Imanaw rurakun | Validar que imanaw rurakun pregunte cómo funciona y no cómo se hace. |
| `barra.sello.ejemplo` | Ejemplo datokuna | Datos de ejemplo | Validar el rótulo para datos de demostración. |
| `leyenda.chacra.meta` | Qasa · paqaspa mas chiri kaynin | Qasa · temperatura mínima prevista de la noche | Rótulo para la mínima nocturna prevista. |
| `sem.verde` | Qumir | Qumir | Validar qumir como nombre del nivel verde en Huaylas. |
| `sem.ambar` | Qillu | Qillu (ámbar) | Carranza: qillu, amarillo. Validar el nombre local del nivel ámbar. |
| `leyenda.viajar.meta` | Ñanchaw chullunku kanmanchi | Hielo probable en la carretera · pronóstico | Validar el nombre del hielo adherido a la calzada y la categoría de probabilidad del mapa. |
| `leyenda.viajar.nota` | Carreteraqa yaqallam dibujashqa. Qepanchaw: temperatura. | Carreteraqa yaqallam dibujashqa. Fondo del mapa: temperatura. | Minedu: qipa es la grafía trivocálica. Validar una expresión para la capa de fondo del mapa. |
| `prioridad.Alta` | Hatun | Hatun | Validar hatun como nivel alto en la escala de prioridad municipal. |
| `prioridad.Media` | Chawpi | Chawpi | Validar chawpi como nivel medio en la escala de prioridad municipal. |
| `prioridad.Baja` | Ichik | Ichik | Validar ichik como nivel bajo en la escala de prioridad municipal. |
| `leyenda.distrito.nota` | Columnapa hatun kaynin: chakrakunapita ayka qasanqan. | Columnapa hatun kaynin: proporción de la superficie agrícola con helada prevista. | Validar que la altura de la columna represente proporción de superficie y no cantidad de chacras. |
| `hora.manana` | tutapa {h} hora | {h}:00 | La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.madrugada` | paqas {h} hora | {h}:00 | La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.tarde` | chisi {h} hora | {h}:00 | La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.noche` | paqas {h} hora | {h}:00 | La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.mediodia` | chawpi hunaq | 12:00 | Mediodía en formato de 24 horas. Validar aparte la forma oral. |
| `hora.medianoche` | chawpi paqas | 00:00 | Medianoche en formato de 24 horas. Validar aparte la forma oral. |
| `hora.aLas` | {hora}chaw | {hora}-chaw | Parker: locativo temporal -chaw. Validar el guion junto a horas numéricas. |
| `hora.haciaLas` | yaqa {hora}chaw | yaqa {hora}-chaw | Carranza: yaqa, casi. Parker: -chaw locativo. Validar la grafía con guion. |
| `dia.1` | waraa | waray | Carranza y diccionario escolar del Minedu: waray, mañana. |
| `dia.2` | waraa qepan | waraatin | Carranza: waraatin y warantin, pasado mañana. Validar la variante preferida en Huaylas. |
| `dia.n` | {n} hunaq qepanchaw | {n} hunaq qipanchaw | Minedu: grafía trivocálica. Validar que la construcción indique días hacia adelante. |
| `cuando.dia` | {dia} {aLas} | {dia} {aLas} | Ejemplo: waray 05:00-chaw. |
| `cuando.madrugada` | kanan {aLas} | Waray {aLas} | Carranza y diccionario escolar del Minedu: waray, mañana. El caso corresponde al día siguiente. |
| `hora.etiqueta` | {dia} {hora} | {dia} {hora} | Día explícito con hora en formato de 24 horas. |
| `noche.0` | Kanan tutapa | Kanan tutapalla | Carranza: tutapalla, antes de amanecer. Validar con fecha y hora de la madrugada en curso. |
| `noche.2` | Waraa paqas | Waray paqas | Carranza y Minedu: waray, mañana. Validar la noche referida con una fecha visible. |
| `noche.3` | Waraa qepan paqas | Waraatin paqas | Carranza: waraatin, pasado mañana. Validar la variante local y la noche referida con fecha visible. |
| `noche.corta.0` | Tutapa | Tutapalla | Carranza: tutapalla, antes de amanecer. Validar la forma corta con la fecha visible. |
| `noche.corta.2` | Waraa | Waray | Carranza y Minedu: waray, mañana. |
| `noche.corta.3` | Waraa qepan | Waraatin | Carranza: waraatin, pasado mañana. Validar la variante local. |
| `comunes.ejemplo` | Ejemplo datokunam: kay páginaqa manaraqmi modelopa willakuyninta rikachintsu. | Datos de ejemplo: kay páginaqa manaraqmi modelopa willakuyninta rikatsintsu. | Parker: causativo -tsi-. Validar el rótulo de demostración y que la frase indique que aún no se muestra la salida del modelo. |
| `chacra.titulo.hiela` | {noche} {lugar}chaw qasanqa | {noche} {lugar}chaw qasanqa · según el pronóstico | Parker: futuro de tercera persona. Validar la atribución al pronóstico al leer el titular aislado. |
| `chacra.titulo.nohiela` | {noche} {lugar}chaw manam qasanqatsu | {noche} · {lugar}chaw · no se espera helada según el pronóstico | Validar cómo expresar ausencia de helada prevista sin que el titular suene a garantía. |
| `chacra.tipo.negra` | yana qasa (chaki wayra, escarcha mana rikakuptin) | yana qasa (tsaki wayra, escarcha mana rikakuq) | Carranza: tsaki, seco. Validar la frase para escarcha no visible. |
| `chacra.tipo.blanca` | yuraq qasa (escarchawan) | yuraq qasa (escarchawan) | Validar escarcha y su comprensión como depósito en la helada blanca. |
| `chacra.masfria.esta` | Shamuq {n} horachaw mas chiri paqas. | Shamuq {n} horachaw mas alaq paqas. | Carranza: alaq, frío. |
| `chacra.masfria.otra` | {otra} mas chirim kanqa: {temp} °C. | {otra} mas alaq kanqa · temperatura mínima prevista: {temp} °C. | Carranza: alaq, frío. |
| `chacra.consejo.no` | Manam qasa kanqatsu. Mas chiri kaqqa {temp} °C kanqa, {haciaLas}. | Según el pronóstico, no se espera helada. Temperatura mínima estimada: {temp} °C {haciaLas}. | Validar cómo expresar expectativa negativa y una mínima estimada con hora aproximada. |
| `chacra.consejo.ojo` | Yarpay: | Paqta: | Carranza: paqta como llamada de cuidado. |
| `chacra.consejo.negra` | chaki wayrawanqa escarcha mana rikakuptinpis qasanmi; chakra malograkushqanqa waraantinllam rikakun. | tsaki wayrawanqa escarcha mana rikakuptinpis qasanmi; el daño se nota recién al día siguiente de la helada. | Carranza: tsaki, seco. Validar la explicación completa, la escarcha no visible y el anclaje al día siguiente de la helada. |
| `chacra.consejo.blanca` | Waraaptinqa rapikunapa hananchaw escarcha rikakunqa. | Patsa waraptinqa rapikunapa hananchaw escarcha rikakunqa. | Carranza: patsa waraptin, al amanecer. Validar escarcha y la ubicación del depósito sobre las hojas. |
| `chacra.consejo.riegue` | Chisichaw parquy: huqu allpaqa mas rupayta waqaychan. | Chisichaw parquy: uqu allpaqa mas rupayta waqaychan. | Carranza: parquy y uqu. Validar que chisi indique la tarde y que rupay comunique el calor retenido por el suelo. |
| `chacra.consejo.cubra` | Paqas 9 hora manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay. | 21:00 manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay. | Carranza: qatay, cubrir. Validar almácigos, hortalizas tiernas, la paja local y la expresión del límite horario. |
| `chacra.consejo.animales` | Uña uywakunata qasapita waqaychay. | Uña uywakunata qasapita waqaychay. | Carranza: ashquy, abrigar con manto. Validar cómo pedir que se abrigue o resguarde a los animales tiernos sin imponer una técnica. |
| `chacra.detalle.fuerte` | ␣(sinchi qasa) | ␣(hinchi qasa) | Carranza: hinchi. Validar la intensidad en el aviso reenviado. |
| `chacra.detalle.fuerteTipo` | ␣(sinchi qasa, {tipo}) | ␣(hinchi qasa, {tipo}) | Carranza: hinchi. Validar la intensidad y el orden con el tipo insertado. |
| `chacra.detalle.no` | ␣(mana qasayuq) | ␣(mana qasayuq) | Validar que mana qasayuq se lea como categoría del pronóstico dentro del aviso. |
| `chacra.aviso.titulo` | QASA WILLAKUY · {lugar} | QASA WILLAKUY · {lugar} | Validar que qasa willakuy se entienda como aviso de helada basado en un pronóstico. |
| `chacra.aviso.linea` | {noche}: mas chiri {temp} °C, {haciaLas}{detalle}. | {noche}: temperatura mínima prevista de {temp} °C {haciaLas}{detalle}. | Validar el rótulo de mínima prevista con hora aproximada y detalle de helada insertados. |
| `chacra.aviso.no` | Manam precisotsu chakrakunata waqaychay. | Según el pronóstico, no se espera helada para este lugar y esta noche. | Validar la expectativa y su alcance al reenviar. Se evita una instrucción general de dejar cultivos sin protección. |
| `chacra.aviso.si` | Chisichaw parquy, y paqas 9 hora manaraq chaaptin almácigokunata qatay. | Chisichaw parquy. 21:00 manaraq chaaptin almácigokunata qatay. | Carranza: parquy y qatay. Validar la referencia a la tarde y el término para almácigos. |
| `aviso.pie` | 3 km-man allichashqa pronóstico{ejemplo} | Pronóstico allichashqa · resolución de celda: 3 km{ejemplo} | Validar la lectura de resolución de celda y la marca de demostración insertada. |
| `aviso.pie.ejemplo` | ␣· ejemplo datokuna | ␣· Datos de ejemplo | Validar el rótulo que distingue los datos de demostración al reenviar el aviso. |
| `chacra.cifra` | mas chiri, {haciaLas} | temperatura mínima prevista {haciaLas} | Rótulo para una mínima y su hora aproximada. |
| `etq.fuerte` | Sinchi qasa | Hinchi qasa | Carranza remite de sinchi (Q II) a hinchi. Validar la intensidad que expresa en Huaylas. |
| `etq.helada` | Qasa | Qasa | Carranza: qasa. Validar la lectura del rótulo como categoría pronosticada en pantalla. |
| `etq.no` | Mana qasayuq | Mana qasayuq | Validar la lectura de mana qasayuq como categoría pronosticada. |
| `chacra.barra.nota` | Mas chiri kaptinqa, barraqa mas hatunmi. | Mas alaq kaptinqa, barraqa mas hatunmi. | Carranza: alaq, frío. |
| `chacra.btn.copiar` | WhatsApppaq copiay | WhatsApppaq copiay | Validar si quienes reenvían por WhatsApp entienden copiay como copiar el aviso. |
| `chacra.copiado` | Willakuyqa copiashqanam. WhatsAppman pegay. | Willakuyqa copiashqanam. WhatsAppman pegay. | Validar copiay y pegay con usuarios de WhatsApp. |
| `subir.tramo.mismoDia` | {dia} {ini}pita {fin}yaq | {dia} {ini}–{fin} | Validar la lectura de los límites del rango en formato de 24 horas. |
| `subir.tramo.otroDia` | {diaIni} {ini}pita {diaFin} {fin}yaq | {diaIni} {ini}–{diaFin} {fin} | Ambos extremos llevan día para distinguir el cambio de fecha. Validar el rango en voz alta. |
| `subir.resp.mejor` | Witsanapaq mas alli horakuna: {tramo} | Hunaqpa, semáforopa mas alli horakuna: {tramo} | Validar la franja diurna más favorable según el semáforo. |
| `subir.resp.sin` | {n} horachaw, hunaqpa manam qumir hora kantsu | {n} horachaw, hunaqpa manam qumir tramo kantsu · semáforo | Validar ausencia de franja verde diurna, según el semáforo. |
| `subir.motivo.rojoViento` | wayra, 43 km/h o mas | wayra ≥ 43 km/h | El umbral incluye 43 km/h. |
| `subir.motivo.rojoFrio` | −10 °C-pita mas chiri musyakun | sensación térmica < −10 °C | Validar sensación térmica y la lectura del umbral estricto de rojo. |
| `subir.motivo.ambarViento` | wayra, 29 km/h o mas | wayra ≥ 29 km/h | El umbral incluye 29 km/h. |
| `subir.motivo.ambarFrio` | −5 °C-pita mas chiri musyakun | sensación térmica < −5 °C | Validar sensación térmica y la lectura del umbral estricto de ámbar. |
| `subir.motivo.ok` | chiri y wayra aguantakunmi | sensación térmica y wayra · nivel qumir del semáforo | Validar cómo expresar frío y viento manejables dentro del nivel verde sin implicar seguridad. |
| `subir.menosDura` | Mas pishi chiri hora kanman {cuando} ({sens} °C musyakunqa). | La hora menos dura según el semáforo sería {cuando} (sensación térmica: {sens} °C). | Validar una formulación que incluya frío y viento y conserve el potencial. |
| `subir.corta` | Ichik horakunalla: {largo} qumir. | Ichik horakunalla: {largo} qumir. | Validar que la duración se refiera a la franja verde del semáforo. |
| `subir.otra` | Qatiqnin alli horakuna: {tramo}. | Hunaqpa, semáforopa qatiqnin alli horakuna: {tramo}. | Validar siguiente franja favorable con luz según el semáforo. |
| `subir.noOtra` | Pronósticochaw manam huk qumir horakuna kantsu hunaqpa. | Pronósticochaw hunaqpa manam huk qumir tramo kantsu · semáforo. | Validar ausencia de otra franja verde de día dentro del pronóstico. |
| `subir.cifra` | chiri musyakun {cuando} | sensación térmica {cuando} | Validar el rótulo de sensación térmica con hora. |
| `subir.nota.luz` | Hunaq horakunallam yupakun ({ini}pita {fin}yaq). | Hunaq horakunallam yupakun ({ini}–{fin}). | Validar el rango de horas con luz en formato de 24 horas. |
| `subir.despues.aria` | Huk hora qepata | Huk hora qipata | Minedu: grafía trivocálica de qipa. |
| `subir.nota.noche` | Paqas horakunaqa opacollam rikakun: alli horakunapaq manam yupakuntsu. | Paqas horakunaqa opacollam rikakun: semáforopa alli horakunapaq manam yupakuntsu. | Validar que las horas nocturnas atenuadas queden fuera de las franjas favorables. |
| `subir.altura.nota` | 3 km celdaqa hirkapa waqtanta chawpinchan ({z} m); maymanmi chaanki {alt} m-chaw kan. Cada 1 000 m-chaw 6,5 °C pishiyan, y wayraqa alturawan mas hatunyan: yaqallam yarpashqa. | Promedio de la ladera en una celda de 3 km ({z} m); destino a {alt} m. Cada 1 000 m de ascenso, 6,5 °C menos. Wayraqa alturawan mas hatunyan: estimación. | Validar promedio de la ladera, corrección térmica por cada 1 000 m, viento creciente y carácter estimado. |
| `subir.antes.1` | Kayqa GFS pronósticopita modelopa yarpashqanmi; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum. | Kayqa GFS pronósticopita estimación del modelo; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum. | Validar la diferencia entre estimación del modelo y medición, y leer con la limitación insertada. |
| `subir.antes.1.negrita` | manam tamyata, rasuta, pukutayta ni tormentata willantsu | manam tamyata willantsu (el modelo tampoco predice nieve, nubosidad ni tormentas) | Validar una enumeración que distinga lluvia, nieve, nubosidad y tormentas y se entienda aislada. |
| `subir.antes.2` | Kayqa decidinaykipaq yanapakuyllam. Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy. | Kayqa decidinaykipaq yanapakuyllam (pronóstico complementario). Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy. | Validar que el pronóstico es complementario y que siguen vigentes avisos, guía y normas. |
| `subir.antes.3` | Semáforopa límitenkuna (qillupaq: −5 °C-pita mas chiri musyakuptin o wayra 29 km/h o mas kaptin; pukapaq: −10 °C-pita mas chiri o 43 km/h o mas) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu. | Semáforopa límitenkuna (qillu/ámbar: sensación térmica < −5 °C o wayra ≥ 29 km/h; puka: sensación térmica < −10 °C o wayra ≥ 43 km/h) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu. | Validar la disyunción entre sensación y viento en ambos niveles y el carácter demostrativo de los umbrales. |
| `viajar.perfil.aria` | Ñanpa alturan, chullunku kanman tramokunawan | Carreterapa alturan · tramos con hielo probable | Validar cómo anunciar el perfil y los tramos con hielo adherido probable. |
| `viajar.titulo.uno` | {n} tramochaw chullunku kanmanchi | {n} tramochaw hielo en la carretera kanman · pronóstico | Parker: potencial -man. Validar un término local para hielo adherido a la calzada y la categoría de probabilidad. |
| `viajar.titulo.varios` | {n} tramochaw chullunku kanmanchi | {n} tramochaw hielo en la carretera kanman · pronóstico | Parker: potencial -man. Validar hielo adherido a la calzada y lectura con varios tramos. |
| `viajar.titulo.no` | Ñanchaw chullunku manachi kanqatsu | El modelo no indica hielo probable en la carretera | Validar cómo expresar el resultado negativo del modelo sin implicar que la calzada está libre de hielo. |
| `viajar.sentido.aria` | Maypa aywanki | ¿Chacasman icha Carhuazman? | Parker: -man marca dirección. Los destinos identifican el sentido de marcha. |
| `viajar.meta` | Aywakushaq · yarqunayki {cuando} | Aywakushaq · yarqunayki {cuando} | Validar aywakushaq con la salida sugerida y el contexto de carretera. |
| `viajar.sinHielo` | Chay horachaw, llapan ñanchaw temperaturaqa qasanapaq puntupita mas hanaqmi. | Chay horachaw, temperatura pronosticada > 0 °C en toda la ruta. | Validar que el umbral se lea como temperatura prevista para toda la ruta a esa hora. |
| `viajar.salida` | Puedirqa, {cuando} yarquy: chaychawqa manachi hatun chullunku kanqanatsu. | Puedirqa, {cuando} yarquy: a esa hora sería menor la probabilidad de hielo en la carretera. | Validar el condicional si puede y cómo expresar la disminución de probabilidad a la hora indicada. |
| `viajar.btn.recorrer` | 3D-chaw ñanta puriy | 3D-chaw carreterata puriy | Carranza: naani para camino. Se emplea carretera para la vía vehicular. |
| `viajar.btn.detener` | Puriyta sayachiy | Puriyta sayatsiy | Parker: causativo -tsi-. Validar el verbo para detener el recorrido 3D. |
| `viajar.perfil.titulo` | Ñanpa perfilnin | Carreterapa perfilnin | Carretera distingue la vía vehicular. |
| `viajar.perfil.nota` | {orden}. Llantushqa: chullunku kanman tramokuna. Temperaturataqa ñanpa alturanman allichakun. | {orden}. Llantushqa: tramos con hielo probable en la carretera. Temperaturataqa carreterapa alturanman allichakun. | Validar el término vial, el sombreado y la corrección de temperatura a la altura de la calzada. |
| `distrito.col.pct` | Qasan | Superficie agrícola con helada prevista | Validar un encabezado breve que conserve superficie como denominador. |
| `distrito.col.tmin` | Mas chiri | Temp. mínima | Rótulo para la temperatura mínima. |
| `distrito.com.titulo` | WILLAKUY · {noche} qasa | WILLAKUY · {noche} qasa prevista | Validar el encabezado con fecha de la noche y la indicación de que se trata de un pronóstico. |
| `distrito.com.prio` | Hatun prioridad: {lista}. | Hatun prioridad: {lista}. | Validar hatun prioridad con la lista y los otros niveles de prioridad. |
| `distrito.com.item` | {lugar} (chakrakunapa {pct} %, mas chiri {temp} °C) | {lugar} ({pct} % de la superficie agrícola con helada prevista, temperatura mínima {temp} °C) | Validar porcentaje de superficie, alcance geográfico y temperatura mínima. |
| `distrito.com.ninguno` | manam mayqanpis | manam mayqanpis | Validar una forma breve de ninguno después de Hatun prioridad en el comunicado. |
| `distrito.com.recomienda` | Paqas 6 hora manaraq chaaptin chakrayuqkunata willay. | Se recomienda avisar a los productores 18:00 manaraq chaaptin. | Validar recomendación frente a orden, un término que incluya a todos los productores y el plazo de las 18:00. |
| `distrito.meta` | Distritoo · {n} distrito | Mi distrito · {n} distrito | Validar un posesivo de primera persona para distrito con el número de distritos. |
| `distrito.titulo.ninguno` | Manam ni huk distritopis hatun prioridadwantsu | Manam huk distritopis hatun prioridadwan kantsu. | Parker: negación con mana…-tsu. Validar la frase con la escala de prioridades. |
| `distrito.cifra` | {lugar}pa chakrankunapita qasanmanchi (mas chiri {temp} °C) | de la superficie agrícola de {lugar} con helada prevista (temperatura mínima {temp} °C) | Validar el denominador con el porcentaje que precede al texto y la mínima prevista. |
| `distrito.btn.copiar` | Willakuyta copiay | Willakuyta copiay | Validar copiay como acción de copiar el comunicado. |
| `distrito.copiado` | Willakuyqa copiashqanam. | Willakuyqa copiashqanam. | Validar copiashqa como confirmación de que el comunicado quedó copiado. |
| `como.titulo` | 27 km cuadropita 3 km wayquman | 27 km cuadropita 3 km celdaman | El valor indica el tamaño de celda, no la longitud de una quebrada. |
| `como.contexto` | Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk pampa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin. | Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk qichwa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin. | Minedu: qichwa, valle interandino. Validar la relación entre relieve, entrenamiento y reparto a celdas de 3 km. |
| `como.btn.mantenga` | 27 km rikanaykipaq ñitiykuy | 27 km rikanaykipaq, mantenga presionado. | Parker: finalidad con -na-yki-paq. Validar una instrucción con ñitiy que distinga mantener presionado de un solo toque. |
| `como.nota` | Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakun. | Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakuyan. | Validar la concordancia con los cuadros del GFS y la instrucción que describe qué pasa al soltar la barra. |
| `como.paso3.t` | 3 km mapa yarqun | 3 km celdayuq mapa yarqun | El mapa consta de celdas de 3 km. |
| `como.lim1` | Decidinaykipaq yanapakuyllam; imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy. | Decidinaykipaq yanapakuyllam (pronóstico complementario); imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy. | Validar el carácter complementario frente a los avisos oficiales del SENAMHI. |
| `como.lim2` | 3 km celdaqa hirkapa waqtanta chawpinchan: hirka puntakunachaw y wayqupa ukunchaw alturawan allichakun, yaqallam. | Celda de 3 km: promedio de la ladera. Hirka puntakunachaw y fondos de quebrada se corrige por altura, como estimación. | Validar raqra y fondo de quebrada, promedio de la ladera y ajuste estimado por altura. |
| `como.lim3` | Kanan chaamuq GFS-qa manam yachachinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): pantakuy kanmanmi. | Kanan chaamuq GFS-qa manam yachatsinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): sesgo sistemático kanman. | Parker: causativo -tsi- y potencial -man. Validar sesgo como desviación sistemática y la naturalidad de la frase. |
| `como.lim4` | Kay versiónchaw yupaykunaqa ejemplo datokunam. | Kay versiónchaw yupaykunaqa datos de ejemplo. | Validar cómo indicar que las cifras de esta versión son de demostración. |
| `como.creditos` | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0). | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0). | Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `res.nota.afinado` | Allichashqa · 2 450 celda, 3 km-paq | Allichashqa · 2 450 celda de 3 km | El valor indica la resolución de celda. |
| `lectura.fuera.d` | Modeloqa yaqa 100 × 210 km-tam rikan | Cobertura del modelo: yaqa 100 × 210 km | Validar una expresión para la extensión cubierta por el modelo. |
| `lectura.cerca` | {lugar} kuchunchaw | {lugar} niqchaw | Carranza: niq con locativo para proximidad. Validar con topónimos compuestos. |
| `lectura.minNoche` | PAQAS MAS CHIRI | TEMP. MÍNIMA NOCTURNA | Rótulo para la temperatura mínima de la noche. |
| `resumen.chacra.s` | {lugar}chaw {noche} mas chiri, {hora} | {lugar}chaw {noche} temperatura mínima prevista, {hora} | La mínima corresponde a una estimación nocturna. {noche} llega en minúsculas. |
| `resumen.subir.s` | {dia} {lugar}man witsanapaq alli horakuna qallakun | {dia} {lugar}man witsanapaq hunaqpa semáforopa mas alli horakuna qallakun | Validar inicio de la franja diurna más favorable y su relación con el semáforo. |
| `resumen.subir.sin` | {lugar}chaw {n} horachaw manam qumir horakuna kantsu | {lugar}chaw {n} horachaw hunaqpa manam qumir tramo kantsu · semáforo | Validar ausencia de franja verde durante horas de luz en el lugar y plazo mostrados. |
| `resumen.viajar.s` | Punta Olímpicachaw chullunku kanmanchi {cuando} | Punta Olímpicachaw hielo probable en la carretera {cuando} | Validar el término local para hielo adherido y la referencia al tramo y hora. |
| `marca.huaraz` | pampapa achkinkuna | qichwapa achkinkuna | Minedu: qichwa, valle interandino. Validar achki para las luces del valle. |
| `cursor.leer` | Rikay | Rikay | Validar rikay como instrucción para consultar un valor del mapa. |
| `pin.chacra.sub` | {lugar} · mas chiri | {lugar} · temperatura mínima | Rótulo de mínima en el punto del mapa. |
| `pin.subir.sub` | {alt} m · {sens}° musyakun | {alt} m · sensación térmica {sens}° | Validar el rótulo de sensación térmica en el pin. |
| `pin.ruta` | ñanchaw | carreterachaw | Parker: locativo -chaw. Carretera distingue la vía vehicular. |

## Validación con hablantes de Huaylas

La tabla recoge las 117 entradas de certeza baja y qué debe comprobarse en cada una. Las notas del catálogo también indican validaciones de uso para algunas formas documentadas.

| Clave | Qué validar |
|---|---|
| `carga.frase.relieve` | Validar rikay para consultar el relieve real y la longitud del progresivo. |
| `carga.frase.afinar` | Validar raqra como accidente topográfico y la longitud en la forma progresiva. |
| `carga.frase.listo` | Validar una instrucción directa para elegir cómo entrar y revisar el valor de finalidad de -naykipaq. |
| `portada.bajada` | Validar raqra, hielo adherido a la calzada, chaay y las preguntas indirectas de helada, viento y hielo. |
| `portada.btn.elige` | Validar el préstamo usay y que la pregunta exprese para qué va a usar la página. |
| `portada.btn.ver` | Validar la pregunta indirecta sobre cómo se afina el modelo. |
| `portada.res.frase` | Minedu: qichwa, valle interandino. Validar concordancia y la subordinada sobre cómo se afina el modelo. |
| `portada.ve.ceja` | Parker: validar la nominalización con -nqa-n para lo que ve el modelo. |
| `portada.ve.bajada` | Validar rikay en el sentido de consultar un dato, la finalidad con -na-yki-paq y la pregunta indirecta al cambiar de variable. |
| `reloj.pausar` | Parker: causativo -tsi-. Validar el verbo para pausar la reproducción. |
| `reloj.reproducirHoras` | Parker: causativo -tsi-. Validar el verbo para reproducir el eje de horas. |
| `reloj.reproducir` | Parker: causativo -tsi-. Validar el verbo para iniciar la reproducción. |
| `portada.cinta2` | Carranza: pitsqa, cinco. Validar los rótulos de viaje, distrito y funcionamiento en su contexto. |
| `portada.creditos` | Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `portada.fuente.ejemplo` | Validar el rótulo que distingue un ejemplo de una salida del modelo. |
| `leyenda.humedad` | Validar la comprensión de humedad relativa, distinta de una medida absoluta de humedad. |
| `leyenda.helada.blanca` | Validar el préstamo escarcha en la leyenda. |
| `vista.chacra.desc` | Validar la pregunta indirecta sobre si se prevé helada y qué hacer antes. |
| `vista.subir.desc` | Carranza: alaq, frío. Validar la descripción de la franja más favorable según el semáforo. |
| `vista.viajar.t` | Validar aywakushaq con el subtítulo de carretera para que se entienda como viaje. |
| `vista.viajar.desc` | Validar el término local para hielo adherido a la calzada. |
| `vista.distrito.t` | Validar un posesivo de primera persona transparente para distrito en Huaylas. |
| `vista.como.t` | Validar que imanaw rurakun pregunte cómo funciona y no cómo se hace. |
| `barra.sello.ejemplo` | Validar el rótulo para datos de demostración. |
| `sem.verde` | Validar qumir como nombre del nivel verde en Huaylas. |
| `sem.ambar` | Carranza: qillu, amarillo. Validar el nombre local del nivel ámbar. |
| `leyenda.viajar.meta` | Validar el nombre del hielo adherido a la calzada y la categoría de probabilidad del mapa. |
| `leyenda.viajar.nota` | Minedu: qipa es la grafía trivocálica. Validar una expresión para la capa de fondo del mapa. |
| `prioridad.Alta` | Validar hatun como nivel alto en la escala de prioridad municipal. |
| `prioridad.Media` | Validar chawpi como nivel medio en la escala de prioridad municipal. |
| `prioridad.Baja` | Validar ichik como nivel bajo en la escala de prioridad municipal. |
| `leyenda.distrito.nota` | Validar que la altura de la columna represente proporción de superficie y no cantidad de chacras. |
| `dia.n` | Minedu: grafía trivocálica. Validar que la construcción indique días hacia adelante. |
| `noche.0` | Carranza: tutapalla, antes de amanecer. Validar con fecha y hora de la madrugada en curso. |
| `noche.2` | Carranza y Minedu: waray, mañana. Validar la noche referida con una fecha visible. |
| `noche.3` | Carranza: waraatin, pasado mañana. Validar la variante local y la noche referida con fecha visible. |
| `noche.corta.0` | Carranza: tutapalla, antes de amanecer. Validar la forma corta con la fecha visible. |
| `comunes.ejemplo` | Parker: causativo -tsi-. Validar el rótulo de demostración y que la frase indique que aún no se muestra la salida del modelo. |
| `chacra.titulo.nohiela` | Validar cómo expresar ausencia de helada prevista sin que el titular suene a garantía. |
| `chacra.tipo.negra` | Carranza: tsaki, seco. Validar la frase para escarcha no visible. |
| `chacra.tipo.blanca` | Validar escarcha y su comprensión como depósito en la helada blanca. |
| `chacra.consejo.no` | Validar cómo expresar expectativa negativa y una mínima estimada con hora aproximada. |
| `chacra.consejo.negra` | Carranza: tsaki, seco. Validar la explicación completa, la escarcha no visible y el anclaje al día siguiente de la helada. |
| `chacra.consejo.blanca` | Carranza: patsa waraptin, al amanecer. Validar escarcha y la ubicación del depósito sobre las hojas. |
| `chacra.consejo.riegue` | Carranza: parquy y uqu. Validar que chisi indique la tarde y que rupay comunique el calor retenido por el suelo. |
| `chacra.consejo.cubra` | Carranza: qatay, cubrir. Validar almácigos, hortalizas tiernas, la paja local y la expresión del límite horario. |
| `chacra.consejo.animales` | Carranza: ashquy, abrigar con manto. Validar cómo pedir que se abrigue o resguarde a los animales tiernos sin imponer una técnica. |
| `chacra.detalle.fuerte` | Carranza: hinchi. Validar la intensidad en el aviso reenviado. |
| `chacra.detalle.fuerteTipo` | Carranza: hinchi. Validar la intensidad y el orden con el tipo insertado. |
| `chacra.aviso.titulo` | Validar que qasa willakuy se entienda como aviso de helada basado en un pronóstico. |
| `chacra.aviso.linea` | Validar el rótulo de mínima prevista con hora aproximada y detalle de helada insertados. |
| `chacra.aviso.no` | Validar la expectativa y su alcance al reenviar. Se evita una instrucción general de dejar cultivos sin protección. |
| `chacra.aviso.si` | Carranza: parquy y qatay. Validar la referencia a la tarde y el término para almácigos. |
| `aviso.pie.ejemplo` | Validar el rótulo que distingue los datos de demostración al reenviar el aviso. |
| `etq.fuerte` | Carranza remite de sinchi (Q II) a hinchi. Validar la intensidad que expresa en Huaylas. |
| `chacra.btn.copiar` | Validar si quienes reenvían por WhatsApp entienden copiay como copiar el aviso. |
| `chacra.copiado` | Validar copiay y pegay con usuarios de WhatsApp. |
| `subir.resp.mejor` | Validar la franja diurna más favorable según el semáforo. |
| `subir.resp.sin` | Validar ausencia de franja verde diurna, según el semáforo. |
| `subir.motivo.rojoFrio` | Validar sensación térmica y la lectura del umbral estricto de rojo. |
| `subir.motivo.ambarFrio` | Validar sensación térmica y la lectura del umbral estricto de ámbar. |
| `subir.motivo.ok` | Validar cómo expresar frío y viento manejables dentro del nivel verde sin implicar seguridad. |
| `subir.menosDura` | Validar una formulación que incluya frío y viento y conserve el potencial. |
| `subir.corta` | Validar que la duración se refiera a la franja verde del semáforo. |
| `subir.otra` | Validar siguiente franja favorable con luz según el semáforo. |
| `subir.noOtra` | Validar ausencia de otra franja verde de día dentro del pronóstico. |
| `subir.cifra` | Validar el rótulo de sensación térmica con hora. |
| `subir.nota.noche` | Validar que las horas nocturnas atenuadas queden fuera de las franjas favorables. |
| `subir.altura.nota` | Validar promedio de la ladera, corrección térmica por cada 1 000 m, viento creciente y carácter estimado. |
| `subir.antes.1` | Validar la diferencia entre estimación del modelo y medición, y leer con la limitación insertada. |
| `subir.antes.1.negrita` | Validar una enumeración que distinga lluvia, nieve, nubosidad y tormentas y se entienda aislada. |
| `subir.antes.2` | Validar que el pronóstico es complementario y que siguen vigentes avisos, guía y normas. |
| `subir.antes.3` | Validar la disyunción entre sensación y viento en ambos niveles y el carácter demostrativo de los umbrales. |
| `viajar.perfil.aria` | Validar cómo anunciar el perfil y los tramos con hielo adherido probable. |
| `viajar.titulo.uno` | Parker: potencial -man. Validar un término local para hielo adherido a la calzada y la categoría de probabilidad. |
| `viajar.titulo.varios` | Parker: potencial -man. Validar hielo adherido a la calzada y lectura con varios tramos. |
| `viajar.titulo.no` | Validar cómo expresar el resultado negativo del modelo sin implicar que la calzada está libre de hielo. |
| `viajar.meta` | Validar aywakushaq con la salida sugerida y el contexto de carretera. |
| `viajar.sinHielo` | Validar que el umbral se lea como temperatura prevista para toda la ruta a esa hora. |
| `viajar.salida` | Validar el condicional si puede y cómo expresar la disminución de probabilidad a la hora indicada. |
| `viajar.btn.detener` | Parker: causativo -tsi-. Validar el verbo para detener el recorrido 3D. |
| `viajar.perfil.nota` | Validar el término vial, el sombreado y la corrección de temperatura a la altura de la calzada. |
| `distrito.col.pct` | Validar un encabezado breve que conserve superficie como denominador. |
| `distrito.com.titulo` | Validar el encabezado con fecha de la noche y la indicación de que se trata de un pronóstico. |
| `distrito.com.prio` | Validar hatun prioridad con la lista y los otros niveles de prioridad. |
| `distrito.com.item` | Validar porcentaje de superficie, alcance geográfico y temperatura mínima. |
| `distrito.com.ninguno` | Validar una forma breve de ninguno después de Hatun prioridad en el comunicado. |
| `distrito.com.recomienda` | Validar recomendación frente a orden, un término que incluya a todos los productores y el plazo de las 18:00. |
| `distrito.meta` | Validar un posesivo de primera persona para distrito con el número de distritos. |
| `distrito.cifra` | Validar el denominador con el porcentaje que precede al texto y la mínima prevista. |
| `distrito.btn.copiar` | Validar copiay como acción de copiar el comunicado. |
| `distrito.copiado` | Validar copiashqa como confirmación de que el comunicado quedó copiado. |
| `como.contexto` | Minedu: qichwa, valle interandino. Validar la relación entre relieve, entrenamiento y reparto a celdas de 3 km. |
| `como.btn.mantenga` | Parker: finalidad con -na-yki-paq. Validar una instrucción con ñitiy que distinga mantener presionado de un solo toque. |
| `como.nota` | Validar la concordancia con los cuadros del GFS y la instrucción que describe qué pasa al soltar la barra. |
| `como.lim1` | Validar el carácter complementario frente a los avisos oficiales del SENAMHI. |
| `como.lim2` | Validar raqra y fondo de quebrada, promedio de la ladera y ajuste estimado por altura. |
| `como.lim3` | Parker: causativo -tsi- y potencial -man. Validar sesgo como desviación sistemática y la naturalidad de la frase. |
| `como.lim4` | Validar cómo indicar que las cifras de esta versión son de demostración. |
| `como.creditos` | Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `lectura.fuera.d` | Validar una expresión para la extensión cubierta por el modelo. |
| `lectura.cerca` | Carranza: niq con locativo para proximidad. Validar con topónimos compuestos. |
| `resumen.subir.s` | Validar inicio de la franja diurna más favorable y su relación con el semáforo. |
| `resumen.subir.sin` | Validar ausencia de franja verde durante horas de luz en el lugar y plazo mostrados. |
| `resumen.viajar.s` | Validar el término local para hielo adherido y la referencia al tramo y hora. |
| `marca.huaraz` | Minedu: qichwa, valle interandino. Validar achki para las luces del valle. |
| `cursor.leer` | Validar rikay como instrucción para consultar un valor del mapa. |
| `pin.subir.sub` | Validar el rótulo de sensación térmica en el pin. |
| `vistas.riel.aria` | Confirmar en contexto el sentido de «Vistas». |
| `leyenda.subir.meta` | Confirmar en contexto el sentido de «Semáforo sobre el 0 °C». El sentido del español es ambiguo; revisar junto con el equipo. |
| `subir.largo.varios` | Confirmar en contexto el sentido de «{n} horas seguidas». |
| `subir.dato.iso` | Confirmar en contexto el sentido de «0 °C a». Rótulo corto seguido de «{alt} m». |
| `distrito.tabla.extra` | Confirmar en contexto el sentido de «clic para ir». |
| `como.paso1.p` | Confirmar en contexto el sentido de «GFS de Open-Meteo: {filas} × {cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora.». |
| `como.paso2.p` | Confirmar en contexto el sentido de «Una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda.». Términos técnicos sin equivalente: se dejan en español. |
| `res.nota.afinando` | Confirmar en contexto el sentido de «Afinando… onda desde el Huascarán». «mastarikuy» = extenderse. |
| `cursor.explorar` | Confirmar en contexto el sentido de «Explorar». |

## Catálogo completo

| Clave | Español | Quechua (Áncash) | Certeza | Origen y nota |
|---|---|---|---|---|
| `html.titulo` | Cordillera a 3 km | Cordillera a 3 km | alta | index.html:8 — Nombre de la página: se deja igual. |
| `html.descripcion` | Pronóstico del tiempo afinado a 3 km para la Cordillera Blanca: heladas, montaña, carretera y distritos. | Cordillera Blancapaq 3 km-man allichashqa pronóstico: qasakuna, hirka, carretera y distritokuna. | media | index.html:7 |
| `html.noscript` | Esta página necesita JavaScript para mostrar el relieve y el pronóstico. | Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikatsinanpaq. | media | index.html:13 — Parker: causativo -tsi- para mostrar. |
| `app.error.webgl` | Este navegador no puede mostrar el relieve 3D (WebGL). | Kay navegadorqa manam 3D hirkakunata rikatsiyta puedintsu (WebGL). | media | App.tsx:75 — Parker: causativo -tsi- para mostrar. |
| `app.error.carga` | No se pudo cargar la página: {msg} | Manam páginata kichayta puedirqantsu: {msg} | media | App.tsx:75 |
| `app.lienzo.aria` | Relieve 3D de la Cordillera Blanca con imagen satelital y capas del pronóstico | Cordillera Blancapa 3D hirkankuna, satélite fotowan y pronósticopa capankunawan | media | App.tsx:84 |
| `carga.aria` | Cargando | Cargaykan | media | ui/Carga.tsx:63 — Préstamo «cargay» + progresivo -yka-. |
| `carga.frase.relieve` | Leyendo el relieve real… | Hirkakunapa rasun kayninta rikaykaa… | baja | ui/Carga.tsx:5 — Validar rikay para consultar el relieve real y la longitud del progresivo. |
| `carga.frase.satelite` | Pegando la imagen satelital… | Satélite fotota churaykaa… | media | ui/Carga.tsx:5 — Se usa «churay» (poner) en vez de «pegar». |
| `carga.frase.gfs` | Abriendo el pronóstico global de 27 km… | Llapan pachapaq 27 km pronósticota kichaykaa… | media | ui/Carga.tsx:5 — «llapan pachapaq» = «para todo el mundo» como equivalente de «global». |
| `carga.frase.afinar` | Afinando a 3 km, quebrada por quebrada… | 3 km-man allichaykaa, raqra raqra… | baja | ui/Carga.tsx:5 — Validar raqra como accidente topográfico y la longitud en la forma progresiva. |
| `carga.frase.listo` | Listo. Elija cómo entrar. | Listunam. Akray imanaw yaykunaykipaq. | baja | ui/Carga.tsx:5 — Validar una instrucción directa para elegir cómo entrar y revisar el valor de finalidad de -naykipaq. |
| `carga.btn.sonido` | Entrar con sonido | Sonidowan yaykuy | media | ui/Carga.tsx:69 — Validar que el botón se entienda como entrada con el sonido de la página activado. |
| `carga.btn.silencio` | Entrar en silencio | Mana sonidoyuq yaykuy | media | ui/Carga.tsx:70 — Validar que el botón controle el sonido de la página. |
| `portada.ceja` | Cordillera Blanca · Callejón de Huaylas · Áncash | Cordillera Blanca · Callejón de Huaylas · Áncash | alta | ui/Portada.tsx:39 — Solo nombres propios. |
| `portada.titulo` | La cordillera, | Cordilleraqa, | media | ui/Portada.tsx:40 — Primera parte del título (componente Partido). |
| `portada.titulo.resalte` | a 3 km. | a 3 km de resolución. | media | ui/Portada.tsx:40 — El valor indica la resolución de celda. |
| `portada.bajada` | El pronóstico global llega en cuadros de 27 km. Nuestro modelo lo afina a 3 km, quebrada por quebrada, para saber si hiela en su chacra, si hay viento en la cumbre o hielo en la carretera. | Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, raqra raqra, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, y hielo en la carretera kanqa o manatsu yachanaykipaq. | baja | ui/Portada.tsx:41 — Validar raqra, hielo adherido a la calzada, chaay y las preguntas indirectas de helada, viento y hielo. |
| `portada.btn.elige` | ¿Para qué lo va a usar? | ¿Imapaqtaq kayta usanki? | baja | ui/Portada.tsx:43, ui/Portada.tsx:89 — Validar el préstamo usay y que la pregunta exprese para qué va a usar la página. |
| `portada.btn.ver` | Ver cómo se afina | Imanaw allichakunqanta rikay | baja | ui/Portada.tsx:44 — Validar la pregunta indirecta sobre cómo se afina el modelo. |
| `portada.baje` | Baje | Uraykuy | alta | ui/Portada.tsx:47 |
| `portada.cinta1` | GFS 27 km → 3 km · Temperatura · Humedad · Viento U/V · 48 horas · Hora de Perú · Heladas · Montaña · Carretera · Distritos ·  | GFS 27 km → 3 km · Temperatura · Humedad · Wayra U/V · 48 hora · Perú hora · Qasakuna · Hirka · Carretera · Distritokuna ·  | media | ui/Portada.tsx:50 — Tras número no se pone plural (-kuna) en quechua. |
| `portada.res.ceja` | 01 · Del cuadro grueso al relieve | 01 · Hatun cuadropita hirkakunaman | media | ui/Portada.tsx:55 |
| `portada.res.frase` | Así ve la cordillera un pronóstico global: bloques de 27 km donde un valle y un nevado comparten el mismo número. Los bloques son los puntos reales del GFS que entran al modelo. Siga bajando y mire cómo se afina desde el Huascarán. | Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk qichwa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta. | baja | ui/Portada.tsx:57 — Minedu: qichwa, valle interandino. Validar concordancia y la subordinada sobre cómo se afina el modelo. |
| `portada.res.nota.gfs` | Pronóstico global (GFS) · cada cuadro ≈ 85 celdas finas | Llapan pachapaq pronóstico (GFS) · huk cuadro ≈ 85 celda de 3 km | media | ui/Portada.tsx:59, escena.ts:190 — El valor indica la resolución de las celdas finas. |
| `portada.ve.ceja` | 02 · Lo que ve el modelo | 02 · Modelopa rikanqan | baja | ui/Portada.tsx:66 — Parker: validar la nominalización con -nqa-n para lo que ve el modelo. |
| `portada.ve.titulo` | Cada hora, cuatro mapas. | Hora hora, chusku mapa. | alta | ui/Portada.tsx:67 — «chusku» = 4 (Áncash; sur: tawa). |
| `portada.ve.bajada` | Pase el cursor por el relieve para leer cualquier punto. Cambie de variable y mire cómo se reconfigura el mapa. | Cursorta hirkakunapa hananpa apay, maypis puntuta leenaykipaq. Variableta trukay, y rikay imanaw mapa yapay churakunqanta. | baja | ui/Portada.tsx:68 — Validar rikay en el sentido de consultar un dato, la finalidad con -na-yki-paq y la pregunta indirecta al cambiar de variable. |
| `portada.ve.grupo.aria` | Variable del mapa | Mapapa variablen | media | ui/Portada.tsx:69 — Minedu: conservar la raíz del préstamo y añadir el sufijo de forma reconocible. |
| `var.temperatura` | Temperatura | Temperatura | alta | ui/Portada.tsx:70, ui/vistas/Subir.tsx:69 — Préstamo de uso común. |
| `var.humedad` | Humedad | Humedad | alta | ui/Portada.tsx:70 — Préstamo técnico. |
| `var.viento` | Viento | Wayra | alta | ui/Portada.tsx:70, ui/vistas/Subir.tsx:70 |
| `var.heladas` | Heladas | Qasakuna | alta | ui/Portada.tsx:70 |
| `reloj.pausar` | Pausar | Sayatsiy | baja | ui/Portada.tsx:76, ui/Vistas.tsx:59 — Parker: causativo -tsi-. Validar el verbo para pausar la reproducción. |
| `reloj.reproducirHoras` | Reproducir las {n} horas | {n} horata puritsiy | baja | ui/Portada.tsx:76 — Parker: causativo -tsi-. Validar el verbo para reproducir el eje de horas. |
| `reloj.reproducir` | Reproducir | Puritsiy | baja | ui/Vistas.tsx:59 — Parker: causativo -tsi-. Validar el verbo para iniciar la reproducción. |
| `reloj.aria` | Hora del pronóstico | Pronósticopa horan | media | ui/Portada.tsx:77, ui/Vistas.tsx:62 |
| `portada.cinta2` | Mi chacra · Voy a subir · Voy a viajar · Mi distrito · Cómo funciona · Una cordillera, cinco preguntas ·  | Chakraa · Witsashaq · Aywakushaq · Mi distrito · Imanaw rurakun · Huk cordillera, pitsqa tapukuy ·  | baja | ui/Portada.tsx:84 — Carranza: pitsqa, cinco. Validar los rótulos de viaje, distrito y funcionamiento en su contexto. |
| `portada.elige.ceja` | 03 · Una cordillera, cinco preguntas | 03 · Huk cordillera, pitsqa tapukuy | alta | ui/Portada.tsx:88 — Carranza registra pitsqa y marca pichqa como Q II. |
| `cursor.abrir` | Abrir | Kichay | alta | ui/Portada.tsx:95 |
| `portada.creditos` | Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. {fuente} | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente} | baja | ui/Portada.tsx:106 — Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `portada.fuente.ejemplo` | Pronóstico: datos de ejemplo. | Pronóstico: Datos de ejemplo. | baja | ui/Portada.tsx:33 — Validar el rótulo que distingue un ejemplo de una salida del modelo. |
| `portada.fuente.real` | Pronóstico: GFS de Open-Meteo afinado con el modelo del equipo ({modelo}). | Pronóstico: Open-Meteo-pa GFS, equipopa modelonwan allichashqa ({modelo}). | media | ui/Portada.tsx:33 — {modelo} viene de los datos (en español). |
| `leyenda.temp` | TEMPERATURA · °C | TEMPERATURA · °C | alta | ui/Portada.tsx:8 |
| `leyenda.humedad` | HUMEDAD RELATIVA · % | HUMEDAD RELATIVA · % | baja | ui/Portada.tsx:9 — Validar la comprensión de humedad relativa, distinta de una medida absoluta de humedad. |
| `leyenda.viento` | VIENTO · km/h · las líneas siguen U/V | WAYRA · km/h · rayakunaqa U/V-ta qatiyan | media | ui/Portada.tsx:10 |
| `leyenda.helada` | HELADA EN LA PRÓXIMA NOCHE · zona agrícola | SHAMUQ PAQASCHAW QASA · zona agrícola | media | ui/Portada.tsx:11 — Parker: locativo temporal -chaw. Validar el rótulo de zona agrícola. |
| `leyenda.helada.blanca` | blanca (escarcha) | yuraq (escarcha) | baja | ui/Portada.tsx:11 — Validar el préstamo escarcha en la leyenda. |
| `leyenda.helada.negra` | negra (aire seco) | yana (tsaki wayra) | media | ui/Portada.tsx:11 — Carranza: tsaki, seco. |
| `vista.chacra.t` | Mi chacra | Chakraa | alta | ui/Iconos.tsx:17 — Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico. |
| `vista.chacra.sub` | heladas | qasakuna | alta | ui/Iconos.tsx:17 |
| `vista.chacra.desc` | Saber si hiela esta noche y qué hacer antes. | Kanan paqas qasanqa o manatsu, y puntata imata ruranaykita yachay. | baja | ui/Iconos.tsx:17 — Validar la pregunta indirecta sobre si se prevé helada y qué hacer antes. |
| `vista.subir.t` | Voy a subir | Witsashaq | media | ui/Iconos.tsx:18 — «witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico. |
| `vista.subir.sub` | montaña | hirka | alta | ui/Iconos.tsx:18 |
| `vista.subir.desc` | Frío, viento y la mejor ventana en la montaña. | Alaq, wayra, y hirkaman witsanapaq semáforopa mas alli horakuna. | baja | ui/Iconos.tsx:18 — Carranza: alaq, frío. Validar la descripción de la franja más favorable según el semáforo. |
| `vista.viajar.t` | Voy a viajar | Aywakushaq | baja | ui/Iconos.tsx:19 — Validar aywakushaq con el subtítulo de carretera para que se entienda como viaje. |
| `vista.viajar.sub` | carretera | carretera | alta | ui/Iconos.tsx:19 — Préstamo. |
| `vista.viajar.desc` | Hielo en la carretera por Punta Olímpica. | Punta Olímpica · hielo en la carretera. | baja | ui/Iconos.tsx:19 — Validar el término local para hielo adherido a la calzada. |
| `vista.distrito.t` | Mi distrito | Mi distrito | baja | ui/Iconos.tsx:20 — Validar un posesivo de primera persona transparente para distrito en Huaylas. |
| `vista.distrito.sub` | municipio | municipio | alta | ui/Iconos.tsx:20 |
| `vista.distrito.desc` | Qué sectores priorizar esta noche. | Kanan paqas ima sectorkunata puntata rikana. | media | ui/Iconos.tsx:20 |
| `vista.como.t` | Cómo funciona | Imanaw rurakun | baja | ui/Iconos.tsx:21, ui/vistas/Como.tsx:12 — Validar que imanaw rurakun pregunte cómo funciona y no cómo se hace. |
| `vista.como.sub` | método | método | media | ui/Iconos.tsx:21 |
| `vista.como.desc` | Del pronóstico global a 3 km, para curiosos y jurado. | Llapan pachapaq pronósticopita 3 km-man, yachakuqkunapaq y juradopaq. | media | ui/Iconos.tsx:21 |
| `barra.marca` | Cordillera a 3 km | Cordillera a 3 km | alta | ui/Barra.tsx:30 — Nombre de la página. |
| `barra.nav.aria` | Secciones | Rakikuna | media | ui/Barra.tsx:31 |
| `barra.inicio` | Inicio | Qallay | media | ui/Barra.tsx:32 — «qallay» = empezar. |
| `barra.sonido` | Sonido | Sonido | alta | ui/Barra.tsx:39, ui/Barra.tsx:40 — Préstamo. |
| `barra.sello.ejemplo` | Datos de ejemplo | Datos de ejemplo | baja | ui/Barra.tsx:25 — Validar el rótulo para datos de demostración. |
| `barra.sello.real` | Pronóstico · {fecha} | Pronóstico · {fecha} | alta | ui/Barra.tsx:26 — {fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español. |
| `vistas.riel.aria` | Vistas | Rikanakuna | baja | ui/Vistas.tsx:78 |
| `vistas.girar` | Girar | Muyuchiy | alta | ui/Vistas.tsx:88 |
| `vistas.volver` | Volver al lugar | Kaqninman kutiy | media | ui/Vistas.tsx:89 |
| `leyenda.chacra.meta` | Helada · mínima de la noche | Qasa · temperatura mínima prevista de la noche | media | ui/Vistas.tsx:24 — Rótulo para la mínima nocturna prevista. |
| `leyenda.chacra.blanca` | Blanca | Yuraq | alta | ui/Vistas.tsx:24 |
| `leyenda.chacra.negra` | Negra | Yana | alta | ui/Vistas.tsx:24 |
| `leyenda.chacra.cerca0` | Cerca de 0 °C | Yaqa 0 °C | media | ui/Vistas.tsx:24 — «yaqa» = casi. |
| `leyenda.chacra.nota` | Solo zona agrícola y poblada (bajo 4 300 m). | Chakrakunalla y markakunalla (4 300 m-pita uraypa). | media | ui/Vistas.tsx:24 |
| `leyenda.subir.meta` | Semáforo sobre el 0 °C | 0 °C-pa hananchaw semáforo | baja | ui/Vistas.tsx:25 — El sentido del español es ambiguo; revisar junto con el equipo. |
| `sem.verde` | Verde | Qumir | baja | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 — Validar qumir como nombre del nivel verde en Huaylas. |
| `sem.ambar` | Ámbar | Qillu (ámbar) | baja | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 — Carranza: qillu, amarillo. Validar el nombre local del nivel ámbar. |
| `sem.rojo` | Rojo | Puka | alta | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 |
| `leyenda.subir.nota` | Las líneas finas son el viento del modelo. | Ñañu rayakunaqa modelopa wayranmi. | media | ui/Vistas.tsx:25 |
| `leyenda.viajar.meta` | Hielo probable en la vía | Hielo probable en la carretera · pronóstico | baja | ui/Vistas.tsx:26 — Validar el nombre del hielo adherido a la calzada y la categoría de probabilidad del mapa. |
| `leyenda.riesgo.bajo` | Bajo | Ichik | media | ui/Vistas.tsx:26 |
| `leyenda.riesgo.medio` | Medio | Chawpi | media | ui/Vistas.tsx:26 |
| `leyenda.riesgo.alto` | Alto | Hatun | media | ui/Vistas.tsx:26 |
| `leyenda.viajar.nota` | Trazo aproximado de la carretera. Fondo: temperatura. | Carreteraqa yaqallam dibujashqa. Fondo del mapa: temperatura. | baja | ui/Vistas.tsx:26 — Minedu: qipa es la grafía trivocálica. Validar una expresión para la capa de fondo del mapa. |
| `leyenda.distrito.meta` | Prioridad por distrito | Distrito distritopa prioridadnin | media | ui/Vistas.tsx:27 |
| `prioridad.Alta` | Alta | Hatun | baja | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 — Validar hatun como nivel alto en la escala de prioridad municipal. |
| `prioridad.Media` | Media | Chawpi | baja | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 — Validar chawpi como nivel medio en la escala de prioridad municipal. |
| `prioridad.Baja` | Baja | Ichik | baja | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 — Validar ichik como nivel bajo en la escala de prioridad municipal. |
| `leyenda.distrito.nota` | Altura de la columna: parte de la zona agrícola que hiela. | Columnapa hatun kaynin: proporción de la superficie agrícola con helada prevista. | baja | ui/Vistas.tsx:27 — Validar que la altura de la columna represente proporción de superficie y no cantidad de chacras. |
| `mapa.aria` | Vista del mapa | Mapata imanaw rikay | media | ui/Vistas.tsx:42 |
| `mapa.satelital.t` | Satelital | Satélite | alta | ui/Vistas.tsx:33 |
| `mapa.satelital.d` | Solo la imagen satelital, sin la capa de datos | Satélite fotolla, datokunapa capan mana kaptin | media | ui/Vistas.tsx:33 |
| `mapa.mixta.t` | Mixta | Chaqrushqa | media | ui/Vistas.tsx:34 — «chaqruy» = mezclar. |
| `mapa.mixta.d` | Imagen satelital con la capa de datos encima | Satélite foto, hananchaw datokunapa capanwan | media | ui/Vistas.tsx:34 |
| `mapa.datos.t` | Datos | Datokuna | alta | ui/Vistas.tsx:35 |
| `mapa.datos.d` | Solo la capa de datos sobre el relieve en gris | Datokunapa capanlla, uqi hirkakunapa hananchaw | media | ui/Vistas.tsx:35 — «uqi» = gris. |
| `hora.manana` | {h} a. m. | {h}:00 | alta | ui/texto.ts:17 — La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.madrugada` | {h} a. m. | {h}:00 | alta | ui/texto.ts:17 — La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.tarde` | {h} p. m. | {h}:00 | alta | ui/texto.ts:17 — La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.noche` | {h} p. m. | {h}:00 | alta | ui/texto.ts:17 — La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral. |
| `hora.mediodia` | 12 m. | 12:00 | alta | ui/texto.ts:17 — Mediodía en formato de 24 horas. Validar aparte la forma oral. |
| `hora.medianoche` | 12 a. m. | 00:00 | alta | ui/texto.ts:17, ui/vistas/Chacra.tsx:66 — Medianoche en formato de 24 horas. Validar aparte la forma oral. |
| `hora.aLas` | a las {hora} | {hora}-chaw | media | ui/texto.ts:31 — Parker: locativo temporal -chaw. Validar el guion junto a horas numéricas. |
| `hora.haciaLas` | hacia las {hora} | yaqa {hora}-chaw | media | ui/vistas/Chacra.tsx:23, ui/vistas/Chacra.tsx:35, ui/vistas/Chacra.tsx:50 — Carranza: yaqa, casi. Parker: -chaw locativo. Validar la grafía con guion. |
| `dia.0` | hoy | kanan | alta | ui/texto.ts:20 |
| `dia.1` | mañana | waray | alta | ui/texto.ts:20 — Carranza y diccionario escolar del Minedu: waray, mañana. |
| `dia.2` | pasado mañana | waraatin | media | ui/texto.ts:20 — Carranza: waraatin y warantin, pasado mañana. Validar la variante preferida en Huaylas. |
| `dia.n` | en {n} días | {n} hunaq qipanchaw | baja | ui/texto.ts:21 — Minedu: grafía trivocálica. Validar que la construcción indique días hacia adelante. |
| `cuando.dia` | {dia} {aLas} | {dia} {aLas} | media | ui/texto.ts:31, ui/texto.ts:33 — Ejemplo: waray 05:00-chaw. |
| `cuando.madrugada` | esta madrugada {aLas} | Waray {aLas} | media | ui/texto.ts:32 — Carranza y diccionario escolar del Minedu: waray, mañana. El caso corresponde al día siguiente. |
| `hora.etiqueta` | {dia} {hora} | {dia} {hora} | alta | ui/texto.ts:58 — Día explícito con hora en formato de 24 horas. |
| `noche.0` | Esta madrugada | Kanan tutapalla | baja | datos/modelo.ts:89 — Carranza: tutapalla, antes de amanecer. Validar con fecha y hora de la madrugada en curso. |
| `noche.1` | Esta noche | Kanan paqas | alta | datos/modelo.ts:89, ui/vistas/Chacra.tsx:12 |
| `noche.2` | Mañana en la noche | Waray paqas | baja | datos/modelo.ts:89 — Carranza y Minedu: waray, mañana. Validar la noche referida con una fecha visible. |
| `noche.3` | Pasado mañana en la noche | Waraatin paqas | baja | datos/modelo.ts:89 — Carranza: waraatin, pasado mañana. Validar la variante local y la noche referida con fecha visible. |
| `noche.corta.0` | Madrugada | Tutapalla | baja | datos/modelo.ts:90 — Carranza: tutapalla, antes de amanecer. Validar la forma corta con la fecha visible. |
| `noche.corta.1` | Esta noche | Kanan paqas | alta | datos/modelo.ts:90 |
| `noche.corta.2` | Mañana | Waray | alta | datos/modelo.ts:90 — Carranza y Minedu: waray, mañana. |
| `noche.corta.3` | Pasado mañana | Waraatin | media | datos/modelo.ts:90 — Carranza: waraatin, pasado mañana. Validar la variante local. |
| `comunes.noche.aria` | Noche | Paqas | alta | ui/vistas/comunes.tsx:10 |
| `comunes.ejemplo` | Datos de ejemplo: la página todavía no muestra la salida del modelo. | Datos de ejemplo: kay páginaqa manaraqmi modelopa willakuyninta rikatsintsu. | baja | ui/vistas/comunes.tsx:40 — Parker: causativo -tsi-. Validar el rótulo de demostración y que la frase indique que aún no se muestra la salida del modelo. |
| `chacra.titulo.hiela` | {noche} hiela en {lugar} | {noche} {lugar}chaw qasanqa · según el pronóstico | media | ui/vistas/Chacra.tsx:13 — Parker: futuro de tercera persona. Validar la atribución al pronóstico al leer el titular aislado. |
| `chacra.titulo.nohiela` | {noche} no hiela en {lugar} | {noche} · {lugar}chaw · no se espera helada según el pronóstico | baja | ui/vistas/Chacra.tsx:13 — Validar cómo expresar ausencia de helada prevista sin que el titular suene a garantía. |
| `chacra.tipo.negra` | negra (aire seco, sin escarcha visible) | yana qasa (tsaki wayra, escarcha mana rikakuq) | baja | ui/vistas/Chacra.tsx:14 — Carranza: tsaki, seco. Validar la frase para escarcha no visible. |
| `chacra.tipo.blanca` | blanca (con escarcha) | yuraq qasa (escarchawan) | baja | ui/vistas/Chacra.tsx:14 — Validar escarcha y su comprensión como depósito en la helada blanca. |
| `chacra.masfria.esta` | La noche más fría de las próximas {n} h. | Shamuq {n} horachaw mas alaq paqas. | media | ui/vistas/Chacra.tsx:16 — Carranza: alaq, frío. |
| `chacra.masfria.otra` | {otra} será más fría: {temp} °C. | {otra} mas alaq kanqa · temperatura mínima prevista: {temp} °C. | media | ui/vistas/Chacra.tsx:16 — Carranza: alaq, frío. |
| `chacra.consejo.no` | No se espera helada. La mínima sería de {temp} °C {haciaLas}. | Según el pronóstico, no se espera helada. Temperatura mínima estimada: {temp} °C {haciaLas}. | baja | ui/vistas/Chacra.tsx:23 — Validar cómo expresar expectativa negativa y una mínima estimada con hora aproximada. |
| `chacra.consejo.ojo` | Ojo: | Paqta: | media | ui/vistas/Chacra.tsx:27 — Carranza: paqta como llamada de cuidado. |
| `chacra.consejo.negra` | con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente. | tsaki wayrawanqa escarcha mana rikakuptinpis qasanmi; el daño se nota recién al día siguiente de la helada. | baja | ui/vistas/Chacra.tsx:27 — Carranza: tsaki, seco. Validar la explicación completa, la escarcha no visible y el anclaje al día siguiente de la helada. |
| `chacra.consejo.blanca` | Al amanecer habrá escarcha visible sobre las hojas. | Patsa waraptinqa rapikunapa hananchaw escarcha rikakunqa. | baja | ui/vistas/Chacra.tsx:28 — Carranza: patsa waraptin, al amanecer. Validar escarcha y la ubicación del depósito sobre las hojas. |
| `chacra.consejo.riegue` | Riegue en la tarde: el suelo húmedo guarda más calor. | Chisichaw parquy: uqu allpaqa mas rupayta waqaychan. | baja | ui/vistas/Chacra.tsx:29 — Carranza: parquy y uqu. Validar que chisi indique la tarde y que rupay comunique el calor retenido por el suelo. |
| `chacra.consejo.cubra` | Cubra almácigos y hortalizas tiernas con paja o plástico antes de las 9 p. m. | 21:00 manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay. | baja | ui/vistas/Chacra.tsx:30 — Carranza: qatay, cubrir. Validar almácigos, hortalizas tiernas, la paja local y la expresión del límite horario. |
| `chacra.consejo.animales` | Abrigue a los animales tiernos. | Uña uywakunata qasapita waqaychay. | baja | ui/vistas/Chacra.tsx:31 — Carranza: ashquy, abrigar con manto. Validar cómo pedir que se abrigue o resguarde a los animales tiernos sin imponer una técnica. |
| `chacra.detalle.fuerte` | ␣(helada fuerte) | ␣(hinchi qasa) | baja | ui/vistas/Chacra.tsx:34 — Carranza: hinchi. Validar la intensidad en el aviso reenviado. |
| `chacra.detalle.fuerteTipo` | ␣(helada fuerte, {tipo}) | ␣(hinchi qasa, {tipo}) | baja | ui/vistas/Chacra.tsx:34 — Carranza: hinchi. Validar la intensidad y el orden con el tipo insertado. |
| `chacra.detalle.helada` | ␣(helada) | ␣(qasa) | alta | ui/vistas/Chacra.tsx:34 |
| `chacra.detalle.heladaTipo` | ␣(helada {tipo}) | ␣({tipo} qasa) | media | ui/vistas/Chacra.tsx:34 — En qu el adjetivo va antes del nombre. |
| `chacra.detalle.no` | ␣(sin helada) | ␣(mana qasayuq) | media | ui/vistas/Chacra.tsx:34 — Validar que mana qasayuq se lea como categoría del pronóstico dentro del aviso. |
| `tipo.negra` | negra | yana | alta | ui/vistas/Chacra.tsx:34 — Valor de datos TipoHelada (modelo.ts:14). |
| `tipo.blanca` | blanca | yuraq | alta | ui/vistas/Chacra.tsx:34 |
| `chacra.aviso.titulo` | AVISO DE HELADA · {lugar} | QASA WILLAKUY · {lugar} | baja | ui/vistas/Chacra.tsx:35 — Validar que qasa willakuy se entienda como aviso de helada basado en un pronóstico. |
| `chacra.aviso.linea` | {noche}: mínima de {temp} °C {haciaLas}{detalle}. | {noche}: temperatura mínima prevista de {temp} °C {haciaLas}{detalle}. | baja | ui/vistas/Chacra.tsx:35 — Validar el rótulo de mínima prevista con hora aproximada y detalle de helada insertados. |
| `chacra.aviso.no` | No hace falta proteger los cultivos. | Según el pronóstico, no se espera helada para este lugar y esta noche. | baja | ui/vistas/Chacra.tsx:36 — Validar la expectativa y su alcance al reenviar. Se evita una instrucción general de dejar cultivos sin protección. |
| `chacra.aviso.si` | Riegue en la tarde y cubra almácigos antes de las 9 p. m. | Chisichaw parquy. 21:00 manaraq chaaptin almácigokunata qatay. | baja | ui/vistas/Chacra.tsx:36 — Carranza: parquy y qatay. Validar la referencia a la tarde y el término para almácigos. |
| `aviso.pie` | Pronóstico afinado a 3 km{ejemplo} | Pronóstico allichashqa · resolución de celda: 3 km{ejemplo} | media | ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 — Validar la lectura de resolución de celda y la marca de demostración insertada. |
| `aviso.pie.ejemplo` | ␣· datos de ejemplo | ␣· Datos de ejemplo | baja | ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 — Validar el rótulo que distingue los datos de demostración al reenviar el aviso. |
| `chacra.pueblo.aria` | Pueblo | Marka | alta | ui/vistas/Chacra.tsx:43 |
| `chacra.meta` | Mi chacra · {alt} m | Chakraa · {alt} m | alta | ui/vistas/Chacra.tsx:48 |
| `chacra.cifra` | mínima {haciaLas} | temperatura mínima prevista {haciaLas} | media | ui/vistas/Chacra.tsx:50 — Rótulo para una mínima y su hora aproximada. |
| `etq.fuerte` | Helada fuerte | Hinchi qasa | baja | ui/vistas/Chacra.tsx:52 — Carranza remite de sinchi (Q II) a hinchi. Validar la intensidad que expresa en Huaylas. |
| `etq.helada` | Helada | Qasa | alta | ui/vistas/Chacra.tsx:52 — Carranza: qasa. Validar la lectura del rótulo como categoría pronosticada en pantalla. |
| `etq.no` | Sin helada | Mana qasayuq | media | ui/vistas/Chacra.tsx:52 — Validar la lectura de mana qasayuq como categoría pronosticada. |
| `chacra.horaxhora` | Hora por hora | Hora hora | media | ui/vistas/Chacra.tsx:58 |
| `chacra.barra.tip` | {hora} · {temp} °C | {hora} · {temp} °C | alta | ui/vistas/Chacra.tsx:63 |
| `chacra.barra.nota` | La barra es más alta cuanto más frío hace. | Mas alaq kaptinqa, barraqa mas hatunmi. | media | ui/vistas/Chacra.tsx:67 — Carranza: alaq, frío. |
| `chacra.quehacer` | Qué hacer | Imata rurana | media | ui/vistas/Chacra.tsx:69 |
| `chacra.aviso.tarjeta` | Aviso para el grupo | Grupopaq willakuy | media | ui/vistas/Chacra.tsx:70 |
| `chacra.btn.copiar` | Copiar para WhatsApp | WhatsApppaq copiay | baja | ui/vistas/Chacra.tsx:72 — Validar si quienes reenvían por WhatsApp entienden copiay como copiar el aviso. |
| `chacra.copiado` | Aviso copiado. Péguelo en WhatsApp. | Willakuyqa copiashqanam. WhatsAppman pegay. | baja | ui/vistas/Chacra.tsx:72 — Validar copiay y pegay con usuarios de WhatsApp. |
| `subir.perfil.aria` | Temperatura con la altura hasta {lugar} | {lugar}yaq alturawan temperatura | media | ui/vistas/Subir.tsx:19 |
| `subir.perfil.iso` | 0 °C a {alt} m | 0 °C {alt} m-chaw | media | ui/vistas/Subir.tsx:25 |
| `subir.perfil.lugar` | {lugar} · {temp} °C | {lugar} · {temp} °C | alta | ui/vistas/Subir.tsx:28 |
| `subir.tramo.mismoDia` | {dia} de {ini} a {fin} | {dia} {ini}–{fin} | media | ui/vistas/Subir.tsx:41 — Validar la lectura de los límites del rango en formato de 24 horas. |
| `subir.tramo.otroDia` | de {diaIni} {ini} a {diaFin} {fin} | {diaIni} {ini}–{diaFin} {fin} | media | ui/vistas/Subir.tsx:42 — Ambos extremos llevan día para distinguir el cambio de fecha. Validar el rango en voz alta. |
| `subir.resp.mejor` | Mejor ventana de día: {tramo} | Hunaqpa, semáforopa mas alli horakuna: {tramo} | baja | ui/vistas/Subir.tsx:44 — Validar la franja diurna más favorable según el semáforo. |
| `subir.resp.sin` | Sin ventana verde de día en {n} h | {n} horachaw, hunaqpa manam qumir tramo kantsu · semáforo | baja | ui/vistas/Subir.tsx:44 — Validar ausencia de franja verde diurna, según el semáforo. |
| `subir.motivo.rojoViento` | viento desde 43 km/h | wayra ≥ 43 km/h | media | ui/vistas/Subir.tsx:46 — El umbral incluye 43 km/h. |
| `subir.motivo.rojoFrio` | sensación bajo −10 °C | sensación térmica < −10 °C | baja | ui/vistas/Subir.tsx:46 — Validar sensación térmica y la lectura del umbral estricto de rojo. |
| `subir.motivo.ambarViento` | viento desde 29 km/h | wayra ≥ 29 km/h | media | ui/vistas/Subir.tsx:46 — El umbral incluye 29 km/h. |
| `subir.motivo.ambarFrio` | sensación bajo −5 °C | sensación térmica < −5 °C | baja | ui/vistas/Subir.tsx:46 — Validar sensación térmica y la lectura del umbral estricto de ámbar. |
| `subir.motivo.ok` | frío y viento manejables | sensación térmica y wayra · nivel qumir del semáforo | baja | ui/vistas/Subir.tsx:46 — Validar cómo expresar frío y viento manejables dentro del nivel verde sin implicar seguridad. |
| `subir.destino.aria` | Destino | Maymanmi witsanki | media | ui/vistas/Subir.tsx:52 |
| `subir.meta` | Voy a subir · {alt} m | Witsashaq · {alt} m | media | ui/vistas/Subir.tsx:56 |
| `subir.menosDura` | La hora menos dura sería {cuando} (sensación de {sens} °C). | La hora menos dura según el semáforo sería {cuando} (sensación térmica: {sens} °C). | baja | ui/vistas/Subir.tsx:58 — Validar una formulación que incluya frío y viento y conserve el potencial. |
| `subir.corta` | Ventana corta: solo {largo} en verde. | Ichik horakunalla: {largo} qumir. | baja | ui/vistas/Subir.tsx:60 — Validar que la duración se refiera a la franja verde del semáforo. |
| `subir.largo.uno` | 1 hora | huk horalla | media | ui/vistas/Subir.tsx:60 |
| `subir.largo.varios` | {n} horas seguidas | {n} hora qatiqlla | baja | ui/vistas/Subir.tsx:60 |
| `subir.otra` | La siguiente ventana de día es {tramo}. | Hunaqpa, semáforopa qatiqnin alli horakuna: {tramo}. | baja | ui/vistas/Subir.tsx:61 — Validar siguiente franja favorable con luz según el semáforo. |
| `subir.noOtra` | No hay otra ventana verde de día en el pronóstico. | Pronósticochaw hunaqpa manam huk qumir tramo kantsu · semáforo. | baja | ui/vistas/Subir.tsx:61 — Validar ausencia de otra franja verde de día dentro del pronóstico. |
| `subir.cifra` | sensación térmica {cuando} | sensación térmica {cuando} | baja | ui/vistas/Subir.tsx:63 — Validar el rótulo de sensación térmica con hora. |
| `subir.dato.iso` | 0 °C a | 0 °C altura | baja | ui/vistas/Subir.tsx:71 — Rótulo corto seguido de «{alt} m». |
| `subir.nota.luz` | Solo se consideran las horas de luz ({ini} a {fin}). | Hunaq horakunallam yupakun ({ini}–{fin}). | media | ui/vistas/Subir.tsx:73 — Validar el rango de horas con luz en formato de 24 horas. |
| `subir.semaforo.titulo` | Semáforo de {n} h | {n} horapa semáforon | media | ui/vistas/Subir.tsx:76 |
| `subir.antes.aria` | Una hora antes | Huk hora puntata | media | ui/vistas/Subir.tsx:78 |
| `subir.despues.aria` | Una hora después | Huk hora qipata | media | ui/vistas/Subir.tsx:79 — Minedu: grafía trivocálica de qipa. |
| `subir.tira.noche` | ␣· noche | ␣· paqas | alta | ui/vistas/Subir.tsx:84 |
| `subir.nota.noche` | Las horas de noche se muestran atenuadas: no cuentan para la ventana. | Paqas horakunaqa opacollam rikakun: semáforopa alli horakunapaq manam yupakuntsu. | baja | ui/vistas/Subir.tsx:88 — Validar que las horas nocturnas atenuadas queden fuera de las franjas favorables. |
| `subir.altura.titulo` | Temperatura con la altura | Alturawan temperatura | media | ui/vistas/Subir.tsx:90 |
| `subir.altura.nota` | La celda de 3 km promedia la ladera ({z} m); el destino está a {alt} m. Se corrige con 6,5 °C menos por cada 1 000 m y el viento crece con la altura: es una estimación. | Promedio de la ladera en una celda de 3 km ({z} m); destino a {alt} m. Cada 1 000 m de ascenso, 6,5 °C menos. Wayraqa alturawan mas hatunyan: estimación. | baja | ui/vistas/Subir.tsx:92 — Validar promedio de la ladera, corrección térmica por cada 1 000 m, viento creciente y carácter estimado. |
| `subir.antes.titulo` | Antes de salir | Manaraq yarquptiki | media | ui/vistas/Subir.tsx:94 — «yarquy» = salir (Áncash). |
| `subir.antes.1` | Estimación del modelo a partir del pronóstico global GFS; no es una medición. El modelo solo calcula temperatura, humedad y viento: {negrita}, y de noviembre a abril es temporada de lluvias en la cordillera. | Kayqa GFS pronósticopita estimación del modelo; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum. | baja | ui/vistas/Subir.tsx:96 — Validar la diferencia entre estimación del modelo y medición, y leer con la limitación insertada. |
| `subir.antes.1.negrita` | no predice lluvia, nieve, nubosidad ni tormentas | manam tamyata willantsu (el modelo tampoco predice nieve, nubosidad ni tormentas) | baja | ui/vistas/Subir.tsx:96 — Validar una enumeración que distinga lluvia, nieve, nubosidad y tormentas y se entienda aislada. |
| `subir.antes.2` | Es un apoyo para decidir, no reemplaza los avisos oficiales (SENAMHI), a un guía de montaña ni las normas del Parque Nacional Huascarán. | Kayqa decidinaykipaq yanapakuyllam (pronóstico complementario). Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy. | baja | ui/vistas/Subir.tsx:99 — Validar que el pronóstico es complementario y que siguen vigentes avisos, guía y normas. |
| `subir.antes.3` | Los umbrales del semáforo (sensación bajo −5 °C o viento desde 29 km/h para ámbar; bajo −10 °C o desde 43 km/h para rojo) son criterios del equipo para esta demostración, no un estándar oficial. | Semáforopa límitenkuna (qillu/ámbar: sensación térmica < −5 °C o wayra ≥ 29 km/h; puka: sensación térmica < −10 °C o wayra ≥ 43 km/h) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu. | baja | ui/vistas/Subir.tsx:102 — Validar la disyunción entre sensación y viento en ambos niveles y el carácter demostrativo de los umbrales. |
| `viajar.perfil.aria` | Perfil de altura de la ruta con los tramos de hielo probable | Carreterapa alturan · tramos con hielo probable | baja | ui/vistas/Viajar.tsx:15 — Validar cómo anunciar el perfil y los tramos con hielo adherido probable. |
| `viajar.perfil.tunel` | Túnel 4 735 m | Túnel 4 735 m | alta | ui/vistas/Viajar.tsx:26 |
| `viajar.titulo.uno` | Hielo probable en {n} tramo | {n} tramochaw hielo en la carretera kanman · pronóstico | baja | ui/vistas/Viajar.tsx:39 — Parker: potencial -man. Validar un término local para hielo adherido a la calzada y la categoría de probabilidad. |
| `viajar.titulo.varios` | Hielo probable en {n} tramos | {n} tramochaw hielo en la carretera kanman · pronóstico | baja | ui/vistas/Viajar.tsx:39 — Parker: potencial -man. Validar hielo adherido a la calzada y lectura con varios tramos. |
| `viajar.titulo.no` | Ruta sin hielo probable | El modelo no indica hielo probable en la carretera | baja | ui/vistas/Viajar.tsx:39 — Validar cómo expresar el resultado negativo del modelo sin implicar que la calzada está libre de hielo. |
| `viajar.orden.ida` | Carhuaz → Shilla → túnel → Chacas | Carhuaz → Shilla → túnel → Chacas | alta | ui/vistas/Viajar.tsx:41 |
| `viajar.orden.vuelta` | Chacas → túnel → Shilla → Carhuaz | Chacas → túnel → Shilla → Carhuaz | alta | ui/vistas/Viajar.tsx:41 |
| `viajar.sentido.aria` | Sentido | ¿Chacasman icha Carhuazman? | media | ui/vistas/Viajar.tsx:46 — Parker: -man marca dirección. Los destinos identifican el sentido de marcha. |
| `viajar.ida` | Ida a Chacas | Chacasman aywakuy | media | ui/vistas/Viajar.tsx:47 |
| `viajar.vuelta` | Vuelta a Carhuaz | Carhuazman kutikuy | media | ui/vistas/Viajar.tsx:48 |
| `viajar.meta` | Voy a viajar · salida {cuando} | Aywakushaq · yarqunayki {cuando} | baja | ui/vistas/Viajar.tsx:51 — Validar aywakushaq con la salida sugerida y el contexto de carretera. |
| `viajar.cifra` | en el túnel Punta Olímpica (4 735 m) | Punta Olímpica túnelchaw (4 735 m) | alta | ui/vistas/Viajar.tsx:53 |
| `viajar.mas` | y {n} más (ver el perfil) | y {n} mas (perfilta rikay) | media | ui/vistas/Viajar.tsx:57 |
| `viajar.sinHielo` | Temperatura sobre el punto de hielo en toda la ruta a esa hora. | Chay horachaw, temperatura pronosticada > 0 °C en toda la ruta. | baja | ui/vistas/Viajar.tsx:59 — Validar que el umbral se lea como temperatura prevista para toda la ruta a esa hora. |
| `viajar.salida` | Si puede, salga {cuando}: ya no habría hielo probable alto. | Puedirqa, {cuando} yarquy: a esa hora sería menor la probabilidad de hielo en la carretera. | baja | ui/vistas/Viajar.tsx:60 — Validar el condicional si puede y cómo expresar la disminución de probabilidad a la hora indicada. |
| `viajar.btn.recorrer` | Recorrer la ruta en 3D | 3D-chaw carreterata puriy | media | ui/vistas/Viajar.tsx:61 — Carranza: naani para camino. Se emplea carretera para la vía vehicular. |
| `viajar.btn.detener` | Detener el recorrido | Puriyta sayatsiy | baja | ui/vistas/Viajar.tsx:61 — Parker: causativo -tsi-. Validar el verbo para detener el recorrido 3D. |
| `viajar.perfil.titulo` | Perfil de la ruta | Carreterapa perfilnin | media | ui/vistas/Viajar.tsx:64 — Carretera distingue la vía vehicular. |
| `viajar.perfil.nota` | {orden}. Sombreado: tramos con hielo probable. La temperatura se corrige a la altura de la vía. | {orden}. Llantushqa: tramos con hielo probable en la carretera. Temperaturataqa carreterapa alturanman allichakun. | baja | ui/vistas/Viajar.tsx:66 — Validar el término vial, el sombreado y la corrección de temperatura a la altura de la calzada. |
| `viajar.tramoXtramo` | Tramo por tramo | Tramo tramo | media | ui/vistas/Viajar.tsx:70 |
| `viajar.tramo.lugar` | {hito} · {alt} m | {hito} · {alt} m | alta | ui/vistas/Viajar.tsx:73 |
| `viajar.tramo.valor` | {temp} °C · {riesgo} | {temp} °C · {riesgo} | alta | ui/vistas/Viajar.tsx:74 |
| `riesgo.bajo` | bajo | ichik | media | ui/vistas/Viajar.tsx:74 — Valor de datos Riesgo (modelo.ts:13). |
| `riesgo.medio` | medio | chawpi | media | ui/vistas/Viajar.tsx:74 |
| `riesgo.alto` | alto | hatun | media | ui/vistas/Viajar.tsx:74 |
| `distrito.col.n` | Distrito | Distrito | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.col.pct` | Hiela | Superficie agrícola con helada prevista | baja | ui/vistas/Distrito.tsx:6 — Validar un encabezado breve que conserve superficie como denominador. |
| `distrito.col.tmin` | Mín. | Temp. mínima | media | ui/vistas/Distrito.tsx:6 — Rótulo para la temperatura mínima. |
| `distrito.col.area` | km² | km² | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.col.prio` | Prioridad | Prioridad | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.com.titulo` | COMUNICADO · Helada {noche} | WILLAKUY · {noche} qasa prevista | baja | ui/vistas/Distrito.tsx:14 — Validar el encabezado con fecha de la noche y la indicación de que se trata de un pronóstico. |
| `distrito.com.prio` | Prioridad alta: {lista}. | Hatun prioridad: {lista}. | baja | ui/vistas/Distrito.tsx:14 — Validar hatun prioridad con la lista y los otros niveles de prioridad. |
| `distrito.com.item` | {lugar} ({pct} % de la zona agrícola, mín. {temp} °C) | {lugar} ({pct} % de la superficie agrícola con helada prevista, temperatura mínima {temp} °C) | baja | ui/vistas/Distrito.tsx:14 — Validar porcentaje de superficie, alcance geográfico y temperatura mínima. |
| `distrito.com.ninguno` | ninguno | manam mayqanpis | baja | ui/vistas/Distrito.tsx:14 — Validar una forma breve de ninguno después de Hatun prioridad en el comunicado. |
| `distrito.com.recomienda` | Se recomienda avisar a los productores antes de las 6 p. m. | Se recomienda avisar a los productores 18:00 manaraq chaaptin. | baja | ui/vistas/Distrito.tsx:15 — Validar recomendación frente a orden, un término que incluya a todos los productores y el plazo de las 18:00. |
| `distrito.meta` | Mi distrito · {n} distritos | Mi distrito · {n} distrito | baja | ui/vistas/Distrito.tsx:20 — Validar un posesivo de primera persona para distrito con el número de distritos. |
| `distrito.titulo.uno` | {n} distrito con prioridad alta | {n} distrito hatun prioridadwan | media | ui/vistas/Distrito.tsx:21 |
| `distrito.titulo.varios` | {n} distritos con prioridad alta | {n} distrito hatun prioridadwan | media | ui/vistas/Distrito.tsx:21 |
| `distrito.titulo.ninguno` | Sin distritos en prioridad alta | Manam huk distritopis hatun prioridadwan kantsu. | media | ui/vistas/Distrito.tsx:21 — Parker: negación con mana…-tsu. Validar la frase con la escala de prioridades. |
| `distrito.cifra` | de la zona agrícola de {lugar} helaría (mín. {temp} °C) | de la superficie agrícola de {lugar} con helada prevista (temperatura mínima {temp} °C) | baja | ui/vistas/Distrito.tsx:22 — Validar el denominador con el porcentaje que precede al texto y la mínima prevista. |
| `distrito.tabla.titulo` | Distritos | Distritokuna | alta | ui/vistas/Distrito.tsx:25 |
| `distrito.tabla.extra` | clic para ir | clic ruray aywanaykipaq | baja | ui/vistas/Distrito.tsx:25 |
| `distrito.com.tarjeta` | Comunicado listo | Willakuy listum | media | ui/vistas/Distrito.tsx:45 |
| `distrito.btn.copiar` | Copiar comunicado | Willakuyta copiay | baja | ui/vistas/Distrito.tsx:47 — Validar copiay como acción de copiar el comunicado. |
| `distrito.copiado` | Comunicado copiado. | Willakuyqa copiashqanam. | baja | ui/vistas/Distrito.tsx:47 — Validar copiashqa como confirmación de que el comunicado quedó copiado. |
| `como.titulo` | Del cuadro de 27 km a la quebrada de 3 km | 27 km cuadropita 3 km celdaman | media | ui/vistas/Como.tsx:13 — El valor indica el tamaño de celda, no la longitud de una quebrada. |
| `como.contexto` | El pronóstico global (GFS) ve la Cordillera Blanca en una cuadrícula gruesa: un valle y un nevado comparten el mismo número. El modelo aprendió de simulaciones de alta resolución (WRF) cómo cambia el tiempo con el relieve y lo reparte en celdas de 3 km. | Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk qichwa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin. | baja | ui/vistas/Como.tsx:14 — Minedu: qichwa, valle interandino. Validar la relación entre relieve, entrenamiento y reparto a celdas de 3 km. |
| `como.btn.viendo` | Viendo 27 km · suelte para afinar | 27 km rikaykanki · allichanapaq kachariy | media | ui/vistas/Como.tsx:18 |
| `como.btn.mantenga` | Mantenga presionado para ver 27 km | 27 km rikanaykipaq, mantenga presionado. | baja | ui/vistas/Como.tsx:18 — Parker: finalidad con -na-yki-paq. Validar una instrucción con ñitiy que distinga mantener presionado de un solo toque. |
| `como.nota` | También con la barra espaciadora. Los cuadros son los puntos reales del GFS de cada hora; al soltar, el relieve se afina desde el Huascarán. | Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakuyan. | baja | ui/vistas/Como.tsx:20 — Validar la concordancia con los cuadros del GFS y la instrucción que describe qué pasa al soltar la barra. |
| `como.pasos` | Tres pasos | Kima paso | media | ui/vistas/Como.tsx:22 — «kima» = 3 (Áncash; sur: kimsa). |
| `como.paso1.t` | Entra el pronóstico global | Llapan pachapaq pronóstico yaykun | media | ui/vistas/Como.tsx:24 |
| `como.paso1.p` | GFS de Open-Meteo: {filas} × {cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora. | Open-Meteo-pa GFS: {filas} × {cols} puntu, 0,25° 0,25° (yaqa 27 km), temperaturawan, humedadwan y wayrawan, hora hora. | baja | ui/vistas/Como.tsx:24 |
| `como.paso2.t` | Se afina con el relieve | Hirkakunawan allichakun | media | ui/vistas/Como.tsx:25 |
| `como.paso2.p` | Una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda. | Huk red neuronal y huk ajuste lineal, chaqrushqa, hirkakunata, horata y puntan horakunata usayan, celda celdata allichanapaq. | baja | ui/vistas/Como.tsx:25 — Términos técnicos sin equivalente: se dejan en español. |
| `como.paso3.t` | Sale el mapa de 3 km | 3 km celdayuq mapa yarqun | media | ui/vistas/Como.tsx:26 — El mapa consta de celdas de 3 km. |
| `como.paso3.p` | {filas} × {cols} celdas ({total}) con temperatura, humedad y viento U/V para las próximas {n} h, en hora de Perú. | {filas} × {cols} celda ({total}), temperaturawan, humedadwan y wayrawan U/V, shamuq {n} horapaq, Perú horachaw. | media | ui/vistas/Como.tsx:26 |
| `como.este` | Este pronóstico | Kay pronóstico | alta | ui/vistas/Como.tsx:29 |
| `como.modelo` | Modelo: {modelo}. | Modelo: {modelo}. | alta | ui/vistas/Como.tsx:31 |
| `como.entrada` | Entrada: {origen}. | Yaykuq: {origen}. | media | ui/vistas/Como.tsx:32 — {origen} y meta.avisos (línea 34) vienen de los datos, en español. |
| `como.generado` | Generado: {fecha} (hora de Perú). | Rurashqa: {fecha} (Perú hora). | media | ui/vistas/Como.tsx:33 |
| `como.limites` | Límites | Límitenkuna | media | ui/vistas/Como.tsx:37 |
| `como.lim1` | Es un apoyo para decidir; no reemplaza los avisos oficiales del SENAMHI. | Decidinaykipaq yanapakuyllam (pronóstico complementario); imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy. | baja | ui/vistas/Como.tsx:39 — Validar el carácter complementario frente a los avisos oficiales del SENAMHI. |
| `como.lim2` | Una celda de 3 km promedia la ladera: en cumbres y fondos de quebrada se corrige por altura, como estimación. | Celda de 3 km: promedio de la ladera. Hirka puntakunachaw y fondos de quebrada se corrige por altura, como estimación. | baja | ui/vistas/Como.tsx:40 — Validar raqra y fondo de quebrada, promedio de la ladera y ajuste estimado por altura. |
| `como.lim3` | El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo. | Kanan chaamuq GFS-qa manam yachatsinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): sesgo sistemático kanman. | baja | ui/vistas/Como.tsx:41 — Parker: causativo -tsi- y potencial -man. Validar sesgo como desviación sistemática y la naturalidad de la frase. |
| `como.lim4` | En esta versión los números son datos de ejemplo. | Kay versiónchaw yupaykunaqa datos de ejemplo. | baja | ui/vistas/Como.tsx:42 — Validar cómo indicar que las cifras de esta versión son de demostración. |
| `como.creditos` | Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. Pronóstico global: Open-Meteo (CC BY 4.0). | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0). | baja | ui/vistas/Como.tsx:44 — Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias. |
| `res.nota.afinado` | Afinado · 2 450 celdas de 3 km | Allichashqa · 2 450 celda de 3 km | media | escena.ts:190 — El valor indica la resolución de celda. |
| `res.nota.afinando` | Afinando… onda desde el Huascarán | Allichaykan… Huascaránpita mastarikan | baja | escena.ts:190 — «mastarikuy» = extenderse. |
| `lectura.fuera.t` | Fuera del dominio | Modelopa hawanchaw | media | escena.ts:258 |
| `lectura.fuera.d` | El modelo cubre unos 100 × 210 km | Cobertura del modelo: yaqa 100 × 210 km | baja | escena.ts:258 — Validar una expresión para la extensión cubierta por el modelo. |
| `lectura.cerca` | Cerca de {lugar} | {lugar} niqchaw | baja | escena.ts:261 — Carranza: niq con locativo para proximidad. Validar con topónimos compuestos. |
| `lectura.celda` | Celda {f} · {c} | Celda {f} · {c} | alta | escena.ts:261 |
| `lectura.altura` | ALTURA | ALTURA | alta | escena.ts:262 |
| `lectura.temp` | TEMP. | TEMP. | alta | escena.ts:262 |
| `lectura.humedad` | HUMEDAD | HUMEDAD | alta | escena.ts:262 |
| `lectura.viento` | VIENTO | WAYRA | alta | escena.ts:263 |
| `lectura.minNoche` | MÍN. NOCHE | TEMP. MÍNIMA NOCTURNA | media | escena.ts:263 — Rótulo para la temperatura mínima de la noche. |
| `resumen.chacra.s` | mínima en {lugar} {noche}, {hora} | {lugar}chaw {noche} temperatura mínima prevista, {hora} | media | escena.ts:272 — La mínima corresponde a una estimación nocturna. {noche} llega en minúsculas. |
| `resumen.subir.s` | empieza la mejor ventana de día para subir a la {lugar}, {dia} | {dia} {lugar}man witsanapaq hunaqpa semáforopa mas alli horakuna qallakun | baja | escena.ts:274 — Validar inicio de la franja diurna más favorable y su relación con el semáforo. |
| `resumen.subir.sin` | sin ventana verde de día en {n} h en la {lugar} | {lugar}chaw {n} horachaw hunaqpa manam qumir tramo kantsu · semáforo | baja | escena.ts:274 — Validar ausencia de franja verde durante horas de luz en el lugar y plazo mostrados. |
| `resumen.viajar.b.uno` | {n} tramo | {n} tramo | alta | escena.ts:276 |
| `resumen.viajar.b.varios` | {n} tramos | {n} tramo | alta | escena.ts:276 |
| `resumen.viajar.s` | con hielo probable {cuando} por Punta Olímpica | Punta Olímpicachaw hielo probable en la carretera {cuando} | baja | escena.ts:276 — Validar el término local para hielo adherido y la referencia al tramo y hora. |
| `resumen.distrito.s.uno` | distrito con prioridad alta en la próxima noche | distrito hatun prioridadwan shamuq paqaschaw | media | escena.ts:278 |
| `resumen.distrito.s.varios` | distritos con prioridad alta en la próxima noche | distrito hatun prioridadwan shamuq paqaschaw | media | escena.ts:278 |
| `resumen.como.s` | km: del pronóstico global al afinado | km: llapan pachapaq pronósticopita allichashqaman | media | escena.ts:279 |
| `marca.huaraz` | luces del valle | qichwapa achkinkuna | baja | escena.ts:313 — Minedu: qichwa, valle interandino. Validar achki para las luces del valle. |
| `cursor.leer` | Leer | Rikay | baja | escena.ts:346 — Validar rikay como instrucción para consultar un valor del mapa. |
| `cursor.explorar` | Explorar | Purikachay | baja | escena.ts:346 |
| `pin.chacra.sub` | {lugar} · mínima | {lugar} · temperatura mínima | media | escena.ts:522 — Rótulo de mínima en el punto del mapa. |
| `pin.subir.sub` | {alt} m · {sens}° sens. | {alt} m · sensación térmica {sens}° | baja | escena.ts:526 — Validar el rótulo de sensación térmica en el pin. |
| `pin.tunel.sub` | Túnel · 4 735 m | Túnel · 4 735 m | alta | escena.ts:532 |
| `pin.ruta` | en ruta | carreterachaw | media | escena.ts:608 — Parker: locativo -chaw. Carretera distingue la vía vehicular. |

## Correcciones propuestas que no se integraron

Las tablas anteriores describen todas las correcciones propuestas en la revisión. De ellas, 40 no se integraron al catálogo:

- **Horas en formato de 24 h** (`hora.*`): la página usa a. m./p. m. y palabras del momento del día porque el público no usa el reloj de 24 h. En quechua se mantiene «tutapa 5 hora», «chisi 3 hora», «paqas 9 hora», pendiente de validar.
- **Frases que meten español dentro del quechua**: se mantuvo la versión anterior en quechua, con certeza baja y una nota con lo que hay que validar con hablantes de Huaylas.

| Clave | Motivo | Propuesta no integrada |
|---|---|---|
| `portada.bajada` | español dentro del quechua | "Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, raqra raqra, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, y hielo en la carretera kanqa o manatsu yachanaykipaq." |
| `vista.viajar.desc` | español dentro del quechua | "Punta Olímpica · hielo en la carretera." |
| `leyenda.chacra.meta` | español dentro del quechua | "Qasa · temperatura mínima prevista de la noche" |
| `leyenda.viajar.meta` | español dentro del quechua | "Hielo probable en la carretera · pronóstico" |
| `leyenda.distrito.nota` | español dentro del quechua | "Columnapa hatun kaynin: proporción de la superficie agrícola con helada prevista." |
| `hora.manana` | horas en formato de 24 h | "{h}:00" |
| `hora.madrugada` | horas en formato de 24 h | "{h}:00" |
| `hora.tarde` | horas en formato de 24 h | "{h}:00" |
| `hora.noche` | horas en formato de 24 h | "{h}:00" |
| `hora.mediodia` | horas en formato de 24 h | "12:00" |
| `hora.medianoche` | horas en formato de 24 h | "00:00" |
| `chacra.titulo.hiela` | español dentro del quechua | "{noche} {lugar}chaw qasanqa · según el pronóstico" |
| `chacra.titulo.nohiela` | español dentro del quechua | "{noche} · {lugar}chaw · no se espera helada según el pronóstico" |
| `chacra.masfria.otra` | español dentro del quechua | "{otra} mas alaq kanqa · temperatura mínima prevista: {temp} °C." |
| `chacra.consejo.no` | español dentro del quechua | "Según el pronóstico, no se espera helada. Temperatura mínima estimada: {temp} °C {haciaLas}." |
| `chacra.consejo.negra` | español dentro del quechua | "tsaki wayrawanqa escarcha mana rikakuptinpis qasanmi; el daño se nota recién al día siguiente de la helada." |
| `chacra.aviso.linea` | español dentro del quechua | "{noche}: temperatura mínima prevista de {temp} °C {haciaLas}{detalle}." |
| `chacra.aviso.no` | español dentro del quechua | "Según el pronóstico, no se espera helada para este lugar y esta noche." |
| `chacra.cifra` | español dentro del quechua | "temperatura mínima prevista {haciaLas}" |
| `subir.motivo.rojoFrio` | español dentro del quechua | "sensación térmica < −10 °C" |
| `subir.motivo.ambarFrio` | español dentro del quechua | "sensación térmica < −5 °C" |
| `subir.motivo.ok` | español dentro del quechua | "sensación térmica y wayra · nivel qumir del semáforo" |
| `subir.menosDura` | español dentro del quechua | "La hora menos dura según el semáforo sería {cuando} (sensación térmica: {sens} °C)." |
| `subir.cifra` | español dentro del quechua | "sensación térmica {cuando}" |
| `subir.altura.nota` | español dentro del quechua | "Promedio de la ladera en una celda de 3 km ({z} m); destino a {alt} m. Cada 1 000 m de ascenso, 6,5 °C menos. Wayraqa alturawan mas hatunyan: estimación." |
| `subir.antes.3` | español dentro del quechua | "Semáforopa límitenkuna (qillu/ámbar: sensación térmica < −5 °C o wayra ≥ 29 km/h; puka: sensación térmica < −10 °C o wayra ≥ 43 km/h) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu." |
| `viajar.titulo.uno` | español dentro del quechua | "{n} tramochaw hielo en la carretera kanman · pronóstico" |
| `viajar.titulo.varios` | español dentro del quechua | "{n} tramochaw hielo en la carretera kanman · pronóstico" |
| `viajar.titulo.no` | español dentro del quechua | "El modelo no indica hielo probable en la carretera" |
| `viajar.salida` | español dentro del quechua | "Puedirqa, {cuando} yarquy: a esa hora sería menor la probabilidad de hielo en la carretera." |
| `viajar.perfil.nota` | español dentro del quechua | "{orden}. Llantushqa: tramos con hielo probable en la carretera. Temperaturataqa carreterapa alturanman allichakun." |
| `distrito.col.pct` | español dentro del quechua | "Superficie agrícola con helada prevista" |
| `distrito.com.titulo` | español dentro del quechua | "WILLAKUY · {noche} qasa prevista" |
| `distrito.com.item` | español dentro del quechua | "{lugar} ({pct} % de la superficie agrícola con helada prevista, temperatura mínima {temp} °C)" |
| `distrito.cifra` | español dentro del quechua | "de la superficie agrícola de {lugar} con helada prevista (temperatura mínima {temp} °C)" |
| `como.lim2` | español dentro del quechua | "Celda de 3 km: promedio de la ladera. Hirka puntakunachaw y fondos de quebrada se corrige por altura, como estimación." |
| `resumen.chacra.s` | español dentro del quechua | "{lugar}chaw {noche} temperatura mínima prevista, {hora}" |
| `resumen.viajar.s` | español dentro del quechua | "Punta Olímpicachaw hielo probable en la carretera {cuando}" |
| `pin.chacra.sub` | español dentro del quechua | "{lugar} · temperatura mínima" |
| `pin.subir.sub` | español dentro del quechua | "{alt} m · sensación térmica {sens}°" |

## Conexión a la interfaz (8 de diciembre)

El catálogo ya está conectado: al elegir quechua, toda la interfaz sale de `t()` según `idioma` (ver `src/i18n/usar.ts`). Si una clave no tiene quechua, se muestra el español.

- Claves nuevas, en archivos aparte y marcadas `fuente: "traducción nueva, sin revisar"`: `textos-ui.ts` (entrada, barra, carga, portada, leyendas, resúmenes), `textos-vistas.ts` (vistas y textos de `datos/consultas.ts`), `textos-guia.ts` (guía de pantalla) y `textos-ayuda.ts` (preguntas y glosario). Son 368 claves: 3 de certeza alta, 56 media y 309 baja. Todas necesitan lectura con hablantes de Huaylas.
- Correcciones a esta tanda: `chacra.consejo.cubra` y `chacra.aviso.si` decían «21:00»; ahora dicen «Paqas 9 hora», porque la página no usa el reloj de 24 h. `como.btn.mantenga` («mantenga presionado») y `viajar.perfil.aria` («tramos con hielo probable») tenían español; ahora están en quechua.
- Algunas claves de esta tanda ya no se usan porque su quechua tenía español o una hora de 24 h. En su lugar se usan claves `v.*`: `distrito.com.recomienda`, `subir.antes.1.negrita` y `distrito.titulo.ninguno`.
- Siguen con español dentro del quechua, como se decidió en la revisión: «Datos de ejemplo», «Mi distrito», «a 3 km de resolución» y «resolución de celda».
- Voz («Wiyay»): no hay voces quechuas en los navegadores. En quechua, la voz española lee el texto quechua, cuya ortografía es casi fonética. Las cifras se dicen en castellano.
