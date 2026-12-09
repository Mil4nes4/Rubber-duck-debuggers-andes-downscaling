/* Colores de las capas del mapa por clases. Son los mismos del sombreador del relieve
   (motor/sombreadores.ts: bandaT, bandaRH, bandaV y la capa de heladas): si se cambia uno,
   cambiar el otro. Así, en la leyenda y en el mapa, mismo color = mismo rango. */

/** Clases de cada variable: colores de menor a mayor y los cortes entre una clase y la siguiente. */
export const BANDAS = {
  temp: { colores: ["#2e1250", "#5c2e8a", "#3d73d4", "#8fb8eb", "#f2e3a1", "#f5ba57", "#ed7a33", "#c7302e"], cortes: ["−8", "−3", "0", "3", "8", "13", "18"] },
  humedad: { colores: ["#edc27a", "#9ed1c7", "#4f99d9", "#1a54b0"], cortes: ["40", "60", "80"] },
  viento: { colores: ["#bfe6d4", "#40a06b", "#e3a133", "#d1473d"], cortes: ["15", "29", "43"] },
} as const;

/** Heladas de la noche (solo zona agrícola). «sin»: el relieve sin color (gris en la vista Datos). */
/** Negra en gris muy oscuro: el violeta queda solo para «helada fuerte» de la escala de temperatura. */
export const HELADA = { negra: "#2b2e3a", blanca: "#d6edff", cerca: "#8fb8eb", sin: "#b9b6ae" } as const;

/** Clase de temperatura (índice en BANDAS.temp) con los mismos cortes que el sombreador. */
export function claseTemp(t: number): number {
  const cortes = [-8, -3, 0, 3, 8, 13, 18];
  const i = cortes.findIndex((c) => t <= c);
  return i < 0 ? cortes.length : i;
}

/** Fondo CSS con franjas de igual ancho y bordes duros (sin degradé entre clases). */
export function gradienteBandas(colores: readonly string[]): string {
  const n = colores.length;
  return `linear-gradient(90deg,${colores.map((c, k) => `${c} ${((k / n) * 100).toFixed(2)}% ${(((k + 1) / n) * 100).toFixed(2)}%`).join(",")})`;
}
