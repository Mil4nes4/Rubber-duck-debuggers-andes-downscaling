import { useT } from "../i18n/usar";
import { modo3d, useSin3d } from "../sin3d";

/** Botón «Ver sin 3D (más liviano)» / «Ver en 3D». La elección se guarda en el navegador. */
export function Interruptor3d({ clase = "" }: { clase?: string }) {
  const { sin3d } = useSin3d(), { t } = useT();
  return (
    <button type="button" className={`interruptor-3d ${clase}`} title={t(sin3d ? "sin3d.ver3d.title" : "sin3d.ver2d.title")} onClick={() => modo3d.elegir(!sin3d)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {sin3d ? <><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" /><path d="m3 7 9 5 9-5M12 12v10" /></> : <><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M3 10h18M3 14h18M9 5v14M15 5v14" /></>}
      </svg>
      <span>{t(sin3d ? "sin3d.ver3d" : "sin3d.ver2d")}</span>
    </button>
  );
}

/** Sección del panel de ayuda: qué es la versión liviana y el interruptor. */
export function SeccionSin3d() {
  const { t } = useT();
  return (
    <section className="ayuda-sec ayuda-sin3d">
      <h3>{t("sin3d.ayuda.t")}</h3>
      <p className="nota">{t("sin3d.ayuda.d")}</p>
      <Interruptor3d />
    </section>
  );
}
