/* Claves de las acciones concretas: hora límite y qué hacer en «Mi chacra», helada blanca o negra,
 * el cuadrito más frío del distrito, horario recomendado en «Voy a viajar», mensaje para la radio
 * en «Mi distrito» y el botón «Enviar por WhatsApp».
 * Quechua de Áncash (Quechua I, Huaylas) con las convenciones de textos.ts. SIN revisar por un
 * hablante nativo: certeza baja en todas las entradas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_ACCIONES = {
  /* ---------- Mi chacra: hora límite y acciones ---------- */
  "acc.limite": { es: "Prepare la protección antes de {hora}, cuando baja de 2 °C.", qu: "{hora} manaraq chakraykita waqaychay, temperatura 2 °C-pita urayaptin.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: frase de acción. {hora} = «las 2 a. m.» / «paqas 2 hora». «manaraq» = antes de." },
  "acc.limite.porque": { es: "Desde esa hora la temperatura del pueblo bajaría de 2 °C.", qu: "Tsay horapita markapa temperaturan 2 °C-pita urayman chinqanqa.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: explica de dónde sale la hora límite." },
  "acc.limite.sin": { es: "La temperatura quedaría apenas sobre 2 °C: por si acaso, proteja lo más delicado al anochecer.", qu: "Temperaturaqa 2 °C-pita ichikllata hanaqchaw kanqa: imaykapaqpis, mas llullu kaqta tardeyaptin waqaychay.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: cerca de 0 °C sin hora bajo 2 °C." },
  "acc.riegue": { es: "Riegue en la tarde: el suelo húmedo guarda más calor durante la noche.", qu: "Chisichaw parquy: uqu allpaqa paqaspa mas rupayta waqaychan.", certeza: "baja", fuente: NUEVA, nota: "Como chacra.consejo.riegue." },
  "acc.cubra": { es: "Cubra almácigos y cultivos tiernos con paja, mantas o plástico al anochecer, a más tardar antes de {hora}.", qu: "Tardeyaptin, {hora} manaraq chaaptin, almácigokunata y llullu yuyukunata ichuwan, mantawan o plásticowan qatay.", certeza: "baja", fuente: NUEVA, nota: "Como chacra.consejo.cubra, con la hora límite." },
  "acc.cubra.anochecer": { es: "Cubra almácigos y cultivos tiernos con paja, mantas o plástico al anochecer.", qu: "Tardeyaptin, almácigokunata y llullu yuyukunata ichuwan, mantawan o plásticowan qatay.", certeza: "baja", fuente: NUEVA, nota: "Sin hora límite." },
  "acc.animales": { es: "Guarde o abrigue a los animales, sobre todo a las crías.", qu: "Uywakunata waqaychay o qatay, mas uña uywakunata.", certeza: "baja", fuente: NUEVA, nota: "Como chacra.consejo.animales." },
  "acc.coseche": { es: "Si tiene algo listo para cosechar, coséchelo antes de la noche.", qu: "Pallanapaq listu imaykipis kaptinqa, paqas manaraq chaaptin pallay.", certeza: "baja", fuente: NUEVA, nota: "Solo con helada fuerte (≤ −3 °C)." },
  "acc.negra": { es: "Con aire seco (helada negra) los cultivos pueden dañarse aunque al amanecer no vea escarcha. No espere a verla para proteger.", qu: "Tsaki wayrawan (yana qasa) chakrakunaqa malograkunmanmi patsa waraptin escarcha mana rikakuptinpis. Ama rikanaykita shuyaraytsu waqaychanaykipaq.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: aclaración de helada negra." },
  "acc.noHace": { es: "No se espera helada en la zona de {lugar}. Revise su cultivo y su etapa abajo. Vuelva a revisar el pronóstico: se actualiza cada 6 horas.", qu: "{lugar} chawpinpi qasa suyakunchu. Chakraykita y tarpusqaykita uraypi rikay. Pronósticota yapay rikay: sapa 6 horachaw mushuqyan.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: sin helada ni cerca de 0 °C. {lugar} = nombre del pueblo." },
  "acc.voz.limite": { es: "Prepare la protección antes de {hora}, cuando baja de 2 °C.", qu: "{hora} manaraq chakraykita waqaychay, temperatura 2 °C-pita urayaptin.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: voz." },

  /* ---------- Mi chacra: helada blanca o negra ---------- */
  "acc.tipo.titulo": { es: "¿Helada blanca o negra?", qu: "¿Yuraq qasachu o yana qasachu?", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: título de tarjeta." },
  "acc.tipo.blanca.t": { es: "Se espera helada blanca", qu: "Yuraq qasam kanqa", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx." },
  "acc.tipo.blanca.d": { es: "El aire estará húmedo: el agua del aire se congela y al amanecer verá escarcha sobre las hojas y el pasto. La escarcha avisa que heló.", qu: "Wayraqa uqu kanqa: wayrapa yakun chullunkun y patsa waraptin rapikunachaw y qiwakunachaw escarchata rikanki. Escarchaqa qasanqanta willan.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx." },
  "acc.tipo.negra.t": { es: "Se espera helada negra", qu: "Yana qasam kanqa", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx." },
  "acc.tipo.negra.d": { es: "El aire estará seco: hiela sin escarcha, así que no se ve. A menudo daña más porque no avisa: las hojas se oscurecen recién uno o dos días después.", qu: "Wayraqa tsaki kanqa: escarcha mana kaptinmi qasan, tsaymi mana rikakuntsu. Achka kutim mas malogran mana willanqanrayku: rapikunaqa huk o ishkay hunaq qipanllam yanayan.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx." },
  "acc.tipo.cambia.blanca": { es: "Para usted: cubra y riegue como siempre; si al amanecer ve escarcha, la helada sí llegó a su chacra.", qu: "Qampaq: imaynam imayllapis qatay y parquy; patsa waraptin escarchata rikarqa, qasaqa chakraykimanmi chaarqan.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: qué cambia para el agricultor." },
  "acc.tipo.cambia.negra": { es: "Para usted: proteja aunque no vea escarcha. Regar en la tarde ayuda, porque el aire seco deja escapar más rápido el calor del suelo.", qu: "Qampaq: escarchata mana rikaptikipis waqaychay. Chisichaw parquyqa yanapan, tsaki wayraqa allpapa rupayninta mas utqaylla ayqitsinqanrayku.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: qué cambia para el agricultor." },
  "acc.tipo.calculo": { es: "Se calcula con la humedad del modelo afinado a 3 km ({rh} % a la hora más fría; desde 80 % se toma como blanca). Un mapa de solo temperatura no distingue una de otra.", qu: "Modelo allichashqapa humedadninwanmi yupakun ({rh} % mas chiri horachaw; 80 %-pita yuraqmi). Temperaturalla mapaqa manam hukta hukpitapis rikatsintsu.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: cómo se calcula (modelo.ts tipoHelada, RH ≥ 80 %)." },

  /* ---------- Cuadrito más frío ---------- */
  "acc.fria.titulo": { es: "El cuadrito más frío de su distrito", qu: "Distritoykipa mas chiri ichik cuadron", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: título de tarjeta." },
  "acc.fria.titulo.de": { es: "El cuadrito más frío de {distrito}", qu: "{distrito}pa mas chiri ichik cuadron", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx: título de tarjeta con el distrito elegido." },
  "acc.fria.dato": { es: "En la zona agrícola {zona}, el cuadrito de 3 km más frío llegaría a {temp} °C, a unos {alt} m de altura.", qu: "{zona} chakrankunachaw, mas chiri 3 km ichik cuadroqa {temp} °C-man chaanqa, yaqa {alt} m altuchaw.", certeza: "baja", fuente: NUEVA, nota: "{zona} = «el distrito de Recuay» / «Recuay distrito» o «los alrededores de Recuay»." },
  "acc.fria.zona.distrito": { es: "del distrito de {distrito}", qu: "{distrito} distritopa", certeza: "baja", fuente: NUEVA, nota: "Va en {zona}." },
  "acc.fria.zona.alrededor": { es: "de los alrededores de {lugar} (unos 15 km)", qu: "{lugar} muyuriyninpa (yaqa 15 km)", certeza: "baja", fuente: NUEVA, nota: "Va en {zona}, sin límites oficiales." },
  "acc.fria.dif": { es: "Está {dif} °C más frío que el cuadrito de {lugar}.", qu: "{lugar}pa cuadronpitaqa {dif} °C mas chirim.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx / Distrito.tsx." },
  "acc.fria.mismo": { es: "Es el mismo cuadrito de {lugar}: ahí está lo más frío del distrito esta vez.", qu: "{lugar}pa kikin cuadronmi: kay kutichaw distritopa mas chiri kaqnin tsaychaw.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: la celda más fría es la del pueblo." },
  "acc.fria.porque": { es: "Suele ser una ladera alta o una hondonada donde se junta el aire frío de la noche. Un cuadro de 27 km del pronóstico mundial no lo puede ver: le da un solo valor a toda la zona.", qu: "Achka kutim hanaq waqta o uchku, maychawmi paqaspa chiri wayra huñukun. Llapan pachapaq pronósticopa 27 km cuadronqa manam rikantsu: llapan kitipaq huk yupayllata qun.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx / Distrito.tsx." },
  "acc.fria.btn": { es: "Señalarlo en el mapa", qu: "Mapachaw rikatsiy", certeza: "baja", fuente: NUEVA, nota: "Botón: marca la celda en el mapa." },
  "acc.fria.btn.quitar": { es: "Quitar la marca del mapa", qu: "Mapapita marcata qichuy", certeza: "baja", fuente: NUEVA, nota: "Botón activo." },
  "pin.fria.sub": { es: "Más frío · {alt} m", qu: "Mas chiri · {alt} m", certeza: "baja", fuente: NUEVA, nota: "escena.ts: etiqueta del mapa." },

  /* ---------- WhatsApp ---------- */
  "acc.wa.btn": { es: "Enviar por WhatsApp", qu: "WhatsAppwan kachay", certeza: "baja", fuente: NUEVA, nota: "comunes.tsx: enlace que abre WhatsApp con el aviso." },
  "acc.wa.title": { es: "Abre WhatsApp con este aviso para que elija a quién enviarlo.", qu: "WhatsAppta kay willakuywan kichan, pimanpis kachanaykipaq.", certeza: "baja", fuente: NUEVA, nota: "comunes.tsx: título del enlace." },

  /* ---------- Voy a viajar: horario recomendado ---------- */
  "acc.via.titulo": { es: "Mejor horario para cruzar", qu: "Pasanapaq mas allin hora", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx: rótulo." },
  "acc.via.normal": { es: "Mejor cruce {mejor}; evite {evitar} por hielo probable en {lugar}.", qu: "{mejor} pasay; {evitar} ama pasaytsu, {lugar}chaw chullunku kanmanrayku.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx. {mejor}/{evitar} = «hoy de 10 a. m. a 4 p. m.»." },
  "acc.via.normal.posible": { es: "Mejor cruce {mejor}; evite {evitar} por hielo posible en {lugar}.", qu: "{mejor} pasay; {evitar} ama pasaytsu, {lugar}chaw chullunku kanmanrayku.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx: solo hay «Cuidado»." },
  "acc.via.cuidado": { es: "Ninguna hora queda libre de hielo: lo menos riesgoso es {mejor}, con cuidado (hielo posible); evite {evitar} por hielo probable en {lugar}.", qu: "Manam mayqan horapis chullunkunnaqtsu: {mejor} mas pisi peligro, allillamanta (chullunku kanman); {evitar} ama pasaytsu, {lugar}chaw chullunku kanmanrayku.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx." },
  "acc.via.otraVez": { es: "El riesgo vuelve más adelante en el pronóstico.", qu: "Peligroqa pronósticochaw yapay kutimun.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx: otro periodo con el mismo riesgo." },
  "acc.via.sinRiesgo": { es: "En todo el pronóstico la ruta no tendría hielo: puede cruzar a la hora que le convenga, de preferencia de día.", qu: "Llapan pronósticochaw ñanqa manachi chullunkuyuq kanqatsu: munanqayki horachaw pasay, mas allin hunaqchaw.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx." },
  "acc.via.todo": { es: "Hay hielo probable en la ruta durante todo el pronóstico (sobre todo en {lugar}). Si puede, no viaje; si debe hacerlo, maneje muy despacio y vaya de día.", qu: "Llapan pronósticochaw ñanchaw chullunku kanman (mas {lugar}chaw). Puedirqa, ama viajaytsu; viajanayki kaptinqa, allillamanta manejay y hunaqchaw ayway.", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx." },
  "acc.via.ver": { es: "Ver esa hora", qu: "Tsay horata rikay", certeza: "baja", fuente: NUEVA, nota: "Viajar.tsx: botón que pone la hora de inicio del mejor tramo." },

  /* ---------- Mi distrito: a quién avisar y mensaje para la radio ---------- */
  "acc.dis.avisar.alta": { es: "Avise antes de las 6 p. m. a la agencia agraria y a la defensa civil de {lista}.", qu: "Paqas 6 hora manaraq chaaptin agencia agrariaman y defensa civilman willay. Distritokuna: {lista}.", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx: a quién avisar (prioridad alta)." },
  "acc.dis.avisar.zonas": { es: "Avise antes de las 6 p. m. a la agencia agraria de {lista}, para que alerten a los productores de las zonas con helada.", qu: "Paqas 6 hora manaraq chaaptin agencia agrariaman willay, qasayuq chakrakunapa runankunata willanampaq. Distritokuna: {lista}.", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx: sin prioridad alta, con helada en parte." },
  "acc.dis.mas": { es: "{lista} y {n} distritos más (vea la tabla)", qu: "{lista} y {n} distritokunapis (tablata rikay)", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx: lista larga recortada a 5." },
  "acc.radio.tarjeta": { es: "Mensaje para la radio o el grupo", qu: "Radiopaq o grupopaq willakuy", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx: título de tarjeta." },
  "acc.radio.nota": { es: "Corto para leerlo en la radio o mandarlo al grupo de la municipalidad. Abajo está el comunicado completo.", qu: "Radiochaw liyinapaq o municipalidadpa grupunman kachanapaq, mana hatuntsu. Uraychaw llapan willakuy kan.", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx." },
  "acc.radio.titulo": { es: "AVISO DE HELADA · {noche}", qu: "QASA WILLAKUY · {noche}", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio. {noche} en minúsculas." },
  "acc.radio.primero": { es: "Avisar primero en: {lista}.", qu: "Puntata willay: {lista}.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.item": { es: "{lugar} ({pct} % de la zona agrícola con helada)", qu: "{lugar} (chakrakunapa {pct} % qasayuq)", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.minima": { es: "Mínima esperada: {temp} °C en {lugar}.", qu: "Mas chiri kaq: {temp} °C {lugar}chaw.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.reco.alta": { es: "Recomendación: avise antes de las 6 p. m. a la agencia agraria y a la defensa civil; que los productores rieguen en la tarde, cubran almácigos y abriguen a los animales.", qu: "Yanapakuy: paqas 6 hora manaraq chaaptin agencia agrariaman y defensa civilman willay; chakra runakuna chisichaw parquyaatsun, almácigokunata qatayaatsun y uywakunata waqaychayaatsun.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.reco": { es: "Recomendación: avise antes de las 6 p. m. a los productores de esas zonas para que cubran almácigos y abriguen a los animales.", qu: "Yanapakuy: paqas 6 hora manaraq chaaptin chay chakrakunapa runankunata willay, almácigokunata qatayaananpaq y uywakunata waqaychayaananpaq.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.sin": { es: "Según el pronóstico, {noche} no se espera helada en la zona agrícola de los distritos.", qu: "Pronósticopa nishqanmanqa, {noche} manam distritokunapa chakrankunachaw qasanqatsu.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.sin.reco": { es: "Por ahora no hace falta aviso de helada; vuelva a revisar el pronóstico, que se actualiza cada 6 horas.", qu: "Kananqa manam precisotsu qasa willakuy; pronósticota yapay rikay, sapa 6 horachaw mushuqyan.", certeza: "baja", fuente: NUEVA, nota: "consultas.ts mensajeRadio." },
  "acc.radio.btn.copiar": { es: "Copiar mensaje", qu: "Willakuyta copiay", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx." },
  "acc.radio.copiado": { es: "Mensaje copiado.", qu: "Willakuyqa copiashqanam.", certeza: "baja", fuente: NUEVA, nota: "Distrito.tsx." },

  /* ---------- Mi chacra: caso pasado ---------- */
  "acc.caso.invita": { es: "¿Quiere ver cómo se ve una noche con helada? Vea un día pasado en que, en algunos pueblos, el pronóstico mundial daba helada y el afinado a 3 km no (una posible falsa alarma): compare los dos.", qu: "¿Qasayuq paqasta rikayta munankichu? Ñawpa hunaqta rikay: wakin markakunachaw llapan pachapaq pronósticoqa qasata nirqan, allichashqa 3 km-qa manam (yanqa mantsakay kanman): ishkantinta rikanakatsiy.", certeza: "baja", fuente: NUEVA, nota: "Chacra.tsx: invita a ver el caso pasado (CasoHelada)." },
} as const satisfies Record<string, Entrada>;
