/* Lógica de la guía sin React: qué guías ya se vieron (localStorage), qué pasos mostrar y
   dónde poner el globo. Funciones puras o con el almacenamiento inyectado, para probarlas. */
import type { PasoGuia, VistaGuia } from "./pasos";

/** Lo mínimo de Storage que se usa (así las pruebas pasan un objeto simple). */
export interface Almacen {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

const PREFIJO = "cordillera3km.guia.";
export const claveGuia = (v: VistaGuia) => `${PREFIJO}${v}`;
export const CLAVE_COMUNES = `${PREFIJO}comunes`;

/** El localStorage del navegador, o null si no hay (modo privado estricto, pruebas). */
export function almacenNavegador(): Almacen | null {
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
}

/** ¿Ya se mostró la guía de esta vista? Sin almacenamiento se responde «no». */
export function guiaVista(v: VistaGuia, a: Almacen | null): boolean {
  try { return a?.getItem(claveGuia(v)) === "1"; } catch { return false; }
}

/** Marca la guía de la vista como vista (se hace al empezar, para no repetirla aunque se salte). */
export function marcarGuiaVista(v: VistaGuia, a: Almacen | null): void {
  try { a?.setItem(claveGuia(v), "1"); } catch { /* sin almacenamiento: se volverá a mostrar */ }
}

/** Identificadores de los pasos comunes ya mostrados en alguna vista. */
export function comunesVistos(a: Almacen | null): Set<string> {
  try {
    const x = JSON.parse(a?.getItem(CLAVE_COMUNES) ?? "[]");
    return new Set(Array.isArray(x) ? x.filter((s): s is string => typeof s === "string") : []);
  } catch { return new Set(); }
}

export function marcarComunVisto(id: string, a: Almacen | null): void {
  const s = comunesVistos(a);
  if (s.has(id)) return;
  s.add(id);
  try { a?.setItem(CLAVE_COMUNES, JSON.stringify([...s])); } catch { /* sin almacenamiento */ }
}

/**
 * Pasos de una guía. En la guía automática se quitan los comunes que ya se vieron en otra
 * vista; si la persona la pide desde «Ayuda», van todos.
 */
export function pasosDeGuia(pasos: PasoGuia[], completa: boolean, vistos: Set<string>): PasoGuia[] {
  return completa ? pasos.slice() : pasos.filter((p) => !p.comun || !vistos.has(p.id));
}

/**
 * Siguiente paso que se puede mostrar desde `desde` en la dirección `dir` (+1 o −1), saltando
 * los que no tienen elemento visible (salvo los que van al centro). −1 si no queda ninguno.
 */
export function siguienteMostrable(pasos: PasoGuia[], desde: number, dir: 1 | -1, visible: (p: PasoGuia) => boolean): number {
  for (let i = desde; i >= 0 && i < pasos.length; i += dir) {
    if (pasos[i].centrarSiFalta || visible(pasos[i])) return i;
  }
  return -1;
}

/** Cuántos pasos se mostrarían y en qué lugar va el actual (para «Paso 2 de 5»). */
export function contarMostrables(pasos: PasoGuia[], actual: number, visible: (p: PasoGuia) => boolean): { n: number; total: number } {
  let n = 0, total = 0;
  pasos.forEach((p, i) => {
    if (!p.centrarSiFalta && !visible(p)) return;
    total++;
    if (i <= actual) n = total;
  });
  return { n, total };
}

export interface Caja { x: number; y: number; w: number; h: number }

/** Rectángulo que abarca a todos; null si la lista está vacía. */
export function unirCajas(cs: Caja[]): Caja | null {
  if (!cs.length) return null;
  const x0 = Math.min(...cs.map((c) => c.x)), y0 = Math.min(...cs.map((c) => c.y));
  const x1 = Math.max(...cs.map((c) => c.x + c.w)), y1 = Math.max(...cs.map((c) => c.y + c.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Recorta la caja a la pantalla (un elemento alto puede salirse por arriba o por abajo). */
export function recortar(c: Caja, ancho: number, alto: number): Caja {
  const x0 = Math.max(0, c.x), y0 = Math.max(0, c.y), x1 = Math.min(ancho, c.x + c.w), y1 = Math.min(alto, c.y + c.h);
  return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
}

export type Lado = "abajo" | "arriba" | "dentro" | "centro";

/**
 * Posición del globo junto al elemento resaltado: debajo si cabe, si no encima; si no cabe
 * en ninguno de los dos (elemento muy alto), dentro del elemento, pegado abajo. Siempre
 * dentro de la pantalla con un margen. Sin elemento, al centro.
 */
export function colocarGlobo(obj: Caja | null, globo: { w: number; h: number }, pantalla: { w: number; h: number }, margen = 12, sep = 12): { x: number; y: number; lado: Lado } {
  const limX = (x: number) => Math.max(margen, Math.min(pantalla.w - globo.w - margen, x));
  const limY = (y: number) => Math.max(margen, Math.min(pantalla.h - globo.h - margen, y));
  if (!obj) return { x: limX((pantalla.w - globo.w) / 2), y: limY((pantalla.h - globo.h) / 2), lado: "centro" };
  const x = limX(obj.x + obj.w / 2 - globo.w / 2);
  const abajo = obj.y + obj.h + sep, arriba = obj.y - sep - globo.h;
  if (abajo + globo.h <= pantalla.h - margen) return { x, y: abajo, lado: "abajo" };
  if (arriba >= margen) return { x, y: arriba, lado: "arriba" };
  // elemento muy alto: el globo va pegado al borde de la pantalla con más espacio libre (tapa lo menos posible)
  const libreArriba = obj.y - margen, libreAbajo = pantalla.h - (obj.y + obj.h) - margen;
  if (Math.max(libreArriba, libreAbajo) >= globo.h * 0.4) {
    return libreAbajo >= libreArriba ? { x, y: limY(pantalla.h - globo.h - margen), lado: "dentro" } : { x, y: limY(margen), lado: "dentro" };
  }
  return { x, y: limY(obj.y + obj.h - globo.h - sep), lado: "dentro" };
}

/** «Paso {n} de {total}» con los números puestos. */
export function rellenar(plantilla: string, datos: Record<string, string | number>): string {
  return plantilla.replace(/\{(\w+)\}/g, (m, k: string) => (k in datos ? String(datos[k]) : m));
}

/** Texto que lee la voz en un paso. */
export function habladoDe(p: PasoGuia, centrado: boolean): string {
  if (centrado && p.textoCentro) return p.habladoCentro ?? `${p.titulo}. ${p.textoCentro}`;
  return p.hablado ?? `${p.titulo}. ${p.texto}`;
}
