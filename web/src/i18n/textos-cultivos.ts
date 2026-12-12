/* Quechua de Áncash (Huaylas). Traducción nueva, pendiente de revisión por un hablante. */
import type { Entrada } from "./textos";

const nueva = (es: string, qu: string): Entrada => ({
  es, qu, certeza: "baja", fuente: "traducción nueva, sin revisar",
});

export const TEXTOS_CULTIVOS = {
  "cultivo.elegir": nueva("Cultivo", "Tarpushqa"),
  "cultivo.etapa": nueva("Etapa del cultivo", "Tarpushqapa wiñaynin"),
  "cultivo.papa": nueva("Papa", "Papa"),
  "cultivo.maiz": nueva("Maíz (choclo)", "Hara (chuqllu)"),
  "cultivo.haba": nueva("Haba", "Hawas"),
  "cultivo.olluco": nueva("Olluco", "Ulluku"),
  "cultivo.arveja": nueva("Arveja", "Alwish"),
  "cultivo.quinua": nueva("Quinua", "Kinwa"),
  "cultivo.trigo": nueva("Trigo", "Trigu"),
  "cultivo.cebada": nueva("Cebada", "Siwara"),
  "cultivo.oca": nueva("Oca", "Uqa"),
  "cultivo.tarwi": nueva("Chocho (tarwi)", "Tarwi"),
  "cultivo.etapa.desconocida": nueva("Cualquier etapa (la más delicada)", "Ima etapapis (mas delicado kaq)"),
  "cultivo.etapa.germinacion": nueva("Germinación", "Muhu shikran"),
  "cultivo.etapa.emergencia": nueva("Emergencia", "Allpapiq yarqun"),
  "cultivo.etapa.hojas": nueva("Crecimiento de hojas", "Rapi wiñan"),
  "cultivo.etapa.floracion": nueva("Floración", "Waytan"),
  "cultivo.etapa.grano": nueva("Llenado de grano", "Muhu huntan"),
  "cultivo.etapa.tuberculos": nueva("Formación de tubérculos", "Allpa rurinchaw wiñan"),
  "cultivo.etapa.vainas": nueva("Formación de vainas", "Vainakuna wiñan"),
  "cultivo.etapa.madurez": nueva("Madurez", "Puqutsun"),
  "cultivo.daño": nueva("Riesgo de daño para su cultivo. Se esperan {minima} °C y el umbral es {umbral} °C.", "Qasaqa tarpuykita dañayta puediin. {minima} °C kanqa, umbralqa {umbral} °C."),
  "cultivo.sinRiesgo": nueva("La mínima prevista ({minima} °C) no llega a {umbral} °C, el frío que daña a este cultivo.", "{minima} °C kanqa, {umbral} °C umbralpiq mas alto."),
  "cultivo.sinUmbral": nueva("Faltan datos para estimar el riesgo de helada en esta etapa.", "Kay wiñaychaw qasapa riesgunta yachanapaq datukuna faltan."),
  "cultivo.sinMinima": nueva("La mínima de la noche no está disponible.", "Paqaspa mínima temperaturanninqa manam kan tsu."),
  "cultivo.nota": nueva("Umbral aproximado de {fuente}. En noches despejadas, la planta puede estar más fría que el aire a 2 m.", "Umbralqa aproximadullam {fuente}piq. Qishan paqaschaw tarpuyqa 2 m wayrapiq mas chiriy kayta puediin."),
  "cultivo.notaSinUmbral": nueva("Referencia: {fuente}. En noches despejadas, la planta puede estar más fría que el aire a 2 m.", "Referenciaqa {fuente}. Qishan paqaschaw tarpuyqa 2 m wayrapiq mas chiriy kayta puediin."),
};
