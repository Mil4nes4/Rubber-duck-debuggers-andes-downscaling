/** Puntos de anclaje de la hoja del panel en el celular (posición del borde de arriba). Funciones puras. */

export type Ancla = "alta" | "media" | "baja";

/** Orden de arriba hacia abajo: alta (y menor) → baja (y mayor). */
export const ORDEN_ANCLAS: readonly Ancla[] = ["alta", "media", "baja"];

/** Velocidad a partir de la cual un movimiento cuenta como «rápido» (px por milisegundo). */
export const VELOCIDAD_RAPIDA = 0.4;

/** Posiciones en px del borde de arriba de la hoja (y crece hacia abajo). */
export type Posiciones = Record<Ancla, number>;

/** Anclaje más cercano a la posición y. */
export function anclaMasCercana(y: number, pos: Posiciones): Ancla {
  let mejor: Ancla = ORDEN_ANCLAS[0];
  for (const a of ORDEN_ANCLAS) if (Math.abs(pos[a] - y) < Math.abs(pos[mejor] - y)) mejor = a;
  return mejor;
}

/**
 * Anclaje al soltar. Con poca velocidad va al más cercano. Con un movimiento rápido
 * pasa al siguiente punto en la dirección del gesto (el primero que queda más allá de y),
 * y si no hay ninguno, se queda en el más cercano.
 * @param v velocidad del dedo en px/ms (positiva = hacia abajo)
 */
export function anclaAl(y: number, v: number, pos: Posiciones): Ancla {
  const cercana = anclaMasCercana(y, pos);
  if (Math.abs(v) < VELOCIDAD_RAPIDA) return cercana;
  const mas = ORDEN_ANCLAS.filter((a) => (v > 0 ? pos[a] > y : pos[a] < y));
  if (!mas.length) return cercana;
  // hacia abajo: el primero (menor y) más allá de y; hacia arriba: el último (mayor y) antes de y
  return v > 0
    ? mas.reduce((p, a) => (pos[a] < pos[p] ? a : p))
    : mas.reduce((p, a) => (pos[a] > pos[p] ? a : p));
}

/** Anclaje un paso más arriba (−1) o más abajo (+1), sin salirse de la lista. */
export function anclaPaso(actual: Ancla, paso: -1 | 1): Ancla {
  const i = ORDEN_ANCLAS.indexOf(actual);
  return ORDEN_ANCLAS[Math.min(ORDEN_ANCLAS.length - 1, Math.max(0, i + paso))];
}

/** Toque simple: baja → media → alta → baja (así los tres puntos se alcanzan sin arrastrar). */
export function anclaAlTocar(actual: Ancla): Ancla {
  return actual === "baja" ? "media" : actual === "media" ? "alta" : "baja";
}
