/* Entrada de la página: 1) elegir idioma (se entra sin sonido) y 2) elegir para qué se va a usar (cuatro
   paneles con imagen). Mientras tanto el motor 3D y el pronóstico cargan detrás. Los paneles
   muestran un dato real del pronóstico (los mismos resúmenes de las tarjetas de la portada) y la
   invitación «Recórrala aquí» lleva a la portada 3D; su línea fina es el avance real del mapa. */
import { useEffect, useRef, useState, type JSX } from "react";
import type { Escena } from "../escena";
import { useEstado, type Vista } from "../estado";
import { t as tr, type Clave } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { cambiarIdioma, elegirIdioma, ir } from "../navegacion";
import { modo3d, useSin3d } from "../sin3d";
import { AVISO_QUECHUA, BotonSonido } from "./BotonSonido";
import { fondoCategoria } from "./categorias";
import { Icono } from "./Iconos";
import { Interruptor3d } from "./Interruptor3d";

const BASE = import.meta.env.BASE_URL;
/* Ruta completa del fondo: dentro de una variable CSS, una ruta relativa se resuelve desde la hoja
   de estilos (assets/) y no desde la página, y en GitHub Pages la imagen no se encontraba. */
const fondoIdioma = (f: string) => `url("${new URL(`${BASE}entrada/${f}`, document.baseURI).href}")`;
const conHover = () => matchMedia("(hover: hover)").matches;

const SVG = (hijos: JSX.Element, extra?: string) => <svg viewBox="0 0 24 24" aria-hidden="true" className={extra}>{hijos}</svg>;
const I_FLECHA = (c?: string) => SVG(<path d="M5 12h14M13 6l6 6-6 6" />, c);
const I_CUBO = SVG(<><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" /><path d="m3 7 9 5 9-5M12 12v10" /></>, "cubo");

/* Textos de cada panel: claves del catálogo (ent.*). «quien» = nombre de la vista · a quién sirve. */
type VPanel = Exclude<Vista, "como">;
const OPCIONES: VPanel[] = ["chacra", "viajar", "subir", "distrito"];
const textoPanel = (v: VPanel, campo: "quien" | "preg" | "texto" | "boton", t: (c: Clave) => string) =>
  campo === "quien" ? `${t(`vista.${v}.t`)} · ${t(`ent.quien.${v}`)}` : t(`ent.${campo}.${v}`);

/** Pantalla 1: dos mitades, español | quechua, con un botón por idioma. Se entra con el sonido
    apagado; los sonidos de fondo se encienden después con el botón de la barra. */
function Idioma({ activa }: { activa: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { t } = useT(), { sin3d } = useSin3d();
  useEffect(() => { if (activa) ref.current?.focus({ preventScroll: true }); }, [activa]);
  // cada mitad va en su idioma, sea cual sea el elegido; solo la etiqueta de la sección sigue al idioma
  return (
    <section ref={ref} tabIndex={-1} className={`ent-pantalla ent-idioma${activa ? "" : " oculta"}`} aria-label={t("ent.idioma.aria")} aria-hidden={!activa} inert={!activa}>
      <div className="ent-marca"><span className="marca"><i />Tamya Willay<small className="marca-sub">Cordillera a 3 km</small></span></div>
      <div className="ent-mitad es" lang="es" style={{ "--fondo": fondoIdioma("idioma-es.jpg") } as React.CSSProperties}>
        <div className="ent-etiq">Español</div>
        <h2 className="ent-saludo">Bienvenido</h2>
        <p className="ent-bajada">El pronóstico de su chacra, su camino y su montaña, afinado quebrada por quebrada en el Callejón de Huaylas.</p>
        <div className="ent-entradas">
          <button className="ent-btn lleno" onClick={() => elegirIdioma("es", false)}>Español {I_FLECHA()}</button>
          <small className="ent-sonido-nota">{tr("v.ent.sonidoDespues", "es")}</small>
        </div>
      </div>
      <div className="ent-mitad qu" lang="qu" style={{ "--fondo": fondoIdioma("idioma-qu.jpg") } as React.CSSProperties}>
        <div className="ent-etiq">Runa simi · Quechua</div>
        <h2 className="ent-saludo">Allillanchu</h2>
        <p className="ent-bajada">{tr("ent.qu.bajada", "qu")}</p>
        <div className="ent-entradas">
          <button className="ent-btn lleno" onClick={() => elegirIdioma("qu", false)}>Runa simi {I_FLECHA()}</button>
          <small className="ent-sonido-nota">{tr("v.ent.sonidoDespues", "qu")}</small>
        </div>
        <span className="ent-provisional">{tr("aviso.quechua", "qu")} <span lang="es">{tr("aviso.quechua", "es")}</span></span>
      </div>
      {/* poca señal: pasa a la versión 2D a mano (se guarda); luego se elige el idioma como siempre */}
      <div className="ent-liviana">
        {sin3d
          ? <p><span lang="es">{tr("senal.entrada.activa", "es")}</span> <span lang="qu">{tr("senal.entrada.activa", "qu")}</span></p>
          : <button type="button" onClick={() => modo3d.elegir(true)}>
              <span lang="es">{tr("senal.entrada.enlace", "es")}</span>
              <small lang="qu">{tr("senal.entrada.enlace", "qu")}</small>
            </button>}
      </div>
      <p className="ent-creditos-idioma">Fotos vía Wikimedia Commons: Huascarán, ZiaLater (dominio público); Cordillera Negra desde Caraz, James W. Sykes (CC BY-SA 4.0).</p>
    </section>
  );
}

/** Dato de muestra de un panel: sale del pronóstico cargado; mientras tanto, «Calculando…». */
function Dato({ escena, v, error }: { escena: Escena | null; v: Vista; error: string | null }) {
  const { t } = useT(), r = escena?.resumen[v];
  if (!r) return <div className="ent-dato espera">{error ? t("ent.dato.error") : t("ent.dato.calculando")}</div>;
  return (
    <div className="ent-dato">
      <b>{r.b}</b> <span>{r.s}</span>
      {/* texto blanco sobre rayado: con sombra para que se lea */}
      {r.cat && <span className="ent-pill" style={{ background: fondoCategoria(r.cat.c, r.cat.nivel), color: r.cat.claro ? "var(--tinta)" : "#fff", textShadow: r.cat.claro ? undefined : "0 0 2px rgba(0,0,0,.95),0 0 5px rgba(0,0,0,.7)" }}>{r.cat.t}</span>}
    </div>
  );
}

/** Invitación a la portada 3D; la línea bajo «Recórrala aquí» es el avance real de carga del mapa. */
function Recorrer() {
  const carga = useEstado((e) => e.carga), listo = useEstado((e) => e.mapaListo), { t } = useT();
  const pct = listo ? 100 : Math.round(carga * 100);
  return (
    <button className={`ent-recorrer${listo ? " listo" : ""}`} onClick={() => ir("inicio")}
      title={t("ent.recorrer.title")}
      aria-label={`${t("ent.recorrer.preg")} ${t("ent.recorrer.accion")}. ${listo ? t("ent.recorrer.listo") : t("ent.recorrer.pct", { pct })}`}>
      <span className="preg">{t("ent.recorrer.preg")}</span>
      <span className="accion">{I_CUBO}{t("ent.recorrer.accion")}{I_FLECHA("fl")}<span className="linea" /><span className="barrita" style={{ width: `${pct}%` }} /></span>
    </button>
  );
}

/** Pantalla 2: cuatro paneles de usuario. Con ratón, el panel se abre al pasar y un clic entra;
    en pantallas táctiles, el primer toque abre el panel y el botón de adentro entra. */
function Paneles({ activa, escena, error }: { activa: boolean; escena: Escena | null; error: string | null }) {
  const ref = useRef<HTMLHeadingElement>(null), { t, idioma } = useT();
  const [abierto, setAbierto] = useState<number | null>(null);
  useEffect(() => { if (activa) ref.current?.focus({ preventScroll: true }); else setAbierto(null); }, [activa]);
  return (
    <section className={`ent-pantalla ent-usuarios${activa ? "" : " oculta"}`} aria-label={t("portada.btn.elige")} aria-hidden={!activa} inert={!activa}>
      <div className="ent-barra">
        <span className="marca"><i /><span>{t("barra.marca")}</span></span>
        {/* cambia el idioma al momento; la pantalla de idioma sigue a un clic en «Volver al idioma» */}
        <button className="ent-chip" title={t("ent.chip.title")} aria-label={t("ent.chip.aria")} onClick={() => cambiarIdioma(idioma === "es" ? "qu" : "es")}>
          {/* el idioma activo va resaltado (negrita y subrayado); el otro, atenuado */}
          {idioma === "es" ? <><b>ES</b>&nbsp;·&nbsp;<span>QU</span></> : <><span>ES</span>&nbsp;·&nbsp;<b>QU</b></>}
        </button>
        <BotonSonido />
      </div>

      <div className="ent-pregunta">
        <Recorrer />
        <h1 ref={ref} tabIndex={-1}>{t("ent.h1")}</h1>
        <p>{t("ent.instruccion")}</p>
        {idioma === "qu" && <p className="ent-aviso-qu" role="note" title={AVISO_QUECHUA}>{tr("aviso.quechua.breve", "qu")} · <span lang="es">{tr("aviso.quechua.breve", "es")}</span></p>}
      </div>

      <div className="ent-paneles">
        {OPCIONES.map((v) => ({ v, quien: textoPanel(v, "quien", t), pregunta: textoPanel(v, "preg", t), texto: textoPanel(v, "texto", t), boton: textoPanel(v, "boton", t) })).map((o, i) => (
          <article key={o.v} className={`ent-panel${abierto === i ? " abierto" : ""}${escena?.resumen[o.v]?.alerta ? " con-alerta" : ""}`} aria-labelledby={`ent-p-${o.v}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              if (conHover()) ir(o.v); else setAbierto(i);
            }}>
            <div className="fondo" style={{ backgroundImage: `url(${BASE}entrada/${o.v}.jpg)` }} aria-hidden="true" />
            {escena?.resumen[o.v]?.alerta && <div className="ent-alerta"><i aria-hidden="true" />{escena.resumen[o.v].alerta}</div>}
            <Icono vista={o.v} />
            <div className="quien">{o.quien}</div>
            <h2 id={`ent-p-${o.v}`}>{o.pregunta}</h2>
            <div className="mas">
              <p>{o.texto}</p>
              <Dato escena={escena} v={o.v} error={error} />
              <div className="ir"><button className="ent-btn lleno" onClick={() => ir(o.v)}>{o.boton} {I_FLECHA()}</button></div>
            </div>
          </article>
        ))}
      </div>

      <div className="ent-pie">
        <span>{t("ent.pie.curioso")}</span> <button onClick={() => ir("como")}>{t("ent.pie.como")}</button> <span aria-hidden="true">·</span> <button onClick={() => ir("idioma")}>{t("ent.pie.idioma")}</button> <span aria-hidden="true">·</span> <Interruptor3d clase="ent-pie-3d" />
        <span className="ent-creditos">{t("ent.pie.creditos")}</span>
      </div>
    </section>
  );
}

export function Entrada({ escena, error }: { escena: Escena | null; error: string | null }) {
  const pantalla = useEstado((e) => e.pantalla);
  return (
    <>
      <Idioma activa={pantalla === "idioma"} />
      <Paneles activa={pantalla === "paneles"} escena={escena} error={error} />
    </>
  );
}
