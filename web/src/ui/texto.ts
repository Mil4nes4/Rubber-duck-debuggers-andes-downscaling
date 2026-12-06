/* Formatos de texto en español de Perú (coma decimal, espacio de miles, a. m./p. m.). */
import type { Modelo } from "../datos/modelo";

/** Número con coma decimal y signo menos tipográfico. */
export function fmt(x: number, d = 1): string {
  const s = Math.abs(x).toFixed(d).replace(".", ",");
  return (x < 0 && /[1-9]/.test(s) ? "−" : "") + s;
}

/** Entero con espacio fino de miles (6 768). */
export function miles(n: number): string {
  n = Math.round(n);
  return n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, "0")}` : `${n}`;
}

export function horaAPde(hl: number): string {
  return hl === 0 ? "12 a. m." : hl < 12 ? `${hl} a. m.` : hl === 12 ? "12 m." : `${hl - 12} p. m.`;
}

const DIAS = ["hoy", "mañana", "pasado mañana"];
export const diaNombre = (d: number) => DIAS[d] ?? `en ${d} días`;

/** Ayudas de hora atadas al eje de tiempo del pronóstico cargado. */
export function textosHora(M: Modelo) {
  const hl = (h: number) => M.horas[Math.max(0, Math.min(M.H - 1, h))].local;
  const dia = (h: number) => M.horas[Math.max(0, Math.min(M.H - 1, h))].dia;
  const horaAP = (h: number) => horaAPde(hl(h));
  const diaTxt = (h: number) => diaNombre(dia(h));
  const cuando = (h: number) => {
    const d = dia(h), l = hl(h), hl0 = hl(0);
    if (d === 0) return `hoy a las ${horaAP(h)}`;
    if (d === 1 && l <= 6 && hl0 >= 12) return `esta madrugada a las ${horaAP(h)}`;
    return `${diaTxt(h)} a las ${horaAP(h)}`;
  };
  const etiqueta = (h: number) => `${diaTxt(h)} ${String(hl(h)).padStart(2, "0")}:00`;
  return { hl, dia, horaAP, diaTxt, cuando, etiqueta };
}

export const corto = (n: string) => n.replace(" (cumbre)", "");
