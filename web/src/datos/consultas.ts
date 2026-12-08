/* Respuestas que muestran las vistas, calculadas a partir del modelo. Sin DOM ni WebGL. */
import type { Lugar, Modelo, Punto, PuntoRutaH, Semaforo, TipoHelada } from "./modelo";

export type Sentido = "ida" | "vuelta";

export const DESTINOS = ["Huascarán", "Alpamayo (cumbre)", "Laguna 69", "Lagunas de Llanganuco", "Laguna Churup", "Refugio Ishinca", "Glaciar Pastoruri"];

/** Pueblos con chacras: capitales y zonas agrícolas por debajo de 4 000 m. */
export function pueblos(M: Modelo): string[] {
  return M.lugares.filter((L) => /capital|zona_agricola/.test(L.t) && L.alt < 4000).map((L) => L.n).sort((a, b) => a.localeCompare(b, "es"));
}

export interface Chacra {
  L: Lugar;
  m: Punto & { h: number };
  otra: (Punto & { h: number }) | null;
  cat: "fuerte" | "helada" | "no";
  tipo: TipoHelada;
}

export function calcChacra(M: Modelo, pueblo: string, noche: number): Chacra {
  const L = M.lugar(pueblo), m = M.minimaNoche(L.f, L.c, noche);
  const otraN = M.noches.length > 1 ? 1 - Math.min(1, noche) : -1;
  const otra = otraN >= 0 ? M.minimaNoche(L.f, L.c, otraN) : null;
  return { L, m, otra, cat: m.T <= -3 ? "fuerte" : m.T <= 0 ? "helada" : "no", tipo: m.helada };
}

export interface HoraDestino { h: number; T: number; kmh: number; sens: number; sem: Semaforo; z: number }
export interface Ventana {
  L: Lugar;
  horas: HoraDestino[];
  mejor: { ini: number; fin: number } | null;
  /** Siguiente tramo verde de día más largo, distinto del mejor. */
  otra: { ini: number; fin: number } | null;
  menosDura: HoraDestino;
}

/** Horas locales en que se considera subir: 6 a. m. a 5 p. m. (hay luz y no se camina de noche). */
export const LUZ_INI = 6, LUZ_FIN = 16;
export const esDeDia = (local: number) => local >= LUZ_INI && local <= LUZ_FIN;

/**
 * Semáforo hora por hora en un destino, el tramo verde más largo y el siguiente.
 * La mejor ventana solo cuenta horas de luz: una ventana que cruza la noche no sirve para subir.
 */
export function ventana(M: Modelo, destino: string): Ventana {
  const L = M.lugar(destino), horas: HoraDestino[] = [], tramos: { ini: number; fin: number }[] = [];
  let act: Ventana["mejor"] = null;
  for (let h = 0; h < M.H; h++) {
    const d = { ...M.enDestino(L, h), h };
    horas.push(d);
    if (d.sem === "verde" && esDeDia(M.horas[h].local)) {
      if (!act) { act = { ini: h, fin: h }; tramos.push(act); } else act.fin = h;
    } else act = null;
  }
  // Orden estable: a igual duración queda primero el tramo más temprano.
  const largos = tramos.slice().sort((a, b) => (b.fin - b.ini) - (a.fin - a.ini));
  const menosDura = horas.reduce((a, b) => (b.sens > a.sens ? b : a), horas[0]);
  return { L, horas, mejor: largos[0] ?? null, otra: largos[1] ?? null, menosDura };
}

/** Ruta en el sentido elegido, con km desde la salida. */
export function rutaH(M: Modelo, h: number, sentido: Sentido): PuntoRutaH[] {
  const r = M.hieloRuta(h);
  if (sentido === "ida") return r;
  const tot = r[r.length - 1].km;
  return r.slice().reverse().map((p) => ({ ...p, km: tot - p.km }));
}

/** Un registro por tramo con riesgo medio o alto (se queda con el peor). */
export function tramosRiesgo(r: PuntoRutaH[]): PuntoRutaH[] {
  const vistos = new Map<string, PuntoRutaH>(), out: PuntoRutaH[] = [];
  for (const p of r) {
    if (p.riesgo === "bajo" || p.tramo.indexOf("→") <= 0) continue;
    const v = vistos.get(p.tramo);
    if (!v) { const q = { ...p }; vistos.set(p.tramo, q); out.push(q); }
    else if (p.riesgo === "alto") v.riesgo = "alto";
  }
  return out;
}

/** Primera hora (dentro de 20 h) en que la ruta ya no tiene hielo probable alto. */
export function mejorSalida(M: Modelo, h: number, sentido: Sentido): number | null {
  if (!rutaH(M, h, sentido).some((p) => p.riesgo === "alto")) return null;
  for (let k = h + 1; k < Math.min(M.H, h + 20); k++) if (!rutaH(M, k, sentido).some((p) => p.riesgo === "alto")) return k;
  return null;
}

/** Hora de madrugada (5 a. m. local) más próxima, para el resumen de carretera. */
export function horaMadrugada(M: Modelo): number {
  const i = M.horas.findIndex((x) => x.local === 5);
  return i >= 0 ? i : 0;
}
