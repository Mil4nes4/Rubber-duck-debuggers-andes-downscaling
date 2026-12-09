/* A qué pantalla lleva cada hash de la dirección. Funciones puras (sin DOM) para poder probarlas.
   Pantallas: «idioma» (español | quechua), «paneles» (los cuatro usuarios) y «pagina» (la portada
   3D en #inicio y las vistas #chacra, #subir, #viajar, #distrito y #como). */
import type { Idioma } from "./i18n/textos";

export type Pantalla = "idioma" | "paneles" | "pagina";
/** Vistas con hash propio (las mismas de VISTAS en estado.ts; lo comprueba destino.test.ts). */
export const VISTAS_HASH = ["chacra", "subir", "viajar", "distrito", "como"] as const;
export type Destino = "idioma" | "elegir" | "inicio" | (typeof VISTAS_HASH)[number];

/** Clave de localStorage donde se guarda el idioma elegido. */
export const CLAVE_IDIOMA = "cordillera3km.idioma";

/** Idioma guardado válido, o null si no hay o no se reconoce. */
export function leerIdioma(valor: string | null | undefined): Idioma | null {
  return valor === "es" || valor === "qu" ? valor : null;
}

/** Destino que corresponde a un hash. Un enlace directo (#subir, #inicio…) entra sin pasar por
    idioma ni paneles. Sin hash (o con uno desconocido): la pantalla de idioma la primera vez, y los
    paneles si la persona ya eligió idioma en una visita anterior. Con `rapido` (?rapido en la
    dirección, para pruebas y capturas) va directo a la portada 3D. */
export function destinoDeHash(hash: string, idiomaGuardado: Idioma | null, rapido = false): Destino {
  const h = hash.replace(/^#/, "");
  // #elegir es la pantalla que sigue al idioma: la primera vez (sin idioma guardado) se pasa antes por el idioma
  if (h === "elegir" && !idiomaGuardado && !rapido) return "idioma";
  if (h === "idioma" || h === "elegir" || h === "inicio" || (VISTAS_HASH as readonly string[]).includes(h)) return h as Destino;
  if (rapido) return "inicio";
  return idiomaGuardado ? "elegir" : "idioma";
}

export function pantallaDe(d: Destino): Pantalla {
  return d === "idioma" ? "idioma" : d === "elegir" ? "paneles" : "pagina";
}
