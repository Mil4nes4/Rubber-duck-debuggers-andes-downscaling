/* Catálogo de textos visibles de la página en español (es) y quechua de Áncash (qu).
 *
 * Variedad: quechua de Áncash, Quechua I / Waylas (Huaylas). Ortografía: alfabeto oficial
 * trivocálico (a, i, u) con vocales largas escritas dobles (aa, ii, uu), como en los materiales
 * de EIB de Áncash. Detalles y lista de revisión: ./REVISION_QUECHUA.md
 *
 * ARCHIVO GENERADO a partir de una tabla de datos; si se edita a mano, mantener en cada entrada
 * el mismo conjunto de marcadores {x} en «es» y «qu» (lo comprueba textos.test.ts).
 *
 * Las traducciones al quechua son una propuesta automática: NO están revisadas por un hablante
 * nativo de Áncash. Cada entrada indica su certeza (alta/media/baja).
 */

export type Idioma = "es" | "qu";
export type Certeza = "alta" | "media" | "baja";
export interface Entrada {
  es: string;
  qu: string;
  certeza: Certeza;
  /** Archivo y línea de donde sale el texto español (para conectarlo después). */
  fuente: string;
  nota?: string;
}

export const T = {
  /* ---------- index.html ---------- */
  // index.html:8 · certeza: alta — Nombre de la página: se deja igual.
  "html.titulo": { es: "Cordillera a 3 km", qu: "Cordillera a 3 km", certeza: "alta", fuente: "index.html:8", nota: "Nombre de la página: se deja igual." },
  // index.html:7 · certeza: media
  "html.descripcion": { es: "Pronóstico del tiempo afinado a 3 km para la Cordillera Blanca: heladas, montaña, carretera y distritos.", qu: "Cordillera Blancapaq 3 km-man allichashqa pronóstico: qasakuna, hirka, carretera y distritokuna.", certeza: "media", fuente: "index.html:7" },
  // index.html:13 · certeza: media
  "html.noscript": { es: "Esta página necesita JavaScript para mostrar el relieve y el pronóstico.", qu: "Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikachinanpaq.", certeza: "media", fuente: "index.html:13" },

  /* ---------- App.tsx ---------- */
  // App.tsx:75 · certeza: media
  "app.error.webgl": { es: "Este navegador no puede mostrar el relieve 3D (WebGL).", qu: "Kay navegadorqa manam 3D hirkakunata rikachiyta puedintsu (WebGL).", certeza: "media", fuente: "App.tsx:75" },
  // App.tsx:75 · certeza: media
  "app.error.carga": { es: "No se pudo cargar la página: {msg}", qu: "Manam páginata kichayta puedirqantsu: {msg}", certeza: "media", fuente: "App.tsx:75" },
  // App.tsx:84 · certeza: media
  "app.lienzo.aria": { es: "Relieve 3D de la Cordillera Blanca con imagen satelital y capas del pronóstico", qu: "Cordillera Blancapa 3D hirkankuna, satélite fotowan y pronósticopa capankunawan", certeza: "media", fuente: "App.tsx:84" },

  /* ---------- ui/Carga.tsx ---------- */
  // ui/Carga.tsx:63 · certeza: media — Préstamo «cargay» + progresivo -yka-.
  "carga.aria": { es: "Cargando", qu: "Cargaykan", certeza: "media", fuente: "ui/Carga.tsx:63", nota: "Préstamo «cargay» + progresivo -yka-." },
  // ui/Carga.tsx:5 · certeza: baja — «rasun» (verdadero) y «leey» (leer) son préstamos; revisar si suena natural.
  "carga.frase.relieve": { es: "Leyendo el relieve real…", qu: "Hirkakunapa rasun kayninta leeykaa…", certeza: "baja", fuente: "ui/Carga.tsx:5", nota: "«rasun» (verdadero) y «leey» (leer) son préstamos; revisar si suena natural." },
  // ui/Carga.tsx:5 · certeza: media — Se usa «churay» (poner) en vez de «pegar».
  "carga.frase.satelite": { es: "Pegando la imagen satelital…", qu: "Satélite fotota churaykaa…", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "Se usa «churay» (poner) en vez de «pegar»." },
  // ui/Carga.tsx:5 · certeza: media — «llapan pachapaq» = «para todo el mundo» como equivalente de «global».
  "carga.frase.gfs": { es: "Abriendo el pronóstico global de 27 km…", qu: "Llapan pachapaq 27 km pronósticota kichaykaa…", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "«llapan pachapaq» = «para todo el mundo» como equivalente de «global»." },
  // ui/Carga.tsx:5 · certeza: media — «wayqu» (quebrada) por reduplicación = «cada quebrada». Verificar si en Huaylas se prefiere otra palabra para quebrada.
  "carga.frase.afinar": { es: "Afinando a 3 km, quebrada por quebrada…", qu: "3 km-man allichaykaa, wayqu wayqu…", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "«wayqu» (quebrada) por reduplicación = «cada quebrada». Verificar si en Huaylas se prefiere otra palabra para quebrada." },
  // ui/Carga.tsx:5 · certeza: media — «akray» = escoger (Áncash, sur: akllay).
  "carga.frase.listo": { es: "Listo. Elija cómo entrar.", qu: "Listunam. Akray imanaw yaykunaykipaq.", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "«akray» = escoger (Áncash, sur: akllay)." },
  // ui/Carga.tsx:69 · certeza: media — Botón de entrada: crítico.
  "carga.btn.sonido": { es: "Entrar con sonido", qu: "Sonidowan yaykuy", certeza: "media", fuente: "ui/Carga.tsx:69", nota: "Botón de entrada: crítico." },
  // ui/Carga.tsx:70 · certeza: media — Botón de entrada: crítico. «upalla» = callado.
  "carga.btn.silencio": { es: "Entrar en silencio", qu: "Upalla yaykuy", certeza: "media", fuente: "ui/Carga.tsx:70", nota: "Botón de entrada: crítico. «upalla» = callado." },

  /* ---------- ui/Portada.tsx ---------- */
  // ui/Portada.tsx:39 · certeza: alta — Solo nombres propios.
  "portada.ceja": { es: "Cordillera Blanca · Callejón de Huaylas · Áncash", qu: "Cordillera Blanca · Callejón de Huaylas · Áncash", certeza: "alta", fuente: "ui/Portada.tsx:39", nota: "Solo nombres propios." },
  // ui/Portada.tsx:40 · certeza: media — Primera parte del título (componente Partido).
  "portada.titulo": { es: "La cordillera,", qu: "Cordilleraqa,", certeza: "media", fuente: "ui/Portada.tsx:40", nota: "Primera parte del título (componente Partido)." },
  // ui/Portada.tsx:40 · certeza: media — Segunda parte, resaltada.
  "portada.titulo.resalte": { es: "a 3 km.", qu: "3 km-chaw.", certeza: "media", fuente: "ui/Portada.tsx:40", nota: "Segunda parte, resaltada." },
  // ui/Portada.tsx:41 · certeza: baja — Frase larga; «chaay» = llegar (Áncash).
  "portada.bajada": { es: "El pronóstico global llega en cuadros de 27 km. Nuestro modelo lo afina a 3 km, quebrada por quebrada, para saber si hiela en su chacra, si hay viento en la cumbre o hielo en la carretera.", qu: "Llapan pachapaq pronósticoqa 27 km cuadrokunallam chaamun. Kay modeloqa 3 km-man allichan, wayqu wayqu, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, carreterachaw chullunku kanqa o manatsu yachanaykipaq.", certeza: "baja", fuente: "ui/Portada.tsx:41", nota: "Frase larga; «chaay» = llegar (Áncash)." },
  // ui/Portada.tsx:43, ui/Portada.tsx:89 · certeza: media — Literalmente «¿para qué quiere esto?». Botón de entrada principal.
  "portada.btn.elige": { es: "¿Para qué lo va a usar?", qu: "¿Imapaqtaq kayta munanki?", certeza: "media", fuente: "ui/Portada.tsx:43, ui/Portada.tsx:89", nota: "Literalmente «¿para qué quiere esto?». Botón de entrada principal." },
  // ui/Portada.tsx:44 · certeza: media
  "portada.btn.ver": { es: "Ver cómo se afina", qu: "Imanaw allichakunqanta rikay", certeza: "media", fuente: "ui/Portada.tsx:44" },
  // ui/Portada.tsx:47 · certeza: alta
  "portada.baje": { es: "Baje", qu: "Uraykuy", certeza: "alta", fuente: "ui/Portada.tsx:47" },
  // ui/Portada.tsx:50 · certeza: media — Tras número no se pone plural (-kuna) en quechua.
  "portada.cinta1": { es: "GFS 27 km → 3 km · Temperatura · Humedad · Viento U/V · 48 horas · Hora de Perú · Heladas · Montaña · Carretera · Distritos · ", qu: "GFS 27 km → 3 km · Temperatura · Humedad · Wayra U/V · 48 hora · Perú hora · Qasakuna · Hirka · Carretera · Distritokuna · ", certeza: "media", fuente: "ui/Portada.tsx:50", nota: "Tras número no se pone plural (-kuna) en quechua." },
  // ui/Portada.tsx:55 · certeza: media
  "portada.res.ceja": { es: "01 · Del cuadro grueso al relieve", qu: "01 · Hatun cuadropita hirkakunaman", certeza: "media", fuente: "ui/Portada.tsx:55" },
  // ui/Portada.tsx:57 · certeza: baja — «kanaw» = así; «rahu» = nevado; «pampa» por «valle».
  "portada.res.frase": { es: "Así ve la cordillera un pronóstico global: bloques de 27 km donde un valle y un nevado comparten el mismo número. Los bloques son los puntos reales del GFS que entran al modelo. Siga bajando y mire cómo se afina desde el Huascarán.", qu: "Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk pampa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta.", certeza: "baja", fuente: "ui/Portada.tsx:57", nota: "«kanaw» = así; «rahu» = nevado; «pampa» por «valle»." },
  // ui/Portada.tsx:59, escena.ts:190 · certeza: media
  "portada.res.nota.gfs": { es: "Pronóstico global (GFS) · cada cuadro ≈ 85 celdas finas", qu: "Llapan pachapaq pronóstico (GFS) · huk cuadro ≈ 85 ichik celda", certeza: "media", fuente: "ui/Portada.tsx:59, escena.ts:190" },
  // ui/Portada.tsx:66 · certeza: baja — Nominalización con -nqa-n: verificar si es la forma de Huaylas.
  "portada.ve.ceja": { es: "02 · Lo que ve el modelo", qu: "02 · Modelo ima rikanqan", certeza: "baja", fuente: "ui/Portada.tsx:66", nota: "Nominalización con -nqa-n: verificar si es la forma de Huaylas." },
  // ui/Portada.tsx:67 · certeza: alta — «chusku» = 4 (Áncash; sur: tawa).
  "portada.ve.titulo": { es: "Cada hora, cuatro mapas.", qu: "Hora hora, chusku mapa.", certeza: "alta", fuente: "ui/Portada.tsx:67", nota: "«chusku» = 4 (Áncash; sur: tawa)." },
  // ui/Portada.tsx:68 · certeza: baja
  "portada.ve.bajada": { es: "Pase el cursor por el relieve para leer cualquier punto. Cambie de variable y mire cómo se reconfigura el mapa.", qu: "Cursorta hirkakunapa hananpa apay, maypis puntuta leenaykipaq. Variableta trukay, y rikay imanaw mapa yapay churakunqanta.", certeza: "baja", fuente: "ui/Portada.tsx:68" },
  // ui/Portada.tsx:69 · certeza: media
  "portada.ve.grupo.aria": { es: "Variable del mapa", qu: "Mapapa variablin", certeza: "media", fuente: "ui/Portada.tsx:69" },
  // ui/Portada.tsx:70, ui/vistas/Subir.tsx:69 · certeza: alta — Préstamo de uso común.
  "var.temperatura": { es: "Temperatura", qu: "Temperatura", certeza: "alta", fuente: "ui/Portada.tsx:70, ui/vistas/Subir.tsx:69", nota: "Préstamo de uso común." },
  // ui/Portada.tsx:70 · certeza: alta — Préstamo técnico.
  "var.humedad": { es: "Humedad", qu: "Humedad", certeza: "alta", fuente: "ui/Portada.tsx:70", nota: "Préstamo técnico." },
  // ui/Portada.tsx:70, ui/vistas/Subir.tsx:70 · certeza: alta
  "var.viento": { es: "Viento", qu: "Wayra", certeza: "alta", fuente: "ui/Portada.tsx:70, ui/vistas/Subir.tsx:70" },
  // ui/Portada.tsx:70 · certeza: alta
  "var.heladas": { es: "Heladas", qu: "Qasakuna", certeza: "alta", fuente: "ui/Portada.tsx:70" },
  // ui/Portada.tsx:76, ui/Vistas.tsx:59 · certeza: media — «sayachiy» = hacer parar.
  "reloj.pausar": { es: "Pausar", qu: "Sayachiy", certeza: "media", fuente: "ui/Portada.tsx:76, ui/Vistas.tsx:59", nota: "«sayachiy» = hacer parar." },
  // ui/Portada.tsx:76 · certeza: media
  "reloj.reproducirHoras": { es: "Reproducir las {n} horas", qu: "{n} horata purichiy", certeza: "media", fuente: "ui/Portada.tsx:76" },

  /* ---------- ui/Vistas.tsx ---------- */
  // ui/Vistas.tsx:59 · certeza: media — «purichiy» = hacer andar.
  "reloj.reproducir": { es: "Reproducir", qu: "Purichiy", certeza: "media", fuente: "ui/Vistas.tsx:59", nota: "«purichiy» = hacer andar." },

  /* ---------- ui/Portada.tsx ---------- */
  // ui/Portada.tsx:77, ui/Vistas.tsx:62 · certeza: media
  "reloj.aria": { es: "Hora del pronóstico", qu: "Pronósticopa horan", certeza: "media", fuente: "ui/Portada.tsx:77, ui/Vistas.tsx:62" },
  // ui/Portada.tsx:84 · certeza: media
  "portada.cinta2": { es: "Mi chacra · Voy a subir · Voy a viajar · Mi distrito · Cómo funciona · Una cordillera, cinco preguntas · ", qu: "Chakraa · Witsashaq · Aywakushaq · Distritoo · Imanaw rurakun · Huk cordillera, pichqa tapukuy · ", certeza: "media", fuente: "ui/Portada.tsx:84" },
  // ui/Portada.tsx:88 · certeza: media
  "portada.elige.ceja": { es: "03 · Una cordillera, cinco preguntas", qu: "03 · Huk cordillera, pichqa tapukuy", certeza: "media", fuente: "ui/Portada.tsx:88" },
  // ui/Portada.tsx:95 · certeza: alta
  "cursor.abrir": { es: "Abrir", qu: "Kichay", certeza: "alta", fuente: "ui/Portada.tsx:95" },
  // ui/Portada.tsx:106 · certeza: baja — Créditos y licencias: los nombres no se traducen.
  "portada.creditos": { es: "Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. {fuente}", qu: "Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente}", certeza: "baja", fuente: "ui/Portada.tsx:106", nota: "Créditos y licencias: los nombres no se traducen." },
  // ui/Portada.tsx:33 · certeza: media
  "portada.fuente.ejemplo": { es: "Pronóstico: datos de ejemplo.", qu: "Pronóstico: ejemplo datokuna.", certeza: "media", fuente: "ui/Portada.tsx:33" },
  // ui/Portada.tsx:33 · certeza: media — {modelo} viene de los datos (en español).
  "portada.fuente.real": { es: "Pronóstico: GFS de Open-Meteo afinado con el modelo del equipo ({modelo}).", qu: "Pronóstico: Open-Meteo-pa GFS, equipopa modelonwan allichashqa ({modelo}).", certeza: "media", fuente: "ui/Portada.tsx:33", nota: "{modelo} viene de los datos (en español)." },
  // ui/Portada.tsx:8 · certeza: alta
  "leyenda.temp": { es: "TEMPERATURA · °C", qu: "TEMPERATURA · °C", certeza: "alta", fuente: "ui/Portada.tsx:8" },
  // ui/Portada.tsx:9 · certeza: media — Se deja el término técnico.
  "leyenda.humedad": { es: "HUMEDAD RELATIVA · %", qu: "HUMEDAD RELATIVA · %", certeza: "media", fuente: "ui/Portada.tsx:9", nota: "Se deja el término técnico." },
  // ui/Portada.tsx:10 · certeza: media
  "leyenda.viento": { es: "VIENTO · km/h · las líneas siguen U/V", qu: "WAYRA · km/h · rayakunaqa U/V-ta qatiyan", certeza: "media", fuente: "ui/Portada.tsx:10" },
  // ui/Portada.tsx:11 · certeza: media — «shamuq paqas» = la noche que viene.
  "leyenda.helada": { es: "HELADA EN LA PRÓXIMA NOCHE · zona agrícola", qu: "SHAMUQ PAQASPA QASAN · chakrakuna", certeza: "media", fuente: "ui/Portada.tsx:11", nota: "«shamuq paqas» = la noche que viene." },
  // ui/Portada.tsx:11 · certeza: media
  "leyenda.helada.blanca": { es: "blanca (escarcha)", qu: "yuraq (escarcha)", certeza: "media", fuente: "ui/Portada.tsx:11" },
  // ui/Portada.tsx:11 · certeza: media
  "leyenda.helada.negra": { es: "negra (aire seco)", qu: "yana (chaki wayra)", certeza: "media", fuente: "ui/Portada.tsx:11" },

  /* ---------- ui/Iconos.tsx ---------- */
  // ui/Iconos.tsx:17 · certeza: alta — Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico.
  "vista.chacra.t": { es: "Mi chacra", qu: "Chakraa", certeza: "alta", fuente: "ui/Iconos.tsx:17", nota: "Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico." },
  // ui/Iconos.tsx:17 · certeza: alta
  "vista.chacra.sub": { es: "heladas", qu: "qasakuna", certeza: "alta", fuente: "ui/Iconos.tsx:17" },
  // ui/Iconos.tsx:17 · certeza: media
  "vista.chacra.desc": { es: "Saber si hiela esta noche y qué hacer antes.", qu: "Kanan paqas qasanqa o manatsu, y puntata imata ruranaykita yachay.", certeza: "media", fuente: "ui/Iconos.tsx:17" },
  // ui/Iconos.tsx:18 · certeza: media — «witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico.
  "vista.subir.t": { es: "Voy a subir", qu: "Witsashaq", certeza: "media", fuente: "ui/Iconos.tsx:18", nota: "«witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico." },
  // ui/Iconos.tsx:18 · certeza: alta
  "vista.subir.sub": { es: "montaña", qu: "hirka", certeza: "alta", fuente: "ui/Iconos.tsx:18" },
  // ui/Iconos.tsx:18 · certeza: media — «ventana» se traduce como «alli horakuna» (horas buenas) en toda la página.
  "vista.subir.desc": { es: "Frío, viento y la mejor ventana en la montaña.", qu: "Chiri, wayra, y hirkaman witsanapaq mas alli horakuna.", certeza: "media", fuente: "ui/Iconos.tsx:18", nota: "«ventana» se traduce como «alli horakuna» (horas buenas) en toda la página." },
  // ui/Iconos.tsx:19 · certeza: media — «aywakuy» = irse. Botón de entrada: crítico.
  "vista.viajar.t": { es: "Voy a viajar", qu: "Aywakushaq", certeza: "media", fuente: "ui/Iconos.tsx:19", nota: "«aywakuy» = irse. Botón de entrada: crítico." },
  // ui/Iconos.tsx:19 · certeza: alta — Préstamo.
  "vista.viajar.sub": { es: "carretera", qu: "carretera", certeza: "alta", fuente: "ui/Iconos.tsx:19", nota: "Préstamo." },
  // ui/Iconos.tsx:19 · certeza: media — «chullunku» = hielo; alternativa «qasa». Confirmar cuál se usa para hielo en la pista.
  "vista.viajar.desc": { es: "Hielo en la carretera por Punta Olímpica.", qu: "Punta Olímpica carreterachaw chullunku.", certeza: "media", fuente: "ui/Iconos.tsx:19", nota: "«chullunku» = hielo; alternativa «qasa». Confirmar cuál se usa para hielo en la pista." },
  // ui/Iconos.tsx:20 · certeza: media — Préstamo + posesivo 1.ª. Botón de entrada: crítico.
  "vista.distrito.t": { es: "Mi distrito", qu: "Distritoo", certeza: "media", fuente: "ui/Iconos.tsx:20", nota: "Préstamo + posesivo 1.ª. Botón de entrada: crítico." },
  // ui/Iconos.tsx:20 · certeza: alta
  "vista.distrito.sub": { es: "municipio", qu: "municipio", certeza: "alta", fuente: "ui/Iconos.tsx:20" },
  // ui/Iconos.tsx:20 · certeza: media
  "vista.distrito.desc": { es: "Qué sectores priorizar esta noche.", qu: "Kanan paqas ima sectorkunata puntata rikana.", certeza: "media", fuente: "ui/Iconos.tsx:20" },
  // ui/Iconos.tsx:21, ui/vistas/Como.tsx:12 · certeza: media — «imanaw» (pronunciado [imanö]) = cómo.
  "vista.como.t": { es: "Cómo funciona", qu: "Imanaw rurakun", certeza: "media", fuente: "ui/Iconos.tsx:21, ui/vistas/Como.tsx:12", nota: "«imanaw» (pronunciado [imanö]) = cómo." },
  // ui/Iconos.tsx:21 · certeza: media
  "vista.como.sub": { es: "método", qu: "método", certeza: "media", fuente: "ui/Iconos.tsx:21" },
  // ui/Iconos.tsx:21 · certeza: media
  "vista.como.desc": { es: "Del pronóstico global a 3 km, para curiosos y jurado.", qu: "Llapan pachapaq pronósticopita 3 km-man, yachakuqkunapaq y juradopaq.", certeza: "media", fuente: "ui/Iconos.tsx:21" },

  /* ---------- ui/Barra.tsx ---------- */
  // ui/Barra.tsx:30 · certeza: alta — Nombre de la página.
  "barra.marca": { es: "Cordillera a 3 km", qu: "Cordillera a 3 km", certeza: "alta", fuente: "ui/Barra.tsx:30", nota: "Nombre de la página." },
  // ui/Barra.tsx:31 · certeza: media
  "barra.nav.aria": { es: "Secciones", qu: "Rakikuna", certeza: "media", fuente: "ui/Barra.tsx:31" },
  // ui/Barra.tsx:32 · certeza: media — «qallay» = empezar.
  "barra.inicio": { es: "Inicio", qu: "Qallay", certeza: "media", fuente: "ui/Barra.tsx:32", nota: "«qallay» = empezar." },
  // ui/Barra.tsx:39, ui/Barra.tsx:40 · certeza: alta — Préstamo.
  "barra.sonido": { es: "Sonido", qu: "Sonido", certeza: "alta", fuente: "ui/Barra.tsx:39, ui/Barra.tsx:40", nota: "Préstamo." },
  // ui/Barra.tsx:25 · certeza: media
  "barra.sello.ejemplo": { es: "Datos de ejemplo", qu: "Ejemplo datokuna", certeza: "media", fuente: "ui/Barra.tsx:25" },
  // ui/Barra.tsx:26 · certeza: alta — {fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español.
  "barra.sello.real": { es: "Pronóstico · {fecha}", qu: "Pronóstico · {fecha}", certeza: "alta", fuente: "ui/Barra.tsx:26", nota: "{fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español." },

  /* ---------- ui/Vistas.tsx ---------- */
  // ui/Vistas.tsx:78 · certeza: baja
  "vistas.riel.aria": { es: "Vistas", qu: "Rikanakuna", certeza: "baja", fuente: "ui/Vistas.tsx:78" },
  // ui/Vistas.tsx:88 · certeza: alta
  "vistas.girar": { es: "Girar", qu: "Muyuchiy", certeza: "alta", fuente: "ui/Vistas.tsx:88" },
  // ui/Vistas.tsx:89 · certeza: media
  "vistas.volver": { es: "Volver al lugar", qu: "Kaqninman kutiy", certeza: "media", fuente: "ui/Vistas.tsx:89" },
  // ui/Vistas.tsx:24 · certeza: media
  "leyenda.chacra.meta": { es: "Helada · mínima de la noche", qu: "Qasa · paqaspa mas chiri kaynin", certeza: "media", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:24 · certeza: alta
  "leyenda.chacra.blanca": { es: "Blanca", qu: "Yuraq", certeza: "alta", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:24 · certeza: alta
  "leyenda.chacra.negra": { es: "Negra", qu: "Yana", certeza: "alta", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:24 · certeza: media — «yaqa» = casi.
  "leyenda.chacra.cerca0": { es: "Cerca de 0 °C", qu: "Yaqa 0 °C", certeza: "media", fuente: "ui/Vistas.tsx:24", nota: "«yaqa» = casi." },
  // ui/Vistas.tsx:24 · certeza: media
  "leyenda.chacra.nota": { es: "Solo zona agrícola y poblada (bajo 4 300 m).", qu: "Chakrakunalla y markakunalla (4 300 m-pita uraypa).", certeza: "media", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:25 · certeza: baja — El sentido del español es ambiguo; revisar junto con el equipo.
  "leyenda.subir.meta": { es: "Semáforo sobre el 0 °C", qu: "0 °C-pa hananchaw semáforo", certeza: "baja", fuente: "ui/Vistas.tsx:25", nota: "El sentido del español es ambiguo; revisar junto con el equipo." },
  // ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 · certeza: media — Áncash [qomer]; color del semáforo: crítico.
  "sem.verde": { es: "Verde", qu: "Qumir", certeza: "media", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65", nota: "Áncash [qomer]; color del semáforo: crítico." },
  // ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 · certeza: media — «qillu» = amarillo; no hay palabra propia para ámbar.
  "sem.ambar": { es: "Ámbar", qu: "Qillu", certeza: "media", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65", nota: "«qillu» = amarillo; no hay palabra propia para ámbar." },
  // ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 · certeza: alta
  "sem.rojo": { es: "Rojo", qu: "Puka", certeza: "alta", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65" },
  // ui/Vistas.tsx:25 · certeza: media
  "leyenda.subir.nota": { es: "Las líneas finas son el viento del modelo.", qu: "Ñañu rayakunaqa modelopa wayranmi.", certeza: "media", fuente: "ui/Vistas.tsx:25" },
  // ui/Vistas.tsx:26 · certeza: media — Conjetural -chi (Áncash) + condicional -man = «podría haber».
  "leyenda.viajar.meta": { es: "Hielo probable en la vía", qu: "Ñanchaw chullunku kanmanchi", certeza: "media", fuente: "ui/Vistas.tsx:26", nota: "Conjetural -chi (Áncash) + condicional -man = «podría haber»." },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.bajo": { es: "Bajo", qu: "Ichik", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.medio": { es: "Medio", qu: "Chawpi", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.alto": { es: "Alto", qu: "Hatun", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:26 · certeza: baja
  "leyenda.viajar.nota": { es: "Trazo aproximado de la carretera. Fondo: temperatura.", qu: "Carreteraqa yaqallam dibujashqa. Qepanchaw: temperatura.", certeza: "baja", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:27 · certeza: media
  "leyenda.distrito.meta": { es: "Prioridad por distrito", qu: "Distrito distritopa prioridadnin", certeza: "media", fuente: "ui/Vistas.tsx:27" },
  // ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 · certeza: media — Valor de datos (modelo.ts:71): traducir al mostrar.
  "prioridad.Alta": { es: "Alta", qu: "Hatun", certeza: "media", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39", nota: "Valor de datos (modelo.ts:71): traducir al mostrar." },
  // ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 · certeza: media
  "prioridad.Media": { es: "Media", qu: "Chawpi", certeza: "media", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39" },
  // ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39 · certeza: media
  "prioridad.Baja": { es: "Baja", qu: "Ichik", certeza: "media", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39" },
  // ui/Vistas.tsx:27 · certeza: baja
  "leyenda.distrito.nota": { es: "Altura de la columna: parte de la zona agrícola que hiela.", qu: "Columnapa hatun kaynin: chakrakunapita ayka qasanqan.", certeza: "baja", fuente: "ui/Vistas.tsx:27" },
  // ui/Vistas.tsx:42 · certeza: media
  "mapa.aria": { es: "Vista del mapa", qu: "Mapata imanaw rikay", certeza: "media", fuente: "ui/Vistas.tsx:42" },
  // ui/Vistas.tsx:33 · certeza: alta
  "mapa.satelital.t": { es: "Satelital", qu: "Satélite", certeza: "alta", fuente: "ui/Vistas.tsx:33" },
  // ui/Vistas.tsx:33 · certeza: media
  "mapa.satelital.d": { es: "Solo la imagen satelital, sin la capa de datos", qu: "Satélite fotolla, datokunapa capan mana kaptin", certeza: "media", fuente: "ui/Vistas.tsx:33" },
  // ui/Vistas.tsx:34 · certeza: media — «chaqruy» = mezclar.
  "mapa.mixta.t": { es: "Mixta", qu: "Chaqrushqa", certeza: "media", fuente: "ui/Vistas.tsx:34", nota: "«chaqruy» = mezclar." },
  // ui/Vistas.tsx:34 · certeza: media
  "mapa.mixta.d": { es: "Imagen satelital con la capa de datos encima", qu: "Satélite foto, hananchaw datokunapa capanwan", certeza: "media", fuente: "ui/Vistas.tsx:34" },
  // ui/Vistas.tsx:35 · certeza: alta
  "mapa.datos.t": { es: "Datos", qu: "Datokuna", certeza: "alta", fuente: "ui/Vistas.tsx:35" },
  // ui/Vistas.tsx:35 · certeza: media — «uqi» = gris.
  "mapa.datos.d": { es: "Solo la capa de datos sobre el relieve en gris", qu: "Datokunapa capanlla, uqi hirkakunapa hananchaw", certeza: "media", fuente: "ui/Vistas.tsx:35", nota: "«uqi» = gris." },

  /* ---------- ui/texto.ts ---------- */
  // ui/texto.ts:17 · certeza: media — Horas 4–11. «tutapa» = mañana temprano. La forma con «hora» permite pegar sufijos sin guion.
  "hora.manana": { es: "{h} a. m.", qu: "tutapa {h} hora", certeza: "media", fuente: "ui/texto.ts:17", nota: "Horas 4–11. «tutapa» = mañana temprano. La forma con «hora» permite pegar sufijos sin guion." },
  // ui/texto.ts:17 · certeza: media — Horas 1–3: se dicen «de noche».
  "hora.madrugada": { es: "{h} a. m.", qu: "paqas {h} hora", certeza: "media", fuente: "ui/texto.ts:17", nota: "Horas 1–3: se dicen «de noche»." },
  // ui/texto.ts:17 · certeza: media — Horas 13–17. Revisar si en Huaylas es «chisi» o «chishi».
  "hora.tarde": { es: "{h} p. m.", qu: "chisi {h} hora", certeza: "media", fuente: "ui/texto.ts:17", nota: "Horas 13–17. Revisar si en Huaylas es «chisi» o «chishi»." },
  // ui/texto.ts:17 · certeza: media — Horas 18–23.
  "hora.noche": { es: "{h} p. m.", qu: "paqas {h} hora", certeza: "media", fuente: "ui/texto.ts:17", nota: "Horas 18–23." },
  // ui/texto.ts:17 · certeza: alta
  "hora.mediodia": { es: "12 m.", qu: "chawpi hunaq", certeza: "alta", fuente: "ui/texto.ts:17" },
  // ui/texto.ts:17, ui/vistas/Chacra.tsx:66 · certeza: alta
  "hora.medianoche": { es: "12 a. m.", qu: "chawpi paqas", certeza: "alta", fuente: "ui/texto.ts:17, ui/vistas/Chacra.tsx:66" },
  // ui/texto.ts:31 · certeza: media — Locativo pegado a «hora»/«hunaq»/«paqas».
  "hora.aLas": { es: "a las {hora}", qu: "{hora}chaw", certeza: "media", fuente: "ui/texto.ts:31", nota: "Locativo pegado a «hora»/«hunaq»/«paqas»." },

  /* ---------- ui/vistas/Chacra.tsx ---------- */
  // ui/vistas/Chacra.tsx:23, ui/vistas/Chacra.tsx:35, ui/vistas/Chacra.tsx:50 · certeza: media
  "hora.haciaLas": { es: "hacia las {hora}", qu: "yaqa {hora}chaw", certeza: "media", fuente: "ui/vistas/Chacra.tsx:23, ui/vistas/Chacra.tsx:35, ui/vistas/Chacra.tsx:50" },

  /* ---------- ui/texto.ts ---------- */
  // ui/texto.ts:20 · certeza: alta
  "dia.0": { es: "hoy", qu: "kanan", certeza: "alta", fuente: "ui/texto.ts:20" },
  // ui/texto.ts:20 · certeza: alta — «waraa» = mañana (Áncash).
  "dia.1": { es: "mañana", qu: "waraa", certeza: "alta", fuente: "ui/texto.ts:20", nota: "«waraa» = mañana (Áncash)." },
  // ui/texto.ts:20 · certeza: baja — Perífrasis «después de mañana». Podría existir una palabra propia (¿minchaa?); preguntar.
  "dia.2": { es: "pasado mañana", qu: "waraa qepan", certeza: "baja", fuente: "ui/texto.ts:20", nota: "Perífrasis «después de mañana». Podría existir una palabra propia (¿minchaa?); preguntar." },
  // ui/texto.ts:21 · certeza: baja
  "dia.n": { es: "en {n} días", qu: "{n} hunaq qepanchaw", certeza: "baja", fuente: "ui/texto.ts:21" },
  // ui/texto.ts:31, ui/texto.ts:33 · certeza: media — qu: «kanan tutapa 5 horachaw» = hoy a las 5 a. m.
  "cuando.dia": { es: "{dia} {aLas}", qu: "{dia} {aLas}", certeza: "media", fuente: "ui/texto.ts:31, ui/texto.ts:33", nota: "qu: «kanan tutapa 5 horachaw» = hoy a las 5 a. m." },
  // ui/texto.ts:32 · certeza: media — La hora ya lleva «tutapa/paqas».
  "cuando.madrugada": { es: "esta madrugada {aLas}", qu: "kanan {aLas}", certeza: "media", fuente: "ui/texto.ts:32", nota: "La hora ya lleva «tutapa/paqas»." },
  // ui/texto.ts:35 · certeza: alta
  "hora.etiqueta": { es: "{dia} {hora}", qu: "{dia} {hora}", certeza: "media", fuente: "ui/texto.ts:58" },

  /* ---------- datos/modelo.ts ---------- */
  // datos/modelo.ts:89 · certeza: media
  "noche.0": { es: "Esta madrugada", qu: "Kanan tutapa", certeza: "media", fuente: "datos/modelo.ts:89" },
  // datos/modelo.ts:89, ui/vistas/Chacra.tsx:12 · certeza: alta
  "noche.1": { es: "Esta noche", qu: "Kanan paqas", certeza: "alta", fuente: "datos/modelo.ts:89, ui/vistas/Chacra.tsx:12" },
  // datos/modelo.ts:89 · certeza: alta
  "noche.2": { es: "Mañana en la noche", qu: "Waraa paqas", certeza: "alta", fuente: "datos/modelo.ts:89" },
  // datos/modelo.ts:89 · certeza: baja — Ver dia.2.
  "noche.3": { es: "Pasado mañana en la noche", qu: "Waraa qepan paqas", certeza: "baja", fuente: "datos/modelo.ts:89", nota: "Ver dia.2." },
  // datos/modelo.ts:90 · certeza: media
  "noche.corta.0": { es: "Madrugada", qu: "Tutapa", certeza: "media", fuente: "datos/modelo.ts:90" },
  // datos/modelo.ts:90 · certeza: alta
  "noche.corta.1": { es: "Esta noche", qu: "Kanan paqas", certeza: "alta", fuente: "datos/modelo.ts:90" },
  // datos/modelo.ts:90 · certeza: alta
  "noche.corta.2": { es: "Mañana", qu: "Waraa", certeza: "alta", fuente: "datos/modelo.ts:90" },
  // datos/modelo.ts:90 · certeza: baja
  "noche.corta.3": { es: "Pasado mañana", qu: "Waraa qepan", certeza: "baja", fuente: "datos/modelo.ts:90" },

  /* ---------- ui/vistas/comunes.tsx ---------- */
  // ui/vistas/comunes.tsx:10 · certeza: alta
  "comunes.noche.aria": { es: "Noche", qu: "Paqas", certeza: "alta", fuente: "ui/vistas/comunes.tsx:10" },
  // ui/vistas/comunes.tsx:40 · certeza: media
  "comunes.ejemplo": { es: "Datos de ejemplo: la página todavía no muestra la salida del modelo.", qu: "Ejemplo datokunam: kay páginaqa manaraqmi modelopa willakuyninta rikachintsu.", certeza: "media", fuente: "ui/vistas/comunes.tsx:40" },

  /* ---------- ui/vistas/Chacra.tsx ---------- */
  // ui/vistas/Chacra.tsx:13 · certeza: media — Titular de helada: crítico. En qu va en futuro («helará»).
  "chacra.titulo.hiela": { es: "{noche} hiela en {lugar}", qu: "{noche} {lugar}chaw qasanqa", certeza: "media", fuente: "ui/vistas/Chacra.tsx:13", nota: "Titular de helada: crítico. En qu va en futuro («helará»)." },
  // ui/vistas/Chacra.tsx:13 · certeza: media — Titular de helada: crítico.
  "chacra.titulo.nohiela": { es: "{noche} no hiela en {lugar}", qu: "{noche} {lugar}chaw manam qasanqatsu", certeza: "media", fuente: "ui/vistas/Chacra.tsx:13", nota: "Titular de helada: crítico." },
  // ui/vistas/Chacra.tsx:14 · certeza: media
  "chacra.tipo.negra": { es: "negra (aire seco, sin escarcha visible)", qu: "yana qasa (chaki wayra, escarcha mana rikakuptin)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:14" },
  // ui/vistas/Chacra.tsx:14 · certeza: media
  "chacra.tipo.blanca": { es: "blanca (con escarcha)", qu: "yuraq qasa (escarchawan)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:14" },
  // ui/vistas/Chacra.tsx:16 · certeza: media
  "chacra.masfria.esta": { es: "La noche más fría de las próximas {n} h.", qu: "Shamuq {n} horachaw mas chiri paqas.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:16" },
  // ui/vistas/Chacra.tsx:16 · certeza: media
  "chacra.masfria.otra": { es: "{otra} será más fría: {temp} °C.", qu: "{otra} mas chirim kanqa: {temp} °C.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:16" },
  // ui/vistas/Chacra.tsx:23 · certeza: media — Consejo: crítico.
  "chacra.consejo.no": { es: "No se espera helada. La mínima sería de {temp} °C {haciaLas}.", qu: "Manam qasa kanqatsu. Mas chiri kaqqa {temp} °C kanqa, {haciaLas}.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:23", nota: "Consejo: crítico." },
  // ui/vistas/Chacra.tsx:27 · certeza: media — «yarpay» = recuerde/piense.
  "chacra.consejo.ojo": { es: "Ojo:", qu: "Yarpay:", certeza: "media", fuente: "ui/vistas/Chacra.tsx:27", nota: "«yarpay» = recuerde/piense." },
  // ui/vistas/Chacra.tsx:27 · certeza: baja — Consejo: crítico. «waraantin» = al día siguiente.
  "chacra.consejo.negra": { es: "con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente.", qu: "chaki wayrawanqa escarcha mana rikakuptinpis qasanmi; chakra malograkushqanqa waraantinllam rikakun.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:27", nota: "Consejo: crítico. «waraantin» = al día siguiente." },
  // ui/vistas/Chacra.tsx:28 · certeza: media — Consejo: crítico.
  "chacra.consejo.blanca": { es: "Al amanecer habrá escarcha visible sobre las hojas.", qu: "Waraaptinqa rapikunapa hananchaw escarcha rikakunqa.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:28", nota: "Consejo: crítico." },
  // ui/vistas/Chacra.tsx:29 · certeza: media — Consejo: crítico. Confirmar verbo «parquy» (regar).
  "chacra.consejo.riegue": { es: "Riegue en la tarde: el suelo húmedo guarda más calor.", qu: "Chisichaw parquy: huqu allpaqa mas rupayta waqaychan.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:29", nota: "Consejo: crítico. Confirmar verbo «parquy» (regar)." },
  // ui/vistas/Chacra.tsx:30 · certeza: media — Consejo: crítico. «manaraq chaaptin» = antes de que llegue.
  "chacra.consejo.cubra": { es: "Cubra almácigos y hortalizas tiernas con paja o plástico antes de las 9 p. m.", qu: "Paqas 9 hora manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:30", nota: "Consejo: crítico. «manaraq chaaptin» = antes de que llegue." },
  // ui/vistas/Chacra.tsx:31 · certeza: media — Consejo: crítico. Literal: «proteja de la helada a las crías».
  "chacra.consejo.animales": { es: "Abrigue a los animales tiernos.", qu: "Uña uywakunata qasapita waqaychay.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:31", nota: "Consejo: crítico. Literal: «proteja de la helada a las crías»." },
  // ui/vistas/Chacra.tsx:34 · certeza: media
  "chacra.detalle.fuerte": { es: " (helada fuerte)", qu: " (sinchi qasa)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:34 · certeza: media
  "chacra.detalle.fuerteTipo": { es: " (helada fuerte, {tipo})", qu: " (sinchi qasa, {tipo})", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:34 · certeza: alta
  "chacra.detalle.helada": { es: " (helada)", qu: " (qasa)", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:34 · certeza: media — En qu el adjetivo va antes del nombre.
  "chacra.detalle.heladaTipo": { es: " (helada {tipo})", qu: " ({tipo} qasa)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34", nota: "En qu el adjetivo va antes del nombre." },
  // ui/vistas/Chacra.tsx:34 · certeza: media
  "chacra.detalle.no": { es: " (sin helada)", qu: " (mana qasayuq)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:34 · certeza: alta — Valor de datos TipoHelada (modelo.ts:14).
  "tipo.negra": { es: "negra", qu: "yana", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34", nota: "Valor de datos TipoHelada (modelo.ts:14)." },
  // ui/vistas/Chacra.tsx:34 · certeza: alta
  "tipo.blanca": { es: "blanca", qu: "yuraq", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:35 · certeza: media — Mensaje de WhatsApp: crítico.
  "chacra.aviso.titulo": { es: "AVISO DE HELADA · {lugar}", qu: "QASA WILLAKUY · {lugar}", certeza: "media", fuente: "ui/vistas/Chacra.tsx:35", nota: "Mensaje de WhatsApp: crítico." },
  // ui/vistas/Chacra.tsx:35 · certeza: media — Mensaje de WhatsApp: crítico.
  "chacra.aviso.linea": { es: "{noche}: mínima de {temp} °C {haciaLas}{detalle}.", qu: "{noche}: mas chiri {temp} °C, {haciaLas}{detalle}.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:35", nota: "Mensaje de WhatsApp: crítico." },
  // ui/vistas/Chacra.tsx:36 · certeza: media — Mensaje de WhatsApp: crítico.
  "chacra.aviso.no": { es: "No hace falta proteger los cultivos.", qu: "Manam precisotsu chakrakunata waqaychay.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:36", nota: "Mensaje de WhatsApp: crítico." },
  // ui/vistas/Chacra.tsx:36 · certeza: media — Mensaje de WhatsApp: crítico.
  "chacra.aviso.si": { es: "Riegue en la tarde y cubra almácigos antes de las 9 p. m.", qu: "Chisichaw parquy, y paqas 9 hora manaraq chaaptin almácigokunata qatay.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:36", nota: "Mensaje de WhatsApp: crítico." },
  // ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 · certeza: media
  "aviso.pie": { es: "Pronóstico afinado a 3 km{ejemplo}", qu: "3 km-man allichashqa pronóstico{ejemplo}", certeza: "media", fuente: "ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15" },
  // ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15 · certeza: media
  "aviso.pie.ejemplo": { es: " · datos de ejemplo", qu: " · ejemplo datokuna", certeza: "media", fuente: "ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15" },
  // ui/vistas/Chacra.tsx:43 · certeza: alta
  "chacra.pueblo.aria": { es: "Pueblo", qu: "Marka", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:43" },
  // ui/vistas/Chacra.tsx:48 · certeza: alta
  "chacra.meta": { es: "Mi chacra · {alt} m", qu: "Chakraa · {alt} m", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:48" },
  // ui/vistas/Chacra.tsx:50 · certeza: media
  "chacra.cifra": { es: "mínima {haciaLas}", qu: "mas chiri, {haciaLas}", certeza: "media", fuente: "ui/vistas/Chacra.tsx:50" },
  // ui/vistas/Chacra.tsx:52 · certeza: media — Etiqueta de helada: crítico.
  "etq.fuerte": { es: "Helada fuerte", qu: "Sinchi qasa", certeza: "media", fuente: "ui/vistas/Chacra.tsx:52", nota: "Etiqueta de helada: crítico." },
  // ui/vistas/Chacra.tsx:52 · certeza: alta
  "etq.helada": { es: "Helada", qu: "Qasa", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:52" },
  // ui/vistas/Chacra.tsx:52 · certeza: media
  "etq.no": { es: "Sin helada", qu: "Mana qasayuq", certeza: "media", fuente: "ui/vistas/Chacra.tsx:52" },
  // ui/vistas/Chacra.tsx:58 · certeza: media
  "chacra.horaxhora": { es: "Hora por hora", qu: "Hora hora", certeza: "media", fuente: "ui/vistas/Chacra.tsx:58" },
  // ui/vistas/Chacra.tsx:63 · certeza: alta
  "chacra.barra.tip": { es: "{hora} · {temp} °C", qu: "{hora} · {temp} °C", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:63" },
  // ui/vistas/Chacra.tsx:67 · certeza: media
  "chacra.barra.nota": { es: "La barra es más alta cuanto más frío hace.", qu: "Mas chiri kaptinqa, barraqa mas hatunmi.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:67" },
  // ui/vistas/Chacra.tsx:69 · certeza: media
  "chacra.quehacer": { es: "Qué hacer", qu: "Imata rurana", certeza: "media", fuente: "ui/vistas/Chacra.tsx:69" },
  // ui/vistas/Chacra.tsx:70 · certeza: media
  "chacra.aviso.tarjeta": { es: "Aviso para el grupo", qu: "Grupopaq willakuy", certeza: "media", fuente: "ui/vistas/Chacra.tsx:70" },
  // ui/vistas/Chacra.tsx:72 · certeza: media — Botón: crítico.
  "chacra.btn.copiar": { es: "Copiar para WhatsApp", qu: "WhatsApppaq copiay", certeza: "media", fuente: "ui/vistas/Chacra.tsx:72", nota: "Botón: crítico." },
  // ui/vistas/Chacra.tsx:72 · certeza: media
  "chacra.copiado": { es: "Aviso copiado. Péguelo en WhatsApp.", qu: "Willakuyqa copiashqanam. WhatsAppman pegay.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:72" },

  /* ---------- ui/vistas/Subir.tsx ---------- */
  // ui/vistas/Subir.tsx:19 · certeza: media
  "subir.perfil.aria": { es: "Temperatura con la altura hasta {lugar}", qu: "{lugar}yaq alturawan temperatura", certeza: "media", fuente: "ui/vistas/Subir.tsx:19" },
  // ui/vistas/Subir.tsx:25 · certeza: media
  "subir.perfil.iso": { es: "0 °C a {alt} m", qu: "0 °C {alt} m-chaw", certeza: "media", fuente: "ui/vistas/Subir.tsx:25" },
  // ui/vistas/Subir.tsx:28 · certeza: alta
  "subir.perfil.lugar": { es: "{lugar} · {temp} °C", qu: "{lugar} · {temp} °C", certeza: "alta", fuente: "ui/vistas/Subir.tsx:28" },
  // ui/vistas/Subir.tsx:41 · certeza: media
  "subir.tramo.mismoDia": { es: "{dia} de {ini} a {fin}", qu: "{dia} {ini}pita {fin}yaq", certeza: "media", fuente: "ui/vistas/Subir.tsx:41" },
  // ui/vistas/Subir.tsx:42 · certeza: media
  "subir.tramo.otroDia": { es: "de {diaIni} {ini} a {diaFin} {fin}", qu: "{diaIni} {ini}pita {diaFin} {fin}yaq", certeza: "media", fuente: "ui/vistas/Subir.tsx:42" },
  // ui/vistas/Subir.tsx:44 · certeza: media
  "subir.resp.mejor": { es: "Mejor ventana de día: {tramo}", qu: "Witsanapaq mas alli horakuna: {tramo}", certeza: "media", fuente: "ui/vistas/Subir.tsx:44" },
  // ui/vistas/Subir.tsx:44 · certeza: media
  "subir.resp.sin": { es: "Sin ventana verde de día en {n} h", qu: "{n} horachaw, hunaqpa manam qumir hora kantsu", certeza: "media", fuente: "ui/vistas/Subir.tsx:44" },
  // ui/vistas/Subir.tsx:46 · certeza: media
  "subir.motivo.rojoViento": { es: "viento desde 43 km/h", qu: "wayra, 43 km/h o mas", certeza: "media", fuente: "ui/vistas/Subir.tsx:46" },
  // ui/vistas/Subir.tsx:46 · certeza: baja — «sensación térmica» = «chiri musyakun» (se siente el frío).
  "subir.motivo.rojoFrio": { es: "sensación bajo −10 °C", qu: "−10 °C-pita mas chiri musyakun", certeza: "baja", fuente: "ui/vistas/Subir.tsx:46", nota: "«sensación térmica» = «chiri musyakun» (se siente el frío)." },
  // ui/vistas/Subir.tsx:46 · certeza: media
  "subir.motivo.ambarViento": { es: "viento desde 29 km/h", qu: "wayra, 29 km/h o mas", certeza: "media", fuente: "ui/vistas/Subir.tsx:46" },
  // ui/vistas/Subir.tsx:46 · certeza: baja
  "subir.motivo.ambarFrio": { es: "sensación bajo −5 °C", qu: "−5 °C-pita mas chiri musyakun", certeza: "baja", fuente: "ui/vistas/Subir.tsx:46" },
  // ui/vistas/Subir.tsx:46 · certeza: media
  "subir.motivo.ok": { es: "frío y viento manejables", qu: "chiri y wayra aguantakunmi", certeza: "media", fuente: "ui/vistas/Subir.tsx:46" },
  // ui/vistas/Subir.tsx:52 · certeza: media
  "subir.destino.aria": { es: "Destino", qu: "Maymanmi witsanki", certeza: "media", fuente: "ui/vistas/Subir.tsx:52" },
  // ui/vistas/Subir.tsx:56 · certeza: media
  "subir.meta": { es: "Voy a subir · {alt} m", qu: "Witsashaq · {alt} m", certeza: "media", fuente: "ui/vistas/Subir.tsx:56" },
  // ui/vistas/Subir.tsx:58 · certeza: baja
  "subir.menosDura": { es: "La hora menos dura sería {cuando} (sensación de {sens} °C).", qu: "Mas pishi chiri hora kanman {cuando} ({sens} °C musyakunqa).", certeza: "baja", fuente: "ui/vistas/Subir.tsx:58" },
  // ui/vistas/Subir.tsx:60 · certeza: baja
  "subir.corta": { es: "Ventana corta: solo {largo} en verde.", qu: "Ichik horakunalla: {largo} qumir.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:60" },
  // ui/vistas/Subir.tsx:60 · certeza: media
  "subir.largo.uno": { es: "1 hora", qu: "huk horalla", certeza: "media", fuente: "ui/vistas/Subir.tsx:60" },
  // ui/vistas/Subir.tsx:60 · certeza: baja
  "subir.largo.varios": { es: "{n} horas seguidas", qu: "{n} hora qatiqlla", certeza: "baja", fuente: "ui/vistas/Subir.tsx:60" },
  // ui/vistas/Subir.tsx:61 · certeza: media — En es va precedida de un espacio al concatenar.
  "subir.otra": { es: "La siguiente ventana de día es {tramo}.", qu: "Qatiqnin alli horakuna: {tramo}.", certeza: "media", fuente: "ui/vistas/Subir.tsx:61", nota: "En es va precedida de un espacio al concatenar." },
  // ui/vistas/Subir.tsx:61 · certeza: media
  "subir.noOtra": { es: "No hay otra ventana verde de día en el pronóstico.", qu: "Pronósticochaw manam huk qumir horakuna kantsu hunaqpa.", certeza: "media", fuente: "ui/vistas/Subir.tsx:61" },
  // ui/vistas/Subir.tsx:63 · certeza: baja
  "subir.cifra": { es: "sensación térmica {cuando}", qu: "chiri musyakun {cuando}", certeza: "baja", fuente: "ui/vistas/Subir.tsx:63" },
  // ui/vistas/Subir.tsx:71 · certeza: baja — Rótulo corto seguido de «{alt} m».
  "subir.dato.iso": { es: "0 °C a", qu: "0 °C altura", certeza: "baja", fuente: "ui/vistas/Subir.tsx:71", nota: "Rótulo corto seguido de «{alt} m»." },
  // ui/vistas/Subir.tsx:73 · certeza: media
  "subir.nota.luz": { es: "Solo se consideran las horas de luz ({ini} a {fin}).", qu: "Hunaq horakunallam yupakun ({ini}pita {fin}yaq).", certeza: "media", fuente: "ui/vistas/Subir.tsx:73" },
  // ui/vistas/Subir.tsx:76 · certeza: media
  "subir.semaforo.titulo": { es: "Semáforo de {n} h", qu: "{n} horapa semáforon", certeza: "media", fuente: "ui/vistas/Subir.tsx:76" },
  // ui/vistas/Subir.tsx:78 · certeza: media
  "subir.antes.aria": { es: "Una hora antes", qu: "Huk hora puntata", certeza: "media", fuente: "ui/vistas/Subir.tsx:78" },
  // ui/vistas/Subir.tsx:79 · certeza: media
  "subir.despues.aria": { es: "Una hora después", qu: "Huk hora qepata", certeza: "media", fuente: "ui/vistas/Subir.tsx:79" },
  // ui/vistas/Subir.tsx:84 · certeza: alta
  "subir.tira.noche": { es: " · noche", qu: " · paqas", certeza: "alta", fuente: "ui/vistas/Subir.tsx:84" },
  // ui/vistas/Subir.tsx:88 · certeza: media
  "subir.nota.noche": { es: "Las horas de noche se muestran atenuadas: no cuentan para la ventana.", qu: "Paqas horakunaqa opacollam rikakun: alli horakunapaq manam yupakuntsu.", certeza: "media", fuente: "ui/vistas/Subir.tsx:88" },
  // ui/vistas/Subir.tsx:90 · certeza: media
  "subir.altura.titulo": { es: "Temperatura con la altura", qu: "Alturawan temperatura", certeza: "media", fuente: "ui/vistas/Subir.tsx:90" },
  // ui/vistas/Subir.tsx:92 · certeza: baja
  "subir.altura.nota": { es: "La celda de 3 km promedia la ladera ({z} m); el destino está a {alt} m. Se corrige con 6,5 °C menos por cada 1 000 m y el viento crece con la altura: es una estimación.", qu: "3 km celdaqa hirkapa waqtanta chawpinchan ({z} m); maymanmi chaanki {alt} m-chaw kan. Cada 1 000 m-chaw 6,5 °C pishiyan, y wayraqa alturawan mas hatunyan: yaqallam yarpashqa.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:92" },
  // ui/vistas/Subir.tsx:94 · certeza: media — «yarquy» = salir (Áncash).
  "subir.antes.titulo": { es: "Antes de salir", qu: "Manaraq yarquptiki", certeza: "media", fuente: "ui/vistas/Subir.tsx:94", nota: "«yarquy» = salir (Áncash)." },
  // ui/vistas/Subir.tsx:96 · certeza: baja — Aviso de seguridad en montaña: crítico.
  "subir.antes.1": { es: "Estimación del modelo a partir del pronóstico global GFS; no es una medición. El modelo solo calcula temperatura, humedad y viento: {negrita}, y de noviembre a abril es temporada de lluvias en la cordillera.", qu: "Kayqa GFS pronósticopita modelopa yarpashqanmi; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:96", nota: "Aviso de seguridad en montaña: crítico." },
  // ui/vistas/Subir.tsx:96 · certeza: media — Aviso de seguridad: crítico.
  "subir.antes.1.negrita": { es: "no predice lluvia, nieve, nubosidad ni tormentas", qu: "manam tamyata, rasuta, pukutayta ni tormentata willantsu", certeza: "media", fuente: "ui/vistas/Subir.tsx:96", nota: "Aviso de seguridad: crítico." },
  // ui/vistas/Subir.tsx:99 · certeza: baja — ADAPTADA: se evita «rantiy» (en Áncash = comprar). Dice «siempre haga caso a…». Crítico.
  "subir.antes.2": { es: "Es un apoyo para decidir, no reemplaza los avisos oficiales (SENAMHI), a un guía de montaña ni las normas del Parque Nacional Huascarán.", qu: "Kayqa decidinaykipaq yanapakuyllam. Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:99", nota: "ADAPTADA: se evita «rantiy» (en Áncash = comprar). Dice «siempre haga caso a…». Crítico." },
  // ui/vistas/Subir.tsx:102 · certeza: baja
  "subir.antes.3": { es: "Los umbrales del semáforo (sensación bajo −5 °C o viento desde 29 km/h para ámbar; bajo −10 °C o desde 43 km/h para rojo) son criterios del equipo para esta demostración, no un estándar oficial.", qu: "Semáforopa límitenkuna (qillupaq: −5 °C-pita mas chiri musyakuptin o wayra 29 km/h o mas kaptin; pukapaq: −10 °C-pita mas chiri o 43 km/h o mas) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:102" },

  /* ---------- ui/vistas/Viajar.tsx ---------- */
  // ui/vistas/Viajar.tsx:15 · certeza: media
  "viajar.perfil.aria": { es: "Perfil de altura de la ruta con los tramos de hielo probable", qu: "Ñanpa alturan, chullunku kanman tramokunawan", certeza: "media", fuente: "ui/vistas/Viajar.tsx:15" },
  // ui/vistas/Viajar.tsx:26 · certeza: alta
  "viajar.perfil.tunel": { es: "Túnel 4 735 m", qu: "Túnel 4 735 m", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:26" },
  // ui/vistas/Viajar.tsx:39 · certeza: media — Titular: crítico.
  "viajar.titulo.uno": { es: "Hielo probable en {n} tramo", qu: "{n} tramochaw chullunku kanmanchi", certeza: "media", fuente: "ui/vistas/Viajar.tsx:39", nota: "Titular: crítico." },
  // ui/vistas/Viajar.tsx:39 · certeza: media — En qu no hay plural tras número.
  "viajar.titulo.varios": { es: "Hielo probable en {n} tramos", qu: "{n} tramochaw chullunku kanmanchi", certeza: "media", fuente: "ui/vistas/Viajar.tsx:39", nota: "En qu no hay plural tras número." },
  // ui/vistas/Viajar.tsx:39 · certeza: media — Titular: crítico.
  "viajar.titulo.no": { es: "Ruta sin hielo probable", qu: "Ñanchaw chullunku manachi kanqatsu", certeza: "media", fuente: "ui/vistas/Viajar.tsx:39", nota: "Titular: crítico." },
  // ui/vistas/Viajar.tsx:41 · certeza: alta
  "viajar.orden.ida": { es: "Carhuaz → Shilla → túnel → Chacas", qu: "Carhuaz → Shilla → túnel → Chacas", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:41" },
  // ui/vistas/Viajar.tsx:41 · certeza: alta
  "viajar.orden.vuelta": { es: "Chacas → túnel → Shilla → Carhuaz", qu: "Chacas → túnel → Shilla → Carhuaz", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:41" },
  // ui/vistas/Viajar.tsx:46 · certeza: media
  "viajar.sentido.aria": { es: "Sentido", qu: "Maypa aywanki", certeza: "media", fuente: "ui/vistas/Viajar.tsx:46" },
  // ui/vistas/Viajar.tsx:47 · certeza: media
  "viajar.ida": { es: "Ida a Chacas", qu: "Chacasman aywakuy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:47" },
  // ui/vistas/Viajar.tsx:48 · certeza: media
  "viajar.vuelta": { es: "Vuelta a Carhuaz", qu: "Carhuazman kutikuy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:48" },
  // ui/vistas/Viajar.tsx:51 · certeza: media
  "viajar.meta": { es: "Voy a viajar · salida {cuando}", qu: "Aywakushaq · yarqunayki {cuando}", certeza: "media", fuente: "ui/vistas/Viajar.tsx:51" },
  // ui/vistas/Viajar.tsx:53 · certeza: alta
  "viajar.cifra": { es: "en el túnel Punta Olímpica (4 735 m)", qu: "Punta Olímpica túnelchaw (4 735 m)", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:53" },
  // ui/vistas/Viajar.tsx:57 · certeza: media
  "viajar.mas": { es: "y {n} más (ver el perfil)", qu: "y {n} mas (perfilta rikay)", certeza: "media", fuente: "ui/vistas/Viajar.tsx:57" },
  // ui/vistas/Viajar.tsx:59 · certeza: baja
  "viajar.sinHielo": { es: "Temperatura sobre el punto de hielo en toda la ruta a esa hora.", qu: "Chay horachaw, llapan ñanchaw temperaturaqa qasanapaq puntupita mas hanaqmi.", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:59" },
  // ui/vistas/Viajar.tsx:60 · certeza: baja — Consejo de viaje: crítico.
  "viajar.salida": { es: "Si puede, salga {cuando}: ya no habría hielo probable alto.", qu: "Puedirqa, {cuando} yarquy: chaychawqa manachi hatun chullunku kanqanatsu.", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:60", nota: "Consejo de viaje: crítico." },
  // ui/vistas/Viajar.tsx:61 · certeza: media
  "viajar.btn.recorrer": { es: "Recorrer la ruta en 3D", qu: "3D-chaw ñanta puriy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:61" },
  // ui/vistas/Viajar.tsx:61 · certeza: media
  "viajar.btn.detener": { es: "Detener el recorrido", qu: "Puriyta sayachiy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:61" },
  // ui/vistas/Viajar.tsx:64 · certeza: media
  "viajar.perfil.titulo": { es: "Perfil de la ruta", qu: "Ñanpa perfilnin", certeza: "media", fuente: "ui/vistas/Viajar.tsx:64" },
  // ui/vistas/Viajar.tsx:66 · certeza: baja — «llantu» = sombra.
  "viajar.perfil.nota": { es: "{orden}. Sombreado: tramos con hielo probable. La temperatura se corrige a la altura de la vía.", qu: "{orden}. Llantushqa: chullunku kanman tramokuna. Temperaturataqa ñanpa alturanman allichakun.", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:66", nota: "«llantu» = sombra." },
  // ui/vistas/Viajar.tsx:70 · certeza: media
  "viajar.tramoXtramo": { es: "Tramo por tramo", qu: "Tramo tramo", certeza: "media", fuente: "ui/vistas/Viajar.tsx:70" },
  // ui/vistas/Viajar.tsx:73 · certeza: alta
  "viajar.tramo.lugar": { es: "{hito} · {alt} m", qu: "{hito} · {alt} m", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:73" },
  // ui/vistas/Viajar.tsx:74 · certeza: alta
  "viajar.tramo.valor": { es: "{temp} °C · {riesgo}", qu: "{temp} °C · {riesgo}", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:74" },
  // ui/vistas/Viajar.tsx:74 · certeza: media — Valor de datos Riesgo (modelo.ts:13).
  "riesgo.bajo": { es: "bajo", qu: "ichik", certeza: "media", fuente: "ui/vistas/Viajar.tsx:74", nota: "Valor de datos Riesgo (modelo.ts:13)." },
  // ui/vistas/Viajar.tsx:74 · certeza: media
  "riesgo.medio": { es: "medio", qu: "chawpi", certeza: "media", fuente: "ui/vistas/Viajar.tsx:74" },
  // ui/vistas/Viajar.tsx:74 · certeza: media
  "riesgo.alto": { es: "alto", qu: "hatun", certeza: "media", fuente: "ui/vistas/Viajar.tsx:74" },

  /* ---------- ui/vistas/Distrito.tsx ---------- */
  // ui/vistas/Distrito.tsx:6 · certeza: alta
  "distrito.col.n": { es: "Distrito", qu: "Distrito", certeza: "alta", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:6 · certeza: media
  "distrito.col.pct": { es: "Hiela", qu: "Qasan", certeza: "media", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:6 · certeza: media
  "distrito.col.tmin": { es: "Mín.", qu: "Mas chiri", certeza: "media", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:6 · certeza: alta
  "distrito.col.area": { es: "km²", qu: "km²", certeza: "alta", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:6 · certeza: alta
  "distrito.col.prio": { es: "Prioridad", qu: "Prioridad", certeza: "alta", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:14 · certeza: media — Comunicado municipal: crítico. {noche} en minúsculas.
  "distrito.com.titulo": { es: "COMUNICADO · Helada {noche}", qu: "WILLAKUY · {noche} qasa", certeza: "media", fuente: "ui/vistas/Distrito.tsx:14", nota: "Comunicado municipal: crítico. {noche} en minúsculas." },
  // ui/vistas/Distrito.tsx:14 · certeza: media
  "distrito.com.prio": { es: "Prioridad alta: {lista}.", qu: "Hatun prioridad: {lista}.", certeza: "media", fuente: "ui/vistas/Distrito.tsx:14" },
  // ui/vistas/Distrito.tsx:14 · certeza: media — Los elementos se unen con «; ».
  "distrito.com.item": { es: "{lugar} ({pct} % de la zona agrícola, mín. {temp} °C)", qu: "{lugar} (chakrakunapa {pct} %, mas chiri {temp} °C)", certeza: "media", fuente: "ui/vistas/Distrito.tsx:14", nota: "Los elementos se unen con «; »." },
  // ui/vistas/Distrito.tsx:14 · certeza: media
  "distrito.com.ninguno": { es: "ninguno", qu: "manam mayqanpis", certeza: "media", fuente: "ui/vistas/Distrito.tsx:14" },
  // ui/vistas/Distrito.tsx:15 · certeza: media — Comunicado: crítico.
  "distrito.com.recomienda": { es: "Se recomienda avisar a los productores antes de las 6 p. m.", qu: "Paqas 6 hora manaraq chaaptin chakrayuqkunata willay.", certeza: "media", fuente: "ui/vistas/Distrito.tsx:15", nota: "Comunicado: crítico." },
  // ui/vistas/Distrito.tsx:20 · certeza: media
  "distrito.meta": { es: "Mi distrito · {n} distritos", qu: "Distritoo · {n} distrito", certeza: "media", fuente: "ui/vistas/Distrito.tsx:20" },
  // ui/vistas/Distrito.tsx:21 · certeza: media
  "distrito.titulo.uno": { es: "{n} distrito con prioridad alta", qu: "{n} distrito hatun prioridadwan", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21" },
  // ui/vistas/Distrito.tsx:21 · certeza: media
  "distrito.titulo.varios": { es: "{n} distritos con prioridad alta", qu: "{n} distrito hatun prioridadwan", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21" },
  // ui/vistas/Distrito.tsx:21 · certeza: media
  "distrito.titulo.ninguno": { es: "Sin distritos en prioridad alta", qu: "Manam ni huk distritopis hatun prioridadwantsu", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21" },
  // ui/vistas/Distrito.tsx:22 · certeza: baja — Va después de «{pct} %» en negrita.
  "distrito.cifra": { es: "de la zona agrícola de {lugar} helaría (mín. {temp} °C)", qu: "{lugar}pa chakrankunapita qasanmanchi (mas chiri {temp} °C)", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:22", nota: "Va después de «{pct} %» en negrita." },
  // ui/vistas/Distrito.tsx:25 · certeza: alta
  "distrito.tabla.titulo": { es: "Distritos", qu: "Distritokuna", certeza: "alta", fuente: "ui/vistas/Distrito.tsx:25" },
  // ui/vistas/Distrito.tsx:25 · certeza: baja
  "distrito.tabla.extra": { es: "clic para ir", qu: "clic ruray aywanaykipaq", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:25" },
  // ui/vistas/Distrito.tsx:45 · certeza: media
  "distrito.com.tarjeta": { es: "Comunicado listo", qu: "Willakuy listum", certeza: "media", fuente: "ui/vistas/Distrito.tsx:45" },
  // ui/vistas/Distrito.tsx:47 · certeza: media — Botón: crítico.
  "distrito.btn.copiar": { es: "Copiar comunicado", qu: "Willakuyta copiay", certeza: "media", fuente: "ui/vistas/Distrito.tsx:47", nota: "Botón: crítico." },
  // ui/vistas/Distrito.tsx:47 · certeza: media
  "distrito.copiado": { es: "Comunicado copiado.", qu: "Willakuyqa copiashqanam.", certeza: "media", fuente: "ui/vistas/Distrito.tsx:47" },

  /* ---------- ui/vistas/Como.tsx ---------- */
  // ui/vistas/Como.tsx:13 · certeza: media
  "como.titulo": { es: "Del cuadro de 27 km a la quebrada de 3 km", qu: "27 km cuadropita 3 km wayquman", certeza: "media", fuente: "ui/vistas/Como.tsx:13" },
  // ui/vistas/Como.tsx:14 · certeza: baja
  "como.contexto": { es: "El pronóstico global (GFS) ve la Cordillera Blanca en una cuadrícula gruesa: un valle y un nevado comparten el mismo número. El modelo aprendió de simulaciones de alta resolución (WRF) cómo cambia el tiempo con el relieve y lo reparte en celdas de 3 km.", qu: "Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk pampa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin.", certeza: "baja", fuente: "ui/vistas/Como.tsx:14" },
  // ui/vistas/Como.tsx:18 · certeza: media
  "como.btn.viendo": { es: "Viendo 27 km · suelte para afinar", qu: "27 km rikaykanki · allichanapaq kachariy", certeza: "media", fuente: "ui/vistas/Como.tsx:18" },
  // ui/vistas/Como.tsx:18 · certeza: media — «ñitiy» = apretar.
  "como.btn.mantenga": { es: "Mantenga presionado para ver 27 km", qu: "27 km rikanaykipaq ñitiykuy", certeza: "media", fuente: "ui/vistas/Como.tsx:18", nota: "«ñitiy» = apretar." },
  // ui/vistas/Como.tsx:20 · certeza: baja
  "como.nota": { es: "También con la barra espaciadora. Los cuadros son los puntos reales del GFS de cada hora; al soltar, el relieve se afina desde el Huascarán.", qu: "Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakun.", certeza: "baja", fuente: "ui/vistas/Como.tsx:20" },
  // ui/vistas/Como.tsx:22 · certeza: media — «kima» = 3 (Áncash; sur: kimsa).
  "como.pasos": { es: "Tres pasos", qu: "Kima paso", certeza: "media", fuente: "ui/vistas/Como.tsx:22", nota: "«kima» = 3 (Áncash; sur: kimsa)." },
  // ui/vistas/Como.tsx:24 · certeza: media
  "como.paso1.t": { es: "Entra el pronóstico global", qu: "Llapan pachapaq pronóstico yaykun", certeza: "media", fuente: "ui/vistas/Como.tsx:24" },
  // ui/vistas/Como.tsx:24 · certeza: baja
  "como.paso1.p": { es: "GFS de Open-Meteo: {filas} × {cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora.", qu: "Open-Meteo-pa GFS: {filas} × {cols} puntu, 0,25° 0,25° (yaqa 27 km), temperaturawan, humedadwan y wayrawan, hora hora.", certeza: "baja", fuente: "ui/vistas/Como.tsx:24" },
  // ui/vistas/Como.tsx:25 · certeza: media
  "como.paso2.t": { es: "Se afina con el relieve", qu: "Hirkakunawan allichakun", certeza: "media", fuente: "ui/vistas/Como.tsx:25" },
  // ui/vistas/Como.tsx:25 · certeza: baja — Términos técnicos sin equivalente: se dejan en español.
  "como.paso2.p": { es: "Una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda.", qu: "Huk red neuronal y huk ajuste lineal, chaqrushqa, hirkakunata, horata y puntan horakunata usayan, celda celdata allichanapaq.", certeza: "baja", fuente: "ui/vistas/Como.tsx:25", nota: "Términos técnicos sin equivalente: se dejan en español." },
  // ui/vistas/Como.tsx:26 · certeza: media
  "como.paso3.t": { es: "Sale el mapa de 3 km", qu: "3 km mapa yarqun", certeza: "media", fuente: "ui/vistas/Como.tsx:26" },
  // ui/vistas/Como.tsx:26 · certeza: media
  "como.paso3.p": { es: "{filas} × {cols} celdas ({total}) con temperatura, humedad y viento U/V para las próximas {n} h, en hora de Perú.", qu: "{filas} × {cols} celda ({total}), temperaturawan, humedadwan y wayrawan U/V, shamuq {n} horapaq, Perú horachaw.", certeza: "media", fuente: "ui/vistas/Como.tsx:26" },
  // ui/vistas/Como.tsx:29 · certeza: alta
  "como.este": { es: "Este pronóstico", qu: "Kay pronóstico", certeza: "alta", fuente: "ui/vistas/Como.tsx:29" },
  // ui/vistas/Como.tsx:31 · certeza: alta
  "como.modelo": { es: "Modelo: {modelo}.", qu: "Modelo: {modelo}.", certeza: "alta", fuente: "ui/vistas/Como.tsx:31" },
  // ui/vistas/Como.tsx:32 · certeza: media — {origen} y meta.avisos (línea 34) vienen de los datos, en español.
  "como.entrada": { es: "Entrada: {origen}.", qu: "Yaykuq: {origen}.", certeza: "media", fuente: "ui/vistas/Como.tsx:32", nota: "{origen} y meta.avisos (línea 34) vienen de los datos, en español." },
  // ui/vistas/Como.tsx:33 · certeza: media
  "como.generado": { es: "Generado: {fecha} (hora de Perú).", qu: "Rurashqa: {fecha} (Perú hora).", certeza: "media", fuente: "ui/vistas/Como.tsx:33" },
  // ui/vistas/Como.tsx:37 · certeza: media
  "como.limites": { es: "Límites", qu: "Límitenkuna", certeza: "media", fuente: "ui/vistas/Como.tsx:37" },
  // ui/vistas/Como.tsx:39 · certeza: baja — ADAPTADA como subir.antes.2.
  "como.lim1": { es: "Es un apoyo para decidir; no reemplaza los avisos oficiales del SENAMHI.", qu: "Decidinaykipaq yanapakuyllam; imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy.", certeza: "baja", fuente: "ui/vistas/Como.tsx:39", nota: "ADAPTADA como subir.antes.2." },
  // ui/vistas/Como.tsx:40 · certeza: baja
  "como.lim2": { es: "Una celda de 3 km promedia la ladera: en cumbres y fondos de quebrada se corrige por altura, como estimación.", qu: "3 km celdaqa hirkapa waqtanta chawpinchan: hirka puntakunachaw y wayqupa ukunchaw alturawan allichakun, yaqallam.", certeza: "baja", fuente: "ui/vistas/Como.tsx:40" },
  // ui/vistas/Como.tsx:41 · certeza: baja
  "como.lim3": { es: "El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo.", qu: "Kanan chaamuq GFS-qa manam yachachinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): pantakuy kanmanmi.", certeza: "baja", fuente: "ui/vistas/Como.tsx:41" },
  // ui/vistas/Como.tsx:42 · certeza: media
  "como.lim4": { es: "En esta versión los números son datos de ejemplo.", qu: "Kay versiónchaw yupaykunaqa ejemplo datokunam.", certeza: "media", fuente: "ui/vistas/Como.tsx:42" },
  // ui/vistas/Como.tsx:44 · certeza: baja
  "como.creditos": { es: "Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. Pronóstico global: Open-Meteo (CC BY 4.0).", qu: "Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0).", certeza: "baja", fuente: "ui/vistas/Como.tsx:44" },

  /* ---------- escena.ts ---------- */
  // escena.ts:190 · certeza: media
  "res.nota.afinado": { es: "Afinado · 2 450 celdas de 3 km", qu: "Allichashqa · 2 450 celda, 3 km-paq", certeza: "media", fuente: "escena.ts:190" },
  // escena.ts:190 · certeza: baja — «mastarikuy» = extenderse.
  "res.nota.afinando": { es: "Afinando… onda desde el Huascarán", qu: "Allichaykan… Huascaránpita mastarikan", certeza: "baja", fuente: "escena.ts:190", nota: "«mastarikuy» = extenderse." },
  // escena.ts:258 · certeza: media
  "lectura.fuera.t": { es: "Fuera del dominio", qu: "Modelopa hawanchaw", certeza: "media", fuente: "escena.ts:258" },
  // escena.ts:258 · certeza: media
  "lectura.fuera.d": { es: "El modelo cubre unos 100 × 210 km", qu: "Modeloqa yaqa 100 × 210 km-tam rikan", certeza: "media", fuente: "escena.ts:258" },
  // escena.ts:261 · certeza: baja — «kuchu» = rincón/lado; puede haber mejor forma para «cerca de».
  "lectura.cerca": { es: "Cerca de {lugar}", qu: "{lugar} kuchunchaw", certeza: "baja", fuente: "escena.ts:261", nota: "«kuchu» = rincón/lado; puede haber mejor forma para «cerca de»." },
  // escena.ts:261 · certeza: alta
  "lectura.celda": { es: "Celda {f} · {c}", qu: "Celda {f} · {c}", certeza: "alta", fuente: "escena.ts:261" },
  // escena.ts:262 · certeza: alta
  "lectura.altura": { es: "ALTURA", qu: "ALTURA", certeza: "alta", fuente: "escena.ts:262" },
  // escena.ts:262 · certeza: alta
  "lectura.temp": { es: "TEMP.", qu: "TEMP.", certeza: "alta", fuente: "escena.ts:262" },
  // escena.ts:262 · certeza: alta
  "lectura.humedad": { es: "HUMEDAD", qu: "HUMEDAD", certeza: "alta", fuente: "escena.ts:262" },
  // escena.ts:263 · certeza: alta
  "lectura.viento": { es: "VIENTO", qu: "WAYRA", certeza: "alta", fuente: "escena.ts:263" },
  // escena.ts:263 · certeza: media
  "lectura.minNoche": { es: "MÍN. NOCHE", qu: "PAQAS MAS CHIRI", certeza: "media", fuente: "escena.ts:263" },
  // escena.ts:272 · certeza: media — {noche} en minúsculas.
  "resumen.chacra.s": { es: "mínima en {lugar} {noche}, {hora}", qu: "{lugar}chaw {noche} mas chiri, {hora}", certeza: "media", fuente: "escena.ts:272", nota: "{noche} en minúsculas." },
  // escena.ts:274 · certeza: media
  "resumen.subir.s": { es: "empieza la mejor ventana de día para subir a la {lugar}, {dia}", qu: "{dia} {lugar}man witsanapaq alli horakuna qallakun", certeza: "media", fuente: "escena.ts:274" },
  // escena.ts:274 · certeza: media
  "resumen.subir.sin": { es: "sin ventana verde de día en {n} h en la {lugar}", qu: "{lugar}chaw {n} horachaw manam qumir horakuna kantsu", certeza: "media", fuente: "escena.ts:274" },
  // escena.ts:276 · certeza: alta
  "resumen.viajar.b.uno": { es: "{n} tramo", qu: "{n} tramo", certeza: "alta", fuente: "escena.ts:276" },
  // escena.ts:276 · certeza: alta
  "resumen.viajar.b.varios": { es: "{n} tramos", qu: "{n} tramo", certeza: "alta", fuente: "escena.ts:276" },
  // escena.ts:276 · certeza: media
  "resumen.viajar.s": { es: "con hielo probable {cuando} por Punta Olímpica", qu: "Punta Olímpicachaw chullunku kanmanchi {cuando}", certeza: "media", fuente: "escena.ts:276" },
  // escena.ts:278 · certeza: media
  "resumen.distrito.s.uno": { es: "distrito con prioridad alta en la próxima noche", qu: "distrito hatun prioridadwan shamuq paqaschaw", certeza: "media", fuente: "escena.ts:278" },
  // escena.ts:278 · certeza: media
  "resumen.distrito.s.varios": { es: "distritos con prioridad alta en la próxima noche", qu: "distrito hatun prioridadwan shamuq paqaschaw", certeza: "media", fuente: "escena.ts:278" },
  // escena.ts:279 · certeza: media
  "resumen.como.s": { es: "km: del pronóstico global al afinado", qu: "km: llapan pachapaq pronósticopita allichashqaman", certeza: "media", fuente: "escena.ts:279" },
  // escena.ts:313 · certeza: baja — «achki» = luz; verificar.
  "marca.huaraz": { es: "luces del valle", qu: "pampapa achkinkuna", certeza: "baja", fuente: "escena.ts:313", nota: "«achki» = luz; verificar." },
  // escena.ts:346 · certeza: media — ADAPTADA: «mire» en vez de «leer».
  "cursor.leer": { es: "Leer", qu: "Rikay", certeza: "media", fuente: "escena.ts:346", nota: "ADAPTADA: «mire» en vez de «leer»." },
  // escena.ts:346 · certeza: baja
  "cursor.explorar": { es: "Explorar", qu: "Purikachay", certeza: "baja", fuente: "escena.ts:346" },
  // escena.ts:522 · certeza: media
  "pin.chacra.sub": { es: "{lugar} · mínima", qu: "{lugar} · mas chiri", certeza: "media", fuente: "escena.ts:522" },
  // escena.ts:526 · certeza: baja
  "pin.subir.sub": { es: "{alt} m · {sens}° sens.", qu: "{alt} m · {sens}° musyakun", certeza: "baja", fuente: "escena.ts:526" },
  // escena.ts:532 · certeza: alta
  "pin.tunel.sub": { es: "Túnel · 4 735 m", qu: "Túnel · 4 735 m", certeza: "alta", fuente: "escena.ts:532" },
  // escena.ts:608 · certeza: alta
  "pin.ruta": { es: "en ruta", qu: "ñanchaw", certeza: "alta", fuente: "escena.ts:608" },
} as const satisfies Record<string, Entrada>;

export type Clave = keyof typeof T;
export type Params = Record<string, string | number>;

const MARCADOR = /\{(\w+)\}/g;

/** Nombres de los marcadores {x} de un texto, ordenados. */
export function marcadores(s: string): string[] {
  return [...s.matchAll(MARCADOR)].map((m) => m[1]).sort();
}

/** Texto de una clave en el idioma pedido, con los marcadores {x} sustituidos.
 *  Un marcador sin valor en `p` se deja tal cual (así se nota en pantalla). */
export function t(clave: Clave, idioma: Idioma, p: Params = {}): string {
  return T[clave][idioma].replace(MARCADOR, (m, k: string) => (k in p ? String(p[k]) : m));
}

/* ---------------- horas y días ----------------
 * es: «5 a. m.», «12 m.», «3 p. m.» (igual que ui/texto.ts).
 * qu: el momento del día va antes del número y se agrega «hora» para que los sufijos
 *     se peguen sin guion: «tutapa 5 hora», «chisi 3 hora», «paqas 9 hora»,
 *     «chawpi hunaq» (mediodía), «chawpi paqas» (medianoche).
 *     1–3: paqas · 4–11: tutapa · 13–17: chisi · 18–23: paqas. */

/** Hora local (0–23) como texto: «5 a. m.» / «tutapa 5 hora». */
export function horaAP(hl: number, idioma: Idioma): string {
  if (hl === 0) return t("hora.medianoche", idioma);
  if (hl === 12) return t("hora.mediodia", idioma);
  const clave: Clave = hl <= 3 ? "hora.madrugada" : hl < 12 ? "hora.manana" : hl < 18 ? "hora.tarde" : "hora.noche";
  return t(clave, idioma, { h: hl % 12 });
}

/** «a las 5 a. m.» / «tutapa 5 horachaw». */
export const aLas = (hl: number, idioma: Idioma) => laUna(hl, idioma, t("hora.aLas", idioma, { hora: horaAP(hl, idioma) }));

/** «hacia las 5 a. m.» / «yaqa tutapa 5 horachaw». */
export const haciaLas = (hl: number, idioma: Idioma) => laUna(hl, idioma, t("hora.haciaLas", idioma, { hora: horaAP(hl, idioma) }));

/** En español, «la 1 a. m.» y no «las 1 a. m.» (igual que ui/texto.ts). */
function laUna(hl: number, idioma: Idioma, s: string) {
  return idioma === "es" && hl % 12 === 1 ? s.replace("las ", "la ") : s;
}

/** Día relativo: 0 «hoy»/«kanan», 1 «mañana»/«waraa», 2 «pasado mañana»/«waraa qepan». */
export function diaNombre(d: number, idioma: Idioma): string {
  if (d === 0) return t("dia.0", idioma);
  if (d === 1) return t("dia.1", idioma);
  if (d === 2) return t("dia.2", idioma);
  return t("dia.n", idioma, { n: d });
}

/** Nombre de la noche según el índice de datos/modelo.ts (0 madrugada en curso, 1 esta noche, 2 mañana, 3 pasado). */
export function nocheNombre(k: number, idioma: Idioma, corta = false): string {
  const i = Math.max(0, Math.min(3, k));
  const largas: Clave[] = ["noche.0", "noche.1", "noche.2", "noche.3"];
  const cortas: Clave[] = ["noche.corta.0", "noche.corta.1", "noche.corta.2", "noche.corta.3"];
  return t((corta ? cortas : largas)[i], idioma);
}

/** Equivalente de `textosHora` (ui/texto.ts) con idioma: recibe el eje de horas del modelo. */
export function textosHoraIdioma(horas: readonly { local: number; dia: number }[], idioma: Idioma) {
  const H = horas.length;
  const en = (h: number) => horas[Math.max(0, Math.min(H - 1, h))];
  const hl = (h: number) => en(h).local;
  const dia = (h: number) => en(h).dia;
  const horaTxt = (h: number) => horaAP(hl(h), idioma);
  const diaTxt = (h: number) => diaNombre(dia(h), idioma);
  const cuando = (h: number) => {
    const d = dia(h), l = hl(h), hl0 = hl(0), a = aLas(l, idioma);
    if (d === 1 && l <= 6 && hl0 >= 12) return t("cuando.madrugada", idioma, { aLas: a });
    return t("cuando.dia", idioma, { dia: diaTxt(h), aLas: a });
  };
  const etiqueta = (h: number) => t("hora.etiqueta", idioma, { dia: diaTxt(h), hora: horaTxt(h) });
  return { hl, dia, horaAP: horaTxt, diaTxt, cuando, etiqueta, aLas: (h: number) => aLas(hl(h), idioma), haciaLas: (h: number) => haciaLas(hl(h), idioma) };
}
