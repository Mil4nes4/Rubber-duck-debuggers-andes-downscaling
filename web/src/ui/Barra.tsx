import { useLayoutEffect, useRef, useState } from "react";
import { TEMAS, tienda, useEstado, VISTAS, type Tema } from "../estado";
import { useT } from "../i18n/usar";
import { ir } from "../navegacion";
import { AVISO_QUECHUA, BotonSonido } from "./BotonSonido";
import { useEscena } from "./contexto";
import { nombreVista } from "./Iconos";
import { fechaHoraPeruI } from "./texto";
import { modeloProvisional } from "../datos/consultas";
import { RotuloProvisional } from "./vistas/comunes";

const ICONO_TEMA: Record<Tema, string> = { hora: "◷", dia: "☀", noche: "☾" };
/** Día · Noche · Hora actual: aspecto del mapa y de la portada (se guarda en el navegador). */
export function SelectorTema() {
  const tema = useEstado((e) => e.tema), { t } = useT();
  return (
    <div className="tema" role="group" aria-label={t("tema.aria")} title={t("tema.aria")}>
      {TEMAS.map((m) => (
        <button key={m} type="button" className={tema === m ? "on" : ""} aria-pressed={tema === m} title={t(`tema.${m}`)} onClick={() => tienda.set({ tema: m })}>
          <span aria-hidden="true">{ICONO_TEMA[m]}</span><b>{t(`tema.${m}`)}</b>
        </button>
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
      <button type="button" className="btn-inicio" onClick={() => ir("elegir")} title={t("barra.inicio.title")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h5V14h3v5.5h5V10" /></svg><span>{t("barra.inicio")}</span></button>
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
        <SelectorTema />
        <BotonSonido />
        <span className={`ejemplo${M.ejemplo ? "" : " real"}${modeloProvisional(M.meta) ? " con-prov" : ""}`} title={M.meta.modelo.descripcion ?? ""}>
          {sello}{modeloProvisional(M.meta) && <><br /><RotuloProvisional /></>}
        </span>
      </div>
    </header>
  );
}
