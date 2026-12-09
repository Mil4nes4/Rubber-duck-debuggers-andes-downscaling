/* Cultivo elegido en «Mi chacra»: un solo almacén para la tarjeta (SelectorCultivo), la barra de
   cultivos del mapa y escena.ts. Se guarda en localStorage con la misma clave de antes. */
import { useSyncExternalStore } from "react";
import { leerEleccionGuardada, type EleccionCultivo } from "./cultivosMapa";

export const CLAVE_CULTIVO = "cordillera3km.cultivo";

function leer(): EleccionCultivo {
  try { return leerEleccionGuardada(localStorage.getItem(CLAVE_CULTIVO)); } catch { return leerEleccionGuardada(null); }
}

let actual: EleccionCultivo = leer();
const oyentes = new Set<() => void>();

export const eleccionCultivo = {
  get: () => actual,
  set(cambio: Partial<EleccionCultivo>) {
    const nuevo = { ...actual, ...cambio };
    if (nuevo.cultivo === actual.cultivo && nuevo.etapa === actual.etapa && nuevo.mapa === actual.mapa) return;
    actual = nuevo;
    try { localStorage.setItem(CLAVE_CULTIVO, JSON.stringify(actual)); } catch { /* la elección sigue activa */ }
    oyentes.forEach((o) => o());
  },
  suscribir(o: () => void) { oyentes.add(o); return () => { oyentes.delete(o); }; },
};

export function useEleccionCultivo(): EleccionCultivo {
  return useSyncExternalStore(eleccionCultivo.suscribir, eleccionCultivo.get, eleccionCultivo.get);
}
