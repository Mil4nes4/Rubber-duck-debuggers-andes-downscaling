# Revisión de la traducción al quechua de Áncash

Este documento acompaña a `textos.ts`, el catálogo de textos de la página en español (`es`) y quechua (`qu`). **Las traducciones al quechua son una propuesta automática que no ha revisado ningún hablante nativo.** Pueden tener errores de léxico, de sufijos o de naturalidad. Antes de publicar la versión en quechua, una persona que hable quechua de Áncash (Huaylas) tiene que revisarlas, sobre todo las de la sección 3.

## 1. Variedad y ortografía elegidas

- **Variedad:** quechua de Áncash, Quechua I (central), subvariedad Waylas/Huaylas (Callejón de Huaylas: Huaraz, Carhuaz, Yungay, Caraz). Se evitaron a propósito las formas del quechua sureño (Cusco/Ayacucho).
- **Ortografía:** alfabeto oficial con tres vocales (a, i, u). Las vocales largas se escriben dobles (aa, ii, uu), como en los materiales de EIB de Áncash. Por eso se escribe *qumir* y no *qomer*, y *chakraa* para «mi chacra». Si la región o el revisor prefieren la escritura con cinco vocales (e, o), el cambio es mecánico (*qumir → qomer*, *qillu → qello*, *qepan* ya está escrito así), pero tiene que hacerse en todo el archivo para que quede coherente.
- **Rasgos de Áncash que se usaron** (y que distinguen la variedad):
  - locativo **-chaw** (sur: -pi): *Recuaychaw* «en Recuay»;
  - negación y pregunta con **-tsu** (sur: -chu): *manam qasanqatsu* «no helará»;
  - futuro de 3.ª persona **-nqa**: *qasanqa* «helará»; futuro de 1.ª **-shaq**: *witsashaq* «subiré», *aywakushaq* «me iré»;
  - posesivo de 1.ª persona con **alargamiento vocálico**: *chakraa* «mi chacra», *distritoo* «mi distrito»;
  - perfectivo **-shqa** (sur: -sqa): *allichashqa* «afinado»;
  - conjetural **-chi** (sur: -cha): *kanmanchi* «podría haber»;
  - léxico de Áncash: *waraa* (mañana), *paqas* (noche), *tutapa* (madrugada), *chaay* (llegar), *witsay* (subir), *aywakuy* (irse), *yarquy* (salir), *wiyay* (escuchar), *akray* (escoger), *chusku* (4), *kima* (3), *hirka* (cerro), *rahu* (nevado), *qasa* (helada), *uqi* (gris).
- **Préstamos del español**, donde la gente realmente los usa o no hay palabra propia: números (se dejan en cifras), °C, km, m, «temperatura», «humedad», «carretera», «tramo», «distrito», «prioridad», «semáforo», «pronóstico», «WhatsApp», «plástico», «almácigo», términos técnicos (red neuronal, GFS, WRF, celda) y todos los nombres de lugares. Los préstamos conservan la escritura española y llevan los sufijos quechuas: *pronósticota*, *distritokuna*.
- **Sufijos tras cifras o unidades:** van con guion (*3 km-man*, *0 °C-pita*). Tras un nombre propio van pegados (*Huascaránpita*, *Chacasman*).
- **Horas:** primero va el momento del día y después la cifra con «hora»: *tutapa 5 hora* (5 a. m.), *chisi 3 hora* (3 p. m.), *paqas 9 hora* (9 p. m.), *chawpi hunaq* (mediodía), *chawpi paqas* (medianoche). Con «hora» al final, los sufijos se pegan sin guion: *tutapa 5 horachaw* «a las 5 de la mañana». Las horas de 1 a 3 se dicen con *paqas* y las de 4 a 11 con *tutapa*. Esta convención es una propuesta y hay que confirmarla con el revisor.
- **«Ventana» (de buen tiempo):** como no existe un equivalente directo, se tradujo como *alli horakuna* («horas buenas») en toda la página.
- **Hielo en la carretera:** se usó *chullunku* («hielo») para distinguirlo de *qasa* («helada» en la chacra). Hay que confirmar si en Huaylas se entiende así o si se prefiere *qasa* también para la pista.

### Qué significa cada certeza

- **alta:** palabra o frase muy corta y común, o un texto que es igual en ambos idiomas (nombres propios, cifras, unidades). Es poco probable que tenga errores.
- **media:** léxico y sufijos de Áncash bien conocidos, pero la frase completa no está verificada. Puede sonar poco natural o pedir otro orden de palabras.
- **baja:** frase larga o técnica, palabra dudosa o adaptación libre. Es probable que haga falta reescribirla.

En total hay 293 entradas: 64 de certeza alta, 185 media y 44 baja. Ojo: «media» no quiere decir «revisada».

## 2. Advertencias generales

1. Algunas frases **cambian el sentido a propósito** para no dar un mensaje equivocado:
   - `subir.antes.2` y `como.lim1`: el español dice «no reemplaza los avisos oficiales». Se evitó *rantiy*, que en Áncash significa «comprar», y la frase quedó como «haga siempre caso a los avisos del SENAMHI…».
   - `cursor.leer`: «Leer» se tradujo como *Rikay* («mire»).
2. **Textos que vienen de los datos** y no están en el catálogo: `meta.avisos`, `meta.modelo.descripcion` y `meta.origen_gfs` (salen de `pronostico.json`), y los nombres de los tramos de la ruta (`modelo.ts:143–146`, como «Bajada a Pompey» o «Curvas de Ulta»). Esos se quedan en español.
3. **Fechas:** `Barra.tsx:26` y `Como.tsx:33` usan `toLocaleString("es-PE")`, que escribe el mes en español. En quechua conviene usar un formato numérico (8/12 14:30).
4. **Valores de datos que se muestran tal cual:** las prioridades «Alta», «Media» y «Baja», los riesgos «bajo», «medio» y «alto» y los tipos de helada «negra» y «blanca» se guardan como cadenas en `modelo.ts`. Para mostrarlos en quechua hay que pasarlos por `t("prioridad." + p)`, `t("riesgo." + r)` y `t("tipo." + x)`. Los datos en sí no deben cambiar.
5. **Plurales:** en quechua no se marca el plural después de un número (*2 tramo*, no *2 tramokuna*). Por eso las claves `.uno` y `.varios` tienen el mismo texto en `qu`.

## 3. Frases críticas que un hablante nativo debe revisar sí o sí (por prioridad)

1. **Avisos de helada (titular y etiquetas)**: `chacra.titulo.hiela`, `chacra.titulo.nohiela`, `etq.fuerte`, `etq.helada`, `etq.no`, `chacra.tipo.negra`, `chacra.tipo.blanca`, `chacra.detalle.*`, `leyenda.helada`.
2. **Mensaje de WhatsApp (aviso de helada)**: `chacra.aviso.titulo`, `chacra.aviso.linea`, `chacra.aviso.no`, `chacra.aviso.si`, `aviso.pie`, `chacra.btn.copiar`, `chacra.copiado`.
3. **Consejos para la chacra**: `chacra.consejo.no`, `chacra.consejo.ojo`, `chacra.consejo.negra` (certeza baja), `chacra.consejo.blanca`, `chacra.consejo.riegue` (confirmar el verbo *parquy*), `chacra.consejo.cubra`, `chacra.consejo.animales`.
4. **Horas, días y noches** (salen en casi todas las frases): `hora.*`, `dia.*` (sobre todo `dia.2`, «pasado mañana», con certeza baja: ¿existe una palabra propia?), `noche.*`, `cuando.*`.
5. **Botones de entrada y nombres de las vistas**: `carga.btn.sonido`, `carga.btn.silencio`, `portada.btn.elige`, `vista.chacra.t` (*Chakraa*), `vista.subir.t` (*Witsashaq*), `vista.viajar.t` (*Aywakushaq*), `vista.distrito.t` (*Distritoo*), `vista.como.t`, `barra.inicio`.
6. **Comunicado municipal**: `distrito.com.titulo`, `distrito.com.prio`, `distrito.com.item`, `distrito.com.recomienda`, `distrito.btn.copiar`.
7. **Carretera**: `viajar.titulo.*`, `viajar.salida` (baja), `leyenda.viajar.meta`, `vista.viajar.desc` (*chullunku* frente a *qasa*).
8. **Seguridad en montaña**: `subir.antes.1`, `subir.antes.1.negrita`, `subir.antes.2`, `sem.verde/ambar/rojo` (*qumir/qillu/puka*), `subir.motivo.*`.

Sugerencia para la revisión: imprimir solo estas filas de la tabla, pedir al revisor que lea en voz alta la columna de quechua y que marque, para cada frase, «se entiende / suena raro / está mal» y escriba su versión.

## 4. Cómo conectar el catálogo a los componentes (después)

Esta fase no toca componentes ni `escena.ts`. Para conectarlo, la propuesta es:

1. **Estado:** en `estado.ts`, agregar `idioma: Idioma` a la tienda. El valor inicial sale de `?lang=qu`, de `localStorage` (clave `cordillera3km`, que ya existe) o es `"es"` por defecto. Además, añadir `idioma` a la lista de campos que se guardan (línea 68).
2. **Hook:** crear `ui/useT.ts`:
   ```ts
   export function useT() {
     const idioma = useEstado((e) => e.idioma);
     return useMemo(() => ({ idioma, t: (c: Clave, p?: Params) => t(c, idioma, p) }), [idioma]);
   }
   ```
3. **Horas:** en `escena.ts`, `this.tx` (que hoy sale de `textosHora(M)`) pasa a ser `textosHoraIdioma(M.horas, idioma)`, y se recalcula al cambiar de idioma. `textosHoraIdioma` ya expone `aLas` y `haciaLas` para las frases con hora. En español da exactamente el mismo resultado que hoy (lo comprueba `textos.test.ts`).
4. **Frases con datos:** reemplazar las plantillas literales por `t(clave, { ... })` con la frase completa. Por ejemplo, `Chacra.tsx:13` queda como `t(k.cat === "no" ? "chacra.titulo.nohiela" : "chacra.titulo.hiela", { noche: nombreNoche, lugar: L.n })`. Las noches se toman con `nocheNombre(k, idioma)` y no con `M.noches[i].etiqueta`. Para eso, `calcularNoches` debería guardar también el índice `k`.
5. **Textos que pinta la escena** (`escena.ts`: lectura, resumen, pines, cursor, nota de resolución): se generan fuera de React, así que `Escena` debe leer `tienda.get().idioma` y volver a llamar a `calcularResumen()` y `refrescar()` cuando cambia el idioma.
6. **Selector de idioma:** un botón «Español | Runasimi» en `Barra.tsx`, junto al de sonido. Al cambiar, también se pone `document.documentElement.lang` en `"qu"` o `"es"`. Para el quechua de Áncash el código ISO 639-3 es `qwh` (Huaylas). Conviene usar `lang="qwh"` si se quiere precisión, o `"qu"` como código genérico.
7. **Orden de trabajo sugerido:** primero `Chacra` y el aviso de WhatsApp (lo más útil para el público), luego las horas y los días, los botones de entrada, `Distrito` y `Viajar`, y por último `Subir`, `Como` y los créditos.

## 5. Tabla completa (español | quechua | certeza | origen y nota)

El símbolo ␣ marca un espacio inicial que forma parte del texto.

| Clave | Español | Quechua (Áncash) | Certeza | Origen / nota |
|---|---|---|---|---|
| `html.titulo` | Cordillera a 3 km | Cordillera a 3 km | alta | index.html:8 — Nombre de la página: se deja igual. |
| `html.descripcion` | Pronóstico del tiempo afinado a 3 km para la Cordillera Blanca: heladas, montaña, carretera y distritos. | Cordillera Blancapaq 3 km-man allichashqa pronóstico: qasakuna, hirka, carretera y distritokuna. | media | index.html:7 |
| `html.noscript` | Esta página necesita JavaScript para mostrar el relieve y el pronóstico. | Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikachinanpaq. | media | index.html:13 |
| `app.error.webgl` | Este navegador no puede mostrar el relieve 3D (WebGL). | Kay navegadorqa manam 3D hirkakunata rikachiyta puedintsu (WebGL). | media | App.tsx:75 |
| `app.error.carga` | No se pudo cargar la página: {msg} | Manam páginata kichayta puedirqantsu: {msg} | media | App.tsx:75 |
| `app.lienzo.aria` | Relieve 3D de la Cordillera Blanca con imagen satelital y capas del pronóstico | Cordillera Blancapa 3D hirkankuna, satélite fotowan y pronósticopa capankunawan | media | App.tsx:84 |
| `carga.aria` | Cargando | Cargaykan | media | ui/Carga.tsx:63 — Préstamo «cargay» + progresivo -yka-. |
| `carga.frase.relieve` | Leyendo el relieve real… | Hirkakunapa rasun kayninta leeykaa… | baja | ui/Carga.tsx:5 — «rasun» (verdadero) y «leey» (leer) son préstamos; revisar si suena natural. |
| `carga.frase.satelite` | Pegando la imagen satelital… | Satélite fotota churaykaa… | media | ui/Carga.tsx:5 — Se usa «churay» (poner) en vez de «pegar». |
| `carga.frase.gfs` | Abriendo el pronóstico global de 27 km… | Llapan pachapaq 27 km pronósticota kichaykaa… | media | ui/Carga.tsx:5 — «llapan pachapaq» = «para todo el mundo» como equivalente de «global». |
| `carga.frase.afinar` | Afinando a 3 km, quebrada por quebrada… | 3 km-man allichaykaa, wayqu wayqu… | media | ui/Carga.tsx:5 — «wayqu» (quebrada) por reduplicación = «cada quebrada». Verificar si en Huaylas se prefiere otra palabra para quebrada. |
| `carga.frase.listo` | Listo. Elija cómo entrar. | Listunam. Akray imanaw yaykunaykipaq. | media | ui/Carga.tsx:5 — «akray» = escoger (Áncash, sur: akllay). |
| `carga.btn.sonido` | Entrar con sonido | Sonidowan yaykuy | media | ui/Carga.tsx:69 — Botón de entrada: crítico. |
| `carga.btn.silencio` | Entrar en silencio | Upalla yaykuy | media | ui/Carga.tsx:70 — Botón de entrada: crítico. «upalla» = callado. |
| `portada.ceja` | Cordillera Blanca · Callejón de Huaylas · Áncash | Cordillera Blanca · Callejón de Huaylas · Áncash | alta | ui/Portada.tsx:39 — Solo nombres propios. |
| `portada.titulo` | La cordillera, | Cordilleraqa, | media | ui/Portada.tsx:40 — Primera parte del título (componente Partido). |
| `portada.titulo.resalte` | a 3 km. | 3 km-chaw. | media | ui/Portada.tsx:40 — Segunda parte, resaltada. |
| `portada.bajada` | El pronóstico global llega en cuadros de 27 km. Nuestro modelo lo afina a 3 km, quebrada por quebrada, para saber si hiela en su chacra, si hay viento en la cumbre o hielo en la carretera. | Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, wayqu wayqu, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, carreterachaw chullunku kanqa o manatsu yachanaykipaq. | baja | ui/Portada.tsx:41 — Frase larga; «chaay» = llegar (Áncash). |
| `portada.btn.elige` | ¿Para qué lo va a usar? | ¿Imapaqtaq kayta munanki? | media | ui/Portada.tsx:43, ui/Portada.tsx:89 — Literalmente «¿para qué quiere esto?». Botón de entrada principal. |
| `portada.btn.ver` | Ver cómo se afina | Imanaw allichakunqanta rikay | media | ui/Portada.tsx:44 |
| `portada.baje` | Baje | Uraykuy | alta | ui/Portada.tsx:47 |
| `portada.cinta1` | GFS 27 km → 3 km · Temperatura · Humedad · Viento U/V · 48 horas · Hora de Perú · Heladas · Montaña · Carretera · Distritos ·  | GFS 27 km → 3 km · Temperatura · Humedad · Wayra U/V · 48 hora · Perú hora · Qasakuna · Hirka · Carretera · Distritokuna ·  | media | ui/Portada.tsx:50 — Tras número no se pone plural (-kuna) en quechua. |
| `portada.res.ceja` | 01 · Del cuadro grueso al relieve | 01 · Hatun cuadropita hirkakunaman | media | ui/Portada.tsx:55 |
| `portada.res.frase` | Así ve la cordillera un pronóstico global: bloques de 27 km donde un valle y un nevado comparten el mismo número. Los bloques son los puntos reales del GFS que entran al modelo. Siga bajando y mire cómo se afina desde el Huascarán. | Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk pampa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta. | baja | ui/Portada.tsx:57 — «kanaw» = así; «rahu» = nevado; «pampa» por «valle». |
| `portada.res.nota.gfs` | Pronóstico global (GFS) · cada cuadro ≈ 85 celdas finas | Llapan pachapaq pronóstico (GFS) · huk cuadro ≈ 85 ichik celda | media | ui/Portada.tsx:59, escena.ts:190 |
| `portada.ve.ceja` | 02 · Lo que ve el modelo | 02 · Modelo ima rikanqan | baja | ui/Portada.tsx:66 — Nominalización con -nqa-n: verificar si es la forma de Huaylas. |
| `portada.ve.titulo` | Cada hora, cuatro mapas. | Hora hora, chusku mapa. | alta | ui/Portada.tsx:67 — «chusku» = 4 (Áncash; sur: tawa). |
| `portada.ve.bajada` | Pase el cursor por el relieve para leer cualquier punto. Cambie de variable y mire cómo se reconfigura el mapa. | Cursorta hirkakunapa hananpa apay, maypis puntuta leenaykipaq. Variableta trukay, y rikay imanaw mapa yapay churakunqanta. | baja | ui/Portada.tsx:68 |
| `portada.ve.grupo.aria` | Variable del mapa | Mapapa variablin | media | ui/Portada.tsx:69 |
| `var.temperatura` | Temperatura | Temperatura | alta | ui/Portada.tsx:70, ui/vistas/Subir.tsx:69 — Préstamo de uso común. |
| `var.humedad` | Humedad | Humedad | alta | ui/Portada.tsx:70 — Préstamo técnico. |
| `var.viento` | Viento | Wayra | alta | ui/Portada.tsx:70, ui/vistas/Subir.tsx:70 |
| `var.heladas` | Heladas | Qasakuna | alta | ui/Portada.tsx:70 |
| `reloj.pausar` | Pausar | Sayachiy | media | ui/Portada.tsx:76, ui/Vistas.tsx:59 — «sayachiy» = hacer parar. |
| `reloj.reproducirHoras` | Reproducir las {n} horas | {n} horata purichiy | media | ui/Portada.tsx:76 |
| `reloj.reproducir` | Reproducir | Purichiy | media | ui/Vistas.tsx:59 — «purichiy» = hacer andar. |
| `reloj.aria` | Hora del pronóstico | Pronósticopa horan | media | ui/Portada.tsx:77, ui/Vistas.tsx:62 |
| `portada.cinta2` | Mi chacra · Voy a subir · Voy a viajar · Mi distrito · Cómo funciona · Una cordillera, cinco preguntas ·  | Chakraa · Witsashaq · Aywakushaq · Distritoo · Imanaw rurakun · Huk cordillera, pichqa tapukuy ·  | media | ui/Portada.tsx:84 |
| `portada.elige.ceja` | 03 · Una cordillera, cinco preguntas | 03 · Huk cordillera, pichqa tapukuy | media | ui/Portada.tsx:88 |
| `cursor.abrir` | Abrir | Kichay | alta | ui/Portada.tsx:95 |
| `portada.creditos` | Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. {fuente} | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente} | baja | ui/Portada.tsx:106 — Créditos y licencias: los nombres no se traducen. |
| `portada.fuente.ejemplo` | Pronóstico: datos de ejemplo. | Pronóstico: ejemplo datokuna. | media | ui/Portada.tsx:33 |
| `portada.fuente.real` | Pronóstico: GFS de Open-Meteo afinado con el modelo del equipo ({modelo}). | Pronóstico: Open-Meteo-pa GFS, equipopa modelonwan allichashqa ({modelo}). | media | ui/Portada.tsx:33 — {modelo} viene de los datos (en español). |
| `leyenda.temp` | TEMPERATURA · °C | TEMPERATURA · °C | alta | ui/Portada.tsx:8 |
| `leyenda.humedad` | HUMEDAD RELATIVA · % | HUMEDAD RELATIVA · % | media | ui/Portada.tsx:9 — Se deja el término técnico. |
| `leyenda.viento` | VIENTO · km/h · las líneas siguen U/V | WAYRA · km/h · rayakunaqa U/V-ta qatiyan | media | ui/Portada.tsx:10 |
| `leyenda.helada` | HELADA EN LA PRÓXIMA NOCHE · zona agrícola | SHAMUQ PAQASPA QASAN · chakrakuna | media | ui/Portada.tsx:11 — «shamuq paqas» = la noche que viene. |
| `leyenda.helada.blanca` | blanca (escarcha) | yuraq (escarcha) | media | ui/Portada.tsx:11 |
| `leyenda.helada.negra` | negra (aire seco) | yana (chaki wayra) | media | ui/Portada.tsx:11 |
| `vista.chacra.t` | Mi chacra | Chakraa | alta | ui/Iconos.tsx:17 — Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico. |
| `vista.chacra.sub` | heladas | qasakuna | alta | ui/Iconos.tsx:17 |
| `vista.chacra.desc` | Saber si hiela esta noche y qué hacer antes. | Kanan paqas qasanqa o manatsu, y puntata imata ruranaykita yachay. | media | ui/Iconos.tsx:17 |
| `vista.subir.t` | Voy a subir | Witsashaq | media | ui/Iconos.tsx:18 — «witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico. |
| `vista.subir.sub` | montaña | hirka | alta | ui/Iconos.tsx:18 |
| `vista.subir.desc` | Frío, viento y la mejor ventana en la montaña. | Chiri, wayra, y hirkaman witsanapaq mas alli horakuna. | media | ui/Iconos.tsx:18 — «ventana» se traduce como «alli horakuna» (horas buenas) en toda la página. |
| `vista.viajar.t` | Voy a viajar | Aywakushaq | media | ui/Iconos.tsx:19 — «aywakuy» = irse. Botón de entrada: crítico. |
| `vista.viajar.sub` | carretera | carretera | alta | ui/Iconos.tsx:19 — Préstamo. |
| `vista.viajar.desc` | Hielo en la carretera por Punta Olímpica. | Punta Olímpica carreterachaw chullunku. | media | ui/Iconos.tsx:19 — «chullunku» = hielo; alternativa «qasa». Confirmar cuál se usa para hielo en la pista. |
| `vista.distrito.t` | Mi distrito | Distritoo | media | ui/Iconos.tsx:20 — Préstamo + posesivo 1.ª. Botón de entrada: crítico. |
| `vista.distrito.sub` | municipio | municipio | alta | ui/Iconos.tsx:20 |
| `vista.distrito.desc` | Qué sectores priorizar esta noche. | Kanan paqas ima sectorkunata puntata rikana. | media | ui/Iconos.tsx:20 |
| `vista.como.t` | Cómo funciona | Imanaw rurakun | media | ui/Iconos.tsx:21, ui/vistas/Como.tsx:12 — «imanaw» (pronunciado [imanö]) = cómo. |
| `vista.como.sub` | método | método | media | ui/Iconos.tsx:21 |
| `vista.como.desc` | Del pronóstico global a 3 km, para curiosos y jurado. | Llapan pachapaq pronósticopita 3 km-man, yachakuqkunapaq y juradopaq. | media | ui/Iconos.tsx:21 |
| `barra.marca` | Cordillera a 3 km | Cordillera a 3 km | alta | ui/Barra.tsx:30 — Nombre de la página. |
| `barra.nav.aria` | Secciones | Rakikuna | media | ui/Barra.tsx:31 |
| `barra.inicio` | Inicio | Qallay | media | ui/Barra.tsx:32 — «qallay» = empezar. |
| `barra.sonido` | Sonido | Sonido | alta | ui/Barra.tsx:39, ui/Barra.tsx:40 — Préstamo. |
| `barra.sello.ejemplo` | Datos de ejemplo | Ejemplo datokuna | media | ui/Barra.tsx:25 |
| `barra.sello.real` | Pronóstico · {fecha} | Pronóstico · {fecha} | alta | ui/Barra.tsx:26 — {fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español. |
| `vistas.riel.aria` | Vistas | Rikanakuna | baja | ui/Vistas.tsx:78 |
| `vistas.girar` | Girar | Muyuchiy | alta | ui/Vistas.tsx:88 |
| `vistas.volver` | Volver al lugar | Kaqninman kutiy | media | ui/Vistas.tsx:89 |
| `leyenda.chacra.meta` | Helada · mínima de la noche | Qasa · paqaspa mas chiri kaynin | media | ui/Vistas.tsx:24 |
| `leyenda.chacra.blanca` | Blanca | Yuraq | alta | ui/Vistas.tsx:24 |
| `leyenda.chacra.negra` | Negra | Yana | alta | ui/Vistas.tsx:24 |
| `leyenda.chacra.cerca0` | Cerca de 0 °C | Yaqa 0 °C | media | ui/Vistas.tsx:24 — «yaqa» = casi. |
| `leyenda.chacra.nota` | Solo zona agrícola y poblada (bajo 4 300 m). | Chakrakunalla y markakunalla (4 300 m-pita uraypa). | media | ui/Vistas.tsx:24 |
| `leyenda.subir.meta` | Semáforo sobre el 0 °C | 0 °C-pa hananchaw semáforo | baja | ui/Vistas.tsx:25 — El sentido del español es ambiguo; revisar junto con el equipo. |
| `sem.verde` | Verde | Qumir | media | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 — Áncash [qomer]; color del semáforo: crítico. |
| `sem.ambar` | Ámbar | Qillu | media | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 — «qillu» = amarillo; no hay palabra propia para ámbar. |
| `sem.rojo` | Rojo | Puka | alta | ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 |
| `leyenda.subir.nota` | Las líneas finas son el viento del modelo. | Ñañu rayakunaqa modelopa wayranmi. | media | ui/Vistas.tsx:25 |
| `leyenda.viajar.meta` | Hielo probable en la vía | Ñanchaw chullunku kanmanchi | media | ui/Vistas.tsx:26 — Conjetural -chi (Áncash) + condicional -man = «podría haber». |
| `leyenda.riesgo.bajo` | Bajo | Ichik | media | ui/Vistas.tsx:26 |
| `leyenda.riesgo.medio` | Medio | Chawpi | media | ui/Vistas.tsx:26 |
| `leyenda.riesgo.alto` | Alto | Hatun | media | ui/Vistas.tsx:26 |
| `leyenda.viajar.nota` | Trazo aproximado de la carretera. Fondo: temperatura. | Carreteraqa yaqallam dibujashqa. Qepanchaw: temperatura. | baja | ui/Vistas.tsx:26 |
| `leyenda.distrito.meta` | Prioridad por distrito | Distrito distritopa prioridadnin | media | ui/Vistas.tsx:27 |
| `prioridad.Alta` | Alta | Hatun | media | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 — Valor de datos (modelo.ts:71): traducir al mostrar. |
| `prioridad.Media` | Media | Chawpi | media | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 |
| `prioridad.Baja` | Baja | Ichik | media | ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 |
| `leyenda.distrito.nota` | Altura de la columna: parte de la zona agrícola que hiela. | Columnapa hatun kaynin: chakrakunapita ayka qasanqan. | baja | ui/Vistas.tsx:27 |
| `mapa.aria` | Vista del mapa | Mapata imanaw rikay | media | ui/Vistas.tsx:42 |
| `mapa.satelital.t` | Satelital | Satélite | alta | ui/Vistas.tsx:33 |
| `mapa.satelital.d` | Solo la imagen satelital, sin la capa de datos | Satélite fotolla, datokunapa capan mana kaptin | media | ui/Vistas.tsx:33 |
| `mapa.mixta.t` | Mixta | Chaqrushqa | media | ui/Vistas.tsx:34 — «chaqruy» = mezclar. |
| `mapa.mixta.d` | Imagen satelital con la capa de datos encima | Satélite foto, hananchaw datokunapa capanwan | media | ui/Vistas.tsx:34 |
| `mapa.datos.t` | Datos | Datokuna | alta | ui/Vistas.tsx:35 |
| `mapa.datos.d` | Solo la capa de datos sobre el relieve en gris | Datokunapa capanlla, uqi hirkakunapa hananchaw | media | ui/Vistas.tsx:35 — «uqi» = gris. |
| `hora.manana` | {h} a. m. | tutapa {h} hora | media | ui/texto.ts:17 — Horas 4–11. «tutapa» = mañana temprano. La forma con «hora» permite pegar sufijos sin guion. |
| `hora.madrugada` | {h} a. m. | paqas {h} hora | media | ui/texto.ts:17 — Horas 1–3: se dicen «de noche». |
| `hora.tarde` | {h} p. m. | chisi {h} hora | media | ui/texto.ts:17 — Horas 13–17. Revisar si en Huaylas es «chisi» o «chishi». |
| `hora.noche` | {h} p. m. | paqas {h} hora | media | ui/texto.ts:17 — Horas 18–23. |
| `hora.mediodia` | 12 m. | chawpi hunaq | alta | ui/texto.ts:17 |
| `hora.medianoche` | 12 a. m. | chawpi paqas | alta | ui/texto.ts:17, ui/vistas/Chacra.tsx:66 |
| `hora.aLas` | a las {hora} | {hora}chaw | media | ui/texto.ts:31 — Locativo pegado a «hora»/«hunaq»/«paqas». |
| `hora.haciaLas` | hacia las {hora} | yaqa {hora}chaw | media | ui/vistas/Chacra.tsx:23, ui/vistas/Chacra.tsx:35, ui/vistas/Chacra.tsx:50 |
| `dia.0` | hoy | kanan | alta | ui/texto.ts:20 |
| `dia.1` | mañana | waraa | alta | ui/texto.ts:20 — «waraa» = mañana (Áncash). |
| `dia.2` | pasado mañana | waraa qepan | baja | ui/texto.ts:20 — Perífrasis «después de mañana». Podría existir una palabra propia (¿minchaa?); preguntar. |
| `dia.n` | en {n} días | {n} hunaq qepanchaw | baja | ui/texto.ts:21 |
| `cuando.dia` | {dia} {aLas} | {dia} {aLas} | media | ui/texto.ts:31, ui/texto.ts:33 — qu: «kanan tutapa 5 horachaw» = hoy a las 5 a. m. |
| `cuando.madrugada` | esta madrugada {aLas} | kanan {aLas} | media | ui/texto.ts:32 — La hora ya lleva «tutapa/paqas». |
| `hora.etiqueta` | {dia} {hh}:00 | {dia} {hh}:00 | alta | ui/texto.ts:35 |
| `noche.0` | Esta madrugada | Kanan tutapa | media | datos/modelo.ts:89 |
| `noche.1` | Esta noche | Kanan paqas | alta | datos/modelo.ts:89, ui/vistas/Chacra.tsx:12 |
| `noche.2` | Mañana en la noche | Waraa paqas | alta | datos/modelo.ts:89 |
| `noche.3` | Pasado mañana en la noche | Waraa qepan paqas | baja | datos/modelo.ts:89 — Ver dia.2. |
| `noche.corta.0` | Madrugada | Tutapa | media | datos/modelo.ts:90 |
| `noche.corta.1` | Esta noche | Kanan paqas | alta | datos/modelo.ts:90 |
| `noche.corta.2` | Mañana | Waraa | alta | datos/modelo.ts:90 |
| `noche.corta.3` | Pasado mañana | Waraa qepan | baja | datos/modelo.ts:90 |
| `comunes.noche.aria` | Noche | Paqas | alta | ui/vistas/comunes.tsx:10 |
| `comunes.ejemplo` | Datos de ejemplo: la página todavía no muestra la salida del modelo. | Ejemplo datokunam: kay páginaqa manaraqmi modelopa willakuyninta rikachintsu. | media | ui/vistas/comunes.tsx:40 |
| `chacra.titulo.hiela` | {noche} hiela en {lugar} | {noche} {lugar}chaw qasanqa | media | ui/vistas/Chacra.tsx:13 — Titular de helada: crítico. En qu va en futuro («helará»). |
| `chacra.titulo.nohiela` | {noche} no hiela en {lugar} | {noche} {lugar}chaw manam qasanqatsu | media | ui/vistas/Chacra.tsx:13 — Titular de helada: crítico. |
| `chacra.tipo.negra` | negra (aire seco, sin escarcha visible) | yana qasa (chaki wayra, escarcha mana rikakuptin) | media | ui/vistas/Chacra.tsx:14 |
| `chacra.tipo.blanca` | blanca (con escarcha) | yuraq qasa (escarchawan) | media | ui/vistas/Chacra.tsx:14 |
| `chacra.masfria.esta` | La noche más fría de las próximas {n} h. | Shamuq {n} horachaw mas chiri paqas. | media | ui/vistas/Chacra.tsx:16 |
| `chacra.masfria.otra` | {otra} será más fría: {temp} °C. | {otra} mas chirim kanqa: {temp} °C. | media | ui/vistas/Chacra.tsx:16 |
| `chacra.consejo.no` | No se espera helada. La mínima sería de {temp} °C {haciaLas}. | Manam qasa kanqatsu. Mas chiri kaqqa {temp} °C kanqa, {haciaLas}. | media | ui/vistas/Chacra.tsx:23 — Consejo: crítico. |
| `chacra.consejo.ojo` | Ojo: | Yarpay: | media | ui/vistas/Chacra.tsx:27 — «yarpay» = recuerde/piense. |
| `chacra.consejo.negra` | con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente. | chaki wayrawanqa escarcha mana rikakuptinpis qasanmi; chakra malograkushqanqa waraantinllam rikakun. | baja | ui/vistas/Chacra.tsx:27 — Consejo: crítico. «waraantin» = al día siguiente. |
| `chacra.consejo.blanca` | Al amanecer habrá escarcha visible sobre las hojas. | Waraaptinqa rapikunapa hananchaw escarcha rikakunqa. | media | ui/vistas/Chacra.tsx:28 — Consejo: crítico. |
| `chacra.consejo.riegue` | Riegue en la tarde: el suelo húmedo guarda más calor. | Chisichaw parquy: huqu allpaqa mas rupayta waqaychan. | media | ui/vistas/Chacra.tsx:29 — Consejo: crítico. Confirmar verbo «parquy» (regar). |
| `chacra.consejo.cubra` | Cubra almácigos y hortalizas tiernas con paja o plástico antes de las 9 p. m. | Paqas 9 hora manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay. | media | ui/vistas/Chacra.tsx:30 — Consejo: crítico. «manaraq chaaptin» = antes de que llegue. |
| `chacra.consejo.animales` | Abrigue a los animales tiernos. | Uña uywakunata qasapita waqaychay. | media | ui/vistas/Chacra.tsx:31 — Consejo: crítico. Literal: «proteja de la helada a las crías». |
| `chacra.detalle.fuerte` | ␣(helada fuerte) | ␣(sinchi qasa) | media | ui/vistas/Chacra.tsx:34 |
| `chacra.detalle.fuerteTipo` | ␣(helada fuerte, {tipo}) | ␣(sinchi qasa, {tipo}) | media | ui/vistas/Chacra.tsx:34 |
| `chacra.detalle.helada` | ␣(helada) | ␣(qasa) | alta | ui/vistas/Chacra.tsx:34 |
| `chacra.detalle.heladaTipo` | ␣(helada {tipo}) | ␣({tipo} qasa) | media | ui/vistas/Chacra.tsx:34 — En qu el adjetivo va antes del nombre. |
| `chacra.detalle.no` | ␣(sin helada) | ␣(mana qasayuq) | media | ui/vistas/Chacra.tsx:34 |
| `tipo.negra` | negra | yana | alta | ui/vistas/Chacra.tsx:34 — Valor de datos TipoHelada (modelo.ts:14). |
| `tipo.blanca` | blanca | yuraq | alta | ui/vistas/Chacra.tsx:34 |
| `chacra.aviso.titulo` | AVISO DE HELADA · {lugar} | QASA WILLAKUY · {lugar} | media | ui/vistas/Chacra.tsx:35 — Mensaje de WhatsApp: crítico. |
| `chacra.aviso.linea` | {noche}: mínima de {temp} °C {haciaLas}{detalle}. | {noche}: mas chiri {temp} °C, {haciaLas}{detalle}. | media | ui/vistas/Chacra.tsx:35 — Mensaje de WhatsApp: crítico. |
| `chacra.aviso.no` | No hace falta proteger los cultivos. | Manam precisotsu chakrakunata waqaychay. | media | ui/vistas/Chacra.tsx:36 — Mensaje de WhatsApp: crítico. |
| `chacra.aviso.si` | Riegue en la tarde y cubra almácigos antes de las 9 p. m. | Chisichaw parquy, y paqas 9 hora manaraq chaaptin almácigokunata qatay. | media | ui/vistas/Chacra.tsx:36 — Mensaje de WhatsApp: crítico. |
| `aviso.pie` | Pronóstico afinado a 3 km{ejemplo} | 3 km-man allichashqa pronóstico{ejemplo} | media | ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 |
| `aviso.pie.ejemplo` | ␣· datos de ejemplo | ␣· ejemplo datokuna | media | ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 |
| `chacra.pueblo.aria` | Pueblo | Marka | alta | ui/vistas/Chacra.tsx:43 |
| `chacra.meta` | Mi chacra · {alt} m | Chakraa · {alt} m | alta | ui/vistas/Chacra.tsx:48 |
| `chacra.cifra` | mínima {haciaLas} | mas chiri, {haciaLas} | media | ui/vistas/Chacra.tsx:50 |
| `etq.fuerte` | Helada fuerte | Sinchi qasa | media | ui/vistas/Chacra.tsx:52 — Etiqueta de helada: crítico. |
| `etq.helada` | Helada | Qasa | alta | ui/vistas/Chacra.tsx:52 |
| `etq.no` | Sin helada | Mana qasayuq | media | ui/vistas/Chacra.tsx:52 |
| `chacra.horaxhora` | Hora por hora | Hora hora | media | ui/vistas/Chacra.tsx:58 |
| `chacra.barra.tip` | {hora} · {temp} °C | {hora} · {temp} °C | alta | ui/vistas/Chacra.tsx:63 |
| `chacra.barra.nota` | La barra es más alta cuanto más frío hace. | Mas chiri kaptinqa, barraqa mas hatunmi. | media | ui/vistas/Chacra.tsx:67 |
| `chacra.quehacer` | Qué hacer | Imata rurana | media | ui/vistas/Chacra.tsx:69 |
| `chacra.aviso.tarjeta` | Aviso para el grupo | Grupopaq willakuy | media | ui/vistas/Chacra.tsx:70 |
| `chacra.btn.copiar` | Copiar para WhatsApp | WhatsApppaq copiay | media | ui/vistas/Chacra.tsx:72 — Botón: crítico. |
| `chacra.copiado` | Aviso copiado. Péguelo en WhatsApp. | Willakuyqa copiashqanam. WhatsAppman pegay. | media | ui/vistas/Chacra.tsx:72 |
| `subir.perfil.aria` | Temperatura con la altura hasta {lugar} | {lugar}yaq alturawan temperatura | media | ui/vistas/Subir.tsx:19 |
| `subir.perfil.iso` | 0 °C a {alt} m | 0 °C {alt} m-chaw | media | ui/vistas/Subir.tsx:25 |
| `subir.perfil.lugar` | {lugar} · {temp} °C | {lugar} · {temp} °C | alta | ui/vistas/Subir.tsx:28 |
| `subir.tramo.mismoDia` | {dia} de {ini} a {fin} | {dia} {ini}pita {fin}yaq | media | ui/vistas/Subir.tsx:41 |
| `subir.tramo.otroDia` | de {diaIni} {ini} a {diaFin} {fin} | {diaIni} {ini}pita {diaFin} {fin}yaq | media | ui/vistas/Subir.tsx:42 |
| `subir.resp.mejor` | Mejor ventana de día: {tramo} | Witsanapaq mas alli horakuna: {tramo} | media | ui/vistas/Subir.tsx:44 |
| `subir.resp.sin` | Sin ventana verde de día en {n} h | {n} horachaw, hunaqpa manam qumir hora kantsu | media | ui/vistas/Subir.tsx:44 |
| `subir.motivo.rojoViento` | viento desde 43 km/h | wayra, 43 km/h o mas | media | ui/vistas/Subir.tsx:46 |
| `subir.motivo.rojoFrio` | sensación bajo −10 °C | −10 °C-pita mas chiri musyakun | baja | ui/vistas/Subir.tsx:46 — «sensación térmica» = «chiri musyakun» (se siente el frío). |
| `subir.motivo.ambarViento` | viento desde 29 km/h | wayra, 29 km/h o mas | media | ui/vistas/Subir.tsx:46 |
| `subir.motivo.ambarFrio` | sensación bajo −5 °C | −5 °C-pita mas chiri musyakun | baja | ui/vistas/Subir.tsx:46 |
| `subir.motivo.ok` | frío y viento manejables | chiri y wayra aguantakunmi | media | ui/vistas/Subir.tsx:46 |
| `subir.destino.aria` | Destino | Maymanmi witsanki | media | ui/vistas/Subir.tsx:52 |
| `subir.meta` | Voy a subir · {alt} m | Witsashaq · {alt} m | media | ui/vistas/Subir.tsx:56 |
| `subir.menosDura` | La hora menos dura sería {cuando} (sensación de {sens} °C). | Mas pishi chiri hora kanman {cuando} ({sens} °C musyakunqa). | baja | ui/vistas/Subir.tsx:58 |
| `subir.corta` | Ventana corta: solo {largo} en verde. | Ichik horakunalla: {largo} qumir. | baja | ui/vistas/Subir.tsx:60 |
| `subir.largo.uno` | 1 hora | huk horalla | media | ui/vistas/Subir.tsx:60 |
| `subir.largo.varios` | {n} horas seguidas | {n} hora qatiqlla | baja | ui/vistas/Subir.tsx:60 |
| `subir.otra` | La siguiente ventana de día es {tramo}. | Qatiqnin alli horakuna: {tramo}. | media | ui/vistas/Subir.tsx:61 — En es va precedida de un espacio al concatenar. |
| `subir.noOtra` | No hay otra ventana verde de día en el pronóstico. | Pronósticochaw manam huk qumir horakuna kantsu hunaqpa. | media | ui/vistas/Subir.tsx:61 |
| `subir.cifra` | sensación térmica {cuando} | chiri musyakun {cuando} | baja | ui/vistas/Subir.tsx:63 |
| `subir.dato.iso` | 0 °C a | 0 °C altura | baja | ui/vistas/Subir.tsx:71 — Rótulo corto seguido de «{alt} m». |
| `subir.nota.luz` | Solo se consideran las horas de luz ({ini} a {fin}). | Hunaq horakunallam yupakun ({ini}pita {fin}yaq). | media | ui/vistas/Subir.tsx:73 |
| `subir.semaforo.titulo` | Semáforo de {n} h | {n} horapa semáforon | media | ui/vistas/Subir.tsx:76 |
| `subir.antes.aria` | Una hora antes | Huk hora puntata | media | ui/vistas/Subir.tsx:78 |
| `subir.despues.aria` | Una hora después | Huk hora qepata | media | ui/vistas/Subir.tsx:79 |
| `subir.tira.noche` | ␣· noche | ␣· paqas | alta | ui/vistas/Subir.tsx:84 |
| `subir.nota.noche` | Las horas de noche se muestran atenuadas: no cuentan para la ventana. | Paqas horakunaqa opacollam rikakun: alli horakunapaq manam yupakuntsu. | media | ui/vistas/Subir.tsx:88 |
| `subir.altura.titulo` | Temperatura con la altura | Alturawan temperatura | media | ui/vistas/Subir.tsx:90 |
| `subir.altura.nota` | La celda de 3 km promedia la ladera ({z} m); el destino está a {alt} m. Se corrige con 6,5 °C menos por cada 1 000 m y el viento crece con la altura: es una estimación. | 3 km celdaqa hirkapa waqtanta chawpinchan ({z} m); maymanmi chaanki {alt} m-chaw kan. Cada 1 000 m-chaw 6,5 °C pishiyan, y wayraqa alturawan mas hatunyan: yaqallam yarpashqa. | baja | ui/vistas/Subir.tsx:92 |
| `subir.antes.titulo` | Antes de salir | Manaraq yarquptiki | media | ui/vistas/Subir.tsx:94 — «yarquy» = salir (Áncash). |
| `subir.antes.1` | Estimación del modelo a partir del pronóstico global GFS; no es una medición. El modelo solo calcula temperatura, humedad y viento: {negrita}, y de noviembre a abril es temporada de lluvias en la cordillera. | Kayqa GFS pronósticopita modelopa yarpashqanmi; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum. | baja | ui/vistas/Subir.tsx:96 — Aviso de seguridad en montaña: crítico. |
| `subir.antes.1.negrita` | no predice lluvia, nieve, nubosidad ni tormentas | manam tamyata, rasuta, pukutayta ni tormentata willantsu | media | ui/vistas/Subir.tsx:96 — Aviso de seguridad: crítico. |
| `subir.antes.2` | Es un apoyo para decidir, no reemplaza los avisos oficiales (SENAMHI), a un guía de montaña ni las normas del Parque Nacional Huascarán. | Kayqa decidinaykipaq yanapakuyllam. Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy. | baja | ui/vistas/Subir.tsx:99 — ADAPTADA: se evita «rantiy» (en Áncash = comprar). Dice «siempre haga caso a…». Crítico. |
| `subir.antes.3` | Los umbrales del semáforo (sensación bajo −5 °C o viento desde 29 km/h para ámbar; bajo −10 °C o desde 43 km/h para rojo) son criterios del equipo para esta demostración, no un estándar oficial. | Semáforopa límitenkuna (qillupaq: −5 °C-pita mas chiri musyakuptin o wayra 29 km/h o mas kaptin; pukapaq: −10 °C-pita mas chiri o 43 km/h o mas) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu. | baja | ui/vistas/Subir.tsx:102 |
| `viajar.perfil.aria` | Perfil de altura de la ruta con los tramos de hielo probable | Ñanpa alturan, chullunku kanman tramokunawan | media | ui/vistas/Viajar.tsx:15 |
| `viajar.perfil.tunel` | Túnel 4 735 m | Túnel 4 735 m | alta | ui/vistas/Viajar.tsx:26 |
| `viajar.titulo.uno` | Hielo probable en {n} tramo | {n} tramochaw chullunku kanmanchi | media | ui/vistas/Viajar.tsx:39 — Titular: crítico. |
| `viajar.titulo.varios` | Hielo probable en {n} tramos | {n} tramochaw chullunku kanmanchi | media | ui/vistas/Viajar.tsx:39 — En qu no hay plural tras número. |
| `viajar.titulo.no` | Ruta sin hielo probable | Ñanchaw chullunku manachi kanqatsu | media | ui/vistas/Viajar.tsx:39 — Titular: crítico. |
| `viajar.orden.ida` | Carhuaz → Shilla → túnel → Chacas | Carhuaz → Shilla → túnel → Chacas | alta | ui/vistas/Viajar.tsx:41 |
| `viajar.orden.vuelta` | Chacas → túnel → Shilla → Carhuaz | Chacas → túnel → Shilla → Carhuaz | alta | ui/vistas/Viajar.tsx:41 |
| `viajar.sentido.aria` | Sentido | Maypa aywanki | media | ui/vistas/Viajar.tsx:46 |
| `viajar.ida` | Ida a Chacas | Chacasman aywakuy | media | ui/vistas/Viajar.tsx:47 |
| `viajar.vuelta` | Vuelta a Carhuaz | Carhuazman kutikuy | media | ui/vistas/Viajar.tsx:48 |
| `viajar.meta` | Voy a viajar · salida {cuando} | Aywakushaq · yarqunayki {cuando} | media | ui/vistas/Viajar.tsx:51 |
| `viajar.cifra` | en el túnel Punta Olímpica (4 735 m) | Punta Olímpica túnelchaw (4 735 m) | alta | ui/vistas/Viajar.tsx:53 |
| `viajar.mas` | y {n} más (ver el perfil) | y {n} mas (perfilta rikay) | media | ui/vistas/Viajar.tsx:57 |
| `viajar.sinHielo` | Temperatura sobre el punto de hielo en toda la ruta a esa hora. | Chay horachaw, llapan ñanchaw temperaturaqa qasanapaq puntupita mas hanaqmi. | baja | ui/vistas/Viajar.tsx:59 |
| `viajar.salida` | Si puede, salga {cuando}: ya no habría hielo probable alto. | Puedirqa, {cuando} yarquy: chaychawqa manachi hatun chullunku kanqanatsu. | baja | ui/vistas/Viajar.tsx:60 — Consejo de viaje: crítico. |
| `viajar.btn.recorrer` | Recorrer la ruta en 3D | 3D-chaw ñanta puriy | media | ui/vistas/Viajar.tsx:61 |
| `viajar.btn.detener` | Detener el recorrido | Puriyta sayachiy | media | ui/vistas/Viajar.tsx:61 |
| `viajar.perfil.titulo` | Perfil de la ruta | Ñanpa perfilnin | media | ui/vistas/Viajar.tsx:64 |
| `viajar.perfil.nota` | {orden}. Sombreado: tramos con hielo probable. La temperatura se corrige a la altura de la vía. | {orden}. Llantushqa: chullunku kanman tramokuna. Temperaturataqa ñanpa alturanman allichakun. | baja | ui/vistas/Viajar.tsx:66 — «llantu» = sombra. |
| `viajar.tramoXtramo` | Tramo por tramo | Tramo tramo | media | ui/vistas/Viajar.tsx:70 |
| `viajar.tramo.lugar` | {hito} · {alt} m | {hito} · {alt} m | alta | ui/vistas/Viajar.tsx:73 |
| `viajar.tramo.valor` | {temp} °C · {riesgo} | {temp} °C · {riesgo} | alta | ui/vistas/Viajar.tsx:74 |
| `riesgo.bajo` | bajo | ichik | media | ui/vistas/Viajar.tsx:74 — Valor de datos Riesgo (modelo.ts:13). |
| `riesgo.medio` | medio | chawpi | media | ui/vistas/Viajar.tsx:74 |
| `riesgo.alto` | alto | hatun | media | ui/vistas/Viajar.tsx:74 |
| `distrito.col.n` | Distrito | Distrito | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.col.pct` | Hiela | Qasan | media | ui/vistas/Distrito.tsx:6 |
| `distrito.col.tmin` | Mín. | Mas chiri | media | ui/vistas/Distrito.tsx:6 |
| `distrito.col.area` | km² | km² | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.col.prio` | Prioridad | Prioridad | alta | ui/vistas/Distrito.tsx:6 |
| `distrito.com.titulo` | COMUNICADO · Helada {noche} | WILLAKUY · {noche} qasa | media | ui/vistas/Distrito.tsx:14 — Comunicado municipal: crítico. {noche} en minúsculas. |
| `distrito.com.prio` | Prioridad alta: {lista}. | Hatun prioridad: {lista}. | media | ui/vistas/Distrito.tsx:14 |
| `distrito.com.item` | {lugar} ({pct} % de la zona agrícola, mín. {temp} °C) | {lugar} (chakrakunapa {pct} %, mas chiri {temp} °C) | media | ui/vistas/Distrito.tsx:14 — Los elementos se unen con «; ». |
| `distrito.com.ninguno` | ninguno | manam mayqanpis | media | ui/vistas/Distrito.tsx:14 |
| `distrito.com.recomienda` | Se recomienda avisar a los productores antes de las 6 p. m. | Paqas 6 hora manaraq chaaptin chakrayuqkunata willay. | media | ui/vistas/Distrito.tsx:15 — Comunicado: crítico. |
| `distrito.meta` | Mi distrito · {n} distritos | Distritoo · {n} distrito | media | ui/vistas/Distrito.tsx:20 |
| `distrito.titulo.uno` | {n} distrito con prioridad alta | {n} distrito hatun prioridadwan | media | ui/vistas/Distrito.tsx:21 |
| `distrito.titulo.varios` | {n} distritos con prioridad alta | {n} distrito hatun prioridadwan | media | ui/vistas/Distrito.tsx:21 |
| `distrito.titulo.ninguno` | Sin distritos en prioridad alta | Manam ni huk distritopis hatun prioridadwantsu | media | ui/vistas/Distrito.tsx:21 |
| `distrito.cifra` | de la zona agrícola de {lugar} helaría (mín. {temp} °C) | {lugar}pa chakrankunapita qasanmanchi (mas chiri {temp} °C) | baja | ui/vistas/Distrito.tsx:22 — Va después de «{pct} %» en negrita. |
| `distrito.tabla.titulo` | Distritos | Distritokuna | alta | ui/vistas/Distrito.tsx:25 |
| `distrito.tabla.extra` | clic para ir | clic ruray aywanaykipaq | baja | ui/vistas/Distrito.tsx:25 |
| `distrito.com.tarjeta` | Comunicado listo | Willakuy listum | media | ui/vistas/Distrito.tsx:45 |
| `distrito.btn.copiar` | Copiar comunicado | Willakuyta copiay | media | ui/vistas/Distrito.tsx:47 — Botón: crítico. |
| `distrito.copiado` | Comunicado copiado. | Willakuyqa copiashqanam. | media | ui/vistas/Distrito.tsx:47 |
| `como.titulo` | Del cuadro de 27 km a la quebrada de 3 km | 27 km cuadropita 3 km wayquman | media | ui/vistas/Como.tsx:13 |
| `como.contexto` | El pronóstico global (GFS) ve la Cordillera Blanca en una cuadrícula gruesa: un valle y un nevado comparten el mismo número. El modelo aprendió de simulaciones de alta resolución (WRF) cómo cambia el tiempo con el relieve y lo reparte en celdas de 3 km. | Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk pampa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin. | baja | ui/vistas/Como.tsx:14 |
| `como.btn.viendo` | Viendo 27 km · suelte para afinar | 27 km rikaykanki · allichanapaq kachariy | media | ui/vistas/Como.tsx:18 |
| `como.btn.mantenga` | Mantenga presionado para ver 27 km | 27 km rikanaykipaq ñitiykuy | media | ui/vistas/Como.tsx:18 — «ñitiy» = apretar. |
| `como.nota` | También con la barra espaciadora. Los cuadros son los puntos reales del GFS de cada hora; al soltar, el relieve se afina desde el Huascarán. | Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakun. | baja | ui/vistas/Como.tsx:20 |
| `como.pasos` | Tres pasos | Kima paso | media | ui/vistas/Como.tsx:22 — «kima» = 3 (Áncash; sur: kimsa). |
| `como.paso1.t` | Entra el pronóstico global | Llapan pachapaq pronóstico yaykun | media | ui/vistas/Como.tsx:24 |
| `como.paso1.p` | GFS de Open-Meteo: {filas} × {cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora. | Open-Meteo-pa GFS: {filas} × {cols} puntu, 0,25° 0,25° (yaqa 27 km), temperaturawan, humedadwan y wayrawan, hora hora. | baja | ui/vistas/Como.tsx:24 |
| `como.paso2.t` | Se afina con el relieve | Hirkakunawan allichakun | media | ui/vistas/Como.tsx:25 |
| `como.paso2.p` | Una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda. | Huk red neuronal y huk ajuste lineal, chaqrushqa, hirkakunata, horata y puntan horakunata usayan, celda celdata allichanapaq. | baja | ui/vistas/Como.tsx:25 — Términos técnicos sin equivalente: se dejan en español. |
| `como.paso3.t` | Sale el mapa de 3 km | 3 km mapa yarqun | media | ui/vistas/Como.tsx:26 |
| `como.paso3.p` | {filas} × {cols} celdas ({total}) con temperatura, humedad y viento U/V para las próximas {n} h, en hora de Perú. | {filas} × {cols} celda ({total}), temperaturawan, humedadwan y wayrawan U/V, shamuq {n} horapaq, Perú horachaw. | media | ui/vistas/Como.tsx:26 |
| `como.este` | Este pronóstico | Kay pronóstico | alta | ui/vistas/Como.tsx:29 |
| `como.modelo` | Modelo: {modelo}. | Modelo: {modelo}. | alta | ui/vistas/Como.tsx:31 |
| `como.entrada` | Entrada: {origen}. | Yaykuq: {origen}. | media | ui/vistas/Como.tsx:32 — {origen} y meta.avisos (línea 34) vienen de los datos, en español. |
| `como.generado` | Generado: {fecha} (hora de Perú). | Rurashqa: {fecha} (Perú hora). | media | ui/vistas/Como.tsx:33 |
| `como.limites` | Límites | Límitenkuna | media | ui/vistas/Como.tsx:37 |
| `como.lim1` | Es un apoyo para decidir; no reemplaza los avisos oficiales del SENAMHI. | Decidinaykipaq yanapakuyllam; imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy. | baja | ui/vistas/Como.tsx:39 — ADAPTADA como subir.antes.2. |
| `como.lim2` | Una celda de 3 km promedia la ladera: en cumbres y fondos de quebrada se corrige por altura, como estimación. | 3 km celdaqa hirkapa waqtanta chawpinchan: hirka puntakunachaw y wayqupa ukunchaw alturawan allichakun, yaqallam. | baja | ui/vistas/Como.tsx:40 |
| `como.lim3` | El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo. | Kanan chaamuq GFS-qa manam yachachinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): pantakuy kanmanmi. | baja | ui/vistas/Como.tsx:41 |
| `como.lim4` | En esta versión los números son datos de ejemplo. | Kay versiónchaw yupaykunaqa ejemplo datokunam. | media | ui/vistas/Como.tsx:42 |
| `como.creditos` | Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. Pronóstico global: Open-Meteo (CC BY 4.0). | Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0). | baja | ui/vistas/Como.tsx:44 |
| `res.nota.afinado` | Afinado · 2 450 celdas de 3 km | Allichashqa · 2 450 celda, 3 km-paq | media | escena.ts:190 |
| `res.nota.afinando` | Afinando… onda desde el Huascarán | Allichaykan… Huascaránpita mastarikan | baja | escena.ts:190 — «mastarikuy» = extenderse. |
| `lectura.fuera.t` | Fuera del dominio | Modelopa hawanchaw | media | escena.ts:258 |
| `lectura.fuera.d` | El modelo cubre unos 100 × 210 km | Modeloqa yaqa 100 × 210 km-tam rikan | media | escena.ts:258 |
| `lectura.cerca` | Cerca de {lugar} | {lugar} kuchunchaw | baja | escena.ts:261 — «kuchu» = rincón/lado; puede haber mejor forma para «cerca de». |
| `lectura.celda` | Celda {f} · {c} | Celda {f} · {c} | alta | escena.ts:261 |
| `lectura.altura` | ALTURA | ALTURA | alta | escena.ts:262 |
| `lectura.temp` | TEMP. | TEMP. | alta | escena.ts:262 |
| `lectura.humedad` | HUMEDAD | HUMEDAD | alta | escena.ts:262 |
| `lectura.viento` | VIENTO | WAYRA | alta | escena.ts:263 |
| `lectura.minNoche` | MÍN. NOCHE | PAQAS MAS CHIRI | media | escena.ts:263 |
| `resumen.chacra.s` | mínima en {lugar} {noche}, {hora} | {lugar}chaw {noche} mas chiri, {hora} | media | escena.ts:272 — {noche} en minúsculas. |
| `resumen.subir.s` | empieza la mejor ventana de día para subir a la {lugar}, {dia} | {dia} {lugar}man witsanapaq alli horakuna qallakun | media | escena.ts:274 |
| `resumen.subir.sin` | sin ventana verde de día en {n} h en la {lugar} | {lugar}chaw {n} horachaw manam qumir horakuna kantsu | media | escena.ts:274 |
| `resumen.viajar.b.uno` | {n} tramo | {n} tramo | alta | escena.ts:276 |
| `resumen.viajar.b.varios` | {n} tramos | {n} tramo | alta | escena.ts:276 |
| `resumen.viajar.s` | con hielo probable {cuando} por Punta Olímpica | Punta Olímpicachaw chullunku kanmanchi {cuando} | media | escena.ts:276 |
| `resumen.distrito.s.uno` | distrito con prioridad alta en la próxima noche | distrito hatun prioridadwan shamuq paqaschaw | media | escena.ts:278 |
| `resumen.distrito.s.varios` | distritos con prioridad alta en la próxima noche | distrito hatun prioridadwan shamuq paqaschaw | media | escena.ts:278 |
| `resumen.como.s` | km: del pronóstico global al afinado | km: llapan pachapaq pronósticopita allichashqaman | media | escena.ts:279 |
| `marca.huaraz` | luces del valle | pampapa achkinkuna | baja | escena.ts:313 — «achki» = luz; verificar. |
| `cursor.leer` | Leer | Rikay | media | escena.ts:346 — ADAPTADA: «mire» en vez de «leer». |
| `cursor.explorar` | Explorar | Purikachay | baja | escena.ts:346 |
| `pin.chacra.sub` | {lugar} · mínima | {lugar} · mas chiri | media | escena.ts:522 |
| `pin.subir.sub` | {alt} m · {sens}° sens. | {alt} m · {sens}° musyakun | baja | escena.ts:526 |
| `pin.tunel.sub` | Túnel · 4 735 m | Túnel · 4 735 m | alta | escena.ts:532 |
| `pin.ruta` | en ruta | ñanchaw | alta | escena.ts:608 |
