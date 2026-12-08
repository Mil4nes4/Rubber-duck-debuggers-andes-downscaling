/* Estado compartido de la guía y del panel de ayuda (aparte de estado.ts para no mezclarlo
   con el de la escena). Mismo patrón: un almacén mínimo con useSyncExternalStore. */
import { useSyncExternalStore } from "react";
import type { VistaGuia } from "./pasos";

export interface EstadoGuia {
  /** Guía en curso: de qué vista y si va completa (pedida desde «Ayuda») o sin los pasos comunes ya vistos. */
  guia: { vista: VistaGuia; completa: boolean; n: number } | null;
  /** Panel de ayuda abierto. */
  ayuda: boolean;
}

let estado: EstadoGuia = { guia: null, ayuda: false };
const oyentes = new Set<() => void>();

export const tiendaGuia = {
  get: () => estado,
  set(cambio: Partial<EstadoGuia>) {
    estado = { ...estado, ...cambio };
    oyentes.forEach((o) => o());
  },
  suscribir(o: () => void) { oyentes.add(o); return () => { oyentes.delete(o); }; },
};

export function useGuia<T>(sel: (e: EstadoGuia) => T): T {
  return useSyncExternalStore(tiendaGuia.suscribir, () => sel(estado), () => sel(estado));
}

let veces = 0;
/** Abre la guía de una vista (la de «Ayuda» va completa). */
export const abrirGuia = (vista: VistaGuia, completa: boolean) => tiendaGuia.set({ guia: { vista, completa, n: ++veces }, ayuda: false });
export const cerrarGuia = () => tiendaGuia.set({ guia: null });
