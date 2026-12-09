/* «Cultivos sobre el mapa» (Mi chacra): categoría de riesgo de cada celda de 3 km para el cultivo
   elegido. Usa los umbrales de datos/cultivos.ts (no los cambia) y la mínima de la noche de cada
   celda, la misma que pinta la capa de heladas. Funciones puras: las usan escena.ts, los dos
   motores (por medio de los códigos) y la leyenda. */
import { CULTIVOS, riesgoCultivo, type Cultivo, type EtapaCultivo } from "./cultivos";

/** Riesgo para el cultivo en una celda agrícola: llega al umbral, queda cerca (hasta 2 °C sobre él) o no. */
export type CatCultivo = "riesgo" | "cerca" | "sin";
/** Margen sobre el umbral que todavía se marca como «cerca» (°C). */
export const MARGEN_CERCA = 2;
/** Códigos por celda que reciben los motores: 0 fuera de la zona agrícola (sin color). */
export const CODIGO_CAT = { fuera: 0, sin: 1, cerca: 2, riesgo: 3 } as const;

export const LISTA_CULTIVOS = Object.keys(CULTIVOS) as Cultivo[];

/** Umbral que se compara en el mapa (con «Cualquier etapa», el más sensible); undefined si no hay umbral verificado. */
export function umbralMapa(cultivo: Cultivo, etapa: EtapaCultivo = "desconocida"): number | undefined {
  return riesgoCultivo(0, cultivo, etapa).umbral;
}

/** Categoría de una mínima frente al umbral; null si falta la mínima o el umbral. */
export function categoriaCultivo(minima: number, umbral: number | undefined): CatCultivo | null {
  if (umbral === undefined || !Number.isFinite(minima) || !Number.isFinite(umbral)) return null;
  if (minima <= umbral) return "riesgo";
  if (minima <= umbral + MARGEN_CERCA) return "cerca";
  return "sin";
}

/** Código de una celda: fuera de la zona agrícola (o sin dato) 0; si no, su categoría. */
export function codigoCelda(minima: number, agricola: boolean, umbral: number): number {
  if (!agricola) return CODIGO_CAT.fuera;
  const c = categoriaCultivo(minima, umbral);
  return c ? CODIGO_CAT[c] : CODIGO_CAT.fuera;
}

/** Códigos de todas las celdas de la noche (mismo orden que NocheMotor: fila por fila). */
export function categoriasCeldas(T: ArrayLike<number>, agricola: ArrayLike<number>, umbral: number): Uint8Array {
  const out = new Uint8Array(T.length);
  for (let i = 0; i < T.length; i++) out[i] = codigoCelda(T[i], !!agricola[i], umbral);
  return out;
}

/** Elección del cultivo guardada en el navegador (la comparten la tarjeta y la barra del mapa). */
export interface EleccionCultivo {
  cultivo: Cultivo;
  etapa: EtapaCultivo;
  /** ¿Se pinta el riesgo del cultivo en el mapa? false = «Ninguno» (mapa normal de heladas). */
  mapa: boolean;
}
export const ELECCION_INICIAL: EleccionCultivo = { cultivo: "papa", etapa: "desconocida", mapa: false };

export const etapasDe = (cultivo: Cultivo): EtapaCultivo[] =>
  ["desconocida", ...(Object.keys(CULTIVOS[cultivo].umbrales) as EtapaCultivo[]), "madurez"];

/** Lee la elección guardada (JSON); un dato viejo o inválido vuelve a la inicial. */
export function leerEleccionGuardada(texto: string | null): EleccionCultivo {
  try {
    const d = JSON.parse(texto ?? "null") as Partial<EleccionCultivo> | null;
    if (d?.cultivo && LISTA_CULTIVOS.includes(d.cultivo)) {
      const etapa = d.etapa && etapasDe(d.cultivo).includes(d.etapa) ? d.etapa : "desconocida";
      return { cultivo: d.cultivo, etapa, mapa: d.mapa === true };
    }
  } catch { /* dato inválido */ }
  return { ...ELECCION_INICIAL };
}

/** Umbral que pinta el mapa para la elección (undefined: mapa normal, por «Ninguno» o por falta de umbral). */
export function umbralEnMapa(e: EleccionCultivo): number | undefined {
  return e.mapa ? umbralMapa(e.cultivo, e.etapa) : undefined;
}
