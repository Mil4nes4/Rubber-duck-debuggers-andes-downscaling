/* Estado de la conexión: escucha los eventos online/offline y arranca con navigator.onLine. */
import { useEffect, useState } from "react";

const hayConexion = () => (typeof navigator === "undefined" ? true : navigator.onLine !== false);

/** true mientras el navegador tiene conexión (según sus eventos y navigator.onLine). */
export function useEnLinea(): boolean {
  const [enLinea, setEnLinea] = useState(hayConexion);
  useEffect(() => {
    const alVolver = () => setEnLinea(true), alCortarse = () => setEnLinea(false);
    addEventListener("online", alVolver);
    addEventListener("offline", alCortarse);
    setEnLinea(hayConexion());
    return () => {
      removeEventListener("online", alVolver);
      removeEventListener("offline", alCortarse);
    };
  }, []);
  return enLinea;
}
