import { useEstado } from "../estado";
import { alternarSonido } from "../navegacion";

/** Botón de sonido con ondas animadas (barra de la página y barra de los paneles). */
export function BotonSonido() {
  const on = useEstado((e) => e.sonido);
  return (
    <button className="sonido" aria-pressed={on} title={on ? "Apagar el sonido" : "Encender el sonido"} onClick={alternarSonido}>
      <span className="ondas" aria-hidden="true"><i /><i /><i /><i /></span><b>Sonido</b>
    </button>
  );
}

/** Aviso discreto cuando se eligió quechua: la página sigue en español mientras se revisa la traducción. */
export const AVISO_QUECHUA = "La traducción al quechua está en revisión; por ahora la página se muestra en español.";
