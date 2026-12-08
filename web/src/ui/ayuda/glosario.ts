/* «Palabras que puede no conocer»: glosario del panel de ayuda. Los textos (español y quechua)
   están en el catálogo, src/i18n/textos-ayuda.ts. Los umbrales que se
   citan son los que usa la página (datos/modelo.ts, datos/consultas.ts); cuando son un
   criterio del equipo o una estimación, se dice.

   «otros» son nombres parecidos que también encuentra el buscador. «hablado» es la versión
   para la voz (sin cifras ni símbolos); si falta, se lee término, explicación y ejemplo. */
import { normalizar } from "../../datos/buscar";
import type { Clave, Idioma } from "../../i18n/textos";
import { fnT } from "../../i18n/usar";
import { vozQu } from "./voz";

export interface Termino {
  id: string;
  termino: string;
  otros?: string[];
  explicacion: string;
  ejemplo?: string;
  hablado?: string;
}

/** Términos del glosario: id (sus textos están en el catálogo, claves «ayuda.g.<id>.*»), otros
    nombres que también encuentra el buscador (en quechua se buscan los dos) y qué textos tiene. */
const DEF: { id: string; otros?: string[]; otrosQu?: string[]; ejemplo?: true; hablado?: true }[] = [
  { id: "pronostico", otrosQu: ["willakuy"], ejemplo: true },
  { id: "modelo" },
  { id: "gfs" },
  { id: "wrf" },
  { id: "cuadro-27", otros: ["27 km", "cuadricula gruesa"], otrosQu: ["hatun cuadro"], hablado: true },
  { id: "afinado", otros: ["3 km", "celda", "cuadrito"], otrosQu: ["allichay", "ichik cuadro"], ejemplo: true, hablado: true },
  { id: "grados", otros: ["temperatura", "°C", "centigrados"], otrosQu: ["rupay", "chiri"], hablado: true },
  { id: "bajo-cero", otros: ["cero", "menos", "negativo", "bajo cero"], otrosQu: ["uray"], ejemplo: true, hablado: true },
  { id: "minima", otros: ["temperatura minima"], otrosQu: ["mas chiri"], ejemplo: true, hablado: true },
  { id: "helada", otrosQu: ["qasan"], hablado: true },
  { id: "helada-fuerte", hablado: true },
  { id: "helada-blanca", otros: ["escarcha"], otrosQu: ["yuraq"], hablado: true },
  { id: "helada-negra", otrosQu: ["yana", "tsaki"], hablado: true },
  { id: "sensacion", otros: ["sensacion"], otrosQu: ["musyakun", "sensación térmica"], ejemplo: true, hablado: true },
  { id: "viento", otros: ["viento fuerte", "kilometros por hora", "km/h"], otrosQu: ["wayra"], ejemplo: true, hablado: true },
  { id: "humedad", otros: ["humedad relativa", "%"], hablado: true },
  { id: "isoterma", otros: ["isoterma", "cero grados a", "altura del cero"], ejemplo: true, hablado: true },
  { id: "altura", otros: ["altura", "metros", "m"], otrosQu: ["alturawan"], ejemplo: true, hablado: true },
  { id: "ventana", otros: ["mejor ventana", "ventana"], otrosQu: ["alli horakuna"], hablado: true },
  { id: "semaforo", otros: ["verde", "ambar", "rojo", "bien", "cuidado", "peligro"], otrosQu: ["qumir", "qillu", "puka", "alli", "paqta", "manchakuypaq"], hablado: true },
  { id: "tramo", otros: ["carretera", "ruta"], ejemplo: true },
  { id: "hielo-via", otros: ["hielo probable", "hielo posible", "pista"], otrosQu: ["chullunku"], hablado: true },
  { id: "prioridad", otros: ["prioridad", "alta", "media", "baja"], otrosQu: ["hatun", "chawpi", "ichik"], hablado: true },
  { id: "zona-agricola", otros: ["chacra", "chacras"], otrosQu: ["chakra"], hablado: true },
  { id: "am-pm", otros: ["am", "pm", "hora"], otrosQu: ["tutapa", "chisi", "paqas"], ejemplo: true, hablado: true },
  { id: "madrugada", otrosQu: ["tutapa"], hablado: true },
  { id: "mapa-3d", otros: ["relieve", "mapa", "3d"], otrosQu: ["hirkakuna"], hablado: true },
  { id: "vista-mapa", otros: ["satelital", "mixta", "datos", "foto"], otrosQu: ["satélite", "chaqrushqa", "datokuna"] },
  { id: "leyenda", otros: ["colores"] },
  { id: "ubicacion", otros: ["ubicacion", "gps"], otrosQu: ["ubicación", "maychaw"] },
  { id: "senamhi" },
  { id: "ejemplo", otrosQu: ["yanqa yupaykuna"] },
];

/** Glosario en un idioma (sin traducción, cada texto cae al español). */
export function glosario(idioma: Idioma): Termino[] {
  const t = fnT(idioma), k = (id: string, campo: string) => `ayuda.g.${id}.${campo}` as Clave;
  return DEF.map((d) => {
    const termino: Termino = { id: d.id, termino: t(k(d.id, "termino")), explicacion: t(k(d.id, "explicacion")) };
    const otros = idioma === "qu" ? [...(d.otros ?? []), ...(d.otrosQu ?? [])] : d.otros;
    if (otros?.length) termino.otros = otros;
    if (d.ejemplo) termino.ejemplo = t(k(d.id, "ejemplo"));
    if (idioma === "qu") termino.hablado = vozQu(habladoTermino(termino));
    else if (d.hablado) termino.hablado = t(k(d.id, "hablado"));
    return termino;
  });
}

export const GLOSARIO: Termino[] = glosario("es");

/**
 * Términos que coinciden con lo escrito, sin distinguir tildes ni mayúsculas: primero los que
 * coinciden en el nombre o en sus otros nombres; después los que lo mencionan en la explicación.
 * Con la consulta vacía devuelve todos.
 */
export function filtrarGlosario(lista: Termino[], consulta: string): Termino[] {
  const q = normalizar(consulta);
  if (!q) return lista.slice();
  const nombre: Termino[] = [], texto: Termino[] = [];
  for (const t of lista) {
    if ([t.termino, ...(t.otros ?? [])].some((n) => normalizar(n).includes(q))) nombre.push(t);
    else if (normalizar(`${t.explicacion} ${t.ejemplo ?? ""}`).includes(q)) texto.push(t);
  }
  return [...nombre, ...texto];
}

/** Texto que lee la voz para un término. */
export const habladoTermino = (t: Termino) => t.hablado ?? [t.termino, t.explicacion, t.ejemplo].filter(Boolean).join(". ").replace(/\.\./g, ".");
