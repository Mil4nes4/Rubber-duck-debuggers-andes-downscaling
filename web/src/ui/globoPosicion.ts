/* Posición de los globos sobre el mapa (funciones puras, se prueban en globoPosicion.test.ts).
   El globo es una tarjeta chica con una flecha que apunta a un punto del mapa ya proyectado a la
   pantalla. Se pone arriba del punto si cabe; si no, abajo; y se corre a los lados para no salirse
   de la zona libre (sin tapar el panel de la izquierda ni la barra de arriba). */

/** Rectángulo libre de la pantalla, en píxeles: [izquierda, arriba, derecha, abajo]. */
export interface Zona { x0: number; y0: number; x1: number; y1: number }

export interface Colocacion {
  /** Esquina superior izquierda de la tarjeta. */
  x: number; y: number;
  /** Lado de la tarjeta respecto del punto: «arriba» (flecha abajo) o «abajo» (flecha arriba). */
  lado: "arriba" | "abajo";
  /** Posición horizontal de la flecha dentro de la tarjeta (px desde su borde izquierdo). */
  flechaX: number;
  /** false si la flecha no llegaría al punto (el punto quedó fuera de la zona o detrás de la tarjeta). */
  flecha: boolean;
  /** true si el punto está dentro de la zona libre. */
  dentro: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Coloca una tarjeta de w × h junto al punto (ax, ay).
 * sep: distancia entre el punto y el borde de la tarjeta (el largo de la flecha).
 * borde: margen mínimo de la flecha a las esquinas redondeadas de la tarjeta.
 * ayAbajo: punto al que apunta la flecha si la tarjeta va abajo (p. ej. el pie de un pin alto,
 * para no tapar su etiqueta); por defecto, el mismo ay.
 */
export function colocarGlobo(ax: number, ay: number, w: number, h: number, z: Zona, sep = 14, borde = 18, ayAbajo = ay): Colocacion {
  const espacioArriba = ay - sep - z.y0, espacioAbajo = z.y1 - (ayAbajo + sep);
  // arriba si cabe; si no, abajo si cabe; si no cabe en ninguno, el lado con más espacio
  const lado: Colocacion["lado"] = espacioArriba >= h ? "arriba" : espacioAbajo >= h ? "abajo" : espacioArriba >= espacioAbajo ? "arriba" : "abajo";
  const py = lado === "arriba" ? ay : ayAbajo;
  const dentro = ax >= z.x0 && ax <= z.x1 && py >= z.y0 && py <= z.y1;
  let y = lado === "arriba" ? ay - sep - h : ayAbajo + sep;
  y = clamp(y, z.y0, Math.max(z.y0, z.y1 - h));
  // centrada sobre el punto y corrida para no salirse; si la zona es más angosta que la tarjeta, al borde izquierdo
  const x = z.x1 - z.x0 < w ? z.x0 : clamp(ax - w / 2, z.x0, z.x1 - w);
  const fx = ax - x, flechaX = clamp(fx, borde, Math.max(borde, w - borde));
  // la flecha solo se dibuja si de verdad apunta al punto: dentro de la zona, a su altura y sin taparlo
  const separada = lado === "arriba" ? y + h <= ay - 2 : y >= ayAbajo + 2;
  const flecha = dentro && Math.abs(fx - flechaX) < 0.5 && separada;
  return { x, y, lado, flechaX, flecha, dentro };
}

/** Modo «hoja inferior» (pantallas angostas, donde el panel va abajo): por debajo de este ancho. */
export const ANCHO_HOJA = 860;
export const esHoja = (ancho: number) => ancho <= ANCHO_HOJA;

/**
 * Hoja inferior compacta en el celular: se apoya justo encima del panel (sin taparlo) y nunca
 * sube más allá de la barra. Devuelve la distancia al borde inferior de la ventana y el alto máximo.
 */
export function colocarHoja(altoVentana: number, topePanel: number | null, abajoBarra: number, sep = 8, minimo = 96): { bottom: number; maxAlto: number } {
  // sin panel visible, la hoja va al pie de la pantalla
  const piso = topePanel != null && topePanel > abajoBarra ? topePanel : altoVentana - 12;
  const bottom = Math.max(12, altoVentana - piso + sep);
  const maxAlto = Math.max(minimo, altoVentana - bottom - abajoBarra - sep);
  return { bottom, maxAlto };
}
