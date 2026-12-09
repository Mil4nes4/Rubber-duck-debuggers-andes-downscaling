/* Palabras que acompañan a los colores de categoría, para no depender solo del color
   (daltonismo, pantallas con poco brillo, impresión en blanco y negro). */
import type { Riesgo, Semaforo } from "../datos/modelo";
import { t, type Idioma } from "../i18n/textos";

/** Semáforo de montaña: palabra de acción y nombre del color. */
export const SEM_PALABRA: Record<Semaforo, string> = { verde: "Bien", ambar: "Cuidado", rojo: "Peligro" };
export const SEM_COLOR: Record<Semaforo, string> = { verde: "Verde", ambar: "Ámbar", rojo: "Rojo" };
export const SEM_LEYENDA: Record<Semaforo, string> = { verde: "Verde · Bien", ambar: "Ámbar · Cuidado", rojo: "Rojo · Peligro" };

/** Hielo en la vía: bajo, medio, alto. */
export const RIESGO_PALABRA: Record<Riesgo, string> = { bajo: "Bien", medio: "Cuidado", alto: "Peligro" };
export const RIESGO_DETALLE: Record<Riesgo, string> = { bajo: "hielo poco probable", medio: "hielo posible", alto: "hielo probable" };
export const RIESGO_LEYENDA: Record<Riesgo, string> = { bajo: "Verde · Bien", medio: "Ámbar · Cuidado", alto: "Rojo · Peligro" };

/** Prioridad de los distritos. */
export const PRIORIDAD_PALABRA = { Alta: "Prioridad alta", Media: "Prioridad media", Baja: "Prioridad baja" } as const;
export const PRIORIDAD_LEYENDA = { Alta: "Rojo · Prioridad alta", Media: "Ámbar · Prioridad media", Baja: "Verde · Prioridad baja" } as const;

/** Temperatura de las barras de la noche (mismos cortes que colorT). */
export const palabraTemp = (t: number) => (t <= -3 ? "Helada fuerte" : t <= 0 ? "Helada" : t <= 3 ? "Cerca de 0 °C" : "Sin helada");

/* Las mismas palabras según el idioma (en español, idénticas a las constantes de arriba). */
const PALABRA_NIVEL = ["cat.bien", "cat.cuidado", "cat.peligro"] as const;
const COLOR_SEM = { verde: "sem.verde", ambar: "sem.ambar", rojo: "sem.rojo" } as const;
const NIVEL_DE_RIESGO = { bajo: 0, medio: 1, alto: 2 } as const;
const NIVEL_DE_SEM = { verde: 0, ambar: 1, rojo: 2 } as const;
export const semPalabra = (s: Semaforo, i: Idioma) => t(PALABRA_NIVEL[NIVEL_DE_SEM[s]], i);
export const semColor = (s: Semaforo, i: Idioma) => t(COLOR_SEM[s], i);
export const semLeyenda = (s: Semaforo, i: Idioma) => `${semColor(s, i)} · ${semPalabra(s, i)}`;
export const riesgoPalabra = (r: Riesgo, i: Idioma) => t(PALABRA_NIVEL[NIVEL_DE_RIESGO[r]], i);
export const riesgoDetalle = (r: Riesgo, i: Idioma) => t(`cat.riesgo.detalle.${r}`, i);
export const riesgoLeyenda = (r: Riesgo, i: Idioma) =>
  `${semColor(r === "alto" ? "rojo" : r === "bajo" ? "verde" : "ambar", i)} · ${riesgoPalabra(r, i)}`;
export const prioridadPalabra = (p: "Alta" | "Media" | "Baja", i: Idioma) => t(`cat.prioridad.${p}`, i);
export const prioridadLeyenda = (p: "Alta" | "Media" | "Baja", i: Idioma) =>
  `${semColor(p === "Alta" ? "rojo" : p === "Media" ? "ambar" : "verde", i)} · ${prioridadPalabra(p, i)}`;
export const palabraTempI = (x: number, i: Idioma) =>
  t(x <= -3 ? "etq.fuerte" : x <= 0 ? "etq.helada" : x <= 3 ? "leyenda.chacra.cerca0" : "etq.no", i);

/** Rayado blanco que se superpone al color de «peligro» (se distingue sin ver el color). */
export const RAYADO = "repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 2px,transparent 2px 5px)";
/** Puntos finos para «cuidado». */
export const PUNTEADO = "radial-gradient(rgba(29,31,36,.35) 1px,transparent 1.4px) 0 0/4px 4px";

/** Ícono de cada nivel (bien, cuidado, peligro) como SVG en texto, para los chips del mapa que se dibujan sin React. Mismos trazos que ui/Iconos.tsx; el color es currentColor (clase .ico-nivel). */
export const ICONO_NIVEL_SVG = [
  '<svg class="ico-nivel" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.7L16.2 9.5"/></svg>',
  '<svg class="ico-nivel" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3zm0 6v5m0 3v.5"/></svg>',
  '<svg class="ico-nivel" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3 8 0 5 5v8l-5 5H8l-5-5V8zM12 7v6m0 3v.5"/></svg>',
] as const;

/** Fondo CSS de una categoría con su marca: liso (bien), punteado (cuidado) o rayado (peligro). */
export function fondoCategoria(color: string, nivel: 0 | 1 | 2): string {
  return nivel === 2 ? `${RAYADO},${color}` : nivel === 1 ? `${PUNTEADO},${color}` : color;
}
export const NIVEL_SEM: Record<Semaforo, 0 | 1 | 2> = { verde: 0, ambar: 1, rojo: 2 };
export const NIVEL_RIESGO: Record<Riesgo, 0 | 1 | 2> = { bajo: 0, medio: 1, alto: 2 };
