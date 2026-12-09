import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "../../estilos/guia.css";
import { useEstado } from "../../estado";
import { t as tr } from "../../i18n/textos";
import { fnT, useIdioma, useT } from "../../i18n/usar";
import "../../estilos/senal.css";
import { TERMINOS } from "../Termino";
import { BotonEscuchar } from "../vistas/Escuchar";
import { SeccionSin3d } from "../Interruptor3d";
import { abrirGuia, tiendaGuia, useGuia } from "../guia/estadoGuia";
import { esVistaGuia } from "../guia/pasos";
import { filtrarGlosario, glosario, habladoTermino } from "./glosario";
import { preguntas, rotulosAyuda, type Pregunta } from "./preguntas";

const habladoPregunta = (p: Pregunta) => p.hablado ?? [p.pregunta, ...p.respuesta].join(" ");

/** Sección «Si tiene poca señal»: tres consejos cortos y un botón para escucharlos. */
function SeccionPocaSenal() {
  const { t } = useT();
  const puntos = [t("senal.ayuda.liviana"), t("senal.ayuda.wa"), t("senal.ayuda.escuchar")];
  return (
    <section className="ayuda-sec ayuda-senal">
      <h3>{t("senal.ayuda.t")}</h3>
      <ol className="ayuda-senal-l">
        {puntos.map((p, i) => <li key={i}>{p}</li>)}
      </ol>
      <BotonEscuchar texto={[t("senal.ayuda.t"), ...puntos].join(" ")} />
    </section>
  );
}

/**
 * Botón «?» de ayuda, siempre a mano (flotante: junto a los controles del mapa en la
 * computadora; sobre el panel, al alcance del pulgar, en el celular), y su panel: hoja
 * inferior en el celular, panel lateral en la computadora.
 */
export function BotonAyuda() {
  const abierta = useGuia((e) => e.ayuda), guia = useGuia((e) => e.guia);
  const idioma = useIdioma(), T = useMemo(() => rotulosAyuda(idioma), [idioma]);
  const boton = useRef<HTMLButtonElement>(null);
  return createPortal(
    <>
      <button ref={boton} type="button" className={`ayuda-boton${guia ? " oculto" : ""}`} aria-label={T.botonAria} aria-expanded={abierta} aria-haspopup="dialog"
        onClick={() => tiendaGuia.set({ ayuda: true })}>
        <b aria-hidden="true">?</b><span>{T.boton}</span>
      </button>
      {abierta && <PanelAyuda alCerrar={() => { tiendaGuia.set({ ayuda: false }); boton.current?.focus({ preventScroll: true }); }} />}
    </>,
    document.body,
  );
}

function PanelAyuda({ alCerrar }: { alCerrar: () => void }) {
  const vista = useEstado((e) => e.vista), idioma = useIdioma();
  const [consulta, setConsulta] = useState("");
  const id = useId(), panel = useRef<HTMLDivElement>(null), cerrar = useRef<HTMLButtonElement>(null);
  const { T, PREGUNTAS, GLOSARIO, tg } = useMemo(() => ({ T: rotulosAyuda(idioma), PREGUNTAS: preguntas(idioma), GLOSARIO: glosario(idioma), tg: fnT(idioma) }), [idioma]);
  const terminos = filtrarGlosario(GLOSARIO, consulta);
  const alCerrarRef = useRef(alCerrar);
  alCerrarRef.current = alCerrar;

  // foco al abrir; Escape cierra; Tab no sale del panel
  useEffect(() => {
    cerrar.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => {
      // con una explicación de palabra abierta (ui/Termino.tsx), Esc cierra solo esa burbuja
      if (e.key === "Escape" && document.querySelector(".termino-globo")) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); alCerrarRef.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>("button:not([disabled]),input,summary")).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const a = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    addEventListener("keydown", tecla, true);
    return () => removeEventListener("keydown", tecla, true);
  }, []);

  return (
    <div className="ayuda">
      <div className="ayuda-fondo" onClick={alCerrar} />
      <div className="ayuda-panel" ref={panel} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}>
        <div className="ayuda-cab">
          <h2 id={`${id}-t`}>{T.titulo}</h2>
          <button type="button" ref={cerrar} className="btn claro" onClick={alCerrar}>✕ {T.cerrar}</button>
        </div>
        <div className="ayuda-cuerpo">
          <section className="ayuda-sec">
            {esVistaGuia(vista)
              ? <button type="button" className="btn ayuda-guia" onClick={() => abrirGuia(vista, true)}>{T.verGuia}</button>
              : <p className="nota">{T.sinGuia}</p>}
          </section>
          <SeccionSin3d />
          <SeccionPocaSenal />

          {/* uso sin señal (public/sw.js guarda la página y el último pronóstico) y acceso desde el inicio del celular */}
          <section className="ayuda-sec" aria-labelledby={`${id}-o`}>
            <h3 id={`${id}-o`}>{tr("offline.ayuda.t", idioma)}</h3>
            <p>{tr("offline.ayuda.guardado", idioma)}</p>
            <p>{tr("offline.ayuda.inicio", idioma)}</p>
          </section>

          <section className="ayuda-sec" aria-labelledby={`${id}-p`}>
            <h3 id={`${id}-p`}>{T.preguntas}</h3>
            {PREGUNTAS.map((p) => (
              <details key={p.id} className="ayuda-preg">
                <summary>{p.pregunta}</summary>
                {p.respuesta.map((r, k) => <p key={k}>{r}</p>)}
                <BotonEscuchar texto={habladoPregunta(p)} />
              </details>
            ))}
          </section>

          <section className="ayuda-sec" aria-labelledby={`${id}-g`}>
            <h3 id={`${id}-g`}>{T.glosario}</h3>
            <label className="meta" htmlFor={`${id}-b`}>{T.buscar}</label>
            <input id={`${id}-b`} className="ayuda-buscar" type="search" autoComplete="off" spellCheck={false} enterKeyHint="search"
              placeholder={T.buscarEjemplo} value={consulta} onChange={(e) => setConsulta(e.target.value)} />
            <dl className="ayuda-glosario" aria-live="polite">
              {terminos.map((t) => (
                <div key={t.id} className="ayuda-termino">
                  <dt>{t.termino}</dt>
                  <dd>
                    <p>{t.explicacion}</p>
                    {t.ejemplo && <p className="ayuda-ej"><b>{T.ejemplo}</b> {t.ejemplo}</p>}
                    <BotonEscuchar texto={habladoTermino(t)} />
                  </dd>
                </div>
              ))}
            </dl>
            {!terminos.length && <p className="nota">{T.ninguna}</p>}
          </section>

          <section className="ayuda-sec" aria-labelledby={`${id}-u`}>
            <h3 id={`${id}-u`}>{tg("termino.ui.titulo")}</h3>
            <dl className="ayuda-glosario">
              {TERMINOS.map((x) => (
                <div key={x} className="ayuda-termino">
                  <dt>{tg(`termino.${x}.t`)}</dt>
                  <dd><p>{tg(`termino.${x}.d`)}</p></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
