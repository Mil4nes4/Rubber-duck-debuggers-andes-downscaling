/* Búsqueda de lugares por nombre y por ubicación. Funciones puras, sin DOM. */

/** Texto sin tildes, en minúsculas y con espacios simples («Cátac» → «catac»). */
export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Nombres que contienen lo escrito, sin distinguir tildes ni mayúsculas.
 * Primero los que empiezan igual (o tienen una palabra que empieza igual); el resto después.
 * Con la consulta vacía devuelve la lista completa.
 */
/** Forma «como suena»: junta letras que se confunden al escribir («Huaraz» y «huaras», «Yungay» y «llungai»). */
export function sonido(s: string): string {
  return normalizar(s).replace(/z/g, "s").replace(/c([ei])/g, "s$1").replace(/qu([ei])/g, "k$1").replace(/c/g, "k")
    .replace(/v/g, "b").replace(/ll/g, "y").replace(/i\b/g, "y").replace(/h/g, "").replace(/(.)\1+/g, "$1");
}

export function filtrarLugares(nombres: string[], consulta: string): string[] {
  const q = normalizar(consulta);
  if (!q) return nombres.slice();
  const exacto = filtrarCon(nombres, q, normalizar);
  if (exacto.length) return exacto;
  // sin resultados: se prueba por cómo suena (errores comunes de escritura)
  const parecido = filtrarCon(nombres, sonido(consulta), sonido);
  if (parecido.length) return parecido;
  // caseríos que no están en la lista: se ofrece el pueblo de referencia más cercano
  const ref = Object.entries(CASERIOS).find(([c]) => c.startsWith(q) && q.length >= 3)?.[1];
  return ref && nombres.includes(ref) ? [ref] : [];
}

/** Caseríos sin celda propia en la lista → pueblo de referencia (Huashao y Loma: helada del 10/12/2025, INDECI). */
const CASERIOS: Record<string, string> = { huashao: "Yungay", loma: "Yungay" };

function filtrarCon(nombres: string[], q: string, forma: (s: string) => string): string[] {
  if (!q) return [];
  const inicio: string[] = [], palabra: string[] = [], dentro: string[] = [];
  for (const n of nombres) {
    const t = forma(n);
    if (t.startsWith(q)) inicio.push(n);
    else if (t.split(" ").some((p) => p.startsWith(q))) palabra.push(n);
    else if (t.includes(q)) dentro.push(n);
  }
  return [...inicio, ...palabra, ...dentro];
}

/** Distancia en km entre dos puntos (fórmula del semiverseno). */
export function distanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export interface Zona { latMin: number; latMax: number; lonMin: number; lonMax: number }

/** Rectángulo que cubre una grilla de latitudes y longitudes. */
export function zonaDe(lats: number[], lons: number[]): Zona {
  return { latMin: Math.min(...lats), latMax: Math.max(...lats), lonMin: Math.min(...lons), lonMax: Math.max(...lons) };
}

export const dentroDeZona = (z: Zona, lat: number, lon: number) => lat >= z.latMin && lat <= z.latMax && lon >= z.lonMin && lon <= z.lonMax;

export interface ConCoordenadas { n: string; lat: number; lon: number }

/**
 * Lugar más cercano a una posición, o null si la posición está fuera de la zona del pronóstico
 * (o no hay lugares).
 */
export function lugarMasCercano<T extends ConCoordenadas>(lugares: T[], lat: number, lon: number, zona: Zona): { L: T; km: number } | null {
  if (!dentroDeZona(zona, lat, lon) || !lugares.length) return null;
  let mejor: { L: T; km: number } | null = null;
  for (const L of lugares) {
    const km = distanciaKm(lat, lon, L.lat, L.lon);
    if (!mejor || km < mejor.km) mejor = { L, km };
  }
  return mejor;
}
