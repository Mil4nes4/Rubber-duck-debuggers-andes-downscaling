/* Respuestas que muestran las vistas, calculadas a partir del modelo. Sin DOM ni WebGL. */
import { t, type Clave, type Idioma } from "../i18n/textos";
import { fechaHoraPeruI, fmt } from "../ui/texto";
import type { MetaPronostico } from "./formato";
import { calcularNoches, fechaNoche, LAPSO, nocheConFecha, ZONA_AGRICOLA_M, type DistritoCeldas, type Lugar, type Modelo, type Punto, type PuntoRutaH, type Sector, type Semaforo, type TipoHelada } from "./modelo";

/**
 * True si el pronóstico real usa un modelo que no es el final (p. ej. `modelo_provisional.pt`).
 * Se lee de `meta.modelo.archivo`, que escribe app/generar_pronostico.py. Si el campo falta en un
 * pronóstico real, también se toma como provisional (no se puede afirmar que sea el final).
 */
export function modeloProvisional(meta: Pick<MetaPronostico, "ejemplo" | "modelo">): boolean {
  if (meta.ejemplo) return false;
  const archivo = meta.modelo?.archivo;
  if (archivo) return /provisional/i.test(archivo);   // modelo_final.pt, modelo_udv_e45.pt… son modelos finales
  return true;
}

export type Sentido = "ida" | "vuelta";

/** Índice de la hora del pronóstico más cercana a `ahora` (ms UTC); horas 'YYYYMMDDHH' UTC. */
export function horaMasCercana(horasUtc: string[], ahora = Date.now()): number {
  let mejor = 0, bd = Infinity;
  horasUtc.forEach((h, i) => {
    const t = Date.UTC(+h.slice(0, 4), +h.slice(4, 6) - 1, +h.slice(6, 8), +h.slice(8, 10)), d = Math.abs(t - ahora);
    if (d < bd) { bd = d; mejor = i; }
  });
  return mejor;
}

export const DESTINOS = ["Huascarán", "Alpamayo (cumbre)", "Laguna 69", "Lagunas de Llanganuco", "Laguna Churup", "Refugio Ishinca", "Glaciar Pastoruri"];

/**
 * Tiempo de marcha aproximado hasta cada destino desde su punto de partida habitual (horas
 * enteras, redondeadas hacia arriba y prudentes: un paso lento con altura). Solo los destinos con
 * una caminata de un día; las cumbres (varios días con campamentos) y los sitios a los que se
 * llega en carro no tienen valor, y para ellos no se sugiere hora de salida.
 */
export const MARCHA_DESTINO: Partial<Record<string, { desde: Record<Idioma, string>; horas: number }>> = {
  "Laguna 69": { desde: { es: "Cebollapampa", qu: "Cebollapampa" }, horas: 3 },
  "Laguna Churup": { desde: { es: "Pitec", qu: "Pitec" }, horas: 3 },
  "Refugio Ishinca": { desde: { es: "Collón", qu: "Collón" }, horas: 5 },
  "Glaciar Pastoruri": { desde: { es: "el estacionamiento del glaciar", qu: "glaciarpa estacionamienton" }, horas: 1 },
};

/** Hora local (0–23) a la que conviene salir para llegar al destino a la hora local `llegada`;
    null si el destino no tiene tiempo de marcha conocido. */
export function horaSalidaDestino(destino: string, llegada: number, idioma: Idioma = "es"): { desde: string; horas: number; salida: number } | null {
  const m = MARCHA_DESTINO[destino];
  if (!m) return null;
  return { desde: m.desde[idioma], horas: m.horas, salida: (((llegada - m.horas) % 24) + 24) % 24 };
}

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

/* ---------------- «No hiela» como respuesta útil ---------------- */

/** Por encima de 0 °C y hasta este valor la mínima está «cerca de 0 °C» (mismo corte que palabraTemp). */
export const CERCA_CERO = 3;

/** True si en ninguna noche del pronóstico la celda del lugar llega a 0 °C. */
export function sinHeladaEnTodas(M: Modelo, L: Lugar): boolean {
  return M.noches.every((_, n) => M.minimaNoche(L.f, L.c, n).T > 0);
}

/** «los próximos dos días» si el pronóstico cubre unas 48 h; si no, las horas que cubre. */
export const periodoPronostico = (H: number, idioma: Idioma = "es") => (H >= 40 && H <= 56 ? t("v.periodo.dos", idioma) : t("v.periodo.horas", idioma, { n: H }));

export interface TextosNoHiela {
  titulo: string;
  dato: string;
  consejo: string;
  /** Frase sobre todo el pronóstico (ninguna noche hiela) o aviso de la otra noche; puede faltar. */
  resumen: string | null;
}

/**
 * Textos de «Mi chacra» cuando la noche elegida no hiela. `noche` es la etiqueta («Esta noche»),
 * `hora` la hora ya escrita («las 5 a. m.»). Prudente: habla de lo que «se espera», no lo garantiza.
 */
export function textosNoHiela(p: {
  lugar: string; noche: string; T: number; hora: string; ningunaNoche: boolean; H: number;
  otra?: { noche: string; T: number } | null;
  /** Idioma de los textos (en quechua, `hora` es la forma del catálogo: «tutapa 5 hora»). */
  idioma?: Idioma;
  /** Caso pasado: el resumen no habla de «los próximos dos días». */
  pasado?: boolean;
}): TextosNoHiela {
  const i = p.idioma ?? "es";
  const nocheMin = p.noche.charAt(0).toLowerCase() + p.noche.slice(1);
  const resumen = p.ningunaNoche
    ? p.pasado ? t("v.nohiela.ninguna.caso", i, { lugar: p.lugar }) : t("v.nohiela.ninguna", i, { periodo: periodoPronostico(p.H, i), lugar: p.lugar })
    : p.otra && p.otra.T <= 0
      ? t("v.nohiela.otra", i, { otra: p.otra.noche.charAt(0).toLowerCase() + p.otra.noche.slice(1), lugar: p.lugar, temp: fmt(p.otra.T, 0) })
      : null;
  return {
    // prudente: «se espera / posible / no se espera» para una zona, no una certeza del punto
    titulo: t(p.T <= CERCA_CERO ? "v.chacra.titulo.posible" : "v.chacra.titulo.no", i, { noche: p.noche, lugar: p.lugar }),
    // «a. m.» ya trae punto
    dato: t("v.nohiela.dato", i, { temp: fmt(p.T, 0), hora: p.hora, punto: i === "es" && p.hora.endsWith(".") ? "" : "." }),
    consejo: p.T <= CERCA_CERO ? t("v.nohiela.cerca", i) : t("v.nohiela.noProteger", i, { noche: nocheMin }),
    resumen,
  };
}

/** «Pronóstico del 6 dic., 2 a. m. · válido hasta 8 dic., 12 a. m. · modelo provisional»: fecha
    de generación y última hora del pronóstico (hora de Perú) y qué modelo lo hizo. En un caso
    pasado (`meta.pasado`): «Caso pasado: noche del 11 al 12 de julio de 2025 · modelo provisional»
    (la fecha de generación sería la de hoy y confundiría). */
export function selloPronostico(M: Modelo, idioma: Idioma = "es"): string {
  if (M.meta.escenario) return t("v.sello.escenario", idioma);
  const modelo = t(M.ejemplo ? "v.sello.ejemplo" : modeloProvisional(M.meta) ? "v.sello.provisional" : "v.sello.final", idioma);
  if (M.meta.pasado) return t("v.sello.caso", idioma, { fecha: fechaCasoPasado(M.meta.horas_utc, idioma), modelo });
  const h = M.meta.horas_utc, u = h[h.length - 1] ?? "";
  const hasta = `${u.slice(0, 4)}-${u.slice(4, 6)}-${u.slice(6, 8)}T${u.slice(8, 10)}:00:00Z`;
  return t("v.sello", idioma, { fecha: fechaHoraPeruI(M.meta.generado_utc, idioma), hasta: fechaHoraPeruI(hasta, idioma), modelo });
}

/** Fecha de un caso pasado: su primera noche con el año, «11 al 12 de julio de 2025» (qu «11–12/7/2025»).
    Si las horas no traen ninguna noche completa, el día de la primera hora. */
export function fechaCasoPasado(horasUtc: string[], idioma: Idioma = "es"): string {
  const n = calcularNoches(horasUtc, 1)[0];
  return n ? fechaNoche(horasUtc, n.clave, idioma, "larga", true) : horasUtc.length ? fechaLargaDeUtc(horasUtc[0], idioma) : "";
}

/** Mínima de la noche en el pueblo según el pronóstico mundial (GFS 27 km) y según el afinado a 3 km. */
export interface ComparacionGfs {
  gfs: number; fino: number; hielaGfs: boolean; hielaFino: boolean;
  /** true si uno dice que hiela (≤ 0 °C) y el otro no. */
  cambia: boolean;
  /** Diferencia afinado − mundial, en grados enteros (con las cifras redondeadas que se muestran). */
  dif: number;
  /** Altura media del terreno fino dentro del cuadro de 27 km del pueblo, y la del pueblo (m). */
  altCuadro: number; alt: number;
}

/** Compara, para la noche `noche` y el pueblo `L`, la mínima del GFS con la del modelo de 3 km.
    GFS: valor de la celda de 27 km más cercana al pueblo (la misma que recibe el modelo como
    entrada; sin interpolar), mínima sobre las mismas horas de la noche. Umbral común: 0 °C. */
/** Redondeo igual al de fmt(x, 0): la mitad se aleja del cero. */
const entero = (x: number) => Math.sign(x) * Math.round(Math.abs(x)) || 0;

export function comparacionGfs(M: Modelo, L: Lugar, noche: number): ComparacionGfs {
  const n = M.noches[Math.max(0, Math.min(M.noches.length - 1, noche))];
  const gfs = Math.min(...(n ? n.horas : [0]).map((h) => M.punto(L.f, L.c, h, true).T));
  const fino = M.minimaNoche(L.f, L.c, noche).T;
  const b = bloqueGfs(M, L.f, L.c);
  let suma = 0, k = 0;
  for (let f = 0; f < M.F; f++) for (let c = 0; c < M.C; c++) if (bloqueGfs(M, f, c) === b) { suma += M.dem[f * M.C + c]; k++; }
  const hielaGfs = gfs <= 0, hielaFino = fino <= 0;
  return { gfs, fino, hielaGfs, hielaFino, cambia: hielaGfs !== hielaFino, dif: entero(fino) - entero(gfs), altCuadro: k ? suma / k : L.alt, alt: L.alt };
}

/** Los `n` distritos con la mínima más baja en su zona agrícola (a igual mínima, el de más helada). */
export function masFrios(sc: Sector[], n = 2): Sector[] {
  return sc.slice().sort((a, b) => a.tmin - b.tmin || b.pct - a.pct).slice(0, n);
}

/** «Los más fríos: Cátac y Aija, cerca de 1 °C.» (o con la mínima de cada uno si no coinciden). */
export function textoMasFrios(fr: Sector[], idioma: Idioma = "es"): string {
  if (!fr.length) return "";
  const g = (s: Sector) => fmt(s.tmin, 0);
  if (fr.length === 1) return t("v.frios.uno", idioma, { lugar: fr[0].n, temp: g(fr[0]) });
  const nombres = `${fr.slice(0, -1).map((s) => s.n).join(", ")} y ${fr[fr.length - 1].n}`;
  if (fr.every((s) => g(s) === g(fr[0]))) return t("v.frios.igual", idioma, { lista: nombres, temp: g(fr[0]) });
  return t("v.frios.cada", idioma, { lista: `${fr.slice(0, -1).map((s) => `${s.n} (${g(s)} °C)`).join(", ")} y ${fr[fr.length - 1].n} (${g(fr[fr.length - 1])} °C)` });
}

/** Situación de la noche en «Mi distrito»: con prioridad alta, con algo de helada o sin helada. */
export type CasoDistrito = "alta" | "parcial" | "ninguno";
export function casoDistrito(sc: Sector[]): CasoDistrito {
  return sc.some((s) => s.prioridad === "Alta") ? "alta" : sc.some((s) => s.helada > 0) ? "parcial" : "ninguno";
}

/** Comunicado copiable para la municipalidad, coherente con los tres casos. `noche` en minúsculas. */
export function comunicadoDistrito(sc: Sector[], noche: string, pie: string, idioma: Idioma = "es"): string {
  const caso = casoDistrito(sc), i = idioma;
  const item = (s: Sector) => t("distrito.com.item", i, { lugar: s.n, pct: Math.round(s.pct * 100), temp: fmt(s.tmin) });
  if (caso === "ninguno") {
    return `${t("v.com.ninguno.titulo", i, { noche })}\n` +
      `${t("v.com.ninguno.linea", i, { noche })}\n` +
      `${textoMasFrios(masFrios(sc), i)}\n` +
      `${t("v.com.ninguno.aviso", i)}\n${pie}`;
  }
  const al = sc.filter((s) => s.prioridad === "Alta"), con = sc.filter((s) => s.helada > 0 && s.prioridad !== "Alta");
  return `${t("distrito.com.titulo", i, { noche })}\n` +
    `${t("distrito.com.prio", i, { lista: al.length ? al.map(item).join("; ") : t("distrito.com.ninguno", i) })}\n` +
    (con.length ? `${t("v.com.parte", i, { lista: con.map(item).join("; ") })}\n` : "") +
    `${t(al.length ? "v.com.recomienda" : "v.com.recomiendaZonas", i)}\n${pie}`;
}

/* ---------------- caso pasado (ejemplo de un día con helada) ---------------- */

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Fecha local de Perú (UTC−5) de una hora 'YYYYMMDDHH' UTC: «10 de agosto de 2026». */
export function fechaLargaDeUtc(hUtc: string, idioma: Idioma = "es"): string {
  const ms = Date.UTC(+hUtc.slice(0, 4), +hUtc.slice(4, 6) - 1, +hUtc.slice(6, 8), +hUtc.slice(8, 10)) - 5 * 3600e3;
  const d = new Date(ms);
  // en quechua, en números (10/8/2026): sin nombres de mes en castellano
  if (idioma === "qu") return `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
}

/** Nombre de cada noche con su fecha («La noche del 11 al 12 de julio»), para un caso pasado.
    Los mismos nombres que da el modelo a un pronóstico de otro día (modelo.ts nocheConFecha). */
export function nochesConFecha(M: Modelo, idioma: Idioma = "es"): { etiqueta: string; corta: string }[] {
  if (!M.H) return [];
  return M.noches.map((n) => nocheConFecha(M.meta.horas_utc, n.clave)[idioma]);
}

/** Cuántos distritos tienen helada en su zona agrícola la noche `noche`, según el pronóstico
    mundial (GFS 27 km, celda más cercana, sin interpolar) y según el afinado a 3 km. Mismas celdas
    agrícolas, mismas horas y mismo umbral (≤ 0 °C) que la tabla; no cuentan los de «pocos datos».
    Null si el pronóstico no trae la entrada GFS. */
export function distritosConHeladaGfs(M: Modelo, noche: number): { gfs: number; fino: number } | null {
  if (!M.H || !M.meta.gfs_grilla?.filas) return null;
  const n = (sc: Sector[]) => sc.filter((s) => !s.pocos && s.helada > 0).length;
  return { gfs: n(M.sectoresGfs(noche)), fino: n(M.sectores(noche)) };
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
 * Altura del 0 °C para «este destino»: recta con el gradiente estándar desde la celda de 3 km
 * del destino (la misma que dibuja el perfil de altura).
 * DECISIÓN A CONFIRMAR por el equipo del modelo: antes la fila de datos usaba M.isocero(h), una
 * regresión sobre toda la grilla, y daba otro número que el perfil (p. ej. 3 334 m contra 3 562 m).
 */
export function isoceroCelda(p: { T: number; z: number }): number {
  return p.z + (p.T / LAPSO) * 1000;
}

/** Hora con la que se abre «Voy a subir»: el inicio de la mejor ventana de día o, si no hay, la hora menos dura. */
export function horaInicialSubir(w: Pick<Ventana, "mejor" | "menosDura">): number {
  return w.mejor ? w.mejor.ini : w.menosDura.h;
}

/**
 * Titular de hielo en la ruta según cuántos tramos son Peligro (hielo probable) y cuántos
 * Cuidado (hielo posible). `num` escribe el número (cifra o palabras, para la voz); textos del catálogo.
 */
export function fraseHielo(peligro: number, cuidado: number, num: (n: number) => string = String, idioma: Idioma = "es"): string {
  const uno = (n: number) => (n === 1 ? "uno" : "varios");
  if (peligro && cuidado) return t(cuidado === 1 ? `v.hielo.ambos.otro.${uno(peligro)}` as Clave : `v.hielo.ambos.otros.${uno(peligro)}` as Clave, idioma, { n: num(peligro), m: num(cuidado) });
  if (peligro) return t(`viajar.titulo.${uno(peligro)}` as Clave, idioma, { n: num(peligro) });
  if (cuidado) return t(`v.hielo.posible.${uno(cuidado)}` as Clave, idioma, { n: num(cuidado) });
  return t("viajar.titulo.no", idioma);
}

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

/* ---------------- Caso real del afinado (portada) ---------------- */

/** Dos pueblos dentro del mismo cuadro de 27 km del pronóstico mundial (GFS), con su valor
 *  afinado a 3 km y el valor único del cuadro grueso. `cuando` dice si los valores son de la
 *  hora `h` o la mínima de la noche `noche`. */
export interface CasoCuadro {
  frio: { n: string; T: number };
  tibio: { n: string; T: number };
  gfs: number;
  cuando: "hora" | "noche";
  h: number;
  noche: number;
}

/** Cuadro de 27 km (fila·columna GFS) en que cae una celda fina. */
export function bloqueGfs(M: Modelo, f: number, c: number): string {
  const g = M.gfsMapa;
  const r = Math.max(0, Math.min(g.filas - 1, Math.floor(f * g.ay + g.by)));
  const k = Math.max(0, Math.min(g.cols - 1, Math.floor(c * g.ax + g.bx)));
  return `${r},${k}`;
}

/** Busca el cuadro de 27 km cuyos pueblos tienen más diferencia entre sí al afinar. Primero
 *  con la hora `h`; si ahí la diferencia es menor de 2 °C, prueba con la mínima de la noche y
 *  se queda con la que más contraste. Null si ningún cuadro tiene dos pueblos. */
export function casoCuadro(M: Modelo, nombres: string[], h: number, noche = 0): CasoCuadro | null {
  const grupos = new Map<string, Lugar[]>();
  for (const n of nombres) {
    const L = M.lugar(n), b = bloqueGfs(M, L.f, L.c), g = grupos.get(b);
    if (g) g.push(L); else grupos.set(b, [L]);
  }
  const horasNoche = M.noches[Math.max(0, Math.min(M.noches.length - 1, noche))]?.horas ?? [h];
  const buscar = (cuando: "hora" | "noche"): CasoCuadro | null => {
    let mejor: CasoCuadro | null = null;
    for (const g of grupos.values()) {
      if (g.length < 2) continue;
      const v = g.map((L) => ({ n: L.n, T: cuando === "hora" ? M.punto(L.f, L.c, h).T : M.minimaNoche(L.f, L.c, noche).T })).sort((a, b) => a.T - b.T);
      const L0 = g[0];
      const gfs = cuando === "hora" ? M.punto(L0.f, L0.c, h, true).T : Math.min(...horasNoche.map((k) => M.punto(L0.f, L0.c, k, true).T));
      const caso: CasoCuadro = { frio: v[0], tibio: v[v.length - 1], gfs, cuando, h, noche };
      if (!mejor || caso.tibio.T - caso.frio.T > mejor.tibio.T - mejor.frio.T) mejor = caso;
    }
    return mejor;
  };
  const a = buscar("hora");
  if (a && a.tibio.T - a.frio.T >= 2) return a;
  const b = buscar("noche");
  if (!a) return b;
  return b && b.tibio.T - b.frio.T > a.tibio.T - a.frio.T ? b : a;
}

/* ---------------- Acciones concretas (Mi chacra, Voy a viajar, Mi distrito) ---------------- */

/** Por debajo de este valor (°C) en el pueblo ya conviene tener la chacra protegida. */
export const UMBRAL_PROTEGER = 2;

/**
 * Primera hora de la lista en que la temperatura baja de `umbral` (estrictamente menor).
 * `horas` son índices del pronóstico y `temps` sus temperaturas, en el mismo orden. Null si ninguna.
 */
export function primeraHoraBajo(horas: number[], temps: number[], umbral = UMBRAL_PROTEGER): number | null {
  for (let k = 0; k < horas.length; k++) if (temps[k] < umbral) return horas[k];
  return null;
}

/** Hora límite para proteger la chacra: primera hora de la noche (18 h–7 h) en que la celda del pueblo baja de 2 °C. */
export function horaLimiteChacra(M: Modelo, L: Pick<Lugar, "f" | "c">, noche: number): number | null {
  const n = M.noches[Math.max(0, Math.min(M.noches.length - 1, noche))];
  if (!n) return null;
  return primeraHoraBajo(n.horas, n.horas.map((h) => M.punto(L.f, L.c, h).T));
}

/** Qué decir en «Qué hacer»: acciones prácticas solo si se espera helada o está cerca de 0 °C. */
export interface AccionesChacra {
  /** true si hay que proteger (helada o cerca de 0 °C). */
  proteger: boolean;
  /** Claves de las acciones, en orden (2 a 4). Vacío si no hace falta proteger. */
  acciones: Clave[];
  /** Helada negra: aclarar que puede dañar sin escarcha visible. */
  negra: boolean;
}

/**
 * Acciones prudentes y conocidas según la mínima `T` de la noche y el tipo de helada.
 * `conHora`: si hay hora límite, «Cubra … antes de {hora}»; si no, «al anochecer».
 * Sin helada ni cerca de 0 °C no se inventan acciones.
 */
export function accionesChacra(T: number, tipo: TipoHelada, conHora: boolean): AccionesChacra {
  if (T > CERCA_CERO) return { proteger: false, acciones: [], negra: false };
  const cubra: Clave = conHora ? "acc.cubra" : "acc.cubra.anochecer";
  if (T > 0) return { proteger: true, acciones: [cubra, "acc.riegue"], negra: false };
  const acciones: Clave[] = ["acc.riegue", cubra, "acc.animales"];
  if (T <= -3) acciones.push("acc.coseche");
  return { proteger: true, acciones, negra: tipo === "negra" };
}

/** Enlace para compartir un texto por WhatsApp (sin número: la persona elige el chat). */
export function enlaceWhatsApp(texto: string): string {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

/* ---- El cuadrito más frío del distrito ---- */

/** Celda agrícola (DEM < 4 300 m) con la mínima más baja de la lista; a igual mínima, la primera. */
export function celdaMasFria(celdas: number[], dem: ArrayLike<number>, minima: (i: number) => number): { i: number; T: number; z: number } | null {
  let mejor: { i: number; T: number; z: number } | null = null;
  for (const i of celdas) {
    if (!(dem[i] < ZONA_AGRICOLA_M)) continue;
    const T = minima(i);
    if (!mejor || T < mejor.T) mejor = { i, T, z: dem[i] };
  }
  return mejor;
}

export interface CuadritoFrio {
  f: number; c: number; T: number; z: number;
  /** Nombre del distrito (límite oficial) o null si se usó la zona de 15 × 15 km alrededor del lugar. */
  distrito: string | null;
  /** true si la celda más fría es la misma del lugar. */
  esLaDelLugar: boolean;
  /** Celdas agrícolas revisadas. */
  n: number;
}

/**
 * Cuadrito agrícola más frío de la noche en el distrito que contiene la celda (f, c). Con los límites
 * oficiales usa las celdas del distrito (o las del distrito con `ubigeo`, si se da); sin ellos, las
 * 5 × 5 celdas (unos 15 × 15 km) alrededor, como el plan B de «Mi distrito».
 */
export function cuadritoMasFrio(M: Modelo, f: number, c: number, noche: number, distritos: DistritoCeldas[] | null = M.distritos, ubigeo?: string): CuadritoFrio | null {
  const C = M.C, i0 = f * C + c;
  const d = distritos ? (ubigeo ? distritos.find((x) => x.ubigeo === ubigeo) : distritos.find((x) => x.celdas.includes(i0))) : undefined;
  let celdas: number[];
  if (d) celdas = d.celdas;
  else {
    celdas = [];
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      const ff = f + a, cc = c + b;
      if (ff >= 0 && cc >= 0 && ff < M.F && cc < M.C) celdas.push(ff * C + cc);
    }
  }
  const m = celdaMasFria(celdas, M.dem, (i) => M.minimaNoche(Math.floor(i / C), i % C, noche).T);
  if (!m) return null;
  return {
    f: Math.floor(m.i / C), c: m.i % C, T: m.T, z: m.z, distrito: d ? d.distrito : null, esLaDelLugar: m.i === i0,
    n: celdas.filter((i) => M.dem[i] < ZONA_AGRICOLA_M).length,
  };
}

/* ---- Voy a viajar: mejor horario para cruzar ---- */

/** Riesgo de una hora en toda la ruta: 0 sin hielo, 1 hielo posible (medio), 2 hielo probable (alto). */
export interface HoraRuta {
  h: number;
  local: number;
  nivel: 0 | 1 | 2;
  /** Tramo con hielo del nivel más alto a esa hora (el más frío), o null. */
  tramo: string | null;
}

export interface Rango { ini: number; fin: number }

export interface RecoHorario {
  /** sinRiesgo: ninguna hora con hielo; todo: hielo probable en todas las horas; normal: hay horas mejores y peores. */
  caso: "sinRiesgo" | "todo" | "normal";
  /** Mejor tramo de horas para cruzar (h inicial y final, inclusivas). */
  mejor: Rango | null;
  /** true si en el mejor tramo aún hay hielo posible («Cuidado»). */
  mejorCuidado: boolean;
  /** Primer tramo de horas a evitar (hielo probable; si no lo hay, hielo posible). */
  evitar: Rango | null;
  /** Nivel del tramo a evitar (2 probable, 1 posible). */
  nivelEvitar: 0 | 1 | 2;
  /** Tramo de la ruta donde más se repite el hielo en las horas a evitar. */
  lugar: string | null;
  /** true si hay otro periodo con el mismo riesgo más adelante (por ejemplo, la noche siguiente). */
  otraVez: boolean;
}

/** Tramos consecutivos de horas que cumplen `ok`. */
function rachas(hs: HoraRuta[], ok: (x: HoraRuta) => boolean): Rango[] {
  const out: Rango[] = [];
  let act: Rango | null = null;
  for (const x of hs) {
    if (ok(x)) { if (act && act.fin === x.h - 1) act.fin = x.h; else { act = { ini: x.h, fin: x.h }; out.push(act); } }
    else act = null;
  }
  return out;
}
const masLarga = (r: Rango[]) => r.reduce<Rango | null>((a, b) => (!a || b.fin - b.ini > a.fin - a.ini ? b : a), null);

/**
 * Recomendación de horario a partir del riesgo por hora en la ruta. El mejor tramo se busca primero de
 * día (6 a. m.–5 p. m.) y sin hielo; si no hay, sin hielo a cualquier hora; si tampoco, con hielo
 * posible (de día y luego a cualquier hora). Función pura (se prueba aparte).
 */
export function recomendacionHorario(hs: HoraRuta[]): RecoHorario {
  const vacio: RecoHorario = { caso: "sinRiesgo", mejor: null, mejorCuidado: false, evitar: null, nivelEvitar: 0, lugar: null, otraVez: false };
  if (!hs.length) return vacio;
  const maxNivel = Math.max(...hs.map((x) => x.nivel)) as 0 | 1 | 2;
  if (maxNivel === 0) return { ...vacio, mejor: { ini: hs[0].h, fin: hs[hs.length - 1].h } };
  const evitarR = rachas(hs, (x) => x.nivel === maxNivel);
  const evitar = evitarR[0];
  // tramo más repetido en las horas a evitar
  const cuenta = new Map<string, number>();
  for (const x of hs) if (x.h >= evitar.ini && x.h <= evitar.fin && x.tramo) cuenta.set(x.tramo, (cuenta.get(x.tramo) ?? 0) + 1);
  const lugar = [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const base = { evitar, nivelEvitar: maxNivel, lugar, otraVez: evitarR.length > 1 };
  if (hs.every((x) => x.nivel === 2)) return { ...base, caso: "todo", mejor: null, mejorCuidado: false };
  const dia = (x: HoraRuta) => esDeDia(x.local);
  let mejor = masLarga(rachas(hs, (x) => x.nivel === 0 && dia(x))) ?? masLarga(rachas(hs, (x) => x.nivel === 0));
  let mejorCuidado = false;
  if (!mejor) {
    mejor = masLarga(rachas(hs, (x) => x.nivel <= 1 && dia(x))) ?? masLarga(rachas(hs, (x) => x.nivel <= 1));
    mejorCuidado = true;
  }
  return { ...base, caso: "normal", mejor, mejorCuidado };
}

/** Riesgo por hora en toda la ruta desde la hora `desde` hasta el final del pronóstico. */
export function riesgoPorHora(M: Modelo, desde = 0): HoraRuta[] {
  const out: HoraRuta[] = [];
  for (let h = Math.max(0, desde); h < M.H; h++) {
    const r = M.hieloRuta(h);
    const nivel = (r.some((p) => p.riesgo === "alto") ? 2 : r.some((p) => p.riesgo === "medio") ? 1 : 0) as 0 | 1 | 2;
    const peor = nivel ? r.filter((p) => (nivel === 2 ? p.riesgo === "alto" : p.riesgo === "medio") && p.tramo.indexOf("→") > 0).sort((a, b) => a.T - b.T)[0] : undefined;
    out.push({ h, local: M.horas[h].local, nivel, tramo: peor ? peor.tramo : null });
  }
  return out;
}

/* ---- Mi distrito: mensaje breve para la radio o el grupo ---- */

const ORDEN_PRIO = { Alta: 0, Media: 1, Baja: 2 } as const;

/** Distritos a avisar primero: con helada y datos suficientes, por prioridad, luego % con helada y mínima. */
export function distritosAvisar(sc: Sector[], n = 3): Sector[] {
  return sc.filter((s) => !s.pocos && s.helada > 0)
    .sort((a, b) => ORDEN_PRIO[a.prioridad] - ORDEN_PRIO[b.prioridad] || b.pct - a.pct || a.tmin - b.tmin)
    .slice(0, n);
}

/**
 * Mensaje breve para leer en la radio o mandar al grupo de la municipalidad: la noche, los distritos a
 * avisar primero (con % de zona agrícola con helada), la mínima esperada y una recomendación.
 * `noche` en minúsculas; `pie` con la fuente y el sello del pronóstico.
 */
export function mensajeRadio(sc: Sector[], noche: string, pie: string, idioma: Idioma = "es"): string {
  const i = idioma, primeros = distritosAvisar(sc);
  const conDatos = sc.filter((s) => !s.pocos && Number.isFinite(s.tmin));
  const frio = conDatos.slice().sort((a, b) => a.tmin - b.tmin)[0];
  const lineas = [t("acc.radio.titulo", i, { noche })];
  if (!primeros.length) {
    lineas.push(t("acc.radio.sin", i, { noche }));
    if (frio) lineas.push(t("acc.radio.minima", i, { temp: fmt(frio.tmin, 0), lugar: frio.n }));
    lineas.push(t("acc.radio.sin.reco", i));
  } else {
    const item = (s: Sector) => t("acc.radio.item", i, { lugar: s.n, pct: Math.round(s.pct * 100) });
    lineas.push(t("acc.radio.primero", i, { lista: primeros.map(item).join(", ") }));
    if (frio) lineas.push(t("acc.radio.minima", i, { temp: fmt(frio.tmin, 0), lugar: frio.n }));
    lineas.push(t(primeros.some((s) => s.prioridad === "Alta") ? "acc.radio.reco.alta" : "acc.radio.reco", i));
  }
  lineas.push(pie);
  return lineas.join("\n");
}
