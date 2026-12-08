/* Preguntas frecuentes del panel de ayuda. Los textos (español y quechua) están en el
   catálogo, src/i18n/textos-ayuda.ts. Lo que se afirma sale de lo que la página
   calcula (datos/modelo.ts, datos/consultas.ts) y de las notas de «Antes de salir» y
   «Cómo funciona»; lo que es estimación se dice.

   «hablado» es la versión para la voz (sin cifras ni símbolos); si falta, se lee la
   pregunta y la respuesta tal cual. */

import type { Clave, Idioma } from "../../i18n/textos";
import { fnT } from "../../i18n/usar";
import { vozQu } from "./voz";

export interface Pregunta {
  id: string;
  pregunta: string;
  /** Párrafos de la respuesta. */
  respuesta: string[];
  hablado?: string;
}

/** Preguntas: id (sus textos están en el catálogo, claves «ayuda.p.<id>.*»), cuántos párrafos
    tiene la respuesta y si tiene versión propia para la voz. */
const DEF: { id: string; parrafos: number; hablado?: true }[] = [
  { id: "origen", parrafos: 2, hablado: true },
  { id: "seguro", parrafos: 2 },
  { id: "actualiza", parrafos: 2, hablado: true },
  { id: "pueblo", parrafos: 2, hablado: true },
  { id: "helada-fuerte", parrafos: 2, hablado: true },
  { id: "lluvia", parrafos: 2 },
  { id: "senamhi", parrafos: 2 },
  { id: "ejemplo", parrafos: 2 },
  { id: "whatsapp", parrafos: 2 },
  { id: "datos-moviles", parrafos: 2, hablado: true },
  { id: "internet", parrafos: 2 },
  { id: "termometro", parrafos: 2, hablado: true },
  { id: "mapa", parrafos: 2, hablado: true },
  { id: "escuchar", parrafos: 2 },
];

/** Preguntas en un idioma (sin traducción, cada texto cae al español). En quechua, la voz lee el
    texto visible con las cifras y unidades en palabras (vozQu). */
export function preguntas(idioma: Idioma): Pregunta[] {
  const t = fnT(idioma), k = (id: string, campo: string) => `ayuda.p.${id}.${campo}` as Clave;
  return DEF.map((d) => {
    const p: Pregunta = { id: d.id, pregunta: t(k(d.id, "pregunta")), respuesta: Array.from({ length: d.parrafos }, (_, i) => t(k(d.id, `r${i + 1}`))) };
    if (idioma === "qu") p.hablado = vozQu([p.pregunta, ...p.respuesta].join(" "));
    else if (d.hablado) p.hablado = t(k(d.id, "hablado"));
    return p;
  });
}

export const PREGUNTAS: Pregunta[] = preguntas("es");

const ROTULOS = ["boton", "botonAria", "titulo", "cerrar", "verGuia", "sinGuia", "preguntas", "glosario", "buscar", "buscarEjemplo", "ninguna", "ejemplo"] as const;
export type RotulosAyuda = Record<(typeof ROTULOS)[number], string>;

/** Rótulos del panel de ayuda en un idioma. */
export function rotulosAyuda(idioma: Idioma): RotulosAyuda {
  const t = fnT(idioma);
  return Object.fromEntries(ROTULOS.map((r) => [r, t(`ayuda.ui.${r}`)])) as RotulosAyuda;
}

/** Rótulos en español (como antes). */
export const TEXTOS_AYUDA: RotulosAyuda = rotulosAyuda("es");
