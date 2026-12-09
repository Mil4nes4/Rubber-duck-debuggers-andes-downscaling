/* Cómo usa la interfaz el catálogo de textos: el idioma sale del estado (useEstado → idioma) y
   cada texto visible se pide con su clave. En español, los textos son exactamente los de antes. */
import { useMemo } from "react";
import type { Modelo } from "../datos/modelo";
import { tienda, useEstado } from "../estado";
import { textosHora } from "../ui/texto";
import { nocheNombre, t as traducir, textosHoraIdioma, type Clave, type Idioma, type Params } from "./textos";

/** Función de textos atada a un idioma. */
export type FnT = (clave: Clave, p?: Params) => string;

/** Idioma elegido (re-renderiza el componente al cambiarlo). */
export const useIdioma = (): Idioma => useEstado((e) => e.idioma);

/** `const { t, idioma } = useT();` y luego `t("clave", { x: 1 })`. */
export function useT(): { t: FnT; idioma: Idioma } {
  const idioma = useIdioma();
  return useMemo(() => ({ idioma, t: (c: Clave, p?: Params) => traducir(c, idioma, p) }), [idioma]);
}

/** Fuera de React (escena, consultas): idioma del estado en este momento. */
export const idiomaActual = (): Idioma => tienda.get().idioma;
/** Texto en el idioma actual (fuera de React). */
export const ta: FnT = (c, p) => traducir(c, idiomaActual(), p);
/** Función de textos para un idioma dado. */
export const fnT = (idioma: Idioma): FnT => (c, p) => traducir(c, idioma, p);

/** Nombre de una noche del modelo. En español, el mismo texto del modelo («Esta noche»…);
    en quechua, el del catálogo según su índice (clave + 1, como en datos/modelo.ts). */
export function nocheDe(n: { etiqueta: string; corta: string; clave?: number; fecha?: Record<Idioma, { etiqueta: string; corta: string }> } | undefined, idioma: Idioma, corta = false, respaldo = ""): string {
  if (!n) return respaldo;
  // pronóstico de otro día: la noche con su fecha en el idioma pedido
  if (n.fecha) return corta ? n.fecha[idioma].corta : n.fecha[idioma].etiqueta;
  if (idioma === "es" || n.clave === undefined) return corta ? n.corta : n.etiqueta;
  return nocheNombre(n.clave + 1, idioma, corta);
}

const cacheHoras = new WeakMap<Modelo, Partial<Record<Idioma, ReturnType<typeof textosHora>>>>();
/** Ayudas de hora del modelo en un idioma (en español, las mismas de ui/texto.ts). */
export function horasDe(M: Modelo, idioma: Idioma): ReturnType<typeof textosHora> {
  let c = cacheHoras.get(M);
  if (!c) cacheHoras.set(M, (c = {}));
  return (c[idioma] ??= idioma === "es" ? textosHora(M) : textosHoraIdioma(M.horas, idioma, M.desfase ? (d) => M.fechaDia(d, idioma) : undefined));
}
