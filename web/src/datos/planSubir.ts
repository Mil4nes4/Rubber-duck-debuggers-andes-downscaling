/* «Voy a subir»: comparación de destinos por día, planificador de ida y vuelta, ruta coloreada por
 * tramo y lista de qué llevar. Funciones puras (sin DOM): se prueban en planSubir.test.ts.
 * Todo es aproximado: tiempos de marcha fijos (MARCHA_DESTINO), bajada estimada en 2/3 de la subida,
 * trazos aproximados (rutasMontana.ts) y la misma corrección por altura de «Voy a subir» (enDestino). */
import { aLas, t, type Idioma } from "../i18n/textos";
import { DESTINOS, LUZ_INI, MARCHA_DESTINO, esDeDia } from "./consultas";
import type { Lugar, Modelo, Semaforo } from "./modelo";
import { RUTAS_MONTANA, type LatLon } from "./rutasMontana";

/** Umbrales del semáforo de montaña (los mismos de modelo.ts semaforo(); lo comprueba la prueba). */
export const SENS_AMBAR = -5, SENS_ROJO = -10, VIENTO_AMBAR = 29, VIENTO_ROJO = 43;
/** La bajada toma unos 2/3 del tiempo de subida (aprox.). */
export const FRACCION_BAJADA = 2 / 3;
/** Tiempo aproximado en el destino (descanso, fotos) antes de volver. */
export const ESTANCIA_MIN = 30;
/** Desde esta hora local se considera que ya anochece (aprox.). */
export const ANOCHECER = 18;
/** Horas locales de salida que se ofrecen en el selector (madrugada a mediodía). */
export const SALIDA_MIN = 3, SALIDA_MAX = 12;

export const ORDEN_SEM: Record<Semaforo, number> = { verde: 0, ambar: 1, rojo: 2 };

export interface Condicion { T: number; kmh: number; sens: number; sem: Semaforo }

/** Celda del modelo más cercana a una coordenada (misma regla que los lugares de lugares.ts). */
export function celdaDe(M: Pick<Modelo, "F" | "C" | "lats" | "lons">, lat: number, lon: number): { f: number; c: number } {
  const lat0 = M.lats[0], dlat = (M.lats[M.F - 1] - lat0) / (M.F - 1);
  const lon0 = M.lons[0], dlon = (M.lons[M.C - 1] - lon0) / (M.C - 1);
  return {
    f: Math.max(0, Math.min(M.F - 1, Math.round((lat - lat0) / dlat))),
    c: Math.max(0, Math.min(M.C - 1, Math.round((lon - lon0) / dlon))),
  };
}

/** Temperatura, viento, sensación y semáforo en un punto y altura cualquiera a la hora h, con la
    misma corrección por altura que el destino (Modelo.enDestino). */
export function condicionEn(M: Modelo, lat: number, lon: number, alt: number, h: number): Condicion {
  const L: Lugar = { n: "", t: "", alt, lat, lon, ...celdaDe(M, lat, lon) };
  const d = M.enDestino(L, h);
  return { T: d.T, kmh: d.kmh, sens: d.sens, sem: d.sem };
}

/** Tiempos aproximados en minutos; null si el destino no tiene caminata de un día conocida. */
export function tiemposMarcha(destino: string): { subida: number; bajada: number; estancia: number } | null {
  const m = MARCHA_DESTINO[destino];
  if (!m) return null;
  const subida = m.horas * 60;
  // bajada: 2/3 de la subida, redondeada hacia arriba a 15 min
  return { subida, bajada: Math.ceil((subida * FRACCION_BAJADA) / 15) * 15, estancia: ESTANCIA_MIN };
}

/* ---------------- trazo ---------------- */

const distKm = (a: LatLon, b: LatLon) => Math.hypot(b[0] - a[0], (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180)) * 111.2;

/** Fracción recorrida (0–1, por distancia) en cada vértice del trazo. */
export function fraccionesTrazo(trazo: LatLon[]): number[] {
  const acc = [0];
  for (let i = 1; i < trazo.length; i++) acc.push(acc[i - 1] + distKm(trazo[i - 1], trazo[i]));
  const tot = acc[acc.length - 1] || 1;
  return acc.map((d) => d / tot);
}

/** Punto del trazo a una fracción dada de la distancia (interpolado). */
export function puntoEnTrazo(trazo: LatLon[], fr: number): LatLon {
  const fs = fraccionesTrazo(trazo);
  for (let i = 1; i < trazo.length; i++) {
    if (fr <= fs[i]) {
      const u = fs[i] === fs[i - 1] ? 0 : (fr - fs[i - 1]) / (fs[i] - fs[i - 1]);
      return [trazo[i - 1][0] + (trazo[i][0] - trazo[i - 1][0]) * u, trazo[i - 1][1] + (trazo[i][1] - trazo[i - 1][1]) * u];
    }
  }
  return trazo[trazo.length - 1];
}

/** Largo aproximado del trazo (km, en línea quebrada; el sendero real es más largo). */
export const largoTrazoKm = (trazo: LatLon[]) => trazo.slice(1).reduce((s, p, i) => s + distKm(trazo[i], p), 0);

/* ---------------- planificador ---------------- */

export type ClavePunto = "inicio" | "mitad" | "destino" | "regreso";

export interface PuntoPlan {
  clave: ClavePunto;
  /** Minutos desde la salida. */
  min: number;
  /** Hora y minuto locales, y día local relativo al primer día del pronóstico. */
  local: number; minuto: number; dia: number;
  /** Índice de hora del pronóstico que se usa (la hora entera más cercana); puede pasar del final. */
  h: number;
  lat: number; lon: number;
  /** Altura aproximada del punto (m). */
  alt: number;
  /** null si esa hora queda fuera del pronóstico. */
  cond: Condicion | null;
}

export interface AlertasPlan {
  /** Sale antes de las 6 a. m. (de noche). */
  salidaOscura: boolean;
  /** Vuelve al punto de partida después de las 6 p. m. */
  regresoNoche: boolean;
  /** Sensación bajo −5 °C en algún punto. */
  frio: boolean;
  /** Viento desde 29 km/h (ámbar) o desde 43 km/h (rojo) en algún punto. */
  viento: boolean; vientoMuyFuerte: boolean;
  /** Algún punto cae después del final del pronóstico. */
  fueraPronostico: boolean;
}

export interface Plan {
  destino: string;
  salida: number;
  tiempos: { subida: number; bajada: number; estancia: number };
  puntos: PuntoPlan[];
  alertas: AlertasPlan;
  /** Extremos de los puntos con dato (null si ninguno lo tiene). */
  sensMin: number | null; kmhMax: number | null; Tmin: number | null;
}

/** Hora local y día de un instante `min` minutos después de la hora `h0` del pronóstico. */
function relojDesde(M: Modelo, h0: number, min: number) {
  const base = M.horas[h0], abs = (base.dia * 24 + base.local) * 60 + min;
  return { local: Math.floor(abs / 60) % 24, minuto: abs % 60, dia: Math.floor(abs / 1440) };
}

/** Plan de ida y vuelta saliendo a la hora `h0` del pronóstico; null si el destino no tiene tiempo de marcha. */
export function planIdaVuelta(M: Modelo, destino: string, h0: number): Plan | null {
  const tm = tiemposMarcha(destino);
  if (!tm || h0 < 0 || h0 >= M.H) return null;
  const L = M.lugar(destino), ruta = RUTAS_MONTANA[destino];
  const ini: LatLon = ruta ? ruta.trazo[0] : [L.lat, L.lon], altIni = ruta ? ruta.altInicio : L.alt;
  const mid = ruta ? puntoEnTrazo(ruta.trazo, 0.5) : ini;
  const vuelta = tm.subida + tm.estancia + tm.bajada;
  const defs: { clave: ClavePunto; min: number; ll: LatLon; alt: number }[] = [
    { clave: "inicio", min: 0, ll: ini, alt: altIni },
    // con una subida de 1 h o menos, la mitad del camino no aporta: se omite
    ...(tm.subida > 60 ? [{ clave: "mitad" as const, min: Math.round(tm.subida / 2), ll: mid, alt: Math.round((altIni + L.alt) / 2) }] : []),
    { clave: "destino", min: tm.subida, ll: [L.lat, L.lon], alt: L.alt },
    { clave: "regreso", min: vuelta, ll: ini, alt: altIni },
  ];
  const puntos: PuntoPlan[] = defs.map((d) => {
    const h = h0 + Math.round(d.min / 60), r = relojDesde(M, h0, d.min);
    const cond = h < M.H ? (d.clave === "destino" ? (({ T, kmh, sens, sem }) => ({ T, kmh, sens, sem }))(M.enDestino(L, h)) : condicionEn(M, d.ll[0], d.ll[1], d.alt, h)) : null;
    return { clave: d.clave, min: d.min, ...r, h, lat: d.ll[0], lon: d.ll[1], alt: d.alt, cond };
  });
  const con = puntos.filter((p) => p.cond).map((p) => p.cond!);
  const sensMin = con.length ? Math.min(...con.map((c) => c.sens)) : null;
  const kmhMax = con.length ? Math.max(...con.map((c) => c.kmh)) : null;
  const Tmin = con.length ? Math.min(...con.map((c) => c.T)) : null;
  const local0 = M.horas[h0].local;
  const alertas: AlertasPlan = {
    salidaOscura: local0 < LUZ_INI,
    regresoNoche: local0 * 60 + vuelta >= ANOCHECER * 60,
    frio: sensMin != null && sensMin < SENS_AMBAR,
    viento: kmhMax != null && kmhMax >= VIENTO_AMBAR,
    vientoMuyFuerte: kmhMax != null && kmhMax >= VIENTO_ROJO,
    fueraPronostico: puntos.some((p) => !p.cond),
  };
  return { destino, salida: h0, tiempos: tm, puntos, alertas, sensMin, kmhMax, Tmin };
}

/** Índices de hora que se ofrecen como salida: de 3 a. m. a 12 m. (hora local), dentro del pronóstico. */
export function opcionesSalida(M: Pick<Modelo, "H" | "horas">): number[] {
  const out: number[] = [];
  for (let h = 0; h < M.H; h++) { const l = M.horas[h].local; if (l >= SALIDA_MIN && l <= SALIDA_MAX) out.push(h); }
  return out;
}

/** Salida sugerida: para llegar al inicio de la mejor ventana de día (si cae dentro del pronóstico y
    en el horario del selector); si no, la primera salida a las 6 a. m.; si tampoco, la primera opción. */
export function salidaPorDefecto(M: Modelo, destino: string, inicioVentana: number | null): number | null {
  const ops = opcionesSalida(M), tm = tiemposMarcha(destino);
  if (!ops.length) return null;
  if (tm && inicioVentana != null) {
    const h = inicioVentana - Math.round(tm.subida / 60);
    if (ops.includes(h)) return h;
  }
  return ops.find((h) => M.horas[h].local === 6) ?? ops[0];
}

/** La salida guardada si sigue siendo válida; si no, la sugerida. */
export function salidaElegida(M: Modelo, destino: string, guardada: number | null, inicioVentana: number | null): number | null {
  return guardada != null && opcionesSalida(M).includes(guardada) ? guardada : salidaPorDefecto(M, destino, inicioVentana);
}

/** Vértices del trazo con la hora de paso a la ida y el semáforo a esa hora y altura (aprox.).
    Vacío si el destino no tiene trazo o tiempo de marcha. La hora se acota al final del pronóstico. */
export function trazoConSemaforo(M: Modelo, destino: string, h0: number): { lat: number; lon: number; alt: number; h: number; sem: Semaforo }[] {
  const ruta = RUTAS_MONTANA[destino], tm = tiemposMarcha(destino);
  if (!ruta || !tm || h0 < 0 || h0 >= M.H) return [];
  const L = M.lugar(destino), fs = fraccionesTrazo(ruta.trazo);
  return ruta.trazo.map(([lat, lon], i) => {
    const alt = ruta.altInicio + (L.alt - ruta.altInicio) * fs[i];
    const h = Math.min(M.H - 1, h0 + Math.round((fs[i] * tm.subida) / 60));
    return { lat, lon, alt, h, sem: condicionEn(M, lat, lon, alt, h).sem };
  });
}

/* ---------------- franja principal y día único (solo «Voy a subir») ---------------- */

export interface Franja { ini: number; fin: number; sensMin: number; kmhMax: number }

/** Franja de 2 a 4 horas seguidas dentro de la ventana con más sensación térmica (menos frío; mismo
    criterio que sensMin en compararDestinos) y, a igual sensación, menos viento. A igual condición,
    gana la más corta y la más temprana. Con una sola hora, la franja es esa hora. */
export function franjaCorta(horas: readonly { h: number; sens: number; kmh: number }[], ini: number, fin: number): Franja {
  const dentro = horas.filter((x) => x.h >= ini && x.h <= fin);
  const estad = (tr: typeof dentro): Franja => ({
    ini: tr[0].h, fin: tr[tr.length - 1].h,
    sensMin: Math.min(...tr.map((x) => x.sens)), kmhMax: Math.max(...tr.map((x) => x.kmh)),
  });
  let mejor: Franja | null = null;
  for (let k = 2; k <= Math.min(4, dentro.length); k++) {
    for (let s = 0; s + k <= dentro.length; s++) {
      const c = estad(dentro.slice(s, s + k));
      if (!mejor || c.sensMin > mejor.sensMin || (c.sensMin === mejor.sensMin && c.kmhMax < mejor.kmhMax)) mejor = c;
    }
  }
  return mejor ?? estad(dentro.length ? dentro : [{ h: ini, sens: 0, kmh: 0 }]);
}

/** Franja principal de la mejor ventana del destino (null si no hay ventana verde). */
export function franjaDe(w: { horas: readonly { h: number; sens: number; kmh: number }[]; mejor: { ini: number; fin: number } | null }): Franja | null {
  return w.mejor ? franjaCorta(w.horas, w.mejor.ini, w.mejor.fin) : null;
}

/** Día y hora escritos para «Voy a subir»: la misma palabra para el día en toda la vista («hoy», «mañana»,
    «pasado mañana» o la fecha) y nunca «esta madrugada». Las funciones compartidas (textosHoraIdioma) no cambian. */
export function cuandoSubir(tx: { diaTxt(h: number): string; hl(h: number): number }, h: number, idioma: Idioma): string {
  return t("cuando.dia", idioma, { dia: tx.diaTxt(h), aLas: aLas(tx.hl(h), idioma) });
}

/* ---------------- ¿qué destino conviene? ---------------- */

export interface ResumenDia {
  destino: string;
  alt: number;
  /** Tramo verde de día más largo de ese día (índices inclusivos) o null. */
  ventana: { ini: number; fin: number } | null;
  /** Verde si hay ventana; si no, el mejor estado que se alcanza ese día. */
  sem: Semaforo;
  /** Hora a la que conviene mirar: inicio de la ventana o la hora menos dura. */
  hRef: number;
  /** En la ventana (o, sin ventana, en las horas de luz del día). */
  Tmin: number; kmhMax: number; sensMin: number;
}

/** Días del pronóstico (0 = el primero) con al menos `min` horas de luz. */
export function diasConLuz(M: Pick<Modelo, "H" | "horas">, min = 3): number[] {
  const n = new Map<number, number>();
  for (let h = 0; h < M.H; h++) if (esDeDia(M.horas[h].local)) n.set(M.horas[h].dia, (n.get(M.horas[h].dia) ?? 0) + 1);
  return [...n.entries()].filter(([, k]) => k >= min).map(([d]) => d).sort((a, b) => a - b);
}

/** Resumen de un destino en las horas de luz de un día; null si ese día no tiene horas de luz. */
export function resumenDestinoDia(M: Modelo, destino: string, dia: number): ResumenDia | null {
  const L = M.lugar(destino), hs: { h: number; T: number; kmh: number; sens: number; sem: Semaforo }[] = [];
  for (let h = 0; h < M.H; h++) if (M.horas[h].dia === dia && esDeDia(M.horas[h].local)) hs.push({ h, ...M.enDestino(L, h) });
  if (!hs.length) return null;
  // tramo verde más largo (a igual largo, el más temprano)
  let mejor: { ini: number; fin: number } | null = null, act: { ini: number; fin: number } | null = null;
  for (const x of hs) {
    if (x.sem === "verde") { act = act && act.fin === x.h - 1 ? { ini: act.ini, fin: x.h } : { ini: x.h, fin: x.h }; if (!mejor || act.fin - act.ini > mejor.fin - mejor.ini) mejor = act; }
    else act = null;
  }
  const en = mejor ? hs.filter((x) => x.h >= mejor!.ini && x.h <= mejor!.fin) : hs;
  const menosDura = hs.slice().sort((a, b) => ORDEN_SEM[a.sem] - ORDEN_SEM[b.sem] || b.sens - a.sens)[0];
  return {
    destino, alt: L.alt, ventana: mejor, sem: mejor ? "verde" : menosDura.sem, hRef: mejor ? mejor.ini : menosDura.h,
    Tmin: Math.min(...en.map((x) => x.T)), kmhMax: Math.max(...en.map((x) => x.kmh)), sensMin: Math.min(...en.map((x) => x.sens)),
  };
}

/** Todos los destinos en un día, de mejor a peor: semáforo, ventana más larga, sensación menos fría. */
export function compararDestinos(M: Modelo, dia: number, destinos: string[] = DESTINOS): ResumenDia[] {
  const largo = (r: ResumenDia) => (r.ventana ? r.ventana.fin - r.ventana.ini + 1 : 0);
  return destinos.map((d) => resumenDestinoDia(M, d, dia)).filter((r): r is ResumenDia => !!r)
    .sort((a, b) => ORDEN_SEM[a.sem] - ORDEN_SEM[b.sem] || largo(b) - largo(a) || b.sensMin - a.sensMin);
}

/* ---------------- qué llevar ---------------- */

export type Cosa = "agua" | "protector" | "capaLluvia" | "guantes" | "gorro" | "casaca" | "linterna" | "cortavientos";
export type PorQue = "siempre" | "frio" | "oscuro" | "viento";

/** Lista según el plan: frío (sensación bajo 0 °C), oscuridad (salida antes de 6 a. m. o regreso de
    noche) y viento (desde 29 km/h). Siempre: agua, protector solar y capa (la página no pronostica lluvia). */
export function queLlevar(p: { sensMin: number | null; kmhMax: number | null; oscuro: boolean }): { cosa: Cosa; porque: PorQue }[] {
  const out: { cosa: Cosa; porque: PorQue }[] = [];
  if (p.sensMin != null && p.sensMin < 0) (["guantes", "gorro", "casaca"] as const).forEach((cosa) => out.push({ cosa, porque: "frio" }));
  if (p.kmhMax != null && p.kmhMax >= VIENTO_AMBAR) out.push({ cosa: "cortavientos", porque: "viento" });
  if (p.oscuro) out.push({ cosa: "linterna", porque: "oscuro" });
  (["agua", "protector", "capaLluvia"] as const).forEach((cosa) => out.push({ cosa, porque: "siempre" }));
  return out;
}

/** El destino pasa de ~4 000 m: se muestra el aviso de altura y aclimatación. */
export const ALTURA_AVISO = 4000;
export const pideAclimatacion = (alt: number) => alt > ALTURA_AVISO;

/* ---------------- avísele a alguien ---------------- */

export interface DatosAviso {
  destino: string; desde: string | null; salida: string | null; regreso: string | null;
  condiciones: string; sello: string; enlace: string;
}

/** Mensaje para avisar a alguien de la salida (WhatsApp o copiar). Textos del catálogo. */
export function mensajeAviso(d: DatosAviso, idioma: Idioma = "es"): string {
  const l = [
    d.desde && d.salida ? t("sub.aviso.msg.plan", idioma, { destino: d.destino, desde: d.desde, salida: d.salida }) : t("sub.aviso.msg.sinPlan", idioma, { destino: d.destino }),
    d.regreso && d.desde ? t("sub.aviso.msg.regreso", idioma, { desde: d.desde, regreso: d.regreso }) : "",
    t("sub.aviso.msg.cond", idioma, { cond: d.condiciones }),
    t("sub.aviso.msg.lluvia", idioma),
    d.sello,
    d.enlace,
  ];
  // «… 6 a. m..» → «… 6 a. m.» (la hora ya termina en punto)
  return l.filter(Boolean).map((s) => s.replace(/\.\.(?=\s|$)/g, ".")).join("\n");
}
