import { createContext, useContext } from "react";
import type { Escena } from "../escena";

export const EscenaCtx = createContext<Escena | null>(null);

/** Escena activa (solo existe después de cargar los datos). */
export function useEscena(): Escena {
  const s = useContext(EscenaCtx);
  if (!s) throw new Error("useEscena fuera de la escena");
  return s;
}
