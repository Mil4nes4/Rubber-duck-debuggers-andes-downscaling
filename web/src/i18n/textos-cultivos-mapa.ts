/* Claves de «Cultivos sobre el mapa» en «Mi chacra»: barra de cultivos sobre el mapa, leyenda del
 * riesgo por cultivo y distintivo sobre la etiqueta del pueblo.
 * Quechua de Áncash (Quechua I, Huaylas) con las convenciones de textos.ts. SIN revisar por un
 * hablante nativo: certeza baja en todas las entradas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";
const e = (es: string, qu: string, nota: string): Entrada => ({ es, qu, certeza: "baja", fuente: NUEVA, nota });

export const TEXTOS_CULTIVOS_MAPA = {
  /* ---------- barra de cultivos sobre el mapa ---------- */
  "cmapa.barra.aria": e("Cultivo que se pinta en el mapa", "Mapachaw rikakuq tarpushqa", "CultivosMapa.tsx: nombre del grupo de botones (radiogroup)."),
  "cmapa.ninguno": e("Ninguno", "Mana imapis", "CultivosMapa.tsx: vuelve al mapa normal de heladas."),
  "cmapa.ninguno.title": e("Mapa normal de heladas (0 °C)", "Qasakunapa mapan (0 °C)", "CultivosMapa.tsx: título del botón «Ninguno»."),
  "cmapa.btn.title": e("Ver en el mapa el riesgo de helada para {cultivo}", "Mapachaw {cultivo}paq qasapa peligronta rikay", "CultivosMapa.tsx: título de cada botón. {cultivo} en minúsculas."),
  "cmapa.corto.papa": e("Papa", "Papa", "Nombre corto en la barra."),
  "cmapa.corto.maiz": e("Maíz", "Hara", "Nombre corto en la barra."),
  "cmapa.corto.haba": e("Haba", "Hawas", "Nombre corto en la barra."),
  "cmapa.corto.olluco": e("Olluco", "Ulluku", "Nombre corto en la barra."),
  "cmapa.corto.arveja": e("Arveja", "Alwish", "Nombre corto en la barra."),
  "cmapa.corto.quinua": e("Quinua", "Kinwa", "Nombre corto en la barra."),
  "cmapa.corto.trigo": e("Trigo", "Trigu", "Nombre corto en la barra."),
  "cmapa.foco.cultivo": e("Mapa pintado según el riesgo para su {cultivo}", "Mapa pintasqa {cultivo}ykipaq peligronman hina", "CultivosMapa.tsx: aviso breve al elegir un cultivo en la barra. {cultivo} en minúsculas."),
  "cmapa.foco.ninguno": e("Mapa de heladas normal", "Qasakunapa mapan normal", "CultivosMapa.tsx: aviso breve al elegir «Ninguno» en la barra."),
  "cmapa.corto.cebada": e("Cebada", "Siwara", "Nombre corto en la barra."),
  "cmapa.corto.oca": e("Oca", "Uqa", "Nombre corto en la barra."),
  "cmapa.corto.tarwi": e("Tarwi", "Tarwi", "Nombre corto en la barra (chocho)."),

  /* ---------- leyenda del mapa ---------- */
  "cmapa.ley.meta": e("Riesgo de helada para su cultivo · mínima de la noche", "Tarpushqaykipaq qasapa peligron · paqaspa mas chiri kaynin", "Vistas.tsx (leyenda de «Mi chacra») con un cultivo elegido."),
  "cmapa.ley.etapa": e("Etapa: {etapa}", "Wiñaynin: {etapa}", "Leyenda: etapa elegida en la tarjeta."),
  "cmapa.ley.riesgo": e("Riesgo para su {cultivo} (umbral {umbral} °C)", "{cultivo}ykipaq peligro (umbral {umbral} °C)", "Leyenda: la mínima llega al umbral o baja de él. {cultivo} en minúsculas."),
  "cmapa.ley.cerca": e("Cerca del umbral (hasta {margen} °C por encima)", "Umbralman yaqa chaan ({margen} °C-kama hanaqchaw)", "Leyenda: dentro de 2 °C sobre el umbral."),
  "cmapa.ley.sin": e("Sin color · Sin riesgo", "Mana colorniyuq · Peligro manam kantsu", "Leyenda: la mínima queda más de 2 °C sobre el umbral."),
  "cmapa.ley.nota": e("Umbral orientativo de {fuente}. Se compara con la mínima del aire a 2 m de cada cuadrito agrícola de 3 km; en noches despejadas la planta puede enfriarse más.", "Umbralqa yaqallam ({fuente}). Sapa 3 km chakra cuadropa 2 m wayran mas chiri kayninwan tupachikun; qishan paqaschaw yuyuqa mas chiriyanmanmi.", "Leyenda: nota de prudencia."),
  "cmapa.mini.riesgo": e("Riesgo (≤ {umbral} °C)", "Peligro (≤ {umbral} °C)", "CultivosMapa.tsx: leyenda corta bajo la barra (celular, donde no se ve la leyenda del mapa)."),
  "cmapa.mini.cerca": e("Cerca del umbral", "Umbralman yaqa", "CultivosMapa.tsx: leyenda corta bajo la barra."),
  "cmapa.sinUmbral": e("{cultivo}: aún no hay un dato confiable de cuánto frío aguanta en esta etapa. El mapa muestra las heladas (0 °C).", "{cultivo}: kay wiñaypaq umbral manam tarikashqatsu. Mapaqa qasakunata (0 °C) rikatsin.", "Leyenda y barra: olluco, oca, madurez o etapas sin corte numérico."),

  /* ---------- distintivo sobre la etiqueta del pueblo ---------- */
  "cmapa.pin.riesgo": e("Riesgo para su {cultivo}", "{cultivo}ykipaq peligro", "escena.ts: título del distintivo (alerta)."),
  "cmapa.pin.cerca": e("Cerca del umbral de su {cultivo}", "{cultivo}ykipa umbralninman yaqa chaan", "escena.ts: título del distintivo (alerta suave)."),
  "cmapa.pin.sin": e("Sin riesgo para su {cultivo}", "{cultivo}ykipaq peligro manam kantsu", "escena.ts: título del distintivo (visto bueno)."),
};
