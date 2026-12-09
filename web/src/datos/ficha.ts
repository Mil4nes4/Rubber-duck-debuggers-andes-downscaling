/* «Mi distrito»: ficha del distrito elegido. Solo usa lo que la página ya tiene (pronóstico afinado,
   entrada GFS de 27 km, relieve de celdas.json, límites IGN/INEI cruzados con la grilla y la lista
   de pueblos); no agrega cifras externas. Funciones puras (sin DOM ni WebGL), probadas en ficha.test.ts. */
import { haciaLas, t, type Idioma } from "../i18n/textos";
import { fmt, miles } from "../ui/texto";
import { ZONA_AGRICOLA_M, type DistritoCeldas, type Modelo, type Sector } from "./modelo";

/** Mediana de una lista de números (null si está vacía). */
export function mediana(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Celdas agrícolas (índices fila*cols+col) de la zona de un distrito, las mismas que usa la tabla:
 * con límites oficiales, las del distrito bajo 4 300 m; sin ellos, las 5 × 5 celdas alrededor de la
 * capital que no pasan de 4 300 m (plan B de modelo.ts).
 */
export function celdasAgricolas(M: Pick<Modelo, "F" | "C" | "dem">, s: Pick<Sector, "f" | "c" | "ubigeo" | "limites">, distritos: DistritoCeldas[] | null): number[] {
  const d = s.limites && s.ubigeo && distritos ? distritos.find((x) => x.ubigeo === s.ubigeo) : undefined;
  if (d) return d.celdas.filter((i) => M.dem[i] < ZONA_AGRICOLA_M);
  const out: number[] = [];
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const f = s.f + a, c = s.c + b;
    if (f < 0 || c < 0 || f >= M.F || c >= M.C) continue;
    if (M.dem[f * M.C + c] > ZONA_AGRICOLA_M) continue;
    out.push(f * M.C + c);
  }
  return out;
}

/** Tipo de helada que predomina en las celdas con helada: la que más se repite; «ambas» si empatan. */
export type TipoPredominante = "blanca" | "negra" | "ambas" | null;
export function tipoPredominante(blanca: number, negra: number): TipoPredominante {
  if (!blanca && !negra) return null;
  return blanca > negra ? "blanca" : negra > blanca ? "negra" : "ambas";
}

export interface NocheFicha {
  /** Índice de la noche en M.noches. */
  noche: number;
  tmin: number; pct: number; helada: number;
  prioridad: Sector["prioridad"]; pocos: boolean;
}

export interface FichaDistrito {
  /** Fila de la tabla (afinado a 3 km, noche elegida). */
  s: Sector;
  /** Número de celdas agrícolas de 3 km revisadas. */
  n: number;
  /** Celda agrícola más fría y hora (índice del pronóstico) de su mínima. Null sin celdas agrícolas. */
  fria: { f: number; c: number; T: number; h: number; z: number } | null;
  /** Mínima típica (mediana de las mínimas de la noche en sus celdas agrícolas). */
  tipica: number | null;
  /** Rango de altura de la zona agrícola (relieve medio de cada celda, m). */
  alt: { min: number; max: number } | null;
  /** Celdas con helada blanca y negra y el tipo que predomina. */
  tipo: { blanca: number; negra: number; predomina: TipoPredominante };
  /** Pronóstico mundial (GFS 27 km) para el mismo distrito, noche, celdas y umbral; null si no hay entrada GFS. */
  gfs: { pct: number; tmin: number; helada: number; hielaGfs: boolean; hielaFino: boolean; cambia: boolean } | null;
  /** Pueblos de la lista de la página dentro del distrito (o de la zona de 15 × 15 km, sin límites). */
  pueblos: string[];
  /** Las noches del pronóstico para este distrito (una o dos). */
  noches: NocheFicha[];
}

/** El mismo distrito en otra lista de sectores (por ubigeo si lo hay; si no, por nombre). */
export const mismoSector = (lista: Sector[], s: Pick<Sector, "n" | "ubigeo">) => lista.find((q) => (s.ubigeo ? q.ubigeo === s.ubigeo : q.n === s.n));

/**
 * Ficha del distrito `s` para la noche `noche`.
 * `pueblos`: nombres de la lista de la página («Mi chacra»). `gfs`: M.sectoresGfs(noche), si el
 * pronóstico trae la entrada GFS (si no, se omite la comparación). `porNoche(n)`: M.sectores(n).
 */
export function fichaDistrito(M: Modelo, s: Sector, noche: number, o: {
  distritos: DistritoCeldas[] | null; pueblos: string[]; gfs?: Sector[] | null; porNoche?: (n: number) => Sector[];
}): FichaDistrito {
  const C = M.C, celdas = celdasAgricolas(M, s, o.distritos);
  let fria: FichaDistrito["fria"] = null, blanca = 0, negra = 0, zmin = Infinity, zmax = -Infinity;
  const mins: number[] = [];
  for (const i of celdas) {
    const f = Math.floor(i / C), c = i % C, m = M.minimaNoche(f, c, noche), z = M.dem[i];
    mins.push(m.T);
    if (!fria || m.T < fria.T) fria = { f, c, T: m.T, h: m.h, z };
    if (m.helada === "blanca") blanca++; else if (m.helada === "negra") negra++;
    if (z < zmin) zmin = z;
    if (z > zmax) zmax = z;
  }
  // pueblos de la lista dentro del distrito (con límites) o de la zona alrededor de la capital (sin ellos)
  const d = s.limites && s.ubigeo && o.distritos ? o.distritos.find((x) => x.ubigeo === s.ubigeo) : undefined;
  const pueblos = o.pueblos.filter((n) => {
    const L = M.lugares.find((l) => l.n === n);
    if (!L) return false;
    return d ? d.celdas.includes(L.f * C + L.c) : !s.limites && Math.abs(L.f - s.f) <= 2 && Math.abs(L.c - s.c) <= 2;
  });
  const g = o.gfs ? mismoSector(o.gfs, s) : undefined;
  const gfs = g && Number.isFinite(g.tmin) && Number.isFinite(s.tmin)
    ? { pct: g.pct, tmin: g.tmin, helada: g.helada, hielaGfs: g.helada > 0, hielaFino: s.helada > 0, cambia: (g.helada > 0) !== (s.helada > 0) }
    : null;
  const noches: NocheFicha[] = [];
  if (o.porNoche) {
    for (let n = 0; n < Math.min(2, M.noches.length); n++) {
      const q = mismoSector(o.porNoche(n), s);
      if (q) noches.push({ noche: n, tmin: q.tmin, pct: q.pct, helada: q.helada, prioridad: q.prioridad, pocos: !!q.pocos });
    }
  }
  return {
    s, n: celdas.length, fria, tipica: mediana(mins), alt: celdas.length ? { min: zmin, max: zmax } : null,
    tipo: { blanca, negra, predomina: tipoPredominante(blanca, negra) }, gfs, pueblos, noches,
  };
}

/**
 * Aviso corto del distrito, listo para copiar o mandar por WhatsApp. `noche` en minúsculas; `pie` con
 * la fuente y el sello del pronóstico. Prudente: «se espera», sin cifras que la página no calcula.
 */
export function avisoDistrito(fi: FichaDistrito, M: Pick<Modelo, "horas" | "H">, noche: string, pie: string, idioma: Idioma = "es"): string {
  const i = idioma, s = fi.s, hay = s.helada > 0;
  const lineas = [t(hay ? "ficha.aviso.titulo" : "ficha.aviso.titulo.sin", i, { distrito: s.n, noche })];
  if (hay) lineas.push(t("ficha.aviso.helada", i, { pct: Math.round(s.pct * 100), area: miles(s.area) }));
  else lineas.push(t("ficha.aviso.sinHelada", i));
  if (s.pocos) lineas.push(t("ficha.aviso.pocos", i));
  else if (hay) lineas.push(t("ficha.aviso.prioridad", i, { prio: t(`prioridad.${s.prioridad}`, i) }));
  if (fi.fria) {
    const hl = M.horas[Math.max(0, Math.min(M.H - 1, fi.fria.h))]?.local ?? 0;
    lineas.push(t("ficha.aviso.minima", i, { temp: fmt(fi.fria.T), hacia: haciaLas(hl, i), alt: miles(fi.fria.z) }));
  }
  if (hay && fi.tipo.predomina === "negra") lineas.push(t("ficha.aviso.negra", i));
  else if (hay && fi.tipo.predomina === "blanca") lineas.push(t("ficha.aviso.blanca", i));
  lineas.push(t(!hay ? "acc.radio.sin.reco" : s.prioridad === "Alta" && !s.pocos ? "acc.radio.reco.alta" : "acc.radio.reco", i));
  lineas.push(pie);
  return lineas.join("\n");
}
