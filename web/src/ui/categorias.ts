/* Palabras que acompañan a los colores de categoría, para no depender solo del color
   (daltonismo, pantallas con poco brillo, impresión en blanco y negro). */
import type { Riesgo, Semaforo } from "../datos/modelo";

/** Semáforo de montaña: palabra de acción y nombre del color. */
export const SEM_PALABRA: Record<Semaforo, string> = { verde: "Bien", ambar: "Cuidado", rojo: "Peligro" };
export const SEM_COLOR: Record<Semaforo, string> = { verde: "Verde", ambar: "Ámbar", rojo: "Rojo" };
export const SEM_LEYENDA: Record<Semaforo, string> = { verde: "Verde · Bien", ambar: "Ámbar · Cuidado", rojo: "Rojo · Peligro" };

/** Hielo en la vía: bajo, medio, alto. */
export const RIESGO_PALABRA: Record<Riesgo, string> = { bajo: "Bien", medio: "Cuidado", alto: "Peligro" };
export const RIESGO_DETALLE: Record<Riesgo, string> = { bajo: "hielo poco probable", medio: "hielo posible", alto: "hielo probable" };
export const RIESGO_LEYENDA: Record<Riesgo, string> = { bajo: "Verde · Bien", medio: "Ámbar · Cuidado", alto: "Violeta · Peligro" };

/** Prioridad de los distritos. */
export const PRIORIDAD_PALABRA = { Alta: "Prioridad alta", Media: "Prioridad media", Baja: "Prioridad baja" } as const;
export const PRIORIDAD_LEYENDA = { Alta: "Rojo · Prioridad alta", Media: "Ámbar · Prioridad media", Baja: "Verde · Prioridad baja" } as const;

/** Temperatura de las barras de la noche (mismos cortes que colorT). */
export const palabraTemp = (t: number) => (t <= -3 ? "Helada fuerte" : t <= 0 ? "Helada" : t <= 3 ? "Cerca de 0 °C" : "Sin helada");

/** Rayado blanco que se superpone al color de «peligro» (se distingue sin ver el color). */
export const RAYADO = "repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 2px,transparent 2px 5px)";
/** Puntos finos para «cuidado». */
export const PUNTEADO = "radial-gradient(rgba(29,31,36,.35) 1px,transparent 1.4px) 0 0/4px 4px";

/** Fondo CSS de una categoría con su marca: liso (bien), punteado (cuidado) o rayado (peligro). */
export function fondoCategoria(color: string, nivel: 0 | 1 | 2): string {
  return nivel === 2 ? `${RAYADO},${color}` : nivel === 1 ? `${PUNTEADO},${color}` : color;
}
export const NIVEL_SEM: Record<Semaforo, 0 | 1 | 2> = { verde: 0, ambar: 1, rojo: 2 };
export const NIVEL_RIESGO: Record<Riesgo, 0 | 1 | 2> = { bajo: 0, medio: 1, alto: 2 };
