import { useEffect, useRef } from "react";
import { t } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { cambiarIdioma } from "../navegacion";

const CLAVE_SESION = "cordillera3km-volver-qu";
const MS_VISIBLE = 8000;
let mostradoEnMemoria = false;

/** true solo la primera vez en la sesión (y la marca); si ya se mostró, no molesta de nuevo. */
export function primeraVezEnSesion(): boolean {
  if (mostradoEnMemoria) return false;
  try {
    if (sessionStorage.getItem(CLAVE_SESION)) return false;
    sessionStorage.setItem(CLAVE_SESION, "1");
  } catch { /* sin almacenamiento: se usa la marca en memoria */ }
  mostradoEnMemoria = true;
  return true;
}

/** Aviso pequeño bajo el selector ES/QU: pregunta si quiere volver al quechua, con un botón y una X.
    Siempre en quechua y español. Se cierra sola a los 8 s, con la X, o al volver a QU. */
export function AvisoVolverQu({ onCerrar }: { onCerrar: () => void }) {
  const { idioma } = useT();
  const cerrarRef = useRef(onCerrar);

  useEffect(() => { cerrarRef.current = onCerrar; });
  useEffect(() => {
    const id = setTimeout(() => cerrarRef.current(), MS_VISIBLE);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => { if (idioma === "qu") cerrarRef.current(); }, [idioma]);

  const cerrar = `${t("idioma.volver.cerrar", "qu")} · ${t("idioma.volver.cerrar", "es")}`;
  return (
    <div className="volver-qu" role="status">
      <div className="volver-qu-txt">
        <p lang="qu">{t("idioma.volver.pregunta", "qu")}</p>
        <p lang="es">{t("idioma.volver.pregunta", "es")}</p>
      </div>
      <button type="button" className="volver-qu-btn" onClick={() => cambiarIdioma("qu")}>
        <span lang="qu">{t("idioma.volver.boton", "qu")}</span>
        <small lang="es">{t("idioma.volver.boton", "es")}</small>
      </button>
      <button type="button" className="volver-qu-x" aria-label={cerrar} title={cerrar} onClick={onCerrar}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
