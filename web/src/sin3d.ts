/* Modo sin 3D: la página muestra el pronóstico (tarjetas, tablas, avisos) sobre un mapa plano y
   liviano (motor/plano.ts) en vez del relieve WebGL. Se activa solo si el navegador no puede crear
   WebGL, si el contexto se pierde, si el equipo es muy débil o la conexión es lenta; también a mano
   (interruptor «Ver sin 3D» y ?sin3d en la dirección). La elección a mano se guarda en el navegador.
   Almacén aparte del estado general (estado.ts) para no mezclar este modo con la interfaz. */
import { useSyncExternalStore } from "react";

/** Por qué está activo el modo sin 3D (null = se muestra el 3D). */
export type MotivoSin3d = "manual" | "url" | "webgl" | "debil" | "lento" | null;
interface EstadoSin3d { sin3d: boolean; motivo: MotivoSin3d }

const CLAVE = "cordillera3km.sin3d";

/** Preferencia guardada: "si" (sin 3D), "no" (pidió el 3D a mano) o null (decide la página). */
export function leerPreferencia(): "si" | "no" | null {
  try { const v = localStorage.getItem(CLAVE); return v === "si" || v === "no" ? v : null; } catch { return null; }
}
function guardarPreferencia(v: "si" | "no") { try { localStorage.setItem(CLAVE, v); } catch { /* sin almacenamiento */ } }

interface Nav { hardwareConcurrency?: number; deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }

/** ¿El equipo o la conexión son tan limitados que conviene empezar sin 3D? (núcleos ≤ 2, memoria ≤ 2 GB,
    ahorro de datos, conexión 2G, o 3G con un equipo modesto). Función pura para poder probarla. */
export function equipoDebil(n: Nav | undefined): boolean {
  if (!n) return false;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 2) return true;
  if (n.deviceMemory && n.deviceMemory <= 2) return true;
  const c = n.connection;
  if (c?.saveData) return true;
  if (c?.effectiveType && /^(slow-2g|2g)$/.test(c.effectiveType)) return true;
  // «3g» es la estimación de Chrome para muchas conexiones aceptables (incluso en computadoras de
  // escritorio): solo cuenta junto con un equipo modesto (≤ 4 núcleos o ≤ 4 GB)
  const modesto = (!!n.hardwareConcurrency && n.hardwareConcurrency <= 4) || (!!n.deviceMemory && n.deviceMemory <= 4);
  return c?.effectiveType === "3g" && modesto;
}

/** Decide el modo al abrir la página: ?sin3d manda (?sin3d=0 fuerza el 3D), luego la elección
    guardada y, si no hay, el equipo (débil → sin 3D). */
export function decidir(busqueda: string, pref: "si" | "no" | null, nav: Nav | undefined): EstadoSin3d {
  const q = new URLSearchParams(busqueda);
  if (q.has("sin3d")) {
    const v = q.get("sin3d");
    return v === "0" || v === "no" ? { sin3d: false, motivo: null } : { sin3d: true, motivo: "url" };
  }
  if (pref === "si") return { sin3d: true, motivo: "manual" };
  if (pref === "no") return { sin3d: false, motivo: null };
  return equipoDebil(nav) ? { sin3d: true, motivo: "debil" } : { sin3d: false, motivo: null };
}

function inicial(): EstadoSin3d {
  try { return decidir(location.search, leerPreferencia(), navigator as Nav); } catch { return { sin3d: false, motivo: null }; }
}

let estado: EstadoSin3d = inicial();
const oyentes = new Set<() => void>();
/* la clase del <body> se pone de inmediato (antes del primer dibujo de React): así el CSS evita que
   se descarguen las fotos grandes de la entrada en el modo liviano */
const claseBody = () => { try { document.body.classList.toggle("sin3d", estado.sin3d); } catch { /* fuera del navegador */ } };
claseBody();
const avisar = () => { claseBody(); oyentes.forEach((o) => o()); };

export const modo3d = {
  get: () => estado,
  suscribir(o: () => void) { oyentes.add(o); return () => { oyentes.delete(o); }; },
  /** Cambio automático (falla de WebGL, equipo lento): no se guarda como elección de la persona. */
  automatico(motivo: Exclude<MotivoSin3d, "manual" | "url" | null>) {
    if (estado.sin3d) return;
    estado = { sin3d: true, motivo }; avisar();
  },
  /** Interruptor «Ver sin 3D» / «Ver en 3D»: se guarda en el navegador. */
  elegir(sin3d: boolean) {
    guardarPreferencia(sin3d ? "si" : "no");
    if (estado.sin3d === sin3d) return;
    estado = { sin3d, motivo: sin3d ? "manual" : null };
    // ?sin3d en la dirección ya no manda tras una elección a mano
    try {
      const u = new URL(location.href);
      if (u.searchParams.has("sin3d")) { u.searchParams.delete("sin3d"); history.replaceState(history.state, "", u.href); }
    } catch { /* fuera del navegador */ }
    avisar();
  },
};

export function useSin3d(): EstadoSin3d {
  return useSyncExternalStore(modo3d.suscribir, modo3d.get, modo3d.get);
}
