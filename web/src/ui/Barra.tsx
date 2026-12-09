import { useLayoutEffect, useRef, useState } from "react";
import { tienda, useEstado, VISTAS } from "../estado";
import { useT } from "../i18n/usar";
import { cambiarIdioma, ir } from "../navegacion";
import type { Idioma } from "../i18n/textos";
import { AVISO_QUECHUA, BotonSonido } from "./BotonSonido";
import { useEscena } from "./contexto";
import { nombreVista } from "./Iconos";
import { fechaHoraPeruI } from "./texto";
import { modeloProvisional } from "../datos/consultas";
import { RotuloProvisional } from "./vistas/comunes";
import { AvisoVolverQu, primeraVezEnSesion } from "./AvisoVolverQu";

const IDIOMAS: [Idioma, string, string][] = [["es", "ES", "Español"], ["qu", "QU", "Runa simi (quechua)"]];
/** ES · QU en la barra: el activo con aria-pressed y resaltado; cambia el idioma al momento. */
export function SelectorIdioma({ alPasarAEs }: { alPasarAEs?: () => void }) {
  const { t, idioma } = useT();
  return (
    <div className="idioma-sel" role="group" aria-label={t("v.idioma.aria")}>
      {IDIOMAS.map(([i, corto, largo]) => (
        <button key={i} type="button" lang={i} aria-pressed={idioma === i} aria-label={largo} title={largo}
          onClick={() => { if (i === "es" && idioma === "qu") alPasarAEs?.(); cambiarIdioma(i); }}>{corto}</button>
      ))}
    </div>
  );
}

/** Barra superior: oscura en la portada, clara en las vistas. «Inicio» y la marca llevan a los
    cuatro paneles de la entrada; «Cordillera 3D» a la portada con el relieve (#inicio). */
export function Barra() {
  const S = useEscena(), M = S.M;
  const vista = useEstado((e) => e.vista), { t, idioma } = useT();
  const nav = useRef<HTMLElement>(null), [pildora, setPildora] = useState({ left: 0, width: 0 });
  const [avisoQu, setAvisoQu] = useState(false);
  const actual = vista ?? "inicio";

  useLayoutEffect(() => {
    const medir = () => {
      const on = nav.current?.querySelector<HTMLElement>("button.on");
      if (on) setPildora({ left: on.offsetLeft, width: on.offsetWidth });
    };
    medir();
    addEventListener("resize", medir);
    return () => removeEventListener("resize", medir);
  }, [actual, idioma]);

  const sello = M.ejemplo
    ? t("barra.sello.ejemplo")
    : t("barra.sello.real", { fecha: fechaHoraPeruI(M.meta.generado_utc, idioma) });

  return (
    <header id="barra">
      <a className="marca" href="#elegir" title={t("barra.marca.title")} onClick={(e) => { e.preventDefault(); ir("elegir"); }}><i /><span>{t("barra.marca")}</span></a>
      <button type="button" className="btn-inicio" onClick={() => ir("elegir")} title={t("movil.inicio.title")} aria-label={t("movil.inicio.title")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h5V14h3v5.5h5V10" /></svg><span>{t("barra.inicio")}</span></button>
      <nav className="pestanas" ref={nav} aria-label={t("barra.nav.aria")}>
        <button className={actual === "inicio" ? "on" : ""} aria-current={actual === "inicio" ? "page" : undefined} onClick={() => S.irA("inicio")}>{t("barra.cordillera3d")}</button>
        {VISTAS.map((v) => (
          <button key={v} className={actual === v ? "on" : ""} aria-current={actual === v ? "page" : undefined} onClick={() => S.irA(v)}>{nombreVista(v, idioma).t}</button>
        ))}
        <span className="pildora" style={{ left: pildora.left, width: pildora.width }} />
      </nav>
      <div className="barra-der">
        {idioma === "qu" && (
          <button className="aviso-qu" title={AVISO_QUECHUA} aria-label={AVISO_QUECHUA}
            onClick={() => { tienda.set({ aviso: AVISO_QUECHUA }); setTimeout(() => tienda.set({ aviso: null }), 4500); }}>
            {t("aviso.quechua.corto")}
          </button>
        )}
        <SelectorIdioma alPasarAEs={() => setAvisoQu(primeraVezEnSesion())} />
        {avisoQu && <AvisoVolverQu onCerrar={() => setAvisoQu(false)} />}
        <BotonSonido />
        <span className={`ejemplo${M.ejemplo ? "" : " real"}${modeloProvisional(M.meta) ? " con-prov" : ""}`} title={M.meta.modelo.descripcion ?? ""}>
          {sello}{modeloProvisional(M.meta) && <><br /><RotuloProvisional /></>}
        </span>
      </div>
    </header>
  );
}
