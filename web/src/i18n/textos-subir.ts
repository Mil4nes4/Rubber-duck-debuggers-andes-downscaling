/* Claves de las mejoras de «Voy a subir»: comparar destinos por día, planificador de ida y vuelta,
 * ruta en el mapa, qué llevar, avisar a alguien y aviso de altura y aclimatación.
 * Quechua de Áncash (Quechua I, Huaylas) con las convenciones de textos.ts. SIN revisar por un
 * hablante nativo: certeza baja en todas las entradas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_SUBIR = {
  /* ---------- Volver a la vista general ---------- */
  "sub.volver.todos": { es: "Ver todos los destinos", qu: "Llapan chayanakunata rikay", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: botón bajo el buscador; vuelve el panel arriba y la cámara a la toma general." },
  "chacra.volver.todos": { es: "Ver todos los pueblos", qu: "Llapan markakunata rikay", certeza: "baja", fuente: NUEVA, nota: "Mi chacra: botón bajo el buscador de pueblos." },
  "viajar.volver.todos": { es: "Ver todas las rutas", qu: "Llapan ñankunata rikay", certeza: "baja", fuente: NUEVA, nota: "Voy a viajar: botón bajo el selector de rutas." },
  "distrito.volver.todos": { es: "Ver todos los distritos", qu: "Llapan distritukunata rikay", certeza: "baja", fuente: NUEVA, nota: "Mi distrito: botón bajo el selector de noche." },

  /* ---------- ¿Qué destino conviene? ---------- */
  "sub.comp.titulo": { es: "¿Qué destino conviene?", qu: "¿Mayqan witsanaman allin?", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: título de tarjeta." },
  "sub.comp.dia.aria": { es: "Día para comparar", qu: "Rikanapaq hunaq", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: grupo de botones de día." },
  "sub.comp.nota": { es: "De mejor a peor en las horas de luz de ese día (6 a. m. a 5 p. m.). Toque un destino para elegirlo.", qu: "Mas allinpita mas millayman, tsay hunaqpa achikyaq horankunachaw (tutapa 6–chisi 5). Akranaykipaq hukta llapiy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: nota de la tarjeta." },
  "sub.comp.ventana": { es: "Mejor de {ini} a {fin}", qu: "Mas allin {ini}–{fin}", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: ventana verde del día." },
  "sub.comp.franja": { es: "Mejor franja: {ini} a {fin}", qu: "Mas allin rato: {ini}–{fin}", certeza: "baja", fuente: NUEVA, nota: "SubirPlan.tsx: franja corta (franjaCorta) dentro de la ventana verde. Revisar con hablante." },
  "sub.comp.ventanaTodo": { es: "Ventana completa: {ini} a {fin}", qu: "Tukuy ventana: {ini}–{fin}", certeza: "baja", fuente: NUEVA, nota: "SubirPlan.tsx: ventana verde completa, dato secundario. Revisar con hablante." },
  "sub.comp.sinVentana": { es: "Sin horas en verde; lo menos duro, {hora}", qu: "Qumir hora manam kantsu; mas pishi chiri, {hora}", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: día sin ventana verde." },
  "sub.comp.min": { es: "Mínima", qu: "Mas chiri", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: temperatura mínima." },
  "sub.comp.viento": { es: "Viento máx.", qu: "Mas hinchi wayra", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: viento máximo." },
  "sub.comp.sens": { es: "Se siente", qu: "Musyakun", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: sensación térmica más baja." },
  "sub.comp.elegido": { es: "Elegido", qu: "Akrashqa", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: destino actual." },
  "sub.comp.aria": { es: "{destino}: {sem}. Elegir este destino", qu: "{destino}: {sem}. Kay witsanata akray", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: botón de tarjeta." },
  "sub.comp.datosNota": { es: "Mínima, viento máximo y sensación más baja dentro de la mejor ventana (sin ventana: en todas las horas de luz).", qu: "Mas chiri, mas hinchi wayra y mas chiri musyakuynin, mas allin horakunachaw (mana kaptinqa: llapan achikyaq horakunachaw).", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: de dónde salen las cifras." },

  /* ---------- Planificador de ida y vuelta ---------- */
  "sub.plan.titulo": { es: "Planifique la ida y la vuelta", qu: "Ayway y kutimuy planta rurariy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: título de tarjeta." },
  "sub.plan.salida": { es: "Salida de {desde}", qu: "{desde}pita yarquy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: rótulo del selector de hora." },
  "sub.plan.sugerida": { es: "sugerida", qu: "willakushqa", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: opción del selector que lleva al inicio de la mejor ventana." },
  "sub.plan.tiempos": { es: "Aprox.: subida {subida}, {estancia} en el destino y bajada {bajada} (2/3 de la subida). Para un paso tranquilo con altura; su ritmo puede ser otro.", qu: "Yaqa: witsay {subida}, witsanachaw {estancia} y uraykuy {bajada} (witsaypa 2/3). Allillamanta purinapaq; qampa purinayki hukniraq kanman.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: tiempos de marcha." },
  "sub.punto.inicio": { es: "Salida de {desde}", qu: "{desde}pita yarquy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: punto del plan." },
  "sub.punto.mitad": { es: "Mitad del camino", qu: "Ñanpa chawpin", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: punto del plan." },
  "sub.punto.destino": { es: "Llegada a {destino}", qu: "{destino}man chaay", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: punto del plan." },
  "sub.punto.regreso": { es: "Regreso a {desde}", qu: "{desde}man kutimuy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: punto del plan." },
  "sub.punto.datos": { es: "{T} °C · viento {kmh} km/h · se siente {sens} °C", qu: "{T} °C · wayra {kmh} km/h · {sens} °C musyakun", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: datos de un punto." },
  "sub.punto.fuera": { es: "Fuera del pronóstico: sin dato", qu: "Pronósticopita hawanchaw: yupay manam kantsu", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: punto después del final del pronóstico." },
  "sub.alerta.noche": { es: "Volvería después de las 6 p. m., ya de noche: salga más temprano o lleve linterna.", qu: "Chisi 6 hora qipata kutimunki, paqasna: mas tempranu yarquy o linternata apakuy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan." },
  "sub.alerta.oscuro": { es: "Saldría antes de las 6 a. m., aún de noche: lleve linterna y camine con cuidado.", qu: "Tutapa 6 hora manaraq chaaptin yarqunki, tutaraq: linternata apakuy y allillamanta puriy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan." },
  "sub.alerta.frio": { es: "Sensación bajo −5 °C en parte del camino: abríguese bien.", qu: "Ñanpa wakinchaw −5 °C-pita mas chiri musyakun: alli qatakuy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan (umbral ámbar del semáforo)." },
  "sub.alerta.viento": { es: "Viento desde 29 km/h en parte del camino: cuidado en las partes expuestas.", qu: "Ñanpa wakinchaw wayra ≥ 29 km/h: kichka kaqchaw allillamanta.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan (umbral ámbar del semáforo)." },
  "sub.alerta.vientoFuerte": { es: "Viento desde 43 km/h en parte del camino: considere cambiar la hora o el destino.", qu: "Ñanpa wakinchaw wayra ≥ 43 km/h: huk horata o huk witsanata akray.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan (umbral rojo del semáforo)." },
  "sub.alerta.fuera": { es: "Parte del plan cae después del final del pronóstico: esas horas no tienen dato.", qu: "Planpa wakinqa pronóstico usyariptin qipam: tsay horakunachaw yupay manam kantsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alerta del plan." },
  "sub.alerta.ok": { es: "Para este plan no hay alertas de frío, viento ni oscuridad.", qu: "Kay planpaq manam chiri, wayra ni tuta alertakuna kantsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: plan sin alertas." },
  "sub.plan.nota": { es: "Cada punto usa la hora entera más cercana y se corrige por su altura aproximada, igual que el destino. Es una estimación, no un pronóstico del sendero.", qu: "Sapa puntuqa mas kaylla hora enterawan yupakun y yaqa alturanwan allichakun, witsana kanawlla. Yaqa yupaymi, manam ñanpa pronósticontsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: cómo se calcula el plan." },
  "sub.plan.mapa": { es: "En el mapa: trazo aproximado de {desde} a {destino}, coloreado según el semáforo a la hora de paso de ida.", qu: "Mapachaw: {desde}pita {destino}yaq yaqa ñan, ayway horapa semáforonwan colorshqa.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: explica la ruta del mapa." },
  "sub.plan.sinMarcha": { es: "Para {destino} no se arma un plan de ida y vuelta: {motivo}", qu: "{destino}paq manam ayway y kutimuy plan kantsu: {motivo}", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: destino sin tiempo de marcha." },
  "sub.plan.motivo.cumbre": { es: "es una ascensión de varios días con campamentos; planifíquela con un guía de montaña.", qu: "achka hunaq witsaymi, campamentokunawan; hirka guiawan planta rurariy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: cumbres." },
  "sub.plan.motivo.carro": { es: "se llega en vehículo y no hay una caminata de un día que medir.", qu: "carropam chaakun, manam huk hunaq puriy kantsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: Lagunas de Llanganuco." },
  "sub.plan.sinSalida": { es: "El pronóstico cargado no tiene horas de salida (3 a. m. a 12 m.).", qu: "Pronósticochaw manam yarqunapaq horakuna kantsu (tutapa 3–12).", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: sin opciones de salida." },
  "sub.lluvia.texto": { es: "Esta página no pronostica lluvia, nieve ni tormentas. Antes de salir, revise también los avisos del SENAMHI.", qu: "Kay páginaqa manam tamyata, rahuta ni illapata willantsu. Manaraq yarquptiki, SENAMHI-pa willakuyninkunatapis rikay.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: aviso fijo." },
  "sub.lluvia.enlace": { es: "Avisos del SENAMHI", qu: "SENAMHI-pa willakuyninkuna", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: enlace a senamhi.gob.pe." },
  "sub.franja.corta": { es: "Franja más favorable: {tramo}", qu: "Mas allin franja: {tramo}", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: franja principal de 2 a 4 horas dentro de la ventana verde." },
  "sub.franja.completa": { es: "Ventana completa de horas verdes: {tramo}.", qu: "Llapan allin horakuna: {tramo}.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: dato secundario, ventana verde completa del día." },
  "sub.lluvia.alcance": { es: "La mejor franja se calcula solo con frío y viento. En temporada de lluvias las tormentas suelen formarse por la tarde: si ve nubes grandes, baje antes y revise los avisos del SENAMHI.", qu: "Tamya killakunapi chisi hora qipata illapakuna rurakun; kay pronóstico chiri wayrallatan yupan. SENAMHI-pa willakuyninkunata qawariy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: alcance junto a la ventana (tormentas no medidas)." },
  "sub.pin.inicio":{ es: "Inicio · {desde}", qu: "Qallanan · {desde}", certeza: "baja", fuente: NUEVA, nota: "escena.ts: marca del punto de partida en el mapa." },

  /* ---------- Qué llevar ---------- */
  "sub.llevar.titulo": { es: "Qué llevar", qu: "Imata apakunayki", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: título de tarjeta." },
  "sub.llevar.agua": { es: "Agua suficiente", qu: "Achka yaku", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.protector": { es: "Protector solar y lentes de sol", qu: "Inti protector y inti lentekuna", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.capaLluvia": { es: "Capa o poncho para lluvia", qu: "Tamyapaq capa o poncho", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.guantes": { es: "Guantes", qu: "Guantekuna", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.gorro": { es: "Gorro abrigador (chullo)", qu: "Chullu", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.casaca": { es: "Casaca abrigadora", qu: "Qatakunapaq casaca", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.linterna": { es: "Linterna con pilas de repuesto", qu: "Linterna, yapa pilakunawan", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.cortavientos": { es: "Cortavientos", qu: "Wayrapaq casaca", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: casilla." },
  "sub.llevar.por.frio": { es: "sensación bajo 0 °C", qu: "0 °C-pita mas chiri musyakun", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: por qué se pide." },
  "sub.llevar.por.viento": { es: "viento desde 29 km/h", qu: "wayra ≥ 29 km/h", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: por qué se pide." },
  "sub.llevar.por.oscuro": { es: "sale o vuelve de noche", qu: "tutapa yarqunki o paqas kutimunki", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: por qué se pide." },
  "sub.llevar.por.siempre": { es: "siempre", qu: "imaypis", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: por qué se pide." },
  "sub.llevar.nota": { es: "Cambia con el plan de arriba (o, sin plan, con la mejor ventana del destino). La capa va siempre porque la página no pronostica lluvia. Las casillas se guardan en este navegador.", qu: "Hanaq planwan tikrakun (plan mana kaptinqa, witsanapa mas allin horankunawan). Capaqa imaypis, páginaqa manam tamyata willanqanrayku. Casillakunaqa kay navegadorchaw waqaychakun.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: nota de la lista." },
  "sub.llevar.limpiar": { es: "Desmarcar todo", qu: "Llapanta qichuy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: botón." },

  /* ---------- Avísele a alguien ---------- */
  "sub.aviso.titulo": { es: "Avísele a alguien", qu: "Pitapis willay", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: título de tarjeta." },
  "sub.aviso.nota": { es: "Antes de salir, cuéntele a alguien adónde va y cuándo piensa volver.", qu: "Manaraq yarquptiki, pitapis maymanmi aywanki y imaypam kutimunki willay.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx." },
  "sub.aviso.copiar": { es: "Copiar mensaje", qu: "Willakuyta copiay", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: botón." },
  "sub.aviso.copiado": { es: "Mensaje copiado", qu: "Willakuy copiashqam", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: aviso breve." },
  "sub.aviso.msg.plan": { es: "Voy a subir a {destino}. Salgo de {desde} {salida}.", qu: "{destino}man witsashaq. {desde}pita yarqushaq {salida}.", certeza: "baja", fuente: NUEVA, nota: "planSubir.ts mensajeAviso." },
  "sub.aviso.msg.sinPlan": { es: "Voy a subir a {destino}.", qu: "{destino}man witsashaq.", certeza: "baja", fuente: NUEVA, nota: "planSubir.ts mensajeAviso." },
  "sub.aviso.msg.regreso": { es: "Pienso volver a {desde} hacia {regreso} (aprox.).", qu: "{desde}man kutimushaq, yaqa {regreso}.", certeza: "baja", fuente: NUEVA, nota: "planSubir.ts mensajeAviso." },
  "sub.aviso.msg.cond": { es: "Condiciones esperadas: {cond}.", qu: "Shuyarashqa tiempu: {cond}.", certeza: "baja", fuente: NUEVA, nota: "planSubir.ts mensajeAviso." },
  "sub.aviso.msg.lluvia": { es: "(El pronóstico no incluye lluvia ni tormentas.)", qu: "(Pronósticoqa manam tamyata ni illapata willantsu.)", certeza: "baja", fuente: NUEVA, nota: "planSubir.ts mensajeAviso." },
  "sub.aviso.cond": { es: "en {destino} {T} °C, se siente {sens} °C, viento hasta {kmh} km/h, semáforo {sem}", qu: "{destino}chaw {T} °C, {sens} °C musyakun, wayra {kmh} km/h-yaq, semáforo {sem}", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: condiciones para el mensaje." },
  "sub.aviso.previa": { es: "Mensaje", qu: "Willakuy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: rótulo de la vista previa." },

  /* ---------- Altura y aclimatación ---------- */
  "sub.altura.titulo": { es: "Altura y aclimatación", qu: "Altura y aclimatakuy", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: título de tarjeta." },
  "sub.altura.info": { es: "Información general: no sale del pronóstico.", qu: "Llapanpaq willakuy: manam pronósticopitatsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx: rótulo." },
  "sub.altura.1": { es: "{destino} está a {alt} m. Sobre los 4 000 m el mal de altura (soroche) es frecuente, aun en personas sanas.", qu: "{destino} {alt} m-chaw kan. 4 000 m-pita hanaqchaw soroche achkam, alli kaqkunachawpis.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx." },
  "sub.altura.2": { es: "Aclimátese antes: pase uno o dos días en Huaraz o a una altura parecida, y suba de forma gradual.", qu: "Puntata aclimatakuy: huk o ishkay hunaq Huarazchaw o tsayna alturachaw kay, y allillamanta witsay.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx." },
  "sub.altura.3": { es: "Si siente dolor de cabeza fuerte, náuseas o mareo, no siga subiendo: baje.", qu: "Hinchi uma nanay, qishyay o muyurikuy kaptinqa, ama witsaytsu: uraykuy.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx." },
  "sub.altura.4": { es: "Camine despacio, tome agua y, de ser posible, no suba solo.", qu: "Allillamanta puriy, yakuta upuy y, puedirqa, ama kikillayki witsaytsu.", certeza: "baja", fuente: NUEVA, nota: "Subir.tsx." },
} as const satisfies Record<string, Entrada>;
