import { useEstado } from "../estado";
import { T } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { alternarSonido } from "../navegacion";

/** Botón de los sonidos de fondo (ambiente y música; no lee las respuestas), con ondas animadas y su estado. */
export function BotonSonido() {
  const on = useEstado((e) => e.sonido), { t } = useT();
  return (
    <button className="sonido" aria-pressed={on} aria-label={`${t("barra.sonido")}: ${t(on ? "barra.sonido.on" : "barra.sonido.off")}`} title={on ? t("sonido.apagar") : t("sonido.encender")} onClick={alternarSonido}>
      <span className="ondas" aria-hidden="true"><i /><i /><i /><i /></span><b>{t("barra.sonido")}<small className="son-estado">{t(on ? "barra.sonido.on" : "barra.sonido.off")}</small></b>
    </button>
  );
}

/** Aviso discreto cuando se eligió quechua: la traducción es provisional. Va en quechua y en español. */
export const AVISO_QUECHUA = `${T["aviso.quechua"].qu} · ${T["aviso.quechua"].es}`;
