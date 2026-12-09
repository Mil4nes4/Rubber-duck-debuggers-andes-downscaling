/* Claves de los globos sobre el mapa: el del pueblo («Mi chacra»), el del cuadrito más frío y el
 * del distrito («Mi distrito»). Las frases que ya existen (hora límite, tipo de helada, cuadrito
 * más frío) se reutilizan de textos-acciones.ts; aquí van solo las nuevas.
 * Quechua de Áncash (Quechua I, Huaylas) con las convenciones de textos.ts. SIN revisar por un
 * hablante nativo: certeza baja en todas las entradas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_GLOBOS = {
  /* ---------- comunes ---------- */
  "glb.cerrar": { es: "Cerrar (Esc)", qu: "Wichqay (Esc)", certeza: "baja", fuente: NUEVA, nota: "GloboMapa.tsx: botón de cierre. «Esc» es la tecla." },
  "glb.altura": { es: "{alt} m de altura", qu: "{alt} m altuchaw", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx." },

  /* ---------- Mi chacra: globo del pueblo ---------- */
  "glb.pueblo.aria": { es: "Pronóstico de {lugar} en el mapa", qu: "{lugar}pa pronósticon mapachaw", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: nombre accesible del globo." },
  "glb.minima": { es: "Mínima de la noche", qu: "Paqaspa mas chiri", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: rótulo sobre la cifra." },
  "glb.sinHelada": { es: "No se espera helada {noche}.", qu: "{noche} manam qasa kanqatsu.", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: pueblo sin helada. {noche} en minúsculas («esta noche» / «kanan paqas»)." },
  "glb.verDetalle": { es: "Ver detalle", qu: "Llapanta rikay", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: lleva a la tarjeta del panel." },

  /* ---------- Cuadrito más frío ---------- */
  "glb.copo.marca": { es: "Cuadrito más frío del distrito: {temp} °C. Toque para ver por qué.", qu: "Distritopa mas chiri ichik cuadron: {temp} °C. Imanir kanqanta rikanaykipaq llapiy.", certeza: "baja", fuente: NUEVA, nota: "escena.ts: nombre accesible del marcador (copo de nieve)." },
  "glb.fria.dif.pueblo": { es: "{dif} °C más frío que su pueblo", qu: "Markaykipitaqa {dif} °C mas chiri", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx." },
  "glb.fria.dif.lugar": { es: "{dif} °C más frío que {lugar}", qu: "{lugar}pitaqa {dif} °C mas chiri", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: en «Mi distrito», frente a la capital o el centro del distrito." },
  "glb.fria.porque": { es: "De noche el aire frío baja por las laderas y suele juntarse en las partes bajas y cerradas. Un cuadro de 27 km del pronóstico mundial no lo ve: da un solo valor para toda la zona.", qu: "Paqaskunaqa chiri wayra waqtakunapa urayan y uchku kitikunachaw huñukun. Llapan pachapaq pronósticopa 27 km cuadronqa manam rikantsu: llapan kitipaq huk yupayllata qun.", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: explicación breve (prudente: «suele», sin afirmar la causa exacta de cada celda)." },

  /* ---------- Mi distrito: globo del distrito ---------- */
  "glb.dis.aria": { es: "Resumen de {distrito}", qu: "{distrito}pa pishiyachiynin", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: nombre accesible del globo." },
  "glb.dis.prioridad": { es: "Prioridad {p}", qu: "{p} prioridad", certeza: "baja", fuente: NUEVA, nota: "{p} = Alta/Media/Baja (prioridad.*), en minúsculas en español." },
  "glb.dis.pct": { es: "{pct} % de su zona agrícola con helada", qu: "Chakrankunapa {pct} %-nin qasawan", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx." },
  "glb.dis.tmin": { es: "Mínima más fría: {temp} °C", qu: "Mas chiri: {temp} °C", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: la más baja de sus celdas agrícolas." },
  "glb.dis.sinZona": { es: "Zona de unos 15 km alrededor de la capital (sin límite oficial).", qu: "Capitalpa muyuriynin, yaqa 15 km (mana oficial límiteyuq).", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: distrito sin límites oficiales." },
  "glb.dis.ficha": { es: "Ver ficha completa", qu: "Llapan willakuyta rikay", certeza: "baja", fuente: NUEVA, nota: "GlobosVista.tsx: elige el distrito en el panel." },
} as const satisfies Record<string, Entrada>;
