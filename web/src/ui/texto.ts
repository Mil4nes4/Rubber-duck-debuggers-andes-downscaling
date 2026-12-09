/* Formatos de texto en español de Perú (coma decimal, espacio de miles, a. m./p. m.). */
import type { Modelo } from "../datos/modelo";
import { horaAP as horaAPI, type Idioma } from "../i18n/textos";

/** Número con coma decimal y signo menos tipográfico. */
export function fmt(x: number, d = 1): string {
  const s = Math.abs(x).toFixed(d).replace(".", ",");
  return (x < 0 && /[1-9]/.test(s) ? "−" : "") + s;
}

/** Entero con espacio de miles que no se parte al final de la línea (6 768). */
export function miles(n: number): string {
  n = Math.round(n);
  return n >= 1000 ? `${Math.floor(n / 1000)}\u00a0${String(n % 1000).padStart(3, "0")}` : `${n}`;
}

export function horaAPde(hl: number): string {
  return hl === 0 ? "12 a. m." : hl < 12 ? `${hl} a. m.` : hl === 12 ? "12 m." : `${hl - 12} p. m.`;
}

/** Hora con minutos en el mismo formato (2:30 p. m.); si los minutos son 0, igual que horaAPde. */
export function horaMinAPde(hl: number, min: number): string {
  if (!min) return horaAPde(hl);
  const h12 = hl % 12 === 0 ? 12 : hl % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${hl < 12 ? "a. m." : "p. m."}`;
}

/** Artículo de la hora: «las 5 a. m.», pero «la 1 p. m.». */
export const las = (hl: number) => (hl % 12 === 1 ? "la" : "las");
export const aLas = (hl: number) => `a ${las(hl)}`;

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Fecha y hora de Perú de un instante ISO: «8 dic., 2:30 p. m.» (corta) o «8 de diciembre de 2026, 2:30 p. m.». */
export function fechaHoraPeru(iso: string, largo = false): string {
  const t = new Date(iso);
  if (isNaN(t.getTime())) return iso;
  const p = new Date(t.getTime() - 5 * 3600e3); // Perú: UTC−5, sin horario de verano
  const dia = p.getUTCDate(), mes = MESES[p.getUTCMonth()], hora = horaMinAPde(p.getUTCHours(), p.getUTCMinutes());
  return largo ? `${dia} de ${mes} de ${p.getUTCFullYear()}, ${hora}` : `${dia} ${mes.slice(0, 3)}., ${hora}`;
}

/** Igual que fechaHoraPeru en español; en quechua, fecha con números (8/12) y la hora del catálogo
    («chisi 2:30 hora»), sin nombres de mes en español. */
export function fechaHoraPeruI(iso: string, idioma: Idioma, largo = false): string {
  if (idioma === "es") return fechaHoraPeru(iso, largo);
  const t = new Date(iso);
  if (isNaN(t.getTime())) return iso;
  const p = new Date(t.getTime() - 5 * 3600e3), min = p.getUTCMinutes();
  let hora = horaAPI(p.getUTCHours(), idioma);
  if (min) hora = hora.replace(/\d+/, (h) => `${h}:${String(min).padStart(2, "0")}`);
  return `${p.getUTCDate()}/${p.getUTCMonth() + 1}${largo ? `/${p.getUTCFullYear()}` : ""}, ${hora}`;
}

const DIAS = ["hoy", "mañana", "pasado mañana"];
export const diaNombre = (d: number) => DIAS[d] ?? `en ${d} días`;

/** Ayudas de hora atadas al eje de tiempo del pronóstico cargado. */
export function textosHora(M: Modelo) {
  const hl = (h: number) => M.horas[Math.max(0, Math.min(M.H - 1, h))].local;
  const dia = (h: number) => M.horas[Math.max(0, Math.min(M.H - 1, h))].dia;
  const horaAP = (h: number) => horaAPde(hl(h));
  // pronóstico de otro día: fechas («6 dic.») en vez de «hoy» o «mañana»
  const diaTxt = (h: number) => (M.desfase ? M.fechaDia(dia(h), "es") : diaNombre(dia(h)));
  const cuando = (h: number) => {
    const d = dia(h), l = hl(h), hl0 = hl(0);
    if (M.desfase) return `${diaTxt(h)} ${aLas(l)} ${horaAP(h)}`;
    if (d === 0) return `hoy ${aLas(l)} ${horaAP(h)}`;
    if (d === 1 && l <= 6 && hl0 >= 12) return `esta madrugada ${aLas(l)} ${horaAP(h)}`;
    return `${diaTxt(h)} ${aLas(l)} ${horaAP(h)}`;
  };
  /** Día y hora cortos para ejes y globos: «hoy 2 a. m.». */
  const etiqueta = (h: number) => `${diaTxt(h)} ${horaAP(h)}`;
  return { hl, dia, horaAP, diaTxt, cuando, etiqueta };
}

export const corto = (n: string) => n.replace(" (cumbre)", "");
