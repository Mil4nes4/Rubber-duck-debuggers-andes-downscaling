/* Modelo de datos de la página: envuelve el pronóstico (fino 3 km + GFS 27 km por hora) y
   calcula lo que muestran las vistas (heladas por noche, semáforo de montaña, hielo en la ruta,
   prioridad por distrito). Las reglas viven en funciones puras para poder probarlas. */
import type { PronosticoCrudo } from "./cargar";
import type { Campo, Celdas } from "./formato";
import { t as tr, type Idioma } from "../i18n/textos";
import { LUGARES, type LugarBase } from "./lugares";

export const ZONA_PERU = -5; // UTC-5, sin horario de verano
export const LAPSO = 6.5; // °C menos por cada 1 000 m (atmósfera estándar)
export const ZONA_AGRICOLA_M = 4300; // por debajo: zona agrícola y poblada

export type Semaforo = "verde" | "ambar" | "rojo";
export type Riesgo = "bajo" | "medio" | "alto";
export type TipoHelada = "blanca" | "negra" | null;

export interface Lugar extends LugarBase {
  f: number; // fila de la celda (0 = sur)
  c: number; // columna (0 = oeste)
}

export interface Punto {
  T: number;
  RH: number;
  U: number;
  V: number;
  kmh: number;
  z: number;
  sens: number;
  helada: TipoHelada;
}

export interface Noche {
  clave: number; // día local en que empieza la noche, relativo al día de la primera hora
  horas: number[]; // índices de hora del pronóstico
  etiqueta: string; // «Esta noche», «Mañana en la noche»…
  corta: string; // para los botones
  /** Si el pronóstico no es de hoy: nombre con fecha en cada idioma («La noche del 6 de diciembre»). */
  fecha?: Record<Idioma, { etiqueta: string; corta: string }>;
}

export interface CampoHora extends Campo {
  sem: Uint8Array; // 0 verde, 1 ámbar, 2 rojo
}

/* ---------------- reglas (funciones puras) ---------------- */

/** Sensación térmica (fórmula de enfriamiento por viento; solo con frío y viento). */
export function sensacion(t: number, kmh: number): number {
  if (t > 10 || kmh < 4.8) return t;
  const p = Math.pow(kmh, 0.16);
  return 13.12 + 0.6215 * t - 11.37 * p + 0.3965 * t * p;
}

/** Semáforo de montaña por sensación térmica y viento. */
export function semaforo(sens: number, kmh: number): Semaforo {
  if (sens < -10 || kmh >= 43) return "rojo";
  if (sens < -5 || kmh >= 29) return "ambar";
  return "verde";
}

/** Helada blanca (con escarcha, aire húmedo) o negra (aire seco). */
export function tipoHelada(t: number, rh: number): TipoHelada {
  if (t > 0) return null;
  return rh >= 80 ? "blanca" : "negra";
}

/** Riesgo de hielo en la vía. */
export function riesgoHielo(t: number, rh: number): Riesgo {
  return t <= -1 && rh > 60 ? "alto" : t <= 1.5 && rh > 55 ? "medio" : "bajo";
}

/** Prioridad de un distrito según la parte de su zona agrícola que hiela y la mínima. */
export function prioridad(pct: number, tmin: number): "Alta" | "Media" | "Baja" {
  return pct >= 0.7 && tmin <= -3.5 ? "Alta" : pct >= 0.3 || tmin <= -3 ? "Media" : "Baja";
}

function utc(h: string): number {
  return Date.UTC(+h.slice(0, 4), +h.slice(4, 6) - 1, +h.slice(6, 8), +h.slice(8, 10));
}

/** Hora local de Perú (0–23) de una hora 'YYYYMMDDHH' UTC. */
export function horaLocalDe(hUtc: string): number {
  return (((+hUtc.slice(8, 10) + ZONA_PERU) % 24) + 24) % 24;
}

/** Día local (número de días desde 1970) de una hora UTC. */
export function diaLocalDe(hUtc: string): number {
  return Math.floor((utc(hUtc) + ZONA_PERU * 3600e3) / 86400e3);
}

/** Primera hora local de la noche (ver calcularNoches). */
export const INICIO_NOCHE = 21;

const NOMBRE_NOCHE = ["Esta madrugada", "Esta noche", "Mañana en la noche", "Pasado mañana en la noche"];
const CORTA_NOCHE = ["Madrugada", "Esta noche", "Mañana", "Pasado mañana"];

/**
 * Noches del pronóstico: de 9 p. m. a 7 a. m. hora local. Empieza a las 9 p. m. y no a las 6 p. m.
 * porque el WRF de entrenamiento se reinicia cada día a las 00 UTC (7 p. m. en Perú) y el modelo
 * aprendió ese salto: entre las 6 y las 8 p. m. hay caídas aisladas de hasta 8 °C que no son frío real. Solo cuentan las que incluyen
 * al menos tres horas entre las 2 y las 6 a. m., que es cuando suele darse la mínima.
 */
export function calcularNoches(horasUtc: string[], maximo = 2): Noche[] {
  if (!horasUtc.length) return [];
  const d0 = diaLocalDe(horasUtc[0]);
  const grupos = new Map<number, number[]>();
  horasUtc.forEach((h, i) => {
    const hl = horaLocalDe(h);
    const d = diaLocalDe(h) - d0;
    const clave = hl >= INICIO_NOCHE ? d : hl <= 7 ? d - 1 : null;
    if (clave == null) return;
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave)!.push(i);
  });
  const out: Noche[] = [];
  [...grupos.keys()].sort((a, b) => a - b).forEach((clave) => {
    const horas = grupos.get(clave)!;
    const madrugada = horas.filter((i) => {
      const hl = horaLocalDe(horasUtc[i]);
      return hl >= 2 && hl <= 6;
    }).length;
    if (madrugada < 3 || out.length >= maximo) return;
    const k = Math.min(NOMBRE_NOCHE.length - 1, clave + 1);
    out.push({ clave, horas, etiqueta: NOMBRE_NOCHE[Math.max(0, k)], corta: CORTA_NOCHE[Math.max(0, k)] });
  });
  return out;
}

/** Días entre hoy (Perú) y el día local de la primera hora del pronóstico (0 = el pronóstico es de hoy). */
export function desfaseDias(horasUtc: string[], ahora = Date.now()): number {
  if (!horasUtc.length) return 0;
  return Math.floor((ahora + ZONA_PERU * 3600e3) / 86400e3) - diaLocalDe(horasUtc[0]);
}

/** True si la hora actual cae dentro del pronóstico (con una hora de margen a cada lado). */
export function ahoraEnRango(horasUtc: string[], ahora = Date.now()): boolean {
  if (!horasUtc.length) return false;
  return ahora >= utc(horasUtc[0]) - 3600e3 && ahora <= utc(horasUtc[horasUtc.length - 1]) + 3600e3;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Fecha del día local d (relativo a la primera hora): es «6 dic.» o «6 de diciembre»; qu «6/12». */
export function fechaDiaLocal(horasUtc: string[], d: number, idioma: Idioma, largo = false): string {
  if (!horasUtc.length) return "";
  const f = new Date((diaLocalDe(horasUtc[0]) + d) * 86400e3), dia = f.getUTCDate(), mes = f.getUTCMonth();
  if (idioma === "qu") return `${dia}/${mes + 1}`;
  return largo ? `${dia} de ${MESES[mes]}` : `${dia} ${MESES[mes].slice(0, 3)}.`;
}

/**
 * Fecha de una noche que empieza el día local d y termina en la madrugada del siguiente:
 * es «11 al 12 de julio» (o «31 de julio al 1 de agosto»), corta «11–12 jul.»; qu «11–12/7» (o «31/7–1/8»).
 * `anio` agrega el año del día en que termina la noche («… de 2025»; qu «…/2025»).
 */
export function fechaNoche(horasUtc: string[], d: number, idioma: Idioma, forma: "larga" | "corta" = "larga", anio = false): string {
  if (!horasUtc.length) return "";
  const a = new Date((diaLocalDe(horasUtc[0]) + d) * 86400e3), b = new Date(a.getTime() + 86400e3);
  const da = a.getUTCDate(), db = b.getUTCDate(), ma = a.getUTCMonth(), mb = b.getUTCMonth(), y = b.getUTCFullYear();
  if (idioma === "qu") return `${ma === mb ? `${da}` : `${da}/${ma + 1}`}–${db}/${mb + 1}${anio ? `/${y}` : ""}`;
  if (forma === "corta") return `${da}${ma === mb ? "" : ` ${MESES[ma].slice(0, 3)}.`}–${db} ${MESES[mb].slice(0, 3)}.`;
  return `${da}${ma === mb ? "" : ` de ${MESES[ma]}`} al ${db} de ${MESES[mb]}${anio ? ` de ${y}` : ""}`;
}

/** Nombre con fecha de una noche (clave = día local en que empieza), en cada idioma:
    «La noche del 11 al 12 de julio» / «11–12 jul.». */
export function nocheConFecha(horasUtc: string[], clave: number): Record<Idioma, { etiqueta: string; corta: string }> {
  const de = (i: Idioma) => ({ etiqueta: tr("v.caso.noche", i, { fecha: fechaNoche(horasUtc, clave, i) }), corta: fechaNoche(horasUtc, clave, i, "corta") });
  return { es: de("es"), qu: de("qu") };
}

/**
 * Altura de la isoterma de 0 °C: recta de temperatura contra altura ajustada con las celdas
 * de montaña (2 500–5 500 m). Devuelve metros, acotados al rango del relieve.
 */
export function isoceroRegresion(T: ArrayLike<number>, dem: ArrayLike<number>, zMin = 2500, zMax = 5500): number {
  let n = 0, sz = 0, st = 0, szz = 0, szt = 0;
  for (let i = 0; i < T.length; i++) {
    const z = dem[i];
    if (z < zMin || z > zMax) continue;
    n++; sz += z; st += T[i]; szz += z * z; szt += z * T[i];
  }
  if (n < 10) return 4500;
  const b = (n * szt - sz * st) / (n * szz - sz * sz);
  const a = (st - b * sz) / n;
  if (!(b < -1e-4)) return a > 0 ? 6800 : 2000; // sin gradiente útil
  return Math.min(6800, Math.max(2000, -a / b));
}

/* ---------------- ruta Carhuaz → Punta Olímpica → Chacas ---------------- */
interface Hito { n: string; f: number; c: number }
const HITOS: Hito[] = [
  { n: "Carhuaz", f: 36, c: 14 }, { n: "Shilla", f: 38, c: 15 },
  { n: "Ulta (quebrada)", f: 40, c: 17 }, { n: "Curvas de Ulta", f: 41, c: 18 },
  { n: "Túnel Punta Olímpica", f: 42, c: 19 }, { n: "Bajada a Pompey", f: 42, c: 21 },
  { n: "Chacas", f: 41, c: 24 },
];
export const TUNEL_M = 4735;

export interface PuntoRuta {
  ff: number; cc: number; f: number; c: number; z: number; km: number; tramo: string; hito: string | null;
}
export interface PuntoRutaH extends PuntoRuta { T: number; RH: number; riesgo: Riesgo }

const SECTORES = ["Huaraz", "Carhuaz", "Marcará", "Mancos", "Yungay", "Caraz", "Recuay", "Cátac", "Aija",
  "Chacas", "Yanama", "Huari", "Chiquián", "Piscobamba"];
/** Provincia de cada capital de la lista (para no confundirla con un distrito homónimo). */
const PROVINCIA_DE: Record<string, string> = {
  Huaraz: "Huaraz", Carhuaz: "Carhuaz", Marcará: "Carhuaz", Mancos: "Yungay", Yungay: "Yungay", Caraz: "Huaylas", Recuay: "Recuay",
  Cátac: "Recuay", Aija: "Aija", Chacas: "Asunción", Yanama: "Yungay", Huari: "Huari", Chiquián: "Bolognesi", Piscobamba: "Mariscal Luzuriaga",
};
/** Provincias del Callejón de Huaylas: de ellas se muestran también los distritos sin capital en la lista. */
export const PROVINCIAS_CALLEJON = ["Huaraz", "Carhuaz", "Yungay", "Huaylas", "Recuay"];
/** Menos celdas agrícolas que esto dentro del distrito: «pocos datos» (no se calcula prioridad). */
export const MIN_CELDAS_DISTRITO = 3;

/** Límite oficial de un distrito ya cruzado con la grilla (public/terreno/distritos_celdas.json). */
export interface DistritoCeldas {
  ubigeo: string; distrito: string; provincia: string;
  /** Índices fila*cols+col de las celdas cuyo centro cae dentro del distrito. */
  celdas: number[];
  /** Anillo exterior simplificado en coordenadas de grilla [col, fila]. */
  anillo: [number, number][];
}

export interface Sector {
  n: string; f: number; c: number; alt: number; celdas: number; helada: number; pct: number; tmin: number;
  prioridad: "Alta" | "Media" | "Baja"; area: number;
  /** Menos de MIN_CELDAS_DISTRITO celdas agrícolas: la prioridad no es confiable. */
  pocos?: boolean;
  ubigeo?: string; provincia?: string;
  /** true si la zona es el distrito oficial; false si es el cuadrado alrededor de la capital (sin límites). */
  limites?: boolean;
}

/** Sin tildes y en mayúsculas, para cruzar nombres del archivo oficial con los de la página. */
export const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().trim();

/**
 * Prioridad por distrito con los límites oficiales: celdas agrícolas (bajo 4 300 m) dentro de
 * cada distrito. Entran los distritos de las capitales de la lista y los de las provincias del
 * Callejón con al menos una celda agrícola en el dominio. Función pura (se prueba aparte).
 * `minima(i)` = mínima de la noche en la celda i; `dem[i]` = relieve medio de la celda.
 */
export function sectoresConLimites(
  distritos: DistritoCeldas[], C: number, dem: ArrayLike<number>, minima: (i: number) => number,
  lugares: { n: string; f: number; c: number; alt: number }[],
): Sector[] {
  const capitales = new Map(SECTORES.map((n) => [normalizar(n), n]));
  const callejon = new Set(PROVINCIAS_CALLEJON.map(normalizar));
  const usados = new Set<string>();
  const out: Sector[] = [];
  for (const d of distritos) {
    const nd = normalizar(d.distrito), cap = capitales.get(nd);
    const L = cap ? lugares.find((l) => l.n === cap) : undefined;
    // mismo nombre y misma provincia (evita homónimos de otra provincia)
    const esCapital = !!L && !!cap && normalizar(PROVINCIA_DE[cap] ?? "") === normalizar(d.provincia);
    const agri = d.celdas.filter((i) => dem[i] < ZONA_AGRICOLA_M);
    if (!esCapital && !(callejon.has(normalizar(d.provincia)) && agri.length > 0)) continue;
    let helada = 0, tmin = 99;
    for (const i of agri) {
      const T = minima(i);
      if (T <= 0) helada++;
      if (T < tmin) tmin = T;
    }
    const pocos = agri.length < MIN_CELDAS_DISTRITO, pct = agri.length ? helada / agri.length : 0;
    // nombre con tildes de la página si coincide con un lugar; si no, el del archivo
    const conocido = lugares.find((l) => normalizar(l.n) === nd);
    let n = cap ?? conocido?.n ?? d.distrito;
    if (usados.has(n)) n = `${n} (${d.provincia})`;
    usados.add(n);
    const todas = agri.length ? agri : d.celdas;
    const f = L && esCapital ? L.f : todas.length ? Math.round(todas.reduce((a, i) => a + Math.floor(i / C), 0) / todas.length) : 0;
    const c = L && esCapital ? L.c : todas.length ? Math.round(todas.reduce((a, i) => a + (i % C), 0) / todas.length) : 0;
    out.push({
      n, f, c, alt: L?.alt ?? Math.round(dem[f * C + c] ?? 0), celdas: agri.length, helada, pct, tmin: agri.length ? tmin : NaN,
      prioridad: pocos ? "Baja" : prioridad(pct, tmin), area: helada * 9, pocos, ubigeo: d.ubigeo, provincia: d.provincia, limites: true,
    });
  }
  return ordenarSectores(out);
}

/** Orden de la tabla: los de pocos datos al final; luego más helada y mínima más baja. */
export function ordenarSectores(sc: Sector[]): Sector[] {
  return sc.sort((x, y) => Number(!!x.pocos) - Number(!!y.pocos) || y.pct - x.pct || x.tmin - y.tmin);
}

export interface Hora {
  utc: string;
  local: number; // 0–23
  dia: number; // 0 = hoy (día local de la primera hora)
}

/* ---------------- modelo ---------------- */
export class Modelo {
  readonly F: number;
  readonly C: number;
  readonly N: number;
  readonly H: number;
  readonly dem: Float32Array; // relieve medio por celda (m)
  readonly lats: number[];
  readonly lons: number[];
  readonly lugares: Lugar[];
  readonly horas: Hora[];
  readonly noches: Noche[];
  /** Días entre hoy y el primer día del pronóstico: si no es 0, los textos usan fechas en vez de «hoy» o «esta noche». */
  readonly desfase: number;
  /** La hora actual del Perú cae dentro del pronóstico (si no, «Ahora» no tiene a dónde ir). */
  readonly enRango: boolean;
  readonly ruta: PuntoRuta[];
  readonly meta: PronosticoCrudo["meta"];
  /** Mapeo celda fina -> bloque GFS: bloque = floor(c*ax+bx), floor(f*ay+by). */
  readonly gfsMapa: { ax: number; bx: number; ay: number; by: number; filas: number; cols: number };
  private readonly fino: Campo[];
  private readonly gfs: Campo[];
  private readonly idxG: Int32Array;
  private cacheC = new Map<number, CampoHora>();
  private cacheG = new Map<number, CampoHora>();
  private cacheIso = new Map<number, number>();
  private cacheMin = new Map<string, Punto & { h: number }>();

  constructor(p: PronosticoCrudo, celdas: Pick<Celdas, "filas" | "cols" | "dem">, ahora = Date.now()) {
    const g = p.meta.grilla;
    if (g.filas !== celdas.filas || g.cols !== celdas.cols) throw new Error("la grilla del pronóstico no coincide con la del relieve");
    this.meta = p.meta;
    this.F = g.filas; this.C = g.cols; this.N = this.F * this.C; this.H = p.meta.horas_utc.length;
    this.lats = g.lats; this.lons = g.lons;
    this.dem = Float32Array.from(celdas.dem);
    this.fino = p.fino; this.gfs = p.gfs;
    const lat0 = g.lats[0], dlat = (g.lats[this.F - 1] - lat0) / (this.F - 1);
    const lon0 = g.lons[0], dlon = (g.lons[this.C - 1] - lon0) / (this.C - 1);
    this.lugares = LUGARES.map((L) => ({
      ...L,
      f: Math.max(0, Math.min(this.F - 1, Math.round((L.lat - lat0) / dlat))),
      c: Math.max(0, Math.min(this.C - 1, Math.round((L.lon - lon0) / dlon))),
    }));
    this.horas = p.meta.horas_utc.map((u) => ({ utc: u, local: horaLocalDe(u), dia: diaLocalDe(u) - diaLocalDe(p.meta.horas_utc[0]) }));
    this.desfase = desfaseDias(p.meta.horas_utc, ahora);
    this.enRango = ahoraEnRango(p.meta.horas_utc, ahora);
    const hu = p.meta.horas_utc;
    this.noches = calcularNoches(hu).map((n) => {
      if (!this.desfase) return n;
      // pronóstico de otro día: la noche se nombra con su fecha (nunca «esta noche» de otro día)
      const fecha = nocheConFecha(hu, n.clave);
      return { ...n, etiqueta: fecha.es.etiqueta, corta: fecha.es.corta, fecha };
    });

    // bloques de 27 km: cada celda fina toma el punto GFS más cercano (así se ve lo que entra al modelo)
    const q = p.meta.gfs_grilla;
    const sLat = (q.lats[q.filas - 1] - q.lats[0]) / (q.filas - 1), sLon = (q.lons[q.cols - 1] - q.lons[0]) / (q.cols - 1);
    this.gfsMapa = { ax: dlon / sLon, bx: (lon0 - q.lons[0]) / sLon + 0.5, ay: dlat / sLat, by: (lat0 - q.lats[0]) / sLat + 0.5, filas: q.filas, cols: q.cols };
    this.idxG = new Int32Array(this.N);
    for (let f = 0; f < this.F; f++) for (let c = 0; c < this.C; c++) {
      const r = Math.max(0, Math.min(q.filas - 1, Math.floor(f * this.gfsMapa.ay + this.gfsMapa.by)));
      const k = Math.max(0, Math.min(q.cols - 1, Math.floor(c * this.gfsMapa.ax + this.gfsMapa.bx)));
      this.idxG[f * this.C + c] = r * q.cols + k;
    }
    this.ruta = this.construirRuta();
  }

  get ejemplo(): boolean { return this.meta.ejemplo; }
  /** Fecha del día local d del pronóstico («6 dic.» / «6/12»). */
  fechaDia(d: number, idioma: Idioma): string { return fechaDiaLocal(this.meta.horas_utc, d, idioma); }

  z(f: number, c: number): number {
    f = f < 0 ? 0 : f >= this.F ? this.F - 1 : f;
    c = c < 0 ? 0 : c >= this.C ? this.C - 1 : c;
    return this.dem[f * this.C + c];
  }

  lugar(n: string): Lugar {
    const L = this.lugares.find((l) => l.n === n);
    if (!L) throw new Error(`lugar desconocido: ${n}`);
    return L;
  }

  private h(h: number): number { return Math.max(0, Math.min(this.H - 1, h | 0)); }

  private conSem(c: Campo): CampoHora {
    const sem = new Uint8Array(c.T.length);
    for (let i = 0; i < c.T.length; i++) {
      const kmh = Math.hypot(c.U[i], c.V[i]) * 3.6;
      const s = semaforo(sensacion(c.T[i], kmh), kmh);
      sem[i] = s === "verde" ? 0 : s === "ambar" ? 1 : 2;
    }
    return { ...c, sem };
  }

  /** Campo afinado a 3 km de la hora h. */
  campo(h: number): CampoHora {
    h = this.h(h);
    let c = this.cacheC.get(h);
    if (!c) { c = this.conSem(this.fino[h]); this.cacheC.set(h, c); }
    return c;
  }

  /** Entrada GFS de 27 km de la hora h, repetida en las celdas finas de cada bloque. */
  grueso(h: number): CampoHora {
    h = this.h(h);
    let c = this.cacheG.get(h);
    if (!c) {
      const g = this.gfs[h], n = this.N;
      const T = new Float32Array(n), RH = new Float32Array(n), U = new Float32Array(n), V = new Float32Array(n);
      for (let i = 0; i < n; i++) { const k = this.idxG[i]; T[i] = g.T[k]; RH[i] = g.RH[k]; U[i] = g.U[k]; V[i] = g.V[k]; }
      c = this.conSem({ T, RH, U, V });
      this.cacheG.set(h, c);
    }
    return c;
  }

  punto(f: number, c: number, h: number, usarGrueso = false): Punto {
    const d = usarGrueso ? this.grueso(h) : this.campo(h), i = f * this.C + c;
    const kmh = Math.hypot(d.U[i], d.V[i]) * 3.6;
    return { T: d.T[i], RH: d.RH[i], U: d.U[i], V: d.V[i], kmh, z: this.dem[i], sens: sensacion(d.T[i], kmh), helada: tipoHelada(d.T[i], d.RH[i]) };
  }

  isocero(h: number): number {
    h = this.h(h);
    let v = this.cacheIso.get(h);
    if (v == null) { v = Math.round(isoceroRegresion(this.campo(h).T, this.dem)); this.cacheIso.set(h, v); }
    return v;
  }

  /** Mínima de la noche n en una celda (n indexa this.noches). */
  minimaNoche(f: number, c: number, n: number): Punto & { h: number } {
    const noche = this.noches[Math.max(0, Math.min(this.noches.length - 1, n))];
    const clave = `${f},${c},${n}`;
    const enCache = this.cacheMin.get(clave);
    if (enCache) return enCache;
    let mejor: (Punto & { h: number }) | null = null;
    for (const h of noche ? noche.horas : [0]) {
      const p = this.punto(f, c, h);
      if (!mejor || p.T < mejor.T) mejor = { ...p, h };
    }
    this.cacheMin.set(clave, mejor!);
    return mejor!;
  }

  /** Datos de la noche n para la capa de heladas del mapa. */
  nocheCampo(n: number): { T: Float32Array; tipo: Uint8Array; agricola: Uint8Array; z: Float32Array } {
    const T = new Float32Array(this.N), tipo = new Uint8Array(this.N), agricola = new Uint8Array(this.N);
    for (let f = 0; f < this.F; f++) for (let c = 0; c < this.C; c++) {
      const i = f * this.C + c, m = this.minimaNoche(f, c, n);
      T[i] = m.T; tipo[i] = m.helada === "negra" ? 2 : m.helada === "blanca" ? 1 : 0;
      agricola[i] = this.dem[i] < ZONA_AGRICOLA_M ? 1 : 0;
    }
    return { T, tipo, agricola, z: this.dem };
  }

  /** Condiciones en un lugar alto: corrige la celda por la diferencia de altura (estimación). */
  enDestino(L: Lugar, h: number): { T: number; kmh: number; sens: number; sem: Semaforo; z: number } {
    const p = this.punto(L.f, L.c, h), dz = L.alt - p.z;
    const T = p.T - LAPSO * dz / 1000;
    const kmh = p.kmh * (dz > 0 ? 1 + (dz / 3000) * 0.6 : 1);
    const sens = sensacion(T, kmh);
    return { T, kmh, sens, sem: semaforo(sens, kmh), z: p.z };
  }

  private construirRuta(): PuntoRuta[] {
    const ruta: PuntoRuta[] = [];
    let dist = 0;
    for (let k = 0; k < HITOS.length - 1; k++) {
      const A = HITOS[k], B = HITOS[k + 1], pasos = 6;
      for (let s = 0; s < pasos; s++) {
        const t = s / pasos, ff = A.f + (B.f - A.f) * t, cc = A.c + (B.c - A.c) * t;
        if (ruta.length) { const p0 = ruta[ruta.length - 1]; dist += Math.hypot(ff - p0.ff, cc - p0.cc) * 3 * 1.35; }
        const f = Math.round(ff), c = Math.round(cc);
        let alt = this.z(f, c);
        if (A.n === "Túnel Punta Olímpica" || (B.n === "Túnel Punta Olímpica" && t > 0.6)) alt = Math.max(alt, 4600);
        ruta.push({ ff, cc, f, c, z: alt, km: dist, tramo: `${A.n} → ${B.n}`, hito: s === 0 ? A.n : null });
      }
    }
    const U = HITOS[HITOS.length - 1];
    dist += 3;
    ruta.push({ ff: U.f, cc: U.c, f: U.f, c: U.c, z: this.z(U.f, U.c), km: dist, tramo: U.n, hito: U.n });
    ruta.forEach((p) => { if (p.hito === "Túnel Punta Olímpica") p.z = TUNEL_M; });
    return ruta;
  }

  /** Temperatura y riesgo de hielo a lo largo de la ruta, corregidos a la altura de la vía. */
  hieloRuta(h: number): PuntoRutaH[] {
    const d = this.campo(h);
    return this.ruta.map((p) => {
      const i = p.f * this.C + p.c;
      const T = d.T[i] - LAPSO * (p.z - this.dem[i]) / 1000, RH = d.RH[i];
      return { ...p, T, RH, riesgo: riesgoHielo(T, RH) };
    });
  }

  /** Límites oficiales de los distritos cruzados con la grilla (null mientras no se cargan o si faltan). */
  distritos: DistritoCeldas[] | null = null;
  private cacheSec = new Map<number, Sector[]>();
  ponerDistritos(d: DistritoCeldas[] | null) { this.distritos = d; this.cacheSec.clear(); }

  /** Prioridad por distrito: celdas agrícolas (bajo 4 300 m) dentro del límite oficial de cada distrito.
      Sin el archivo de límites, plan B: 5 x 5 celdas (unos 15 x 15 km) alrededor de la capital. */
  sectores(noche: number): Sector[] {
    const enCache = this.cacheSec.get(noche);
    if (enCache) return enCache;
    const sc = this.sectoresCon((f, c) => this.minimaNoche(f, c, noche).T);
    this.cacheSec.set(noche, sc);
    return sc;
  }

  /** Lo mismo que `sectores`, pero con la entrada GFS de 27 km (celda GFS más cercana, sin interpolar):
      mínima de las mismas horas de la noche, mismas celdas agrícolas y mismo umbral de 0 °C. */
  sectoresGfs(noche: number): Sector[] {
    const horas = this.noches[Math.max(0, Math.min(this.noches.length - 1, noche))]?.horas ?? [0];
    return this.sectoresCon((f, c) => {
      const i = f * this.C + c;
      let m = Infinity;
      for (const h of horas) m = Math.min(m, this.grueso(h).T[i]);
      return m;
    });
  }

  /** Prioridad por distrito con la mínima de la noche que da `minima(f, c)`. */
  private sectoresCon(minima: (f: number, c: number) => number): Sector[] {
    if (this.distritos) {
      const C = this.C;
      return sectoresConLimites(this.distritos, C, this.dem, (i) => minima(Math.floor(i / C), i % C), this.lugares);
    }
    const out: Sector[] = [];
    for (const nm of SECTORES) {
      const L = this.lugares.find((l) => l.n === nm);
      if (!L) continue;
      let celdas = 0, helada = 0, tmin = 99;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const ff = L.f + a, cc = L.c + b;
        if (ff < 0 || cc < 0 || ff >= this.F || cc >= this.C) continue;
        if (this.z(ff, cc) > ZONA_AGRICOLA_M) continue;
        celdas++;
        const T = minima(ff, cc);
        if (T <= 0) helada++;
        if (T < tmin) tmin = T;
      }
      const pct = celdas ? helada / celdas : 0;
      out.push({ n: nm, f: L.f, c: L.c, alt: L.alt, celdas, helada, pct, tmin, prioridad: prioridad(pct, tmin), area: helada * 9, limites: false });
    }
    return ordenarSectores(out);
  }

  /** Interpolación bilineal (x = columna, y = fila, en celdas). */
  interp(arr: ArrayLike<number>, x: number, y: number): number {
    const C = this.C, F = this.F;
    x = Math.max(0, Math.min(C - 1.001, x)); y = Math.max(0, Math.min(F - 1.001, y));
    const c0 = x | 0, f0 = y | 0, dx = x - c0, dy = y - f0;
    const a = arr[f0 * C + c0], b = arr[f0 * C + c0 + 1], cc = arr[(f0 + 1) * C + c0], d = arr[(f0 + 1) * C + c0 + 1];
    return a * (1 - dx) * (1 - dy) + b * dx * (1 - dy) + cc * (1 - dx) * dy + d * dx * dy;
  }
}
