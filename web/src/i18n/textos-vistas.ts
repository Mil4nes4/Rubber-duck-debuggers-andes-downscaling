/* Claves nuevas del catálogo: ui/vistas/*.tsx y datos/consultas.ts.
 * Traducción nueva al quechua de Áncash (Quechua I, Huaylas), con las mismas convenciones y
 * vocabulario que textos.ts y REVISION_QUECHUA.md. SIN revisar por un hablante nativo.
 * En los textos para oírse («voz»), {grados}, {kmh}, {metros}, {pct} y {n} llegan como palabras
 * españolas de hablar.ts (en Áncash es habitual decir las cifras en castellano); las horas en
 * quechua llegan con las formas del catálogo («tutapa 5 hora»). */
import type { Entrada } from "./textos";

const F = "traducción nueva, sin revisar" as const;

export const TEXTOS_VISTAS = {
  /* ---------- ui/vistas/Escuchar.tsx ---------- */
  "v.escuchar": { es: "Escuchar", qu: "Wiyay", certeza: "media", fuente: F, nota: "Escuchar.tsx: botón. «wiyay» = oír (Áncash)." },
  "v.escuchar.detener": { es: "Detener", qu: "Sayatsiy", certeza: "media", fuente: F, nota: "Escuchar.tsx: igual que reloj.pausar (causativo -tsi-)." },

  /* ---------- ui/vistas/Buscador.tsx ---------- */
  "v.buscar.buscando": { es: "Buscando su ubicación…", qu: "Maychaw kanqaykita ashiykaa…", certeza: "baja", fuente: F, nota: "Buscador.tsx. «ashiy» = buscar." },
  "v.buscar.fuera": { es: "Su ubicación está fuera de la zona del pronóstico; elija un lugar de la lista.", qu: "Maychaw kanqaykiqa pronósticopa hawanchawmi; listapita huk markata akray.", certeza: "baja", fuente: F, nota: "Buscador.tsx. «marka» también para destinos de montaña: validar una palabra general para lugar." },
  "v.buscar.cerca2": { es: "Lugar más cercano a usted: {lugar}, a menos de 2 km.", qu: "Qamman mas qaylla: {lugar}, 2 km-pita mas pishichaw.", certeza: "baja", fuente: F, nota: "Buscador.tsx. «qaylla» = cerca." },
  "v.buscar.cercaKm": { es: "Lugar más cercano a usted: {lugar}, a unos {km} km.", qu: "Qamman mas qaylla: {lugar}, yaqa {km} km-chaw.", certeza: "baja", fuente: F, nota: "Buscador.tsx." },
  "v.buscar.sinPermiso": { es: "No se dio permiso para usar su ubicación. Puede buscar el lugar por su nombre.", qu: "Manam permiso kantsu maychaw kanqaykita rikanapaq. Shutinwan ashiy.", certeza: "baja", fuente: F, nota: "Buscador.tsx." },
  "v.buscar.error": { es: "No se pudo saber su ubicación. Inténtelo otra vez o busque el lugar por su nombre.", qu: "Manam yachayta puedirqantsu maychaw kanqaykita. Yapay ruray, o shutinwan ashiy.", certeza: "baja", fuente: F, nota: "Buscador.tsx. «puedirqantsu» como en app.error.carga." },
  "v.buscar.escriba": { es: "Escriba el nombre", qu: "Shutinta qillqay", certeza: "media", fuente: F, nota: "Buscador.tsx: marcador del campo." },
  "v.buscar.ubicar": { es: "Usar mi ubicación", qu: "Maychaw kanqaata usay", certeza: "baja", fuente: F, nota: "Buscador.tsx. Posesivo 1.ª por alargamiento vocálico; préstamo «usay» como en portada.btn.elige." },
  "v.buscar.ninguno": { es: "Ningún lugar coincide con ese nombre. Borre el texto para ver la lista completa.", qu: "Manam mayqanpis chay shutiyuqtsu. Qillqashqata pichay llapan listata rikanaykipaq.", certeza: "baja", fuente: F, nota: "Buscador.tsx. «pichay» = limpiar/borrar." },

  /* ---------- caso pasado (CasoHelada.tsx, Chacra.tsx, Distrito.tsx) ---------- */
  "v.caso.ejemplo": { es: "Ejemplo: {fecha}. No es el pronóstico de hoy.", qu: "Ñawpa hunaq: {fecha}. Manam kananpa pronósticontsu.", certeza: "baja", fuente: F, nota: "CasoHelada.tsx. «ñawpa hunaq» = día pasado, en vez del préstamo «ejemplo»." },
  "v.caso.nota": { es: "Mismo modelo, con el pronóstico GFS que hubo ese día. El mapa 3D sigue mostrando el pronóstico de hoy.", qu: "Kaqlla modelo, chay hunaqpa GFS pronósticonwan. 3D mapaqa kananpa pronósticontam rikatsikaykan.", certeza: "baja", fuente: F, nota: "CasoHelada.tsx. Causativo -tsi- + progresivo -yka-." },
  "v.caso.volver": { es: "Volver al pronóstico de hoy", qu: "Kananpa pronósticonman kutiy", certeza: "media", fuente: F, nota: "CasoHelada.tsx." },
  "v.caso.cargando": { es: "Cargando el ejemplo…", qu: "Ñawpa hunaqta cargaykan…", certeza: "baja", fuente: F, nota: "CasoHelada.tsx. Préstamo «cargay» como en carga.aria." },
  "v.caso.ver": { es: "Ver un día con helada (ejemplo del {fecha})", qu: "Qasayuq hunaqta rikay (ñawpa hunaq: {fecha})", certeza: "baja", fuente: F, nota: "CasoHelada.tsx." },
  "v.caso.error": { es: "No se pudo cargar el ejemplo. Inténtelo de nuevo.", qu: "Manam cargayta puedirqantsu. Yapay ruray.", certeza: "baja", fuente: F, nota: "CasoHelada.tsx." },
  "v.caso.pie": { es: " · ejemplo del {caso}, no es el pronóstico de hoy", qu: " · ñawpa hunaq {caso}, manam kananpa pronósticontsu", certeza: "baja", fuente: F, nota: "Chacra.tsx, Distrito.tsx: pie del aviso copiable." },
  "v.caso.voz": { es: "Ejemplo del {caso}. No es el pronóstico de hoy.", qu: "Ñawpa hunaq {caso}. Manam kananpa pronósticontsu.", certeza: "baja", fuente: F, nota: "Chacra.tsx, Distrito.tsx: texto para oírse." },
  "v.caso.noche": { es: "La noche del {fecha}", qu: "{fecha} paqas", certeza: "baja", fuente: F, nota: "consultas.ts nochesConFecha. {fecha} en números (10/8) en quechua." },

  /* ---------- datos/consultas.ts ---------- */
  "v.periodo.dos": { es: "los próximos dos días", qu: "shamuq ishkay hunaqchaw", certeza: "media", fuente: F, nota: "consultas.ts periodoPronostico. «ishkay» = 2." },
  "v.periodo.horas": { es: "las próximas {n} horas", qu: "shamuq {n} horachaw", certeza: "media", fuente: F, nota: "consultas.ts. Sin plural tras número." },
  "v.nohiela.ninguna": { es: "Según el pronóstico, en {periodo} no se espera helada en {lugar}.", qu: "Pronósticopa nishqanmanqa, {periodo} {lugar}chaw manam qasanqatsu.", certeza: "baja", fuente: F, nota: "consultas.ts textosNoHiela. Validar «nishqanmanqa» (según lo que dice)." },
  "v.nohiela.otra": { es: "Ojo: {otra} sí se espera helada en {lugar} ({temp} °C).", qu: "Paqta: {otra} {lugar}chaw qasanqam ({temp} °C).", certeza: "baja", fuente: F, nota: "consultas.ts textosNoHiela." },
  "v.nohiela.dato": { es: "La mínima será de {temp} °C hacia {hora}{punto}", qu: "Mas chiri kaqqa {temp} °C kanqa, yaqa {hora}chaw{punto}", certeza: "baja", fuente: F, nota: "consultas.ts textosNoHiela. {hora} en quechua es «tutapa 5 hora»." },
  "v.nohiela.cerca": { es: "Estará cerca de 0 °C: vigile los almácigos.", qu: "Yaqa 0 °C kanqa: almácigokunata allinlla rikay.", certeza: "baja", fuente: F, nota: "consultas.ts textosNoHiela." },
  "v.nohiela.noProteger": { es: "No hace falta proteger los cultivos {noche}.", qu: "{noche} manam precisotsu chakrakunata waqaychay.", certeza: "baja", fuente: F, nota: "consultas.ts textosNoHiela. Igual que chacra.aviso.no." },
  "v.frios.uno": { es: "El más frío: {lugar}, cerca de {temp} °C.", qu: "Mas chiri kaq: {lugar}, yaqa {temp} °C.", certeza: "media", fuente: F, nota: "consultas.ts textoMasFrios." },
  "v.frios.igual": { es: "Los más fríos: {lista}, cerca de {temp} °C.", qu: "Mas chiri kaqkuna: {lista}, yaqa {temp} °C.", certeza: "media", fuente: F, nota: "consultas.ts textoMasFrios." },
  "v.frios.cada": { es: "Los más fríos: {lista}.", qu: "Mas chiri kaqkuna: {lista}.", certeza: "media", fuente: F, nota: "consultas.ts textoMasFrios." },
  "v.com.ninguno.titulo": { es: "COMUNICADO · Pronóstico de helada {noche}", qu: "WILLAKUY · {noche} qasapa pronósticon", certeza: "baja", fuente: F, nota: "consultas.ts comunicadoDistrito." },
  "v.com.ninguno.linea": { es: "Según el pronóstico, {noche} no se espera helada en la zona agrícola de ningún distrito.", qu: "Pronósticopa nishqanmanqa, {noche} manam mayqan distritopa chakrankunachawpis qasanqatsu.", certeza: "baja", fuente: F, nota: "consultas.ts comunicadoDistrito." },
  "v.com.ninguno.aviso": { es: "Por ahora no hace falta un aviso de helada a los productores.", qu: "Kananqa manam precisotsu chakra runakunata qasapita willay.", certeza: "baja", fuente: F, nota: "consultas.ts comunicadoDistrito. «chakra runa» = productor." },
  "v.com.parte": { es: "Helada en parte de la zona agrícola: {lista}.", qu: "Chakrakunapa wakinchaw qasa: {lista}.", certeza: "baja", fuente: F, nota: "consultas.ts comunicadoDistrito." },
  "v.com.recomienda": { es: "Se recomienda avisar a los productores antes de las 6 p. m.", qu: "Allim kanman chakra runakunata willay, paqas 6 hora manaraq chaaptin.", certeza: "baja", fuente: F, nota: "consultas.ts. Reemplaza a distrito.com.recomienda, cuyo qu llevaba español y hora de 24 h." },
  "v.com.recomiendaZonas": { es: "Se recomienda avisar a los productores de esas zonas antes de las 6 p. m.", qu: "Allim kanman chay chakrakunapa runankunata willay, paqas 6 hora manaraq chaaptin.", certeza: "baja", fuente: F, nota: "consultas.ts comunicadoDistrito." },

  /* ---------- ui/vistas/Chacra.tsx ---------- */
  "v.chacra.buscar": { es: "Buscar su pueblo", qu: "Markaykita ashiy", certeza: "media", fuente: F, nota: "Chacra.tsx: rótulo del buscador." },
  "v.color.azul": { es: "Azul", qu: "Anqas", certeza: "media", fuente: F, nota: "Chacra.tsx: color de las barras." },
  "v.color.celeste": { es: "Celeste", qu: "Chuya anqas", certeza: "baja", fuente: F, nota: "Chacra.tsx. «chuya» = claro." },
  "v.color.beige": { es: "Beige", qu: "Paqu", certeza: "baja", fuente: F, nota: "Chacra.tsx. «paqu» = bayo, pardo claro; validar." },
  "v.chacra.aviso.pron": { es: "PRONÓSTICO DE HELADA · {lugar}", qu: "QASAPA PRONÓSTICON · {lugar}", certeza: "baja", fuente: F, nota: "Chacra.tsx: aviso copiable cuando no hiela." },
  "v.chacra.aviso.noSeEspera": { es: "{noche}: no se espera helada. {dato}", qu: "{noche}: manam qasanqatsu. {dato}", certeza: "baja", fuente: F, nota: "Chacra.tsx: aviso copiable." },
  "v.chacra.voz.minima": { es: "La temperatura más baja será de {grados}, hacia {hora}.", qu: "Mas chiri kaqqa {grados} kanqa, yaqa {hora}chaw.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz." },
  "v.chacra.voz.fuerte": { es: "Es una helada fuerte.", qu: "Hinchi qasam.", certeza: "media", fuente: F, nota: "Chacra.tsx: voz." },
  "v.chacra.voz.negra": { es: "Ojo: es helada negra, con aire seco. No se ve escarcha, pero el daño se nota al día siguiente.", qu: "Paqta: yana qasam, tsaki wayrawan. Escarcha mana rikakuptinpis, chakra malograkushqanqa waraantinmi rikakun.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz. Basado en chacra.consejo.negra." },
  "v.chacra.voz.blanca": { es: "Al amanecer habrá escarcha sobre las hojas.", qu: "Patsa waraptinqa rapikunapa hananchaw escarcha kanqa.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz." },
  "v.chacra.voz.riegue": { es: "Riegue en la tarde y cubra los almácigos antes de las nueve de la noche.", qu: "Chisichaw parquy, y almácigokunata qatay paqas 9 hora manaraq chaaptin.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz." },
  "v.chacra.voz.cerca": { es: "Estará cerca de cero grados. Vigile los almácigos.", qu: "Yaqa 0 °C kanqa. Almácigokunata allinlla rikay.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz." },
  "v.chacra.voz.otra": { es: "Ojo: {otra} sí se espera helada.", qu: "Paqta: {otra} qasanqam.", certeza: "baja", fuente: F, nota: "Chacra.tsx: voz." },

  /* ---------- ui/vistas/Subir.tsx ---------- */
  "v.subir.buscar": { es: "Buscar destino", qu: "Witsanaykipaq ashiy", certeza: "baja", fuente: F, nota: "Subir.tsx: rótulo del buscador." },
  "v.subir.nota.rayado": { es: "Rojo va rayado y ámbar punteado, para distinguirlos sin ver el color.", qu: "Pukaqa rayashqam y qilluqa puntushqam, colorta mana rikarpis riqsinapaq.", certeza: "baja", fuente: F, nota: "Subir.tsx." },
  "v.subir.antes.negrita": { es: "no predice lluvia, nieve, nubosidad ni tormentas", qu: "manam tamyata, rahuta, puyuta, illapatapis willantsu", certeza: "baja", fuente: F, nota: "Subir.tsx. Reemplaza a subir.antes.1.negrita, cuyo qu llevaba español. «rahu» = nieve, «puyu» = nube, «illapa» = rayo." },
  "v.subir.voz.lugar": { es: "{lugar}, a {metros} de altura.", qu: "{lugar}, {metros} alturachaw.", certeza: "media", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.mejor": { es: "La mejor hora para subir es {tramo}.", qu: "Witsanapaq mas alli horaqa {tramo}.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.tramoMismo": { es: "{dia}, de {ini} a {fin}", qu: "{dia}, {ini}pita {fin}yaq", certeza: "baja", fuente: F, nota: "Subir.tsx: voz. -pita (desde) y -yaq (hasta) pegados a «hora»." },
  "v.subir.voz.tramoOtro": { es: "desde {ini} hasta {fin}", qu: "{ini}pita {fin}yaq", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.noHay": { es: "No hay una ventana buena de día en todo el pronóstico.", qu: "Llapan pronósticochaw hunaqpa manam alli horakuna kantsu.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.menosDura": { es: "La hora menos dura sería {cuando}.", qu: "Mas pishi chiri hora kanman {cuando}.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz. Como subir.menosDura." },
  "v.subir.voz.semaforo": { es: "Para {cuando}, el semáforo dice {sem}, {motivo}.", qu: "{cuando}, semáforoqa {sem} ninmi, {motivo}.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.rojoViento": { es: "por viento fuerte", qu: "hinchi wayrapita", certeza: "baja", fuente: F, nota: "Subir.tsx: voz. -pita causal." },
  "v.subir.voz.rojoFrio": { es: "por frío muy intenso", qu: "hinchi chiripita", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.ambarViento": { es: "por viento", qu: "wayrapita", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.ambarFrio": { es: "por frío intenso", qu: "chiripita", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.ok": { es: "el frío y el viento son manejables", qu: "chiri y wayra aguantakunmi", certeza: "baja", fuente: F, nota: "Subir.tsx: voz. Como subir.motivo.ok." },
  "v.subir.voz.sensacion": { es: "Sensación térmica de {grados}, con viento de {kmh}.", qu: "{grados} chiri musyakun, {kmh} wayrawan.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz." },
  "v.subir.voz.limites": { es: "Este pronóstico no predice lluvia, nieve ni tormentas. No reemplaza los avisos del SENAMHI ni a un guía de montaña.", qu: "Kay pronósticoqa manam tamyata, rahuta, illapatapis willantsu. Imaypis SENAMHI-pa willakuyninkunata y hirka guiata wiyakuy.", certeza: "baja", fuente: F, nota: "Subir.tsx: voz. Como subir.antes.2." },

  /* ---------- ui/vistas/Viajar.tsx ---------- */
  "v.viajar.ley.violeta": { es: "Violeta rayado · Peligro", qu: "Kulli rayashqa · Manchakuypaq", certeza: "baja", fuente: F, nota: "Viajar.tsx: leyenda del perfil." },
  "v.viajar.voz.ida": { es: "Viaje de Carhuaz a Chacas por el túnel Punta Olímpica.", qu: "Carhuazpita Chacasman aywakuy, Punta Olímpica túnelpa.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz. -pa perlativo (por)." },
  "v.viajar.voz.vuelta": { es: "Viaje de Chacas a Carhuaz por el túnel Punta Olímpica.", qu: "Chacaspita Carhuazman kutikuy, Punta Olímpica túnelpa.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.hielo.uno": { es: "Saliendo {cuando}, hay hielo probable en {n} tramo.", qu: "{cuando} yarquptiki, {n} tramochaw chullunku kanmanchi.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.hielo.varios": { es: "Saliendo {cuando}, hay hielo probable en {n} tramos.", qu: "{cuando} yarquptiki, {n} tramochaw chullunku kanmanchi.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz. Sin plural tras número." },
  "v.viajar.voz.sinHielo": { es: "Saliendo {cuando}, la ruta no tiene hielo probable.", qu: "{cuando} yarquptiki, ñanchaw chullunku manachi kanqatsu.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.tunel": { es: "En el túnel habrá {grados}.", qu: "Túnelchaw {grados} kanqa.", certeza: "media", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.peligro": { es: "Peligro en: {lista}.", qu: "Manchakuypaq: {lista}.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.cuidado": { es: "Cuidado en: {lista}.", qu: "Paqta: {lista}.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz." },
  "v.viajar.voz.despacio": { es: "Maneje despacio en esos tramos.", qu: "Chay tramokunachaw allillamanta manejay.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz. «allillamanta» = despacio." },

  /* ---------- ui/vistas/Distrito.tsx ---------- */
  "v.distrito.titulo.sinHelada": { es: "Ningún distrito con helada", qu: "Manam mayqan distritopis qasayuqtsu", certeza: "baja", fuente: F, nota: "Distrito.tsx: titular." },
  "v.distrito.titulo.ninguno": { es: "Sin distritos en prioridad alta", qu: "Manam huk distritopis hatun prioridadwantsu", certeza: "media", fuente: F, nota: "Distrito.tsx: titular seguido de la noche; sin punto final (distrito.titulo.ninguno lo trae)." },
  "v.distrito.frios.nota": { es: "Mínima en la zona agrícola de cada distrito, según el pronóstico.", qu: "Distrito distritopa chakrankunachaw mas chiri, pronósticopa nishqanmanqa.", certeza: "baja", fuente: F, nota: "Distrito.tsx." },
  "v.distrito.voz.ninguno": { es: "{noche} no se espera helada en la zona agrícola de ningún distrito.", qu: "{noche} manam mayqan distritopa chakrankunachawpis qasanqatsu.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.alta.uno": { es: "{noche} hay {n} distrito con prioridad alta por helada: {lista}.", qu: "{noche} {n} distrito qasarayku hatun prioridadwan kan: {lista}.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz. -rayku causal." },
  "v.distrito.voz.alta.varios": { es: "{noche} hay {n} distritos con prioridad alta por helada: {lista}.", qu: "{noche} {n} distrito qasarayku hatun prioridadwan kan: {lista}.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.sinAlta": { es: "{noche} ningún distrito tiene prioridad alta por helada.", qu: "{noche} manam mayqan distritopis qasarayku hatun prioridadwantsu.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.frio.uno": { es: "El más frío es {lista}, con una mínima de {grados}.", qu: "Mas chiri kaqqa {lista}, {grados}.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.frio.varios": { es: "Los más fríos son {lista}, con una mínima de {grados}.", qu: "Mas chiri kaqkunaqa {lista}, {grados}.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.top": { es: "En {lugar} helaría el {pct} de la zona agrícola, con una mínima de {grados}.", qu: "{lugar}chaw chakrakunapita {pct} qasanmanchi, mas chiri {grados}.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz. Como distrito.cifra." },
  "v.distrito.voz.avisar": { es: "Se recomienda avisar a los productores antes de {hora}.", qu: "Allim kanman chakra runakunata willay, {hora} manaraq chaaptin.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  "v.distrito.voz.avisarZonas": { es: "Se recomienda avisar a los productores de esas zonas antes de {hora}.", qu: "Allim kanman chay chakrakunapa runankunata willay, {hora} manaraq chaaptin.", certeza: "baja", fuente: F, nota: "Distrito.tsx: voz." },
  /* ---------- arreglos de las vistas (hora de salida, hielo posible, detalles, modelo provisional) ---------- */
  "v.hielo.posible.uno": { es: "Hielo posible en {n} tramo", qu: "{n} tramochaw chullunku kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo (Viajar.tsx titular). Potencial -man = posible (cat.riesgo.detalle.medio)." },
  "v.hielo.posible.varios": { es: "Hielo posible en {n} tramos", qu: "{n} tramochaw chullunku kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo. Sin plural tras número." },
  "v.hielo.ambos.otro.uno": { es: "Hielo probable en {n} tramo y posible en otro", qu: "{n} tramochaw chullunku kanmanchi, huk tramochawpis kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo. Conjetural -chi = probable; -man = posible." },
  "v.hielo.ambos.otro.varios": { es: "Hielo probable en {n} tramos y posible en otro", qu: "{n} tramochaw chullunku kanmanchi, huk tramochawpis kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo." },
  "v.hielo.ambos.otros.uno": { es: "Hielo probable en {n} tramo y posible en otros {m}", qu: "{n} tramochaw chullunku kanmanchi, wakin {m} tramochawpis kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo. «wakin» = otros." },
  "v.hielo.ambos.otros.varios": { es: "Hielo probable en {n} tramos y posible en otros {m}", qu: "{n} tramochaw chullunku kanmanchi, wakin {m} tramochawpis kanman", certeza: "baja", fuente: F, nota: "consultas.ts fraseHielo." },
  "v.res.viajar.posible": { es: "con hielo posible {cuando} por Punta Olímpica", qu: "Punta Olímpicachaw chullunku kanman {cuando}", certeza: "baja", fuente: F, nota: "escena.ts resumenes (tarjeta de Voy a viajar). Como resumen.viajar.s con -man." },
  "v.res.viajar.ambos": { es: "con hielo ({p} probable, {c} posible) {cuando} por Punta Olímpica", qu: "Punta Olímpicachaw chullunku ({p} tramochaw kanmanchi, {c} tramochaw kanman) {cuando}", certeza: "baja", fuente: F, nota: "escena.ts resumenes." },
  "v.viajar.voz.hielo": { es: "Saliendo {cuando}, hay {frase}.", qu: "{cuando} yarquptiki: {frase}.", certeza: "baja", fuente: F, nota: "Viajar.tsx: voz. {frase} sale de fraseHielo en el mismo idioma." },
  "v.viajar.salida.t": { es: "Hora de salida", qu: "Yarqunayki hora", certeza: "baja", fuente: F, nota: "Viajar.tsx: rótulo y aria-label. «yarquy» = salir (viajar.meta)." },
  "v.viajar.salida.antes": { es: "Salir una hora antes", qu: "Huk hora puntata yarquy", certeza: "baja", fuente: F, nota: "Viajar.tsx: aria-label. Como subir.antes.aria." },
  "v.viajar.salida.despues": { es: "Salir una hora después", qu: "Huk hora qipata yarquy", certeza: "baja", fuente: F, nota: "Viajar.tsx: aria-label. Como subir.despues.aria." },
  "v.viajar.salida.btn": { es: "Salir {cuando}", qu: "{cuando} yarquy", certeza: "baja", fuente: F, nota: "Viajar.tsx: botón con la mejor hora de salida." },
  "v.subir.detalles": { es: "Ver detalles", qu: "Mas willakuyta rikay", certeza: "baja", fuente: F, nota: "Subir.tsx: resumen desplegable." },
  "v.subir.det.nota": { es: "{lugar} está a {alt} m. Semáforo {hora}: {sem} ({motivo}).", qu: "{lugar} {alt} m-chaw kan. Semáforo {hora}: {sem} ({motivo}).", certeza: "baja", fuente: F, nota: "Subir.tsx: nota de «Ver detalles»." },
  "v.distrito.mapa.nota": { es: "En el mapa, la columna de cada distrito tiene el color de su prioridad; cuanto más alta, más parte de su zona agrícola hiela.", qu: "Mapachaw, sapa distritopa columnanqa prioridadninpa colorninwanmi; mas hatun kaptin, chakrankunapita mas qasan.", certeza: "baja", fuente: F, nota: "Distrito.tsx: nota de la leyenda en la tarjeta. Como leyenda.distrito.nota." },
  "v.prov.rotulo": { es: "Modelo provisional · en prueba", qu: "Pruebapaq modelo · manaraq tukushqa", certeza: "baja", fuente: F, nota: "comunes.tsx RotuloProvisional (barra y tarjetas). «manaraq tukushqa» = aún no terminado." },
  "como.provisional.prueba": { es: "Este pronóstico usa una versión de prueba del modelo; la versión final se está terminando.", qu: "Kay pronósticoqa modelopa pruebapaq versiónninwanmi; qipa kaq versiónqa tukuykaanmi.", certeza: "baja", fuente: F, nota: "Como.tsx (detalles técnicos) y title del rótulo provisional." },
} as const satisfies Record<string, Entrada>;
