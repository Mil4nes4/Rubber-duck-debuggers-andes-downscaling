import { Detalle } from "./comunes";
import { Ico } from "../Iconos";
import { riesgoCultivo, type Cultivo, type EtapaCultivo } from "../../datos/cultivos";
import { etapasDe, LISTA_CULTIVOS } from "../../datos/cultivosMapa";
import { eleccionCultivo, useEleccionCultivo } from "../../datos/eleccionCultivo";
import { IconoCultivo } from "../IconosCultivos";
import { useT } from "../../i18n/usar";
import { fmt } from "../texto";
import "./SelectorCultivo.css";

const cultivos = LISTA_CULTIVOS;
const pasos = etapasDe;

export function SelectorCultivo({ minima }: { minima: number }) {
  const { t } = useT();
  // la misma elección que la barra de cultivos del mapa (almacén compartido, guardado en el navegador)
  const { cultivo, etapa } = useEleccionCultivo();
  const { umbral, riesgo, fuente } = riesgoCultivo(minima, cultivo, etapa);

  // elegir aquí también lo muestra en el mapa
  function guardar(eleccion: { cultivo: Cultivo; etapa: EtapaCultivo }) {
    eleccionCultivo.set({ ...eleccion, mapa: true });
  }

  const textoRiesgo = !Number.isFinite(minima) ? t("cultivo.sinMinima")
    : umbral === undefined ? t("cultivo.sinUmbral")
    : t(riesgo ? "cultivo.daño" : "cultivo.sinRiesgo", {
      minima: fmt(minima, 0), umbral: fmt(umbral, Number.isInteger(umbral) ? 0 : 1),
    });
  const [antesFuente, despuesFuente] = t(umbral === undefined ? "cultivo.notaSinUmbral" : "cultivo.nota").split("{fuente}");

  return (
    <div className="selector-cultivo" data-cultivo-resultado data-tono={!Number.isFinite(minima) || umbral === undefined ? "revisar" : riesgo ? "cerca" : "no"}>
      <i className="marca-tono" data-tono={!Number.isFinite(minima) || umbral === undefined ? "revisar" : riesgo ? "cerca" : "no"} aria-hidden="true" />
      <div className="selector-cultivo-campos">
        <label>
          <span className="selector-cultivo-etq"><IconoCultivo cultivo={cultivo} className="ic-cultivo selector-cultivo-ic" />{t("cultivo.elegir")}</span>
          <select value={cultivo} onChange={(e) => guardar({ cultivo: e.target.value as Cultivo, etapa: "desconocida" })}>
            {cultivos.map((opcion) => <option key={opcion} value={opcion}>{t(`cultivo.${opcion}`)}</option>)}
          </select>
        </label>
        <label>
          {t("cultivo.etapa")}
          <select value={etapa} onChange={(e) => eleccionCultivo.set({ etapa: e.target.value as EtapaCultivo })}>
            {pasos(cultivo).map((opcion) => <option key={opcion} value={opcion}>{t(`cultivo.etapa.${opcion}`)}</option>)}
          </select>
        </label>
      </div>
      <p className="selector-cultivo-resultado" role="status" aria-atomic="true" data-tono={!Number.isFinite(minima) || umbral === undefined ? "revisar" : riesgo ? "cerca" : "no"}><Ico n={!Number.isFinite(minima) || umbral === undefined || riesgo ? "cuidado" : "bien"} /> {textoRiesgo}</p>
      <Detalle titulo={t("v.detalle.porque")}><p className="nota">{antesFuente}<a href={fuente.url}>{fuente.nombre}</a>{despuesFuente}</p></Detalle>
    </div>
  );
}
