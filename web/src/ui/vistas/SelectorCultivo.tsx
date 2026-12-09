import { useState } from "react";
import { CULTIVOS, etapasCultivo, riesgoCultivo, type Cultivo, type EtapaCultivo } from "../../datos/cultivos";
import { useT } from "../../i18n/usar";
import { fmt } from "../texto";
import "./SelectorCultivo.css";

const CLAVE = "cordillera3km.cultivo";
const cultivos = Object.keys(CULTIVOS) as Cultivo[];
const pasos = (cultivo: Cultivo): EtapaCultivo[] => ["desconocida", ...etapasCultivo(cultivo), "madurez"];
type Eleccion = { cultivo: Cultivo; etapa: EtapaCultivo };

function leerEleccion(): Eleccion {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Partial<Eleccion> | null;
    if (datos?.cultivo && cultivos.includes(datos.cultivo)) {
      const { cultivo, etapa } = datos;
      return { cultivo, etapa: etapa && pasos(cultivo).includes(etapa) ? etapa : "desconocida" };
    }
  } catch { /* almacenamiento no disponible o dato inválido */ }
  return { cultivo: "papa", etapa: "desconocida" };
}

export function SelectorCultivo({ minima }: { minima: number }) {
  const { t } = useT();
  const [{ cultivo, etapa }, setEleccion] = useState(leerEleccion);
  const { umbral, riesgo, fuente } = riesgoCultivo(minima, cultivo, etapa);

  function guardar(eleccion: Eleccion) {
    setEleccion(eleccion);
    try { localStorage.setItem(CLAVE, JSON.stringify(eleccion)); } catch { /* la elección sigue activa */ }
  }

  const textoRiesgo = !Number.isFinite(minima) ? t("cultivo.sinMinima")
    : umbral === undefined ? t("cultivo.sinUmbral")
    : t(riesgo ? "cultivo.daño" : "cultivo.sinRiesgo", {
      minima: fmt(minima, 0), umbral: fmt(umbral, Number.isInteger(umbral) ? 0 : 1),
    });
  const [antesFuente, despuesFuente] = t(umbral === undefined ? "cultivo.notaSinUmbral" : "cultivo.nota").split("{fuente}");

  return (
    <div className="selector-cultivo">
      <div className="selector-cultivo-campos">
        <label>
          {t("cultivo.elegir")}
          <select value={cultivo} onChange={(e) => guardar({ cultivo: e.target.value as Cultivo, etapa: "desconocida" })}>
            {cultivos.map((opcion) => <option key={opcion} value={opcion}>{t(`cultivo.${opcion}`)}</option>)}
          </select>
        </label>
        <label>
          {t("cultivo.etapa")}
          <select value={etapa} onChange={(e) => guardar({ cultivo, etapa: e.target.value as EtapaCultivo })}>
            {pasos(cultivo).map((opcion) => <option key={opcion} value={opcion}>{t(`cultivo.etapa.${opcion}`)}</option>)}
          </select>
        </label>
      </div>
      <p className="selector-cultivo-resultado" role="status" aria-atomic="true">{textoRiesgo}</p>
      <p className="nota">{antesFuente}<a href={fuente.url}>{fuente.nombre}</a>{despuesFuente}</p>
    </div>
  );
}
