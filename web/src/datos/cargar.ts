import type { Campo, MetaPronostico } from "./formato";

export interface PronosticoCrudo {
  meta: MetaPronostico;
  /** fino[h] y gfs[h]: campos ya en unidades reales; gfs en su grilla de 17 x 13 (fila 0 = norte). */
  fino: Campo[];
  gfs: Campo[];
  origen: string; // carpeta de la que se leyó
  /** Sin red: el service worker (public/sw.js) respondió con lo guardado en el celular. */
  desdeCache?: boolean;
}

/** Cabecera que pone public/sw.js en las respuestas que salen de su caché por falta de red. */
export const CABECERA_CACHE = "X-Desde-Cache";

const VARS = ["RH", "T", "U", "V"] as const;

/** Convierte el binario int16 en campos por hora. Exportada para las pruebas. */
export function decodificar(meta: MetaPronostico, buf: ArrayBuffer): { fino: Campo[]; gfs: Campo[] } {
  if (meta.esquema !== 1) throw new Error(`esquema ${meta.esquema} no soportado`);
  const H = meta.horas_utc.length;
  const nF = meta.grilla.filas * meta.grilla.cols;
  const nG = meta.gfs_grilla.filas * meta.gfs_grilla.cols;
  const esperado = (H * 4 * (nF + nG)) * 2;
  if (buf.byteLength !== esperado) throw new Error(`binario de ${buf.byteLength} bytes; se esperaban ${esperado}`);
  const dv = new DataView(buf);
  const leer = (offset: number, n: number) => {
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = dv.getInt16((offset + i) * 2, true) * meta.escala;
    return a;
  };
  const bloque = (base: number, n: number): Campo[] => {
    const out: Campo[] = [];
    for (let h = 0; h < H; h++) {
      const c = {} as Record<(typeof VARS)[number], Float32Array>;
      VARS.forEach((v, k) => (c[v] = leer(base + (h * 4 + k) * n, n)));
      out.push(c);
    }
    return out;
  };
  return { fino: bloque(0, nF), gfs: bloque(H * 4 * nF, nG) };
}

/** Dirección del binario de una corrida: ?v=<generado_utc> (el servidor estático ignora la consulta). */
export const urlBinario = (carpeta: string, meta: Pick<MetaPronostico, "binario" | "generado_utc">) =>
  `${carpeta}/${meta.binario.archivo}?v=${encodeURIComponent(meta.generado_utc)}`;

async function intentar(carpeta: string): Promise<PronosticoCrudo> {
  const r = await fetch(`${carpeta}/pronostico.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${carpeta}: ${r.status}`);
  const meta = (await r.json()) as MetaPronostico;
  // el binario se pide con la fecha de generación en la dirección: el service worker lo guarda por
  // versión, así sin red nunca se junta un pronostico.json con el binario de otra corrida
  const b = await fetch(urlBinario(carpeta, meta), { cache: "no-cache" });
  if (!b.ok) throw new Error(`${carpeta}/${meta.binario.archivo}: ${b.status}`);
  return { meta, ...decodificar(meta, await b.arrayBuffer()), origen: carpeta, desdeCache: r.headers.get(CABECERA_CACHE) === "1" };
}

/** Lee el pronóstico publicado; si no hay, el de ejemplo que viene con la página. */
export async function cargarPronostico(): Promise<PronosticoCrudo> {
  try {
    return await intentar("datos");
  } catch {
    return await intentar("ejemplo");
  }
}

/** Carpeta del caso pasado con helada (salida real del modelo con el GFS de archivo de esa fecha). */
export const CARPETA_CASO_HELADA = "ejemplo-helada";

/** Solo los metadatos del caso pasado (para rotular el botón); null si no está o no es un caso pasado. */
export async function leerMetaCasoHelada(): Promise<MetaPronostico | null> {
  try {
    const r = await fetch(`${CARPETA_CASO_HELADA}/pronostico.json`, { cache: "no-cache" });
    if (!r.ok) return null;
    const meta = (await r.json()) as MetaPronostico;
    return meta.pasado && !meta.ejemplo ? meta : null;
  } catch {
    return null;
  }
}

/** El caso pasado completo. Falla si no está o si no trae los metadatos de fecha. */
export async function cargarCasoHelada(): Promise<PronosticoCrudo> {
  const p = await intentar(CARPETA_CASO_HELADA);
  if (!p.meta.pasado || p.meta.ejemplo) throw new Error("el caso de helada no trae su fecha");
  return p;
}
