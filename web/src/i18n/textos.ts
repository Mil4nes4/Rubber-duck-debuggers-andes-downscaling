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

/* Las claves nuevas (pantallas agregadas después de la primera revisión) viven en archivos
   aparte por zona de la interfaz y se juntan aquí abajo en T. */
import { TEXTOS_AYUDA } from "./textos-ayuda";
import { TEXTOS_GUIA } from "./textos-guia";
import { TEXTOS_UI } from "./textos-ui";
import { TEXTOS_VISTAS } from "./textos-vistas";
import { TEXTOS_SIN3D } from "./textos-sin3d";
import { TEXTOS_CULTIVOS } from "./textos-cultivos";
import { TEXTOS_PLANO } from "./textos-plano";
import { TEXTOS_ACCIONES } from "./textos-acciones";
import { TEXTOS_FICHA } from "./textos-ficha";
import { TEXTOS_CULTIVOS_MAPA } from "./textos-cultivos-mapa";
import { TEXTOS_GLOBOS } from "./textos-globos";
import { TEXTOS_VIAJAR } from "./textos-viajar";
import { TEXTOS_SUBIR } from "./textos-subir";
import { TEXTOS_IDIOMA } from "./textos-idioma";
import { TEXTOS_MOVIL } from "./textos-movil";
import { TEXTOS_DIA } from "./textos-dia";
import { TEXTOS_SENAL } from "./textos-senal";
import { TEXTOS_TERMINOS } from "./textos-terminos";
import { TEXTOS_OFFLINE } from "./textos-offline";

/** Catálogo revisado (primera tanda, ver REVISION_QUECHUA.md). */
export const BASE = {
  /* ---------- index.html ---------- */
  // index.html:8 · certeza: alta — Nombre de la página: se deja igual.
  "html.titulo": { es: "Tamya Willay · Cordillera a 3 km", qu: "Tamya Willay · Cordillera a 3 km", certeza: "alta", fuente: "index.html:8", nota: "Nombre de la página (quechua: «aviso del tiempo») y subtítulo: se dejan igual." },
  // index.html:7 · certeza: media
  "html.descripcion": { es: "Pronóstico del tiempo afinado a 3 km para la Cordillera Blanca: heladas, montaña, carretera y distritos.", qu: "Cordillera Blancapaq 3 km-man allichashqa pronóstico: qasakuna, hirka, carretera y distritokuna.", certeza: "media", fuente: "index.html:7" },
  "html.noscript": { es: "Esta página necesita JavaScript para mostrar el relieve y el pronóstico.", qu: "Kay páginaqa JavaScriptta munan hirkakunata y pronósticota rikatsinanpaq.", certeza: "media", fuente: "index.html:13", nota: "Parker: causativo -tsi- para mostrar." },

  /* ---------- App.tsx ---------- */
  "app.error.webgl": { es: "Este navegador no puede mostrar el relieve 3D (WebGL).", qu: "Kay navegadorqa manam 3D hirkakunata rikatsiyta puedintsu (WebGL).", certeza: "media", fuente: "App.tsx:75", nota: "Parker: causativo -tsi- para mostrar." },
  // App.tsx:75 · certeza: media
  "app.error.carga": { es: "No se pudo cargar la página: {msg}", qu: "Manam páginata kichayta puedirqantsu: {msg}", certeza: "media", fuente: "App.tsx:75" },
  // App.tsx:84 · certeza: media
  "app.lienzo.aria": { es: "Relieve 3D de la Cordillera Blanca con imagen satelital y capas del pronóstico", qu: "Cordillera Blancapa 3D hirkankuna, satélite fotowan y pronósticopa capankunawan", certeza: "media", fuente: "App.tsx:84" },

  /* ---------- ui/Carga.tsx ---------- */
  // ui/Carga.tsx:63 · certeza: media — Préstamo «cargay» + progresivo -yka-.
  "carga.aria": { es: "Cargando", qu: "Cargaykan", certeza: "media", fuente: "ui/Carga.tsx:63", nota: "Préstamo «cargay» + progresivo -yka-." },
  "carga.frase.relieve": { es: "Leyendo el relieve real…", qu: "Hirkakunapa rasun kayninta rikaykaa…", certeza: "baja", fuente: "ui/Carga.tsx:5", nota: "Validar rikay para consultar el relieve real y la longitud del progresivo." },
  // ui/Carga.tsx:5 · certeza: media — Se usa «churay» (poner) en vez de «pegar».
  "carga.frase.satelite": { es: "Pegando la imagen satelital…", qu: "Satélite fotota churaykaa…", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "Se usa «churay» (poner) en vez de «pegar»." },
  // ui/Carga.tsx:5 · certeza: media — «llapan pachapaq» = «para todo el mundo» como equivalente de «global».
  "carga.frase.gfs": { es: "Abriendo el pronóstico global de 27 km…", qu: "Llapan pachapaq 27 km pronósticota kichaykaa…", certeza: "media", fuente: "ui/Carga.tsx:5", nota: "«llapan pachapaq» = «para todo el mundo» como equivalente de «global»." },
  "carga.frase.afinar": { es: "Afinando a 3 km, quebrada por quebrada…", qu: "3 km-man allichaykaa, raqra raqra…", certeza: "baja", fuente: "ui/Carga.tsx:5", nota: "Validar raqra como accidente topográfico y la longitud en la forma progresiva." },
  "carga.frase.listo": { es: "Listo. Elija cómo entrar.", qu: "Listunam. Akray imanaw yaykunaykipaq.", certeza: "baja", fuente: "ui/Carga.tsx:5", nota: "Validar una instrucción directa para elegir cómo entrar y revisar el valor de finalidad de -naykipaq." },
  /* ---------- ui/Portada.tsx ---------- */
  // ui/Portada.tsx:39 · certeza: alta — Solo nombres propios.
  "portada.ceja": { es: "Cordillera Blanca · Callejón de Huaylas · Áncash", qu: "Cordillera Blanca · Callejón de Huaylas · Áncash", certeza: "alta", fuente: "ui/Portada.tsx:39", nota: "Solo nombres propios." },
  // ui/Portada.tsx:40 · certeza: media — Primera parte del título (componente Partido).
  "portada.titulo": { es: "La cordillera,", qu: "Cordilleraqa,", certeza: "media", fuente: "ui/Portada.tsx:40", nota: "Primera parte del título (componente Partido)." },
  "portada.titulo.resalte": { es: "a 3 km.", qu: "3 km-man.", certeza: "baja", fuente: "ui/Portada.tsx:40", nota: "El valor indica la resolución de celda." },
  "portada.bajada": { es: "Para el agricultor del Callejón de Huaylas. El pronóstico mundial llega en cuadros grandes de 27 km; lo afinamos a cuadritos de 3 km, quebrada por quebrada, para que sepa por la tarde si helará en su chacra y pueda protegerla a tiempo.", qu: "Llapan pachapaq pronósticoqa 27 km hatun cuadrokunallam chaamun. Nuqakunaqa 3 km ichik cuadrokunaman allichayaa, raqra raqra, chakraykichaw qasanqa o manatsu, hirka puntachaw wayra kanqa o manatsu, carreterachaw chullunku kanqa o manatsu yachanaykipaq.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx (portada 3D, texto en palabras simples). «nuqakuna … allicha-ya-a» = nosotros (exclusivo) afinamos; validar.)" },
  "portada.btn.elige": { es: "¿Para qué lo va a usar?", qu: "¿Imapaqtaq kayta usanki?", certeza: "baja", fuente: "ui/Portada.tsx:43, ui/Portada.tsx:89", nota: "Validar el préstamo usay y que la pregunta exprese para qué va a usar la página." },
  "portada.btn.ver": { es: "Ver cómo se afina", qu: "Imanaw allichakunqanta rikay", certeza: "baja", fuente: "ui/Portada.tsx:44", nota: "Validar la pregunta indirecta sobre cómo se afina el modelo." },
  // ui/Portada.tsx:47 · certeza: alta
  "portada.baje": { es: "Baje", qu: "Uraykuy", certeza: "alta", fuente: "ui/Portada.tsx:47" },
  "portada.cinta1": { es: "Pronóstico de 27 km → 3 km · Temperatura · Humedad · Viento · 48 horas · Hora de Perú · Heladas · Montaña · Carretera · Distritos · ", qu: "27 km → 3 km pronóstico · Temperatura · Humedad · Wayra · 48 hora · Perú hora · Qasakuna · Hirka · Carretera · Distritokuna · ", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: cinta. Tras número no se pone plural (-kuna).)" },
  "portada.res.ceja": { es: "01 · De cuadros grandes a cuadritos", qu: "01 · Hatun cuadrokunapita ichik cuadrokunaman", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx. «ichik cuadro» = cuadrito, como en ayuda.p.origen.r2.)" },
  "portada.res.frase": { es: "Así ve la cordillera un pronóstico global: bloques de 27 km donde un valle y un nevado comparten el mismo número. Los bloques son los puntos reales del GFS que entran al modelo. Siga bajando y mire cómo se afina desde el Huascarán.", qu: "Llapan pachapaq pronósticoqa cordillerata kanaw rikan: 27 km bloquekuna, maychawmi huk qichwa y huk rahu kaq yupayllata apayan. Kay bloquekunaqa GFS-pa kaqlla puntunkunam, modeloman yaykuyan. Uraykuyraq, y rikay imanaw Huascaránpita allichakunqanta.", certeza: "baja", fuente: "ui/Portada.tsx:57", nota: "Minedu: qichwa, valle interandino. Validar concordancia y la subordinada sobre cómo se afina el modelo." },
  "portada.res.nota.gfs": { es: "Dato técnico: pronóstico mundial GFS, cuadros de 27 km", qu: "Yachanapaq: llapan pachapaq GFS pronóstico, 27 km cuadrokuna", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx y escena.ts (nota del paso 27 → 3 km). «yachanapaq» = para saber, en lugar de «dato técnico».)" },
  "portada.ve.ceja": { es: "02 · El tiempo, hora por hora", qu: "02 · Hora hora, pachapa kaynin", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx. «pachapa kaynin» = cómo está el tiempo; validar.)" },
  "portada.ve.titulo": { es: "Cada hora, el tiempo; y la altura de su tierra.", qu: "Hora hora, pachapa kaynin; y allpaykipa alturan.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: cinco botones (Altura no cambia con la hora). Préstamo «altura» como en alturayuq.)" },
  "portada.ve.bajada": { es: "Pase el cursor sobre el mapa para ver el dato de cada lugar. Elija qué quiere ver y mire cómo cambia el mapa.", qu: "Cursorta mapapa hananpa apay, sapa sitiopa datonta rikanaykipaq. Ima rikayta munanqaykita akray, y rikay imanaw mapa trukakunqanta.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx. Finalidad -na-yki-paq; «trukakuy» = cambiar(se).)" },
  "portada.ve.grupo.aria": { es: "Qué muestra el mapa", qu: "Mapa ima rikatsinqan", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: aria-label. Causativo -tsi-.)" },
  // ui/Portada.tsx:70, ui/vistas/Subir.tsx:69 · certeza: alta — Préstamo de uso común.
  "var.temperatura": { es: "Temperatura", qu: "Temperatura", certeza: "alta", fuente: "ui/Portada.tsx:70, ui/vistas/Subir.tsx:69", nota: "Préstamo de uso común." },
  // ui/Portada.tsx:70 · certeza: alta — Préstamo técnico.
  "var.humedad": { es: "Humedad", qu: "Humedad", certeza: "alta", fuente: "ui/Portada.tsx:70", nota: "Préstamo técnico." },
  // ui/Portada.tsx:70, ui/vistas/Subir.tsx:70 · certeza: alta
  "var.viento": { es: "Viento", qu: "Wayra", certeza: "alta", fuente: "ui/Portada.tsx:70, ui/vistas/Subir.tsx:70" },
  // ui/Portada.tsx:70 · certeza: alta
  "var.heladas": { es: "Heladas", qu: "Qasakuna", certeza: "alta", fuente: "ui/Portada.tsx:70" },
  "reloj.pausar": { es: "Pausar", qu: "Sayatsiy", certeza: "baja", fuente: "ui/Portada.tsx:76, ui/Vistas.tsx:59", nota: "Parker: causativo -tsi-. Validar el verbo para pausar la reproducción." },
  "reloj.reproducirHoras": { es: "Reproducir las {n} horas", qu: "{n} horata puritsiy", certeza: "baja", fuente: "ui/Portada.tsx:76", nota: "Parker: causativo -tsi-. Validar el verbo para reproducir el eje de horas." },

  /* ---------- ui/Vistas.tsx ---------- */
  "reloj.reproducir": { es: "Reproducir", qu: "Puritsiy", certeza: "baja", fuente: "ui/Vistas.tsx:59", nota: "Parker: causativo -tsi-. Validar el verbo para iniciar la reproducción." },

  /* ---------- ui/Portada.tsx ---------- */
  // ui/Portada.tsx:77, ui/Vistas.tsx:62 · certeza: media
  "reloj.aria": { es: "Hora del pronóstico", qu: "Pronósticopa horan", certeza: "media", fuente: "ui/Portada.tsx:77, ui/Vistas.tsx:62" },
  "portada.cinta2": { es: "Mi chacra · Voy a subir · Voy a viajar · Mi distrito · Cómo funciona · Una cordillera, cinco preguntas · ", qu: "Chakraa · Witsashaq · Aywakushaq · Distritoo · Imanaw rurakun · Huk cordillera, pitsqa tapukuy · ", certeza: "baja", fuente: "ui/Portada.tsx:84", nota: "Carranza: pitsqa, cinco. Validar los rótulos de viaje, distrito y funcionamiento en su contexto." },
  "portada.evidencia.cifra": { es: "9 ha", qu: "9 ha", certeza: "alta", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: COEN–INDECI reporte 2148, p. 2 (verificado 12/12/2026)." },
  "portada.evidencia.texto": { es: "de papa, haba, olluco y choclo se dañaron con la helada del 10 de diciembre de 2025 en Huashao y Loma (Yungay); 55 familias afectadas.", qu: "papa, hawas, ulluku y chuqllu 10 diciembre 2025 qasawan Huashao y Lomachaw (Yungay) waqllirqan; 55 familiakuna.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: evidencia del problema. Pendiente de hablante nativo." },
  "portada.evidencia.fuente": { es: "COEN–INDECI, reporte 2148", qu: "COEN–INDECI, reporte 2148", certeza: "alta", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: enlace a la fuente." },
  "portada.btn.chacra": { es: "¿Helará en mi chacra?", qu: "¿Chakraachaw qasanqachu?", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: botón principal del inicio. Pendiente de hablante nativo." },
  "portada.rol.principal": { es: "Para el agricultor", qu: "Chakrakuqpaq", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: papel de la vista. Pendiente de hablante nativo." },
  "portada.rol.canal": { es: "Para avisarle: municipio y agencia agraria", qu: "Willanapaq: municipio y agencia agraria", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: papel de la vista. Pendiente de hablante nativo." },
  "portada.rol.tambien": { es: "También sirve para", qu: "Kaypaqpis allim", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: papel de la vista. Pendiente de hablante nativo." },
  "portada.rol.metodo": { es: "Cómo lo hacemos", qu: "Imanawmi rurayku", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx: papel de la vista. Pendiente de hablante nativo." },
  "portada.elige.ceja": { es: "04 · Hecho para el agricultor", qu: "04 · Huk cordillera, pitsqa tapukuy", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: solo cambia el número del paso (antes 03). Carranza: pitsqa.)" },
  // ui/Portada.tsx:95 · certeza: alta
  "cursor.abrir": { es: "Abrir", qu: "Kichay", certeza: "alta", fuente: "ui/Portada.tsx:95" },
  "portada.creditos": { es: "Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. {fuente}", qu: "Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. {fuente}", certeza: "baja", fuente: "ui/Portada.tsx:106", nota: "Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias." },
  "portada.fuente.ejemplo": { es: "Pronóstico: datos de ejemplo.", qu: "Pronóstico: rikatsinapaq datokuna.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Portada.tsx. Ver barra.sello.ejemplo." },
  // ui/Portada.tsx:33 · certeza: media — {modelo} viene de los datos (en español).
  "portada.fuente.real": { es: "Pronóstico: GFS de Open-Meteo afinado con el modelo del equipo ({modelo}).", qu: "Pronóstico: Open-Meteo-pa GFS, equipopa modelonwan allichashqa ({modelo}).", certeza: "media", fuente: "ui/Portada.tsx:33", nota: "{modelo} viene de los datos (en español)." },
  // ui/Portada.tsx:8 · certeza: alta
  "leyenda.temp": { es: "TEMPERATURA · °C", qu: "TEMPERATURA · °C", certeza: "alta", fuente: "ui/Portada.tsx:8" },
  "leyenda.humedad": { es: "HUMEDAD DEL AIRE · %", qu: "WAYRAPA HUMEDADNIN · %", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: leyenda. Préstamo «humedad» con posesivo -nin.)" },
  "leyenda.viento": { es: "VIENTO · km/h · las líneas muestran hacia dónde sopla", qu: "WAYRA · km/h · rayakunaqa maypa pukunqanta rikatsiyan", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: leyenda. «pukuy» = soplar (ayuda.g.viento).)" },
  "leyenda.helada": { es: "HELADA EN LA PRÓXIMA NOCHE · solo chacras y pueblos", qu: "SHAMUQ PAQASCHAW QASA · chakrakunalla y markakunalla", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (ui/Portada.tsx: leyenda. Como leyenda.chacra.nota.)" },
  "leyenda.helada.blanca": { es: "blanca (escarcha)", qu: "yuraq (escarcha)", certeza: "baja", fuente: "ui/Portada.tsx:11", nota: "Validar el préstamo escarcha en la leyenda." },
  "leyenda.helada.negra": { es: "negra (aire seco)", qu: "yana (tsaki wayra)", certeza: "media", fuente: "ui/Portada.tsx:11", nota: "Carranza: tsaki, seco." },

  /* ---------- ui/Iconos.tsx ---------- */
  // ui/Iconos.tsx:17 · certeza: alta — Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico.
  "vista.chacra.t": { es: "Mi chacra", qu: "Chakraa", certeza: "alta", fuente: "ui/Iconos.tsx:17", nota: "Posesivo 1.ª persona por alargamiento vocálico (Áncash). Botón de entrada: crítico." },
  // ui/Iconos.tsx:17 · certeza: alta
  "vista.chacra.sub": { es: "heladas", qu: "qasakuna", certeza: "alta", fuente: "ui/Iconos.tsx:17" },
  "vista.chacra.desc": { es: "Saber si va a helar y qué hacer antes.", qu: "Qasanqa o manatsu, y puntata imata ruranaykita yachay.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Iconos.tsx. Sin «esta noche»: la noche la dice el dato de la tarjeta." },
  // ui/Iconos.tsx:18 · certeza: media — «witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico.
  "vista.subir.t": { es: "Voy a subir", qu: "Witsashaq", certeza: "media", fuente: "ui/Iconos.tsx:18", nota: "«witsay» = subir (Áncash) + futuro 1.ª -shaq. Botón de entrada: crítico." },
  // ui/Iconos.tsx:18 · certeza: alta
  "vista.subir.sub": { es: "montaña", qu: "hirka", certeza: "alta", fuente: "ui/Iconos.tsx:18" },
  "vista.subir.desc": { es: "Frío, viento y la mejor ventana en la montaña.", qu: "Alaq, wayra, y hirkaman witsanapaq semáforopa mas alli horakuna.", certeza: "baja", fuente: "ui/Iconos.tsx:18", nota: "Carranza: alaq, frío. Validar la descripción de la franja más favorable según el semáforo." },
  "vista.viajar.t": { es: "Voy a viajar", qu: "Aywakushaq", certeza: "baja", fuente: "ui/Iconos.tsx:19", nota: "Validar aywakushaq con el subtítulo de carretera para que se entienda como viaje." },
  // ui/Iconos.tsx:19 · certeza: alta — Préstamo.
  "vista.viajar.sub": { es: "carretera", qu: "ñan", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Riel: «ñan» = camino, carretera." },
  "vista.viajar.desc": { es: "Hielo en la carretera por Punta Olímpica.", qu: "Punta Olímpica carreterachaw chullunku.", certeza: "baja", fuente: "ui/Iconos.tsx:19", nota: "«chullunku» = hielo; alternativa «qasa». Confirmar cuál se usa para hielo en la pista. Pendiente de hablante nativo (Codex): Validar el término local para hielo adherido a la calzada." },
  "vista.distrito.t": { es: "Mi distrito", qu: "Distritoo", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Posesivo 1.ª persona por alargamiento vocálico, como «Chakraa» (vista.chacra.t). Validar." },
  // ui/Iconos.tsx:20 · certeza: alta
  "vista.distrito.sub": { es: "municipio", qu: "marka kamachiq", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Riel: «marka kamachiq» = autoridad del pueblo (municipalidad). Validar." },
  // ui/Iconos.tsx:20 · certeza: media
  "vista.distrito.desc": { es: "Qué sectores priorizar ante una helada.", qu: "Qasa kaptin ima sectorkunata puntata rikana.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Iconos.tsx. Sin «esta noche»." },
  "vista.como.t": { es: "Cómo funciona", qu: "Imanaw rurakun", certeza: "baja", fuente: "ui/Iconos.tsx:21, ui/vistas/Como.tsx:12", nota: "Validar que imanaw rurakun pregunte cómo funciona y no cómo se hace." },
  // ui/Iconos.tsx:21 · certeza: media
  "vista.como.sub": { es: "método", qu: "rurakuynin", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Riel: «rurakuynin» = cómo está hecho. Validar." },
  // ui/Iconos.tsx:21 · certeza: media
  "vista.como.desc": { es: "Del pronóstico global a 3 km, para curiosos y jurado.", qu: "Llapan pachapaq pronósticopita 3 km-man, yachakuqkunapaq y juradopaq.", certeza: "media", fuente: "ui/Iconos.tsx:21" },

  /* ---------- ui/Barra.tsx ---------- */
  // ui/Barra.tsx:30 · certeza: alta — Nombre de la página.
  "barra.marca": { es: "Tamya Willay", qu: "Tamya Willay", certeza: "alta", fuente: "ui/Barra.tsx:30", nota: "Nombre de la página, en quechua: «aviso del tiempo»." },
  // ui/Barra.tsx:31 · certeza: media
  "barra.nav.aria": { es: "Secciones", qu: "Rakikuna", certeza: "media", fuente: "ui/Barra.tsx:31" },
  // ui/Barra.tsx:32 · certeza: media — «qallay» = empezar.
  "barra.inicio": { es: "Inicio", qu: "Qallay", certeza: "media", fuente: "ui/Barra.tsx:32", nota: "«qallay» = empezar." },
  // ui/Barra.tsx:39, ui/Barra.tsx:40 · certeza: alta — Préstamo.
  "barra.sonido": { es: "Sonidos de fondo", qu: "Qipa sonidokuna", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "BotonSonido.tsx: ambiente y música de fondo." },
  "barra.sello.ejemplo": { es: "Datos de ejemplo", qu: "Rikatsinapaq datokuna", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Barra.tsx: datos de demostración. «rikatsinapaq» = para mostrar." },
  // ui/Barra.tsx:26 · certeza: alta — {fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español.
  "barra.sello.real": { es: "Pronóstico · {fecha}", qu: "Pronóstico · {fecha}", certeza: "alta", fuente: "ui/Barra.tsx:26", nota: "{fecha}: para qu conviene formato numérico (8/12 14:30) en vez de nombre de mes en español." },

  /* ---------- ui/Vistas.tsx ---------- */
  // ui/Vistas.tsx:78 · certeza: baja
  "vistas.riel.aria": { es: "Vistas", qu: "Rikanakuna", certeza: "baja", fuente: "ui/Vistas.tsx:78" },
  // ui/Vistas.tsx:88 · certeza: alta
  "vistas.girar": { es: "Girar", qu: "Muyuchiy", certeza: "alta", fuente: "ui/Vistas.tsx:88" },
  // ui/Vistas.tsx:89 · certeza: media
  "vistas.volver": { es: "Volver al lugar", qu: "Kaqninman kutiy", certeza: "media", fuente: "ui/Vistas.tsx:89" },
  "leyenda.chacra.meta": { es: "Helada · mínima de la noche", qu: "Qasa · paqaspa mas chiri kaynin", certeza: "baja", fuente: "ui/Vistas.tsx:24", nota: "Pendiente de hablante nativo (Codex): Rótulo para la mínima nocturna prevista." },
  // ui/Vistas.tsx:24 · certeza: alta
  "leyenda.chacra.blanca": { es: "Blanca", qu: "Yuraq", certeza: "alta", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:24 · certeza: alta
  "leyenda.chacra.negra": { es: "Negra", qu: "Yana", certeza: "alta", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:24 · certeza: media — «yaqa» = casi.
  "leyenda.chacra.cerca0": { es: "Cerca de 0 °C", qu: "Yaqa 0 °C", certeza: "media", fuente: "ui/Vistas.tsx:24", nota: "«yaqa» = casi." },
  // ui/Vistas.tsx:24 · certeza: media
  "leyenda.chacra.nota": { es: "Solo zona agrícola y poblada (bajo 4 300 m).", qu: "Chakrakunalla y markakunalla (4 300 m-pita uraypa).", certeza: "media", fuente: "ui/Vistas.tsx:24" },
  // ui/Vistas.tsx:25 · certeza: baja — El sentido del español es ambiguo; revisar junto con el equipo.
  "leyenda.subir.meta": { es: "Semáforo de montaña · corregido por altura", qu: "Hirkapaq semáforo · alturaman allichashqa", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Vistas.tsx: el mapa pinta el semáforo sobre 3 400 m, con la temperatura corregida a la altura de cada punto." },
  "sem.verde": { es: "Verde", qu: "Qumir", certeza: "baja", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65", nota: "Validar qumir como nombre del nivel verde en Huaylas." },
  "sem.ambar": { es: "Ámbar", qu: "Qillu (ámbar)", certeza: "baja", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65", nota: "Carranza: qillu, amarillo. Validar el nombre local del nivel ámbar." },
  // ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65 · certeza: alta
  "sem.rojo": { es: "Rojo", qu: "Puka", certeza: "alta", fuente: "ui/Vistas.tsx:25, ui/vistas/Subir.tsx:65" },
  // ui/Vistas.tsx:25 · certeza: media
  "leyenda.subir.nota": { es: "Las líneas finas son el viento del modelo.", qu: "Ñañu rayakunaqa modelopa wayranmi.", certeza: "media", fuente: "ui/Vistas.tsx:25" },
  "leyenda.viajar.meta": { es: "Hielo probable en la vía", qu: "Ñanchaw chullunku kanmanchi", certeza: "baja", fuente: "ui/Vistas.tsx:26", nota: "Conjetural -chi (Áncash) + condicional -man = «podría haber». Pendiente de hablante nativo (Codex): Validar el nombre del hielo adherido a la calzada y la categoría de probabilidad del mapa." },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.bajo": { es: "Bajo", qu: "Ichik", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.medio": { es: "Medio", qu: "Chawpi", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  // ui/Vistas.tsx:26 · certeza: media
  "leyenda.riesgo.alto": { es: "Alto", qu: "Hatun", certeza: "media", fuente: "ui/Vistas.tsx:26" },
  "leyenda.viajar.nota": { es: "Trazo aproximado de la carretera. El mapa queda neutro para ver solo la ruta.", qu: "Carreteraqa yaqallam dibujashqa. Mapaqa mana colorniyuqmi, carreterallata rikanaykipaq.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Vistas.tsx: leyenda de «Voy a viajar» (sin capa de temperatura de fondo)." },
  // ui/Vistas.tsx:27 · certeza: media
  "leyenda.distrito.meta": { es: "Prioridad por distrito", qu: "Distrito distritopa prioridadnin", certeza: "media", fuente: "ui/Vistas.tsx:27" },
  "prioridad.Alta": { es: "Alta", qu: "Hatun", certeza: "baja", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39", nota: "Validar hatun como nivel alto en la escala de prioridad municipal." },
  "prioridad.Media": { es: "Media", qu: "Chawpi", certeza: "baja", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39", nota: "Validar chawpi como nivel medio en la escala de prioridad municipal." },
  "prioridad.Baja": { es: "Baja", qu: "Ichik", certeza: "baja", fuente: "ui/Vistas.tsx:27, ui/vistas/Distrito.tsx:39", nota: "Validar ichik como nivel bajo en la escala de prioridad municipal." },
  "leyenda.distrito.nota": { es: "Altura de la columna: parte de la zona agrícola del distrito que hiela. Líneas blancas: límites de distritos.", qu: "Columnapa hatun kaynin: distritopa chakrankunapita ayka qasanqan. Yuraq rayakuna: distritokunapa límitenkuna.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Vistas.tsx: leyenda de «Mi distrito»." },
  // ui/Vistas.tsx:42 · certeza: media
  "mapa.aria": { es: "Vista del mapa", qu: "Mapata imanaw rikay", certeza: "media", fuente: "ui/Vistas.tsx:42" },
  // ui/Vistas.tsx:33 · certeza: alta
  "mapa.satelital.t": { es: "Foto", qu: "Satélite", certeza: "alta", fuente: "ui/Vistas.tsx:33" },
  // ui/Vistas.tsx:33 · certeza: media
  "mapa.satelital.d": { es: "Solo la foto del satélite, sin los colores del pronóstico", qu: "Satélite fotolla, datokunapa capan mana kaptin", certeza: "media", fuente: "ui/Vistas.tsx:33" },
  // ui/Vistas.tsx:34 · certeza: media — «chaqruy» = mezclar.
  "mapa.mixta.t": { es: "Foto + colores", qu: "Chaqrushqa", certeza: "media", fuente: "ui/Vistas.tsx:34", nota: "«chaqruy» = mezclar." },
  // ui/Vistas.tsx:34 · certeza: media
  "mapa.mixta.d": { es: "Foto del satélite con los colores del pronóstico encima", qu: "Satélite foto, hananchaw datokunapa capanwan", certeza: "media", fuente: "ui/Vistas.tsx:34" },
  // ui/Vistas.tsx:35 · certeza: alta
  "mapa.datos.t": { es: "Colores", qu: "Datokuna", certeza: "alta", fuente: "ui/Vistas.tsx:35" },
  // ui/Vistas.tsx:35 · certeza: media — «uqi» = gris.
  "mapa.datos.d": { es: "Solo los colores del pronóstico sobre el relieve en gris", qu: "Datokunapa capanlla, uqi hirkakunapa hananchaw", certeza: "media", fuente: "ui/Vistas.tsx:35", nota: "«uqi» = gris." },

  /* ---------- ui/texto.ts ---------- */
  "hora.manana": { es: "{h} a. m.", qu: "tutapa {h} hora", certeza: "baja", fuente: "ui/texto.ts:17", nota: "Horas 4–11. «tutapa» = mañana temprano. La forma con «hora» permite pegar sufijos sin guion. Pendiente de hablante nativo (Codex): La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral." },
  "hora.madrugada": { es: "{h} a. m.", qu: "paqas {h} hora", certeza: "baja", fuente: "ui/texto.ts:17", nota: "Horas 1–3: se dicen «de noche». Pendiente de hablante nativo (Codex): La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral." },
  "hora.tarde": { es: "{h} p. m.", qu: "chisi {h} hora", certeza: "baja", fuente: "ui/texto.ts:17", nota: "Horas 13–17. Revisar si en Huaylas es «chisi» o «chishi». Pendiente de hablante nativo (Codex): La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral." },
  "hora.noche": { es: "{h} p. m.", qu: "paqas {h} hora", certeza: "baja", fuente: "ui/texto.ts:17", nota: "Horas 18–23. Pendiente de hablante nativo (Codex): La función pasa la hora local de 24 horas con dos cifras. Validar aparte la forma oral." },
  "hora.mediodia": { es: "12 m.", qu: "chawpi hunaq", certeza: "baja", fuente: "ui/texto.ts:17", nota: "Pendiente de hablante nativo (Codex): Mediodía en formato de 24 horas. Validar aparte la forma oral." },
  "hora.medianoche": { es: "12 a. m.", qu: "chawpi paqas", certeza: "baja", fuente: "ui/texto.ts:17, ui/vistas/Chacra.tsx:66", nota: "Pendiente de hablante nativo (Codex): Medianoche en formato de 24 horas. Validar aparte la forma oral." },
  "hora.aLas": { es: "a las {hora}", qu: "{hora}chaw", certeza: "media", fuente: "ui/texto.ts:31", nota: "Parker: locativo temporal -chaw, pegado a «hora»/«hunaq»/«paqas»." },

  /* ---------- ui/vistas/Chacra.tsx ---------- */
  "hora.haciaLas": { es: "hacia las {hora}", qu: "yaqa {hora}chaw", certeza: "media", fuente: "ui/vistas/Chacra.tsx:23, ui/vistas/Chacra.tsx:35, ui/vistas/Chacra.tsx:50", nota: "Carranza: yaqa, casi. Parker: -chaw locativo." },

  /* ---------- ui/texto.ts ---------- */
  // ui/texto.ts:20 · certeza: alta
  "dia.0": { es: "hoy", qu: "kanan", certeza: "alta", fuente: "ui/texto.ts:20" },
  "dia.1": { es: "mañana", qu: "waray", certeza: "alta", fuente: "ui/texto.ts:20", nota: "Carranza y diccionario escolar del Minedu: waray, mañana." },
  "dia.2": { es: "pasado mañana", qu: "waraatin", certeza: "media", fuente: "ui/texto.ts:20", nota: "Carranza: waraatin y warantin, pasado mañana. Validar la variante preferida en Huaylas." },
  "dia.n": { es: "en {n} días", qu: "{n} hunaq qipanchaw", certeza: "baja", fuente: "ui/texto.ts:21", nota: "Minedu: grafía trivocálica. Validar que la construcción indique días hacia adelante." },
  "cuando.dia": { es: "{dia} {aLas}", qu: "{dia} {aLas}", certeza: "media", fuente: "ui/texto.ts:31, ui/texto.ts:33", nota: "Ejemplo: waray 05:00-chaw." },
  "cuando.madrugada": { es: "esta madrugada {aLas}", qu: "Waray {aLas}", certeza: "media", fuente: "ui/texto.ts:32", nota: "Carranza y diccionario escolar del Minedu: waray, mañana. El caso corresponde al día siguiente." },
  "hora.etiqueta": { es: "{dia} {hora}", qu: "{dia} {hora}", certeza: "alta", fuente: "ui/texto.ts:58", nota: "Día explícito con hora en formato de 24 horas." },

  /* ---------- datos/modelo.ts ---------- */
  "noche.0": { es: "Esta madrugada", qu: "Kanan tutapalla", certeza: "baja", fuente: "datos/modelo.ts:89", nota: "Carranza: tutapalla, antes de amanecer. Validar con fecha y hora de la madrugada en curso." },
  // datos/modelo.ts:89, ui/vistas/Chacra.tsx:12 · certeza: alta
  "noche.1": { es: "Esta noche", qu: "Kanan paqas", certeza: "alta", fuente: "datos/modelo.ts:89, ui/vistas/Chacra.tsx:12" },
  "noche.2": { es: "Mañana en la noche", qu: "Waray paqas", certeza: "baja", fuente: "datos/modelo.ts:89", nota: "Carranza y Minedu: waray, mañana. Validar la noche referida con una fecha visible." },
  "noche.3": { es: "Pasado mañana en la noche", qu: "Waraatin paqas", certeza: "baja", fuente: "datos/modelo.ts:89", nota: "Carranza: waraatin, pasado mañana. Validar la variante local y la noche referida con fecha visible." },
  "noche.corta.0": { es: "Madrugada", qu: "Tutapalla", certeza: "baja", fuente: "datos/modelo.ts:90", nota: "Carranza: tutapalla, antes de amanecer. Validar la forma corta con la fecha visible." },
  // datos/modelo.ts:90 · certeza: alta
  "noche.corta.1": { es: "Esta noche", qu: "Kanan paqas", certeza: "alta", fuente: "datos/modelo.ts:90" },
  "noche.corta.2": { es: "Mañana", qu: "Waray", certeza: "alta", fuente: "datos/modelo.ts:90", nota: "Carranza y Minedu: waray, mañana." },
  "noche.corta.3": { es: "Pasado mañana", qu: "Waraatin", certeza: "media", fuente: "datos/modelo.ts:90", nota: "Carranza: waraatin, pasado mañana. Validar la variante local." },

  /* ---------- ui/vistas/comunes.tsx ---------- */
  // ui/vistas/comunes.tsx:10 · certeza: alta
  "comunes.noche.aria": { es: "Noche", qu: "Paqas", certeza: "alta", fuente: "ui/vistas/comunes.tsx:10" },
  "comunes.ejemplo": { es: "Datos de ejemplo: la página todavía no muestra la salida del modelo.", qu: "Rikatsinapaq datokuna: kay páginaqa manaraqmi modelopa willakuyninta rikatsintsu.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "comunes.tsx. Ver barra.sello.ejemplo." },

  /* ---------- ui/vistas/Chacra.tsx ---------- */
  "chacra.titulo.hiela": { es: "{noche} hiela en {lugar}", qu: "{noche} {lugar}chaw qasanqa", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:13", nota: "Titular de helada: crítico. En qu va en futuro («helará»). Pendiente de hablante nativo (Codex): Parker: futuro de tercera persona. Validar la atribución al pronóstico al leer el titular aislado." },
  "chacra.titulo.nohiela": { es: "{noche} no hiela en {lugar}", qu: "{noche} {lugar}chaw manam qasanqatsu", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:13", nota: "Titular de helada: crítico. Pendiente de hablante nativo (Codex): Validar cómo expresar ausencia de helada prevista sin que el titular suene a garantía." },
  "chacra.tipo.negra": { es: "negra (aire seco, sin escarcha visible)", qu: "yana qasa (tsaki wayra, escarcha mana rikakuq)", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:14", nota: "Carranza: tsaki, seco. Validar la frase para escarcha no visible." },
  "chacra.tipo.blanca": { es: "blanca (con escarcha)", qu: "yuraq qasa (escarchawan)", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:14", nota: "Validar escarcha y su comprensión como depósito en la helada blanca." },
  "chacra.masfria.esta": { es: "La noche más fría de las próximas {n} h.", qu: "Shamuq {n} horachaw mas alaq paqas.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:16", nota: "Carranza: alaq, frío." },
  "chacra.masfria.otra": { es: "{otra} será más fría: {temp} °C.", qu: "{otra} mas chirim kanqa: {temp} °C.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:16", nota: "Pendiente de hablante nativo (Codex): Carranza: alaq, frío." },
  "chacra.consejo.no": { es: "No se espera helada. La mínima sería de {temp} °C {haciaLas}.", qu: "Manam qasa kanqatsu. Mas chiri kaqqa {temp} °C kanqa, {haciaLas}.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:23", nota: "Consejo: crítico. Pendiente de hablante nativo (Codex): Validar cómo expresar expectativa negativa y una mínima estimada con hora aproximada." },
  "chacra.consejo.ojo": { es: "Ojo:", qu: "Paqta:", certeza: "media", fuente: "ui/vistas/Chacra.tsx:27", nota: "Carranza: paqta como llamada de cuidado." },
  "chacra.consejo.negra": { es: "con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente.", qu: "chaki wayrawanqa escarcha mana rikakuptinpis qasanmi; chakra malograkushqanqa waraantinllam rikakun.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:27", nota: "Consejo: crítico. «waraantin» = al día siguiente. Pendiente de hablante nativo (Codex): Carranza: tsaki, seco. Validar la explicación completa, la escarcha no visible y el anclaje al día siguiente de la helada." },
  "chacra.consejo.blanca": { es: "Al amanecer habrá escarcha visible sobre las hojas.", qu: "Patsa waraptinqa rapikunapa hananchaw escarcha rikakunqa.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:28", nota: "Carranza: patsa waraptin, al amanecer. Validar escarcha y la ubicación del depósito sobre las hojas." },
  "chacra.consejo.riegue": { es: "Riegue en la tarde: el suelo húmedo guarda más calor.", qu: "Chisichaw parquy: uqu allpaqa mas rupayta waqaychan.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:29", nota: "Carranza: parquy y uqu. Validar que chisi indique la tarde y que rupay comunique el calor retenido por el suelo." },
  "chacra.consejo.cubra": { es: "Cubra almácigos y hortalizas tiernas con paja o plástico antes de las 9 p. m.", qu: "Paqas 9 hora manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan o plásticowan qatay.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:30", nota: "Carranza: qatay, cubrir. Validar almácigos, hortalizas tiernas, la paja local y la expresión del límite horario." },
  "chacra.consejo.animales": { es: "Abrigue a los animales tiernos.", qu: "Uña uywakunata qasapita waqaychay.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:31", nota: "Carranza: ashquy, abrigar con manto. Validar cómo pedir que se abrigue o resguarde a los animales tiernos sin imponer una técnica." },
  "chacra.detalle.fuerte": { es: " (helada fuerte)", qu: " (hinchi qasa)", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:34", nota: "Carranza: hinchi. Validar la intensidad en el aviso reenviado." },
  "chacra.detalle.fuerteTipo": { es: " (helada fuerte, {tipo})", qu: " (hinchi qasa, {tipo})", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:34", nota: "Carranza: hinchi. Validar la intensidad y el orden con el tipo insertado." },
  // ui/vistas/Chacra.tsx:34 · certeza: alta
  "chacra.detalle.helada": { es: " (helada)", qu: " (qasa)", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34" },
  // ui/vistas/Chacra.tsx:34 · certeza: media — En qu el adjetivo va antes del nombre.
  "chacra.detalle.heladaTipo": { es: " (helada {tipo})", qu: " ({tipo} qasa)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34", nota: "En qu el adjetivo va antes del nombre." },
  "chacra.detalle.no": { es: " (sin helada)", qu: " (mana qasayuq)", certeza: "media", fuente: "ui/vistas/Chacra.tsx:34", nota: "Validar que mana qasayuq se lea como categoría del pronóstico dentro del aviso." },
  // ui/vistas/Chacra.tsx:34 · certeza: alta — Valor de datos TipoHelada (modelo.ts:14).
  "tipo.negra": { es: "negra", qu: "yana", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34", nota: "Valor de datos TipoHelada (modelo.ts:14)." },
  // ui/vistas/Chacra.tsx:34 · certeza: alta
  "tipo.blanca": { es: "blanca", qu: "yuraq", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:34" },
  "chacra.aviso.titulo": { es: "AVISO DE HELADA · {lugar}", qu: "QASA WILLAKUY · {lugar}", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:35", nota: "Validar que qasa willakuy se entienda como aviso de helada basado en un pronóstico." },
  "chacra.aviso.linea": { es: "{noche}: mínima de {temp} °C {haciaLas}{detalle}.", qu: "{noche}: mas chiri {temp} °C, {haciaLas}{detalle}.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:35", nota: "Mensaje de WhatsApp: crítico. Pendiente de hablante nativo (Codex): Validar el rótulo de mínima prevista con hora aproximada y detalle de helada insertados." },
  "chacra.aviso.no": { es: "Si su chacra está en una hondonada o en una ladera fría, esté atento: ahí puede helar aunque el pronóstico no lo marque.", qu: "Chakraykiqa uchkuchaw o chiri waqtachaw kaptinqa, allinlla rikay: tsaychawqa qasanmanmi pronóstico mana nikaptinpis.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:36", nota: "Mensaje de WhatsApp: crítico. Pendiente de hablante nativo (Codex): Validar la expectativa y su alcance al reenviar. Se evita una instrucción general de dejar cultivos sin protección." },
  "chacra.aviso.si": { es: "Riegue en la tarde y cubra almácigos antes de las 9 p. m.", qu: "Chisichaw parquy. Paqas 9 hora manaraq chaaptin almácigokunata qatay.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:36", nota: "Carranza: parquy y qatay. Validar la referencia a la tarde y el término para almácigos." },
  "aviso.pie": { es: "Pronóstico afinado a 3 km{ejemplo}", qu: "Allichashqa willakuy · 3 km celdakuna{ejemplo}", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15", nota: "Validar la lectura de resolución de celda y la marca de demostración insertada." },
  "aviso.pie.ejemplo": { es: " · datos de ejemplo", qu: " · Rikatsinapaq datokuna", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:37, ui/vistas/Distrito.tsx:15", nota: "Validar el rótulo que distingue los datos de demostración al reenviar el aviso." },
  // ui/vistas/Chacra.tsx:43 · certeza: alta
  "chacra.pueblo.aria": { es: "Pueblo", qu: "Marka", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:43" },
  // ui/vistas/Chacra.tsx:48 · certeza: alta
  "chacra.meta": { es: "{alt} m de altura", qu: "{alt} m altun", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:48" },
  "chacra.cifra": { es: "mínima {haciaLas}", qu: "mas chiri, {haciaLas}", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:50", nota: "Pendiente de hablante nativo (Codex): Rótulo para una mínima y su hora aproximada." },
  "etq.fuerte": { es: "Helada fuerte", qu: "Hinchi qasa", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:52", nota: "Carranza remite de sinchi (Q II) a hinchi. Validar la intensidad que expresa en Huaylas." },
  "etq.helada": { es: "Helada", qu: "Qasa", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:52", nota: "Carranza: qasa. Validar la lectura del rótulo como categoría pronosticada en pantalla." },
  "etq.no": { es: "Sin helada", qu: "Mana qasayuq", certeza: "media", fuente: "ui/vistas/Chacra.tsx:52", nota: "Validar la lectura de mana qasayuq como categoría pronosticada." },
  // ui/vistas/Chacra.tsx:58 · certeza: media
  "chacra.horaxhora": { es: "Hora por hora", qu: "Hora hora", certeza: "media", fuente: "ui/vistas/Chacra.tsx:58" },
  // ui/vistas/Chacra.tsx:63 · certeza: alta
  "chacra.barra.tip": { es: "{hora} · {temp} °C", qu: "{hora} · {temp} °C", certeza: "alta", fuente: "ui/vistas/Chacra.tsx:63" },
  "chacra.barra.nota": { es: "La barra es más alta cuanto más frío hace.", qu: "Mas alaq kaptinqa, barraqa mas hatunmi.", certeza: "media", fuente: "ui/vistas/Chacra.tsx:67", nota: "Carranza: alaq, frío." },
  // ui/vistas/Chacra.tsx:69 · certeza: media
  "chacra.quehacer": { es: "Qué hacer", qu: "Imata rurana", certeza: "media", fuente: "ui/vistas/Chacra.tsx:69" },
  // ui/vistas/Chacra.tsx:70 · certeza: media
  "chacra.aviso.tarjeta": { es: "Aviso para el grupo", qu: "Grupopaq willakuy", certeza: "media", fuente: "ui/vistas/Chacra.tsx:70" },
  "chacra.btn.copiar": { es: "Copiar para WhatsApp", qu: "WhatsApppaq copiay", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:72", nota: "Validar si quienes reenvían por WhatsApp entienden copiay como copiar el aviso." },
  "chacra.copiado": { es: "Aviso copiado. Péguelo en WhatsApp.", qu: "Willakuyqa copiashqanam. WhatsAppman pegay.", certeza: "baja", fuente: "ui/vistas/Chacra.tsx:72", nota: "Validar copiay y pegay con usuarios de WhatsApp." },

  /* ---------- ui/vistas/Subir.tsx ---------- */
  // ui/vistas/Subir.tsx:19 · certeza: media
  "subir.perfil.aria": { es: "Temperatura con la altura hasta {lugar}", qu: "{lugar}yaq alturawan temperatura", certeza: "media", fuente: "ui/vistas/Subir.tsx:19" },
  // ui/vistas/Subir.tsx:25 · certeza: media
  "subir.perfil.iso": { es: "0 °C a {alt} m", qu: "0 °C {alt} m-chaw", certeza: "media", fuente: "ui/vistas/Subir.tsx:25" },
  // ui/vistas/Subir.tsx:28 · certeza: alta
  "subir.perfil.lugar": { es: "{lugar} · {temp} °C", qu: "{lugar} · {temp} °C", certeza: "alta", fuente: "ui/vistas/Subir.tsx:28" },
  "subir.tramo.mismoDia": { es: "{dia} de {ini} a {fin}", qu: "{dia} {ini}–{fin}", certeza: "media", fuente: "ui/vistas/Subir.tsx:41", nota: "Validar la lectura de los límites del rango en formato de 24 horas." },
  "subir.tramo.otroDia": { es: "de {diaIni} {ini} a {diaFin} {fin}", qu: "{diaIni} {ini}–{diaFin} {fin}", certeza: "media", fuente: "ui/vistas/Subir.tsx:42", nota: "Ambos extremos llevan día para distinguir el cambio de fecha. Validar el rango en voz alta." },
  "subir.resp.mejor": { es: "Horas con menos frío y viento: {tramo}", qu: "Mas pisi chiri y wayra horakuna: {tramo}", certeza: "baja", fuente: "ui/vistas/Subir.tsx:44", nota: "Validar la franja diurna más favorable según el semáforo." },
  "subir.resp.sin": { es: "Sin horas de día con poco frío y viento en {n} h", qu: "{n} horachaw, hunaqpa manam pisi chiri y wayra horakuna kantsu", certeza: "baja", fuente: "ui/vistas/Subir.tsx:44", nota: "Validar ausencia de franja verde diurna, según el semáforo." },
  "subir.motivo.rojoViento": { es: "viento desde 43 km/h", qu: "wayra ≥ 43 km/h", certeza: "media", fuente: "ui/vistas/Subir.tsx:46", nota: "El umbral incluye 43 km/h." },
  "subir.motivo.rojoFrio": { es: "sensación bajo −10 °C", qu: "−10 °C-pita mas chiri musyakun", certeza: "baja", fuente: "ui/vistas/Subir.tsx:46", nota: "«sensación térmica» = «chiri musyakun» (se siente el frío). Pendiente de hablante nativo (Codex): Validar sensación térmica y la lectura del umbral estricto de rojo." },
  "subir.motivo.ambarViento": { es: "viento desde 29 km/h", qu: "wayra ≥ 29 km/h", certeza: "media", fuente: "ui/vistas/Subir.tsx:46", nota: "El umbral incluye 29 km/h." },
  "subir.motivo.ambarFrio": { es: "sensación bajo −5 °C", qu: "−5 °C-pita mas chiri musyakun", certeza: "baja", fuente: "ui/vistas/Subir.tsx:46", nota: "Pendiente de hablante nativo (Codex): Validar sensación térmica y la lectura del umbral estricto de ámbar." },
  "subir.motivo.ok": { es: "frío y viento manejables", qu: "chiri y wayra aguantakunmi", certeza: "baja", fuente: "ui/vistas/Subir.tsx:46", nota: "Pendiente de hablante nativo (Codex): Validar cómo expresar frío y viento manejables dentro del nivel verde sin implicar seguridad." },
  // ui/vistas/Subir.tsx:52 · certeza: media
  "subir.destino.aria": { es: "Destino", qu: "Maymanmi witsanki", certeza: "media", fuente: "ui/vistas/Subir.tsx:52" },
  // ui/vistas/Subir.tsx:56 · certeza: media
  "subir.meta": { es: "Voy a subir · {alt} m", qu: "Witsashaq · {alt} m", certeza: "media", fuente: "ui/vistas/Subir.tsx:56" },
  "subir.menosDura": { es: "La hora menos dura sería {cuando} (sensación de {sens} °C).", qu: "Mas pishi chiri hora kanman {cuando} ({sens} °C musyakunqa).", certeza: "baja", fuente: "ui/vistas/Subir.tsx:58", nota: "Pendiente de hablante nativo (Codex): Validar una formulación que incluya frío y viento y conserve el potencial." },
  "subir.corta": { es: "Ventana corta: solo {largo} en verde.", qu: "Ichik horakunalla: {largo} qumir.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:60", nota: "Validar que la duración se refiera a la franja verde del semáforo." },
  // ui/vistas/Subir.tsx:60 · certeza: media
  "subir.largo.uno": { es: "1 hora", qu: "huk horalla", certeza: "media", fuente: "ui/vistas/Subir.tsx:60" },
  // ui/vistas/Subir.tsx:60 · certeza: baja
  "subir.largo.varios": { es: "{n} horas seguidas", qu: "{n} hora qatiqlla", certeza: "baja", fuente: "ui/vistas/Subir.tsx:60" },
  "subir.otra": { es: "Siguientes horas con menos frío y viento: {tramo}.", qu: "Qatiq pisi chiri y wayra horakuna: {tramo}.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:61", nota: "Validar siguiente franja favorable con luz según el semáforo." },
  "subir.noOtra": { es: "No hay otras horas de día con poco frío y viento en el pronóstico.", qu: "Pronósticochaw manam huk pisi chiri y wayra hunaq horakuna kantsu.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:61", nota: "Validar ausencia de otra franja verde de día dentro del pronóstico." },
  "subir.cifra": { es: "sensación térmica {cuando}", qu: "chiri musyakun {cuando}", certeza: "baja", fuente: "ui/vistas/Subir.tsx:63", nota: "Pendiente de hablante nativo (Codex): Validar el rótulo de sensación térmica con hora." },
  // ui/vistas/Subir.tsx:71 · certeza: baja — Rótulo corto seguido de «{alt} m».
  "subir.dato.iso": { es: "0 °C a", qu: "0 °C altura", certeza: "baja", fuente: "ui/vistas/Subir.tsx:71", nota: "Rótulo corto seguido de «{alt} m»." },
  "subir.nota.luz": { es: "Solo se consideran las horas de luz ({ini} a {fin}).", qu: "Hunaq horakunallam yupakun ({ini}–{fin}).", certeza: "media", fuente: "ui/vistas/Subir.tsx:73", nota: "Validar el rango de horas con luz en formato de 24 horas." },
  // ui/vistas/Subir.tsx:76 · certeza: media
  "subir.semaforo.titulo": { es: "Semáforo de {n} h", qu: "{n} horapa semáforon", certeza: "media", fuente: "ui/vistas/Subir.tsx:76" },
  // ui/vistas/Subir.tsx:78 · certeza: media
  "subir.antes.aria": { es: "Una hora antes", qu: "Huk hora puntata", certeza: "media", fuente: "ui/vistas/Subir.tsx:78" },
  "subir.despues.aria": { es: "Una hora después", qu: "Huk hora qipata", certeza: "media", fuente: "ui/vistas/Subir.tsx:79", nota: "Minedu: grafía trivocálica de qipa." },
  // ui/vistas/Subir.tsx:84 · certeza: alta
  "subir.tira.noche": { es: " · noche", qu: " · paqas", certeza: "alta", fuente: "ui/vistas/Subir.tsx:84" },
  "subir.nota.noche": { es: "Las horas de noche se muestran atenuadas: no cuentan para la ventana.", qu: "Paqas horakunaqa opacollam rikakun: semáforopa alli horakunapaq manam yupakuntsu.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:88", nota: "Validar que las horas nocturnas atenuadas queden fuera de las franjas favorables." },
  // ui/vistas/Subir.tsx:90 · certeza: media
  "subir.altura.titulo": { es: "Temperatura con la altura", qu: "Alturawan temperatura", certeza: "media", fuente: "ui/vistas/Subir.tsx:90" },
  "subir.altura.nota": { es: "La celda de 3 km promedia la ladera ({z} m); el destino está a {alt} m. Se corrige con 6,5 °C menos por cada 1 000 m y el viento crece con la altura: es una estimación.", qu: "3 km celdaqa hirkapa waqtanta chawpinchan ({z} m); maymanmi chaanki {alt} m-chaw kan. Cada 1 000 m-chaw 6,5 °C pishiyan, y wayraqa alturawan mas hatunyan: yaqallam yarpashqa.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:92", nota: "Pendiente de hablante nativo (Codex): Validar promedio de la ladera, corrección térmica por cada 1 000 m, viento creciente y carácter estimado." },
  // ui/vistas/Subir.tsx:94 · certeza: media — «yarquy» = salir (Áncash).
  "subir.antes.titulo": { es: "Antes de salir", qu: "Manaraq yarquptiki", certeza: "media", fuente: "ui/vistas/Subir.tsx:94", nota: "«yarquy» = salir (Áncash)." },
  "subir.antes.1": { es: "Estimación del modelo a partir del pronóstico global GFS; no es una medición. El modelo solo calcula temperatura, humedad y viento: {negrita}, y de noviembre a abril es temporada de lluvias en la cordillera.", qu: "Kayqa GFS pronósticopita modelopa yupaynin; manam tupushqatsu. Modeloqa temperaturata, humedadta y wayratallam yupan: {negrita}, y noviembrepita abrilyaq cordillerachaw tamya timpum.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:96", nota: "Validar la diferencia entre estimación del modelo y medición, y leer con la limitación insertada." },
  "subir.antes.1.negrita": { es: "no predice lluvia, nieve, nubosidad ni tormentas", qu: "manam tamyata willantsu (el modelo tampoco predice nieve, nubosidad ni tormentas)", certeza: "baja", fuente: "ui/vistas/Subir.tsx:96", nota: "Validar una enumeración que distinga lluvia, nieve, nubosidad y tormentas y se entienda aislada." },
  "subir.antes.2": { es: "Es un apoyo para decidir, no reemplaza los avisos oficiales (SENAMHI), a un guía de montaña ni las normas del Parque Nacional Huascarán.", qu: "Kayqa decidinaykipaq yanapakuyllam (pronóstico complementario). Imaypis SENAMHI-pa willakuyninkunata, hirka guiata y Parque Nacional Huascaránpa normankunata wiyakuy.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:99", nota: "Validar que el pronóstico es complementario y que siguen vigentes avisos, guía y normas." },
  "subir.antes.3": { es: "Los umbrales del semáforo (sensación bajo −5 °C o viento desde 29 km/h para ámbar; bajo −10 °C o desde 43 km/h para rojo) son criterios del equipo para esta demostración, no un estándar oficial.", qu: "Semáforopa límitenkuna (qillupaq: −5 °C-pita mas chiri musyakuptin o wayra 29 km/h o mas kaptin; pukapaq: −10 °C-pita mas chiri o 43 km/h o mas) equipopa churashqanmi kay demostraciónpaq; manam oficialtsu.", certeza: "baja", fuente: "ui/vistas/Subir.tsx:102", nota: "Pendiente de hablante nativo (Codex): Validar la disyunción entre sensación y viento en ambos niveles y el carácter demostrativo de los umbrales." },

  /* ---------- ui/vistas/Viajar.tsx ---------- */
  "viajar.perfil.aria": { es: "Perfil de altura de la ruta con los tramos de hielo probable", qu: "Carreterapa alturan · chullunku kanman tramokuna", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:15", nota: "Validar cómo anunciar el perfil y los tramos con hielo adherido probable." },
  // ui/vistas/Viajar.tsx:26 · certeza: alta
  "viajar.perfil.tunel": { es: "Túnel 4 735 m", qu: "Túnel 4 735 m", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:26" },
  "viajar.titulo.uno": { es: "Hielo probable en {n} tramo", qu: "{n} tramochaw chullunku kanmanchi", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:39", nota: "Titular: crítico. Pendiente de hablante nativo (Codex): Parker: potencial -man. Validar un término local para hielo adherido a la calzada y la categoría de probabilidad." },
  "viajar.titulo.varios": { es: "Hielo probable en {n} tramos", qu: "{n} tramochaw chullunku kanmanchi", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:39", nota: "En qu no hay plural tras número. Pendiente de hablante nativo (Codex): Parker: potencial -man. Validar hielo adherido a la calzada y lectura con varios tramos." },
  "viajar.titulo.no": { es: "Ruta sin hielo probable", qu: "Ñanchaw chullunku manachi kanqatsu", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:39", nota: "Titular: crítico. Pendiente de hablante nativo (Codex): Validar cómo expresar el resultado negativo del modelo sin implicar que la calzada está libre de hielo." },
  // ui/vistas/Viajar.tsx:41 · certeza: alta
  "viajar.orden.ida": { es: "Carhuaz → Shilla → túnel → Chacas", qu: "Carhuaz → Shilla → túnel → Chacas", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:41" },
  // ui/vistas/Viajar.tsx:41 · certeza: alta
  "viajar.orden.vuelta": { es: "Chacas → túnel → Shilla → Carhuaz", qu: "Chacas → túnel → Shilla → Carhuaz", certeza: "alta", fuente: "ui/vistas/Viajar.tsx:41" },
  "viajar.sentido.aria": { es: "Sentido", qu: "¿Chacasman icha Carhuazman?", certeza: "media", fuente: "ui/vistas/Viajar.tsx:46", nota: "Parker: -man marca dirección. Los destinos identifican el sentido de marcha." },
  // ui/vistas/Viajar.tsx:47 · certeza: media
  "viajar.ida": { es: "Ida a Chacas", qu: "Chacasman aywakuy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:47" },
  // ui/vistas/Viajar.tsx:48 · certeza: media
  "viajar.vuelta": { es: "Vuelta a Carhuaz", qu: "Carhuazman kutikuy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:48" },
  "viajar.meta": { es: "Voy a viajar · salida {cuando}", qu: "Aywakushaq · yarqunayki {cuando}", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:51", nota: "Validar aywakushaq con la salida sugerida y el contexto de carretera." },
  "viajar.cifra": { es: "en el túnel Punta Olímpica (4 735 m)", qu: "Punta Olímpica túnelchaw (4 735 m)", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con los arreglos de las vistas (Viajar.tsx: espacios que no se parten en la cifra.)" },
  // ui/vistas/Viajar.tsx:57 · certeza: media
  "viajar.mas": { es: "y {n} más (ver el perfil)", qu: "y {n} mas (perfilta rikay)", certeza: "media", fuente: "ui/vistas/Viajar.tsx:57" },
  "viajar.sinHielo": { es: "Temperatura sobre el punto de hielo en toda la ruta a esa hora.", qu: "Chay horachaw, llapan ñanchaw temperaturaqa 0 °C-pita hanaqpam kanqa.", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:59", nota: "Validar que el umbral se lea como temperatura prevista para toda la ruta a esa hora." },
  "viajar.salida": { es: "Si puede, salga {cuando}: ya no habría hielo probable alto.", qu: "Puedirqa, {cuando} yarquy: chaychawqa manachi hatun chullunku kanqanatsu.", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:60", nota: "Consejo de viaje: crítico. Pendiente de hablante nativo (Codex): Validar el condicional si puede y cómo expresar la disminución de probabilidad a la hora indicada." },
  "viajar.btn.recorrer": { es: "Recorrer la ruta en 3D", qu: "3D-chaw carreterata puriy", certeza: "media", fuente: "ui/vistas/Viajar.tsx:61", nota: "Carranza: naani para camino. Se emplea carretera para la vía vehicular." },
  "viajar.btn.detener": { es: "Detener el recorrido", qu: "Puriyta sayatsiy", certeza: "baja", fuente: "ui/vistas/Viajar.tsx:61", nota: "Parker: causativo -tsi-. Validar el verbo para detener el recorrido 3D." },
  "viajar.perfil.titulo": { es: "Perfil de la ruta", qu: "Carreterapa perfilnin", certeza: "media", fuente: "ui/vistas/Viajar.tsx:64", nota: "Carretera distingue la vía vehicular." },
  "viajar.perfil.nota": { es: "{orden}. Sombreado: tramos con hielo posible (ámbar) o probable (rojo). La temperatura se corrige a la altura de la vía.", qu: "{orden}. Llantushqa: chullunku kanman tramokuna (qillu o puka). Temperaturataqa ñanpa alturanman allichakun.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Viajar.tsx. «Peligro» va en rojo, como en «Voy a subir». «puka» = rojo." },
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
  "distrito.col.n": { es: "Distrito", qu: "Llaqta", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Distrito.tsx: encabezado. «llaqta» = pueblo, jurisdicción; validar para distrito." },
  "distrito.col.pct": { es: "% zona con helada", qu: "% chakra qasayuq", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:6", nota: "Porcentaje de la zona bajo 4 300 m (celdas de 3 km), no de superficie sembrada. Pendiente de hablante nativo (Codex): Validar un encabezado breve que conserve superficie como denominador." },
  "distrito.col.tmin": { es: "Mín.", qu: "Mas chiri", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Distrito.tsx: encabezado (mínima)." },
  // ui/vistas/Distrito.tsx:6 · certeza: alta
  "distrito.col.area": { es: "km² con helada", qu: "km² qasayuq", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:6" },
  // ui/vistas/Distrito.tsx:6 · certeza: alta
  "distrito.col.prio": { es: "Prioridad", qu: "Puntaqnin", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Distrito.tsx: encabezado. «puntaq» = el que va primero; validar." },
  "distrito.com.titulo": { es: "COMUNICADO · Helada {noche}", qu: "WILLAKUY · {noche} qasa", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:14", nota: "Comunicado municipal: crítico. {noche} en minúsculas. Pendiente de hablante nativo (Codex): Validar el encabezado con fecha de la noche y la indicación de que se trata de un pronóstico." },
  "distrito.com.prio": { es: "Prioridad alta: {lista}.", qu: "Hatun puntaq: {lista}.", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:14", nota: "Cambiado «prioridad» por «puntaq» (quechua en lugar de castellano). Revisar con hablante. Validar hatun puntaq con la lista y los otros niveles de prioridad." },
  "distrito.com.item": { es: "{lugar} ({pct} % de la zona bajo 4 300 m con helada, en celdas de 3 km; mín. {temp} °C)", qu: "{lugar} (chakra ichik cuadrokunapa {pct} % qasayuq, mas chiri {temp} °C)", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:14", nota: "Aclaración de porcentaje en ES (punto de auditoría). En quechua, «celdas» pasa a «ichik cuadrokuna». Revisar con hablante. Los elementos se unen con «; »." },
  "distrito.com.ninguno": { es: "ninguno", qu: "manam mayqanpis", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:14", nota: "Validar una forma breve de ninguno después de Hatun prioridad en el comunicado." },
  "distrito.com.recomienda": { es: "Se recomienda avisar a los productores antes de las 6 p. m.", qu: "Allim kanman chakra runakunata willay, paqas 6 hora manaraq chaaptin.", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:15", nota: "Clave sin uso en el código (el comunicado usa v.com.recomienda). Qu: quitado el castellano «Se recomienda», igual que v.com.recomienda. Marcado para revisar con hablante." },
  "distrito.meta": { es: "Mi distrito · {n} distritos", qu: "Distritoo · {n} distrito", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:20", nota: "Validar un posesivo de primera persona para distrito con el número de distritos." },
  // ui/vistas/Distrito.tsx:21 · certeza: media
  "distrito.titulo.uno": { es: "{n} distrito con prioridad alta", qu: "{n} distrito hatun prioridadwan", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21" },
  // ui/vistas/Distrito.tsx:21 · certeza: media
  "distrito.titulo.varios": { es: "{n} distritos con prioridad alta", qu: "{n} distrito hatun prioridadwan", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21" },
  "distrito.titulo.ninguno": { es: "Sin distritos en prioridad alta", qu: "Manam huk distritopis hatun prioridadwan kantsu.", certeza: "media", fuente: "ui/vistas/Distrito.tsx:21", nota: "Parker: negación con mana…-tsu. Validar la frase con la escala de prioridades." },
  "distrito.cifra": { es: "de la zona bajo 4 300 m de {lugar} con helada (celdas de 3 km; mín. {temp} °C)",qu: "{lugar}pa chakra celdankunapita qasayuq (mas chiri {temp} °C)", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:22", nota: "Va después de «{pct} %» en negrita. Pendiente de hablante nativo (Codex): Validar el denominador con el porcentaje que precede al texto y la mínima prevista." },
  // ui/vistas/Distrito.tsx:25 · certeza: alta
  "distrito.tabla.titulo": { es: "Distritos", qu: "Distritokuna", certeza: "alta", fuente: "ui/vistas/Distrito.tsx:25" },
  "distrito.tabla.extra": { es: "toque uno para verlo", qu: "hukta yatay rikanaykipaq", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con los arreglos de las vistas (Distrito.tsx: antes «clic para ir». «yatay» = tocar (guía).)" },
  // ui/vistas/Distrito.tsx:45 · certeza: media
  "distrito.com.tarjeta": { es: "Comunicado listo", qu: "Willakuy listum", certeza: "media", fuente: "ui/vistas/Distrito.tsx:45" },
  "distrito.btn.copiar": { es: "Copiar comunicado", qu: "Willakuyta copiay", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:47", nota: "Validar copiay como acción de copiar el comunicado." },
  "distrito.copiado": { es: "Comunicado copiado.", qu: "Willakuyqa copiashqanam.", certeza: "baja", fuente: "ui/vistas/Distrito.tsx:47", nota: "Validar copiashqa como confirmación de que el comunicado quedó copiado." },

  /* ---------- ui/vistas/Como.tsx ---------- */
  "como.titulo": { es: "Del cuadro de 27 km a la quebrada de 3 km", qu: "27 km cuadropita 3 km celdaman", certeza: "media", fuente: "ui/vistas/Como.tsx:13", nota: "El valor indica el tamaño de celda, no la longitud de una quebrada." },
  "como.contexto": { es: "El pronóstico global (GFS) ve la Cordillera Blanca en una cuadrícula gruesa: un valle y un nevado comparten el mismo número. El modelo aprendió de simulaciones de alta resolución (WRF) cómo cambia el tiempo con el relieve y lo reparte en celdas de 3 km.", qu: "Llapan pachapaq pronóstico (GFS) Cordillera Blancata hatun cuadrokunachaw rikan: huk qichwa y huk rahu kaq yupayllata apayan. Modeloqa alta resolución simulacionkunapita (WRF) yachakurqa hirkakunawan tiempo imanaw trukakunqanta, y 3 km celdakunaman rakin.", certeza: "baja", fuente: "ui/vistas/Como.tsx:14", nota: "Minedu: qichwa, valle interandino. Validar la relación entre relieve, entrenamiento y reparto a celdas de 3 km." },
  // ui/vistas/Como.tsx:18 · certeza: media
  "como.btn.viendo": { es: "Viendo 27 km · suelte para afinar", qu: "27 km rikaykanki · allichanapaq kachariy", certeza: "media", fuente: "ui/vistas/Como.tsx:18" },
  "como.btn.mantenga": { es: "Mantenga presionado para ver 27 km", qu: "27 km rikanaykipaq, ñitiykur tsaraykay.", certeza: "baja", fuente: "ui/vistas/Como.tsx:18", nota: "Parker: finalidad con -na-yki-paq. Validar una instrucción con ñitiy que distinga mantener presionado de un solo toque." },
  "como.nota": { es: "También con la barra espaciadora. Los cuadros son los puntos reales del GFS de cada hora; al soltar, el relieve se afina desde el Huascarán.", qu: "Barra espaciadorawanpis. Cuadrokunaqa hora horapa GFS-pa kaqlla puntunkunam; kachariptikiqa, hirkakuna Huascaránpita allichakuyan.", certeza: "baja", fuente: "ui/vistas/Como.tsx:20", nota: "Validar la concordancia con los cuadros del GFS y la instrucción que describe qué pasa al soltar la barra." },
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
  "como.paso3.t": { es: "Sale el mapa de 3 km", qu: "3 km celdayuq mapa yarqun", certeza: "media", fuente: "ui/vistas/Como.tsx:26", nota: "El mapa consta de celdas de 3 km." },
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
  "como.lim1": { es: "Es un apoyo para decidir; no reemplaza los avisos oficiales del SENAMHI.", qu: "Decidinaykipaq yanapakuyllam (pronóstico complementario); imaypis SENAMHI-pa oficial willakuyninkunata wiyakuy.", certeza: "baja", fuente: "ui/vistas/Como.tsx:39", nota: "Validar el carácter complementario frente a los avisos oficiales del SENAMHI." },
  "como.lim2": { es: "Una celda de 3 km promedia la ladera: en cumbres y fondos de quebrada se corrige por altura, como estimación.", qu: "3 km celdaqa hirkapa waqtanta chawpinchan: hirka puntakunachaw y wayqupa ukunchaw alturawan allichakun, yaqallam.", certeza: "baja", fuente: "ui/vistas/Como.tsx:40", nota: "Pendiente de hablante nativo (Codex): Validar raqra y fondo de quebrada, promedio de la ladera y ajuste estimado por altura." },
  "como.lim3": { es: "El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo.", qu: "Kanan chaamuq GFS-qa manam yachatsinapaq usashqanwan kaqllatsu (maypita shamushqan y watapa timpun): sesgo sistemático kanman.", certeza: "baja", fuente: "ui/vistas/Como.tsx:41", nota: "Parker: causativo -tsi- y potencial -man. Validar sesgo como desviación sistemática y la naturalidad de la frase." },
  "como.lim4": { es: "En esta versión los números son datos de ejemplo.", qu: "Kay versiónchaw yupaykunaqa rikatsinapaq datokunam.", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Ver barra.sello.ejemplo." },
  "como.creditos": { es: "Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. Pronóstico global: Open-Meteo (CC BY 4.0).", qu: "Hirkakuna: AWS Terrain Tiles (SRTM y wakinkuna). Foto: EOX-pa Sentinel-2 cloudless 2020 (s2maps.eu), CC BY-NC-SA 4.0, Copernicus Sentinel 2020 datokunata trukashqawan. Llapan pachapaq pronóstico: Open-Meteo (CC BY 4.0).", certeza: "baja", fuente: "ui/vistas/Como.tsx:44", nota: "Validar que se identifique el origen de los datos modificados y se conserven nombres y licencias." },

  /* ---------- escena.ts ---------- */
  "res.nota.afinado": { es: "Dato técnico: {n} cuadritos de 3 km", qu: "Yachanapaq: {n} ichik cuadro, 3 km-pa", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (escena.ts (nota del paso 27 → 3 km). Sin plural tras número.)" },
  "res.nota.afinando": { es: "Afinando…", qu: "Allichaykan…", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (escena.ts (nota del paso 27 → 3 km). Progresivo -yka-.)" },
  "lectura.fuera.t": { es: "Fuera del mapa", qu: "Mapapa hawanchaw", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (escena.ts: lectura del cursor.)" },
  "lectura.fuera.d": { es: "El pronóstico cubre unos 100 × 210 km", qu: "Pronósticoqa yaqa 100 × 210 km-llatam rikan", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "Texto cambiado con la portada nueva (escena.ts: lectura del cursor. «-lla» = solo; validar.)" },
  "lectura.cerca": { es: "Cerca de {lugar}", qu: "{lugar} niqchaw", certeza: "baja", fuente: "escena.ts:261", nota: "Carranza: niq con locativo para proximidad. Validar con topónimos compuestos." },
  // escena.ts:261 · certeza: alta
  "lectura.celda": { es: "Celda {f} · {c}", qu: "Celda {f} · {c}", certeza: "alta", fuente: "escena.ts:261" },
  // escena.ts:262 · certeza: alta
  "lectura.altura": { es: "ALTURA", qu: "HANAQ KAYNIN", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts: lectura del cursor. «hanaq» = arriba, altura; validar." },
  // escena.ts:262 · certeza: alta
  "lectura.temp": { es: "TEMP.", qu: "CHIRI-RUPAY", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts: temperatura como «frío-calor»; validar." },
  // escena.ts:262 · certeza: alta
  "lectura.humedad": { es: "HUMEDAD", qu: "UQU KAY", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts. «uqu» = húmedo (Carranza, como en chacra.consejo.riegue)." },
  // escena.ts:263 · certeza: alta
  "lectura.viento": { es: "VIENTO", qu: "WAYRA", certeza: "alta", fuente: "escena.ts:263" },
  "lectura.minNoche": { es: "MÍN. NOCHE", qu: "PAQASPA MAS CHIRI", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts: mínima de la noche." },
  "resumen.chacra.s": { es: "mínima en {lugar} {noche}, {hora}", qu: "{lugar}chaw {noche} mas chiri, {hora}", certeza: "baja", fuente: "escena.ts:272", nota: "{noche} en minúsculas. Pendiente de hablante nativo (Codex): La mínima corresponde a una estimación nocturna. {noche} llega en minúsculas." },
  "resumen.subir.s": { es: "empiezan las horas con menos frío y viento para subir a la {lugar}, {dia}", qu: "{dia} {lugar}man witsanapaq mas pisi chiri y wayra horakuna qallakun", certeza: "baja", fuente: "escena.ts:274", nota: "Validar inicio de la franja diurna más favorable y su relación con el semáforo." },
  "resumen.subir.sin": { es: "sin horas de día con poco frío y viento en {n} h en la {lugar}", qu: "{lugar}chaw {n} horachaw hunaqpa manam pisi chiri y wayra horakuna kantsu", certeza: "baja", fuente: "escena.ts:274", nota: "Validar ausencia de franja verde durante horas de luz en el lugar y plazo mostrados." },
  // escena.ts:276 · certeza: alta
  "resumen.viajar.b.uno": { es: "{n} tramo", qu: "{n} tramo", certeza: "alta", fuente: "escena.ts:276" },
  // escena.ts:276 · certeza: alta
  "resumen.viajar.b.varios": { es: "{n} tramos", qu: "{n} tramo", certeza: "alta", fuente: "escena.ts:276" },
  "resumen.viajar.s": { es: "con hielo probable {cuando} por Punta Olímpica", qu: "Punta Olímpicachaw chullunku kanmanchi {cuando}", certeza: "baja", fuente: "escena.ts:276", nota: "Pendiente de hablante nativo (Codex): Validar el término local para hielo adherido y la referencia al tramo y hora." },
  // escena.ts:278 · certeza: media
  "resumen.distrito.s.uno": { es: "distrito con prioridad alta {noche}", qu: "distrito hatun prioridadwan {noche}", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts resumenes. {noche} en minúsculas: la misma noche que las otras tarjetas." },
  // escena.ts:278 · certeza: media
  "resumen.distrito.s.varios": { es: "distritos con prioridad alta {noche}", qu: "distrito hatun prioridadwan {noche}", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts resumenes. Sin plural tras número." },
  // escena.ts:279 · certeza: media
  "resumen.como.s": { es: "km: del pronóstico global al afinado", qu: "km: llapan pachapaq pronósticopita allichashqaman", certeza: "media", fuente: "escena.ts:279" },
  "marca.huaraz": { es: "luces del valle", qu: "qichwapa achkinkuna", certeza: "baja", fuente: "escena.ts:313", nota: "Minedu: qichwa, valle interandino. Validar achki para las luces del valle." },
  "cursor.leer": { es: "Leer", qu: "Rikay", certeza: "baja", fuente: "escena.ts:346", nota: "Validar rikay como instrucción para consultar un valor del mapa." },
  // escena.ts:346 · certeza: baja
  "cursor.explorar": { es: "Ver pronóstico aquí", qu: "Kaychaw pronósticota rikay", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts: anillo del cursor; al hacer clic la cámara va al punto y muestra su pronóstico." },
  "pin.chacra.sub": { es: "{lugar} · mínima", qu: "{lugar} · mas chiri", certeza: "baja", fuente: "escena.ts:522", nota: "Pendiente de hablante nativo (Codex): Rótulo de mínima en el punto del mapa." },
  "pin.subir.sub": { es: "{alt} m · se siente {sens}°", qu: "{alt} m · {sens}° musyakun", certeza: "baja", fuente: "traducción nueva, sin revisar", nota: "escena.ts: sensación térmica en el pin (antes «sens.»)." },
  // escena.ts:532 · certeza: alta
  "pin.tunel.sub": { es: "Túnel · 4 735 m", qu: "Túnel · 4 735 m", certeza: "alta", fuente: "escena.ts:532" },
  "pin.ruta": { es: "en ruta", qu: "carreterachaw", certeza: "media", fuente: "escena.ts:608", nota: "Parker: locativo -chaw. Carretera distingue la vía vehicular." },
} as const satisfies Record<string, Entrada>;

/** Catálogo completo: el revisado y las tandas nuevas (textos.test.ts comprueba que no se pisan claves). */
export const T = { ...BASE, ...TEXTOS_UI, ...TEXTOS_VISTAS, ...TEXTOS_GUIA, ...TEXTOS_AYUDA, ...TEXTOS_SIN3D, ...TEXTOS_CULTIVOS, ...TEXTOS_ACCIONES, ...TEXTOS_FICHA, ...TEXTOS_CULTIVOS_MAPA, ...TEXTOS_GLOBOS, ...TEXTOS_VIAJAR, ...TEXTOS_SUBIR, ...TEXTOS_PLANO, ...TEXTOS_IDIOMA, ...TEXTOS_MOVIL, ...TEXTOS_DIA, ...TEXTOS_SENAL, ...TEXTOS_TERMINOS, ...TEXTOS_OFFLINE };
export const PARTES = { BASE, TEXTOS_UI, TEXTOS_VISTAS, TEXTOS_GUIA, TEXTOS_AYUDA, TEXTOS_SIN3D, TEXTOS_CULTIVOS, TEXTOS_ACCIONES, TEXTOS_FICHA, TEXTOS_CULTIVOS_MAPA, TEXTOS_GLOBOS, TEXTOS_VIAJAR, TEXTOS_SUBIR, TEXTOS_PLANO, TEXTOS_IDIOMA, TEXTOS_MOVIL, TEXTOS_DIA, TEXTOS_SENAL, TEXTOS_TERMINOS, TEXTOS_OFFLINE } as const;

export type Clave = keyof typeof T;
export type Params = Record<string, string | number>;

const MARCADOR = /\{(\w+)\}/g;

/** Nombres de los marcadores {x} de un texto, ordenados. */
export function marcadores(s: string): string[] {
  return [...s.matchAll(MARCADOR)].map((m) => m[1]).sort();
}

/** Texto de una entrada en el idioma pedido. Si el quechua falta o está vacío, cae al español;
 *  si no hay entrada, devuelve el texto de respaldo (nunca una cadena vacía). */
export function textoDe(e: Partial<Entrada> | undefined, idioma: Idioma, p: Params = {}, respaldo = ""): string {
  const qu = idioma === "qu" ? e?.qu?.trim() : "";
  const base = qu ? e!.qu! : e?.es?.trim() ? e.es : respaldo;
  return base.replace(MARCADOR, (m, k: string) => (k in p ? String(p[k]) : m));
}

/** Texto de una clave en el idioma pedido, con los marcadores {x} sustituidos.
 *  Un marcador sin valor en `p` se deja tal cual (así se nota en pantalla). Sin quechua, español. */
export function t(clave: Clave, idioma: Idioma, p: Params = {}): string {
  return textoDe((T as Record<string, Entrada>)[clave], idioma, p, clave);
}

/* ---------------- horas y días ----------------
 * es: «5 a. m.», «12 m.», «3 p. m.» (igual que ui/texto.ts).
 * qu: el momento del día va antes del número y se agrega «hora» para que los sufijos
 *     se peguen sin guion: «tutapa 5 hora», «chisi 3 hora», «paqas 9 hora».
 *     Forma propuesta; falta validarla con hablantes de Huaylas. */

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

/** Día relativo: 0 «hoy»/«kanan», 1 «mañana»/«waray», 2 «pasado mañana»/«waraatin». */
export function diaNombre(d: number, idioma: Idioma): string {
  if (d === 0) return t("dia.0", idioma);
  if (d === 1) return t("dia.1", idioma);
  if (d === 2) return t("dia.2", idioma);
  return t("dia.n", idioma, { n: d });
}

/** Nombre de la noche según el índice de datos/modelo.ts (0 madrugada en curso, 1 esta noche, 2 mañana, 3 pasado). */
export function nocheNombre(k: number, idioma: Idioma, corta = false): string {
  if (idioma === "qu" && (!Number.isInteger(k) || k < 0)) return "—";
  if (idioma === "qu" && k > 3) {
    const dia = diaNombre(k - 1, idioma);
    return corta ? dia : dia + " paqas";
  }
  const i = Math.max(0, Math.min(3, k));
  const largas: Clave[] = ["noche.0", "noche.1", "noche.2", "noche.3"];
  const cortas: Clave[] = ["noche.corta.0", "noche.corta.1", "noche.corta.2", "noche.corta.3"];
  return t((corta ? cortas : largas)[i], idioma);
}

/** Equivalente de `textosHora` (ui/texto.ts) con idioma: recibe el eje de horas del modelo. */
/** `fechaDia`: si el pronóstico no es de hoy, nombre de cada día con su fecha (en vez de «kanan», «waray»). */
export function textosHoraIdioma(horas: readonly { local: number; dia: number }[], idioma: Idioma, fechaDia?: (d: number) => string) {
  const H = horas.length;
  const en = (h: number) => horas[Math.max(0, Math.min(H - 1, h))];
  const hl = (h: number) => en(h).local;
  const dia = (h: number) => en(h).dia;
  const horaTxt = (h: number) => horaAP(hl(h), idioma);
  const diaTxt = (h: number) => (fechaDia ? fechaDia(dia(h)) : diaNombre(dia(h), idioma));
  const cuando = (h: number) => {
    const d = dia(h), l = hl(h), hl0 = hl(0), a = aLas(l, idioma);
    if (!fechaDia && d === 1 && l <= 6 && hl0 >= 12) return t("cuando.madrugada", idioma, { aLas: a });
    return t("cuando.dia", idioma, { dia: diaTxt(h), aLas: a });
  };
  const etiqueta = (h: number) => t("hora.etiqueta", idioma, { dia: diaTxt(h), hora: horaTxt(h) });
  return { hl, dia, horaAP: horaTxt, diaTxt, cuando, etiqueta, aLas: (h: number) => aLas(hl(h), idioma), haciaLas: (h: number) => haciaLas(hl(h), idioma) };
}
