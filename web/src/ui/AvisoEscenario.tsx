import { useEffect } from "react";
import { useT } from "../i18n/usar";
import "../estilos/escenario.css";

/** Rótulo fijo arriba mientras la página muestra el escenario de demostración (?escenario=helada):
    los datos están modificados a propósito y no son un pronóstico real. */
export function AvisoEscenario() {
  const { t } = useT();
  useEffect(() => {
    document.body.classList.add("con-escenario");
    return () => document.body.classList.remove("con-escenario");
  }, []);
  return (
    <div className="aviso-escenario" role="note" title={t("escenario.aviso.title")}>
      <span aria-hidden="true">⚠</span> {t("escenario.aviso")}
    </div>
  );
}
