/* Texto en quechua preparado para la voz. No hay voz quechua en los navegadores: se lee con la voz
   española, y las cifras y unidades se dicen en castellano (como se suele hacer al hablar quechua
   en el Callejón de Huaylas con horas, grados y kilómetros). Quita símbolos que la voz leería
   letra por letra. Función pura. */
import { limpiarParaVoz, numeroEnPalabras } from "../hablar";

const NUM = String.raw`(−|-)?(\d{1,3}(?:[  ]\d{3})*|\d+)(?:,(\d+))?`;

function numero(signo: string | undefined, entero: string, dec: string | undefined): string {
  const n = Number(entero.replace(/[  ]/g, ""));
  let s = numeroEnPalabras(n);
  if (dec) s += dec === "5" ? " y medio" : ` coma ${numeroEnPalabras(Number(dec))}`;
  return (signo ? "menos " : "") + s;
}

export function vozQu(s: string): string {
  const u = (re: string, nombre: string) => (x: string) =>
    x.replace(new RegExp(`${NUM}\\s*${re}`, "g"), (_m, sg, e, d) => `${numero(sg, e, d)} ${nombre}`);
  let r = s.replace(/[«»◎⟲▶]/g, "").replace(/\ba\. m\./g, "a eme").replace(/\bp\. m\./g, "pe eme").replace(/\s*=\s*/g, ", ");
  r = u("°C?", "grados")(r);
  r = u("km\\/h", "kilómetros por hora")(r);
  r = u("km\\b", "kilómetros")(r);
  r = u("MB", "megas")(r);
  r = u("%", "por ciento")(r);
  r = u("m(?=-|\\b)", "metros")(r);
  r = u("D\\b", "D")(r);
  r = r.replace(new RegExp(NUM, "g"), (_m, sg, e, d) => numero(sg, e, d));
  r = r.replace(/°C|°|%/g, "").replace(/km\/h/g, "kilómetros por hora").replace(/-(?=\w)/g, "");
  return limpiarParaVoz(r).replace(/\s+([.,;:])/g, "$1");
}
