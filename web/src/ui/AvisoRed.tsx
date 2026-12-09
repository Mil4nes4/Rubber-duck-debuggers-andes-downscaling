import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n/usar";
import "../estilos/senal.css";
import { useEnLinea } from "./red";

/** Franja discreta abajo al centro: «Sin internet» mientras no hay conexión, y «Conexión de nuevo»
    durante 3 s al volver. No tapa los botones: es una píldora pequeña y sin acción. */
export function AvisoRed() {
  const enLinea = useEnLinea(), { t } = useT();
  const [volvio, setVolvio] = useState(false);
  const antes = useRef(enLinea);

  useEffect(() => {
    if (enLinea && !antes.current) {
      setVolvio(true);
      const id = setTimeout(() => setVolvio(false), 3000);
      antes.current = true;
      return () => clearTimeout(id);
    }
    antes.current = enLinea;
  }, [enLinea]);

  if (!enLinea) return <div className="red-franja sin" role="status">{t("senal.offline.franja")}</div>;
  if (volvio) return <div className="red-franja vuelve" role="status">{t("senal.online.franja")}</div>;
  return null;
}
