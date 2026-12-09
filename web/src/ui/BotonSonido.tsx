import { useEstado } from "../estado";
import { T } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { alternarSonido } from "../navegacion";

/** Botón de los sonidos de fondo (ambiente y música; no lee las respuestas), con ondas animadas y su estado. */
export function BotonSonido() {
  const on = useEstado((e) => e.sonido), { t } = useT();
  return (
    <button className="sonido" aria-pressed={on} aria-label={`${t("barra.sonido")}: ${t(on ? "barra.sonido.on" : "barra.sonido.off")}`} title={on ? t("sonido.apagar") : t("sonido.encender")} onClick={alternarSonido}>
      {/* parlante reconocible (con ondas o tachado); las barritas animadas solo cuando suena */}
      <svg className="parlante" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="m17 9 5 6M22 9l-5 6" />}</svg>
      <span className="ondas" aria-hidden="true"><i /><i /><i /><i /></span><b>{t("barra.sonido")}<small className="son-estado">{t(on ? "barra.sonido.on" : "barra.sonido.off")}</small></b>
    </button>
  );
}

/** Aviso discreto cuando se eligió quechua: la traducción es provisional. Va en quechua y en español. */
export const AVISO_QUECHUA = `${T["aviso.quechua"].qu} · ${T["aviso.quechua"].es}`;
