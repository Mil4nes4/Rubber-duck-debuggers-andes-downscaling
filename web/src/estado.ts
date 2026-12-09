/* Estado de la interfaz: un almacén mínimo con useSyncExternalStore (sin librerías). */
import { useSyncExternalStore } from "react";
import type { Sentido } from "./datos/consultas";
import { CLAVE_IDIOMA, destinoDeHash, leerIdioma, pantallaDe, type Pantalla } from "./destino";
import type { Idioma } from "./i18n/textos";

export type Vista = "chacra" | "subir" | "viajar" | "distrito" | "como";
export const VISTAS: Vista[] = ["chacra", "subir", "viajar", "distrito", "como"];
export type Orden = "pct" | "tmin" | "n" | "area";
/** Cómo se pinta el relieve: solo la imagen satelital, la imagen con la capa encima, o solo la capa. */
export type VistaMapa = "satelital" | "mixta" | "datos";
export const VISTAS_MAPA: VistaMapa[] = ["satelital", "mixta", "datos"];
/** Aspecto de la página: fijo de día, fijo de noche o según la hora actual del Perú. */

export interface Estado {
  cargando: boolean;
  carga: number; // 0..1, avance mostrado
  listoParaEntrar: boolean;
  error: string | null;
  vista: Vista | null; // null = portada
  vistaLista: boolean; // panel visible (terminó el vuelo)
  saliendo: boolean; // transición en curso
  enVista: boolean; // tema claro
  seccion: string; // sección actual de la portada
  pueblo: string;
  destino: string;
  noche: number;
  hora: number;
  sentido: Sentido;
  sector: string | null;
  orden: Orden;
  modoOsc: number; // variable del mapa en la portada (1 T, 2 RH, 3 viento, 4 heladas)
  hOsc: number; // hora en la portada
  reproduciendo: boolean;
  reproduciendoOsc: boolean;
  recorrido: boolean;
  girar: boolean;
  mantener27: boolean;
  sonido: boolean;
  ligero: boolean;
  mapa: VistaMapa; // vista del mapa (satelital, mixta o datos)
  aviso: string | null; // mensaje breve (copiado)
  pantalla: Pantalla; // idioma, paneles (los cuatro usuarios) o la página (portada 3D y vistas)
  /** Idioma elegido. La página aún se muestra en español: el quechua espera la revisión de un hablante. */
  idioma: Idioma;
  mapaListo: boolean; // el relieve y la imagen satelital ya están cargados
  limites: boolean; // «Mi distrito»: dibujar los límites de los distritos
  explorar: boolean; // portada: cámara libre (sin volver sola al recorrido)
  fria: boolean; // «Mi chacra» / «Mi distrito»: marcar en el mapa el cuadrito más frío del distrito
  focoMapa: boolean; // hay una selección explícita o se acercó la cámara
  /** Globo abierto sobre el mapa (uno a la vez) o null. */
  globo: Globo | null;
  /** «Voy a subir»: hora de salida elegida en el planificador (índice del pronóstico); null = la sugerida. */
  salidaSubir: number | null;
  /** El pronóstico mostrado salió de lo guardado en el celular (sin señal), no de la red. */
  pronosticoGuardado: boolean;
}

/** Globo sobre el mapa: el de un pueblo («Mi chacra»), el del cuadrito más frío o el de un distrito.
    foco: llevar el foco del teclado al globo al abrirlo (al tocar el mapa o una etiqueta). */
export interface Globo { tipo: "pueblo" | "fria" | "distrito"; n: string; foco?: boolean }


const GUARDADO = "cordillera3km";

function inicial(): Estado {
  let g: Partial<Estado> = {};
  try { g = JSON.parse(sessionStorage.getItem(GUARDADO) ?? "{}"); } catch { /* sin almacenamiento */ }
  let idioma: Idioma | null = null, hash = "", rapido = false;
  try { idioma = leerIdioma(localStorage.getItem(CLAVE_IDIOMA)); } catch { /* sin almacenamiento */ }
  try { hash = location.hash; rapido = new URLSearchParams(location.search).has("rapido"); } catch { /* fuera del navegador (pruebas) */ }
  return {
    cargando: true, carga: 0, listoParaEntrar: false, error: null,
    vista: null, vistaLista: false, saliendo: false, enVista: false, seccion: "",
    pueblo: g.pueblo ?? "Recuay", destino: g.destino ?? "Laguna 69", noche: 0, hora: 0, sentido: g.sentido ?? "ida",
    sector: null, orden: "pct", modoOsc: 1, hOsc: 0, reproduciendo: false, reproduciendoOsc: false,
    recorrido: false, girar: false, mantener27: false, sonido: false, ligero: false,
    mapa: g.mapa && VISTAS_MAPA.includes(g.mapa) ? g.mapa : "mixta", aviso: null,
    pantalla: pantallaDe(destinoDeHash(hash, idioma, rapido)), idioma: idioma ?? "es", mapaListo: false,
    limites: true, explorar: false, fria: false, focoMapa: false, globo: null,
    salidaSubir: null, pronosticoGuardado: false,
  };
}

type Oyente = () => void;
let estado: Estado = inicial();
const oyentes = new Set<Oyente>();

export const tienda = {
  get: () => estado,
  set(cambio: Partial<Estado>) {
    let distinto = false;
    for (const k in cambio) if (cambio[k as keyof Estado] !== estado[k as keyof Estado]) { distinto = true; break; }
    if (!distinto) return;
    estado = { ...estado, ...cambio };
    if ("pueblo" in cambio || "destino" in cambio || "sentido" in cambio || "mapa" in cambio) {
      try { sessionStorage.setItem(GUARDADO, JSON.stringify({ pueblo: estado.pueblo, destino: estado.destino, sentido: estado.sentido, mapa: estado.mapa })); } catch { /* sin almacenamiento */ }
    }
    oyentes.forEach((o) => o());
  },
  suscribir(o: Oyente) { oyentes.add(o); return () => { oyentes.delete(o); }; },
};

export function useEstado<T>(sel: (e: Estado) => T): T {
  return useSyncExternalStore(tienda.suscribir, () => sel(estado), () => sel(estado));
}
