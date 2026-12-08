/* Texto pensado para oírse con la voz del navegador: números, grados y horas en palabras,
   sin símbolos (°C, km/h, a. m.) que la voz leería letra por letra. Funciones puras. */

const UNIDADES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez",
  "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte",
  "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

function menorQueMil(n: number): string {
  if (n === 100) return "cien";
  const c = Math.floor(n / 100), r = n % 100;
  let s = "";
  if (r < 30) s = r ? UNIDADES[r] : "";
  else s = DECENAS[Math.floor(r / 10)] + (r % 10 ? ` y ${UNIDADES[r % 10]}` : "");
  return [CENTENAS[c], s].filter(Boolean).join(" ");
}

/**
 * Entero en palabras (redondea; admite negativos y hasta 999 999).
 * `antesDeNombre` acorta «uno» a «un» («un grado», «veintiún grados»).
 */
export function numeroEnPalabras(x: number, antesDeNombre = false): string {
  let n = Math.round(x);
  if (Object.is(n, -0)) n = 0;
  if (n < 0) return `menos ${numeroEnPalabras(-n, antesDeNombre)}`;
  if (n === 0) return "cero";
  const miles = Math.floor(n / 1000), resto = n % 1000;
  const partes: string[] = [];
  if (miles) partes.push(miles === 1 ? "mil" : `${apocope(menorQueMil(miles))} mil`);
  if (resto) partes.push(menorQueMil(resto));
  const s = partes.join(" ");
  return antesDeNombre ? apocope(s) : s;
}

/** «uno» → «un» y «veintiuno» → «veintiún» al final (antes de un nombre). */
function apocope(s: string): string {
  return s.replace(/veintiuno$/, "veintiún").replace(/(^|\s)uno$/, "$1un");
}

/** Temperatura redondeada: «menos tres grados», «un grado», «cero grados». */
export function gradosHablados(t: number): string {
  let n = Math.round(t);
  if (Object.is(n, -0)) n = 0;
  return `${numeroEnPalabras(n, true)} ${Math.abs(n) === 1 ? "grado" : "grados"}`;
}

/** Velocidad del viento: «cuarenta y tres kilómetros por hora». */
export const kmhHablados = (v: number) => `${numeroEnPalabras(v, true)} ${Math.round(v) === 1 ? "kilómetro" : "kilómetros"} por hora`;

/** Altura: «cuatro mil setecientos treinta y cinco metros». */
export const metrosHablados = (m: number) => `${numeroEnPalabras(m, true)} metros`;

/** Porcentaje: «ochenta por ciento». */
export const porcientoHablado = (p: number) => `${numeroEnPalabras(p, true)} por ciento`;

const HORAS = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once"];

/** Parte del día como se dice en Perú. */
function parteDelDia(hl: number): string {
  if (hl === 0) return "de la noche";
  if (hl <= 4) return "de la madrugada";
  if (hl <= 11) return "de la mañana";
  if (hl === 12) return "del mediodía";
  if (hl <= 18) return "de la tarde";
  return "de la noche";
}

/** Hora local (0–23) con artículo: «las cinco de la mañana», «la una de la tarde», «las doce del mediodía». */
export function horaHablada(hl: number, conParte = true): string {
  const h = ((Math.round(hl) % 24) + 24) % 24, nombre = HORAS[h % 12];
  return `${h % 12 === 1 ? "la" : "las"} ${nombre}${conParte ? ` ${parteDelDia(h)}` : ""}`;
}

const DIAS = ["hoy", "mañana", "pasado mañana"];
/** Nombre del día relativo: «hoy», «mañana», «pasado mañana». */
export const diaHablado = (d: number) => DIAS[d] ?? `dentro de ${numeroEnPalabras(d)} días`;

/**
 * Día y hora para oírse: «hoy a las cinco de la mañana», «mañana a la una de la tarde».
 * `hl0` es la hora local de la primera hora del pronóstico (para decir «esta madrugada»).
 */
export function cuandoHablado(dia: number, hl: number, hl0: number): string {
  if (dia === 1 && hl <= 6 && hl0 >= 12) return `esta madrugada, a ${horaHablada(hl, false)}`;
  return `${diaHablado(dia)} a ${horaHablada(hl)}`;
}

/** Quita símbolos que la voz leería mal (flechas, guiones largos) y deja pausas naturales. */
export function limpiarParaVoz(s: string): string {
  return s.replace(/\s*→\s*/g, " a ").replace(/\s*[–—]\s*/g, " a ").replace(/\s*·\s*/g, ". ").replace(/\s+/g, " ").trim();
}
