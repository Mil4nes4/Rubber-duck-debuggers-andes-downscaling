import type { PronosticoCrudo } from "./cargar";
import type { Campo } from "./formato";
import { horaLocalDe } from "./modelo";

/* Escenario de demostración (solo con ?escenario=helada en la dirección; la app normal lo ignora).
   Parte del pronóstico real y lo modifica a propósito para mostrar cómo se ve una noche con helada:
   enfría la noche (más en altura), humedece la madrugada y sube el viento de la tarde en las cumbres.
   Son datos SIMULADOS: la barra lo dice siempre (ui/AvisoEscenario.tsx) y el sello también. */

export type Escenario = "helada";

/** Lee el escenario de la dirección; null si no hay (lo normal). */
export function escenarioDeUrl(busqueda: string = typeof location !== "undefined" ? location.search : ""): Escenario | null {
  return new URLSearchParams(busqueda).get("escenario") === "helada" ? "helada" : null;
}

/** Cuánto pesa la noche a cada hora local (0 de día, 1 de madrugada). */
export function pesoNoche(local: number): number {
  const P: Record<number, number> = { 18: 0.1, 19: 0.25, 20: 0.4, 21: 0.55, 22: 0.65, 23: 0.75, 0: 0.85, 1: 0.9, 2: 0.95, 3: 1, 4: 1, 5: 1, 6: 0.9, 7: 0.6, 8: 0.3, 9: 0.1 };
  return P[local] ?? 0;
}

/** Factor del viento por hora local en las cumbres: calma de madrugada y mañana, fuerte por la tarde. */
export function factorViento(local: number): number {
  if (local >= 4 && local <= 10) return 0.5;
  if (local >= 12 && local <= 19) return 3;
  return 1.5;
}

/** Mínima de madrugada del escenario según la altura: unos −2 °C a 2 500 m, −5 °C a 3 500 m; más
    templado hacia el fondo del valle (por debajo de 2 500 m sube 6 °C por cada 1 000 m). */
export function minimaEscenario(z: number): number {
  return z >= 2500 ? -1.8 - 2 * (z - 2500) / 1000 : -1.8 + 6 * (2500 - z) / 1000;
}
/** Manchas suaves (unos ±2 °C) para que no todos los distritos queden igual. */
export function manchaEscenario(i: number, cols: number): number {
  const f = Math.floor(i / cols), c = i % cols;
  return 2 * Math.sin(f * 0.23 + 5.4) * Math.cos(c * 0.31 - 0.3);
}
/** Parte del pronóstico real que se conserva de madrugada (así el mapa mantiene sus diferencias). */
const CONSERVA = 0.1;

function ajustar(c: Campo, peso: number, viento: number, altura: (i: number) => number, mancha: (i: number) => number) {
  for (let i = 0; i < c.T.length; i++) {
    const z = altura(i);
    if (peso > 0) {
      const base = minimaEscenario(z) + mancha(i);
      const meta = base + CONSERVA * (c.T[i] - base);
      if (meta < c.T[i]) c.T[i] += peso * (meta - c.T[i]);
      c.RH[i] = Math.min(98, Math.max(c.RH[i], c.RH[i] + peso * 30, 70 * peso));
    }
    if (z >= 4000 && viento !== 1) { c.U[i] *= viento; c.V[i] *= viento; }
  }
}

/** Devuelve una copia del pronóstico con el escenario aplicado (el original no cambia). */
export function aplicarEscenario(p: PronosticoCrudo, dem: ArrayLike<number>): PronosticoCrudo {
  const copia = (c: Campo): Campo => ({ T: Float32Array.from(c.T), RH: Float32Array.from(c.RH), U: Float32Array.from(c.U), V: Float32Array.from(c.V) });
  const fino = p.fino.map(copia), gfs = p.gfs.map(copia);
  p.meta.horas_utc.forEach((u, h) => {
    const local = horaLocalDe(u), peso = pesoNoche(local), viento = factorViento(local);
    ajustar(fino[h], peso, viento, (i) => dem[i], (i) => manchaEscenario(i, p.meta.grilla.cols));
    // el GFS de 27 km no trae altura por celda: se enfría como a 3 500 m y sin cambiar el viento
    ajustar(gfs[h], peso, 1, () => 3500, () => 0);
  });
  return { ...p, fino, gfs, meta: { ...p.meta, ejemplo: true, escenario: "helada" }, desdeCache: false };
}
