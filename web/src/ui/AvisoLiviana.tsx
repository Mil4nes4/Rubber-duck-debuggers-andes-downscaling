import { useEffect, useState } from "react";
import type { MotivoSin3d } from "../sin3d";
import { useT } from "../i18n/usar";
import "../estilos/senal.css";

const CLAVE = "cordillera3km.aviso-liviana";

function yaCerrado(): boolean {
  try { return !!localStorage.getItem(CLAVE); } catch { return false; }
}
function recordarCerrado() {
  try { localStorage.setItem(CLAVE, "1"); } catch { /* sin almacenamiento: se muestra de nuevo */ }
}

/** Aviso pequeño y descartable cuando la página pasó sola a la versión liviana (equipo o señal lentos).
    No aparece si la persona eligió el modo a mano o con ?sin3d, ni si ya lo cerró antes. */
export function AvisoLiviana({ motivo }: { motivo: MotivoSin3d }) {
  const { t } = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ((motivo === "debil" || motivo === "lento") && !yaCerrado()) setVisible(true);
  }, [motivo]);

  if (!visible) return null;
  const cerrar = () => { recordarCerrado(); setVisible(false); };
  return (
    <div className="liviana-aviso" role="status">
      <p>{t("senal.liviana.aviso")}</p>
      <button type="button" className="liviana-aviso-x" aria-label={t("senal.liviana.cerrar")} title={t("senal.liviana.cerrar")} onClick={cerrar}>
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
