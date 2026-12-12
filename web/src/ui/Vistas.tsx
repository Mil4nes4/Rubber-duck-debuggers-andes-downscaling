import { useEffect, useRef, useState, type ReactNode } from "react";
import { BotonAhora } from "./vistas/comunes";
import { tienda, useEstado, VISTAS, VISTAS_MAPA, type Vista, type VistaMapa } from "../estado";
import { horaAP } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { fondoCategoria, prioridadLeyenda, riesgoLeyenda, semLeyenda } from "./categorias";
import { useEscena } from "./contexto";
import { HELADA } from "./leyendas";
import { RotuloCasoMapa } from "./vistas/CasoHelada";
import { DIS_GRIS } from "../escena";
import { Icono, nombreVista } from "./Iconos";
import { LeyendaVariable } from "./Portada";
import { Chacra } from "./vistas/Chacra";
import { Como } from "./vistas/Como";
import { Distrito } from "./vistas/Distrito";
import { Subir } from "./vistas/Subir";
import { Viajar } from "./vistas/Viajar";
import { BotonAyuda } from "./ayuda/Ayuda";
import { Guia } from "./guia/Guia";
import { BarraCultivos, LeyendaCultivo } from "./CultivosMapa";
import { modo3d, useSin3d } from "../sin3d";
import { GlobosVista } from "./vistas/GlobosVista";
import { HojaManija } from "./HojaPanel";
import { Ambiente } from "./Ambiente";

export const CON_RELOJ: Vista[] = ["subir", "viajar", "como"];

const PANELES: Record<Vista, () => ReactNode> = {
  chacra: () => <Chacra />, subir: () => <Subir />, viajar: () => <Viajar />, distrito: () => <Distrito />, como: () => <Como />,
};

function Leyenda({ vista }: { vista: Vista }) {
  const { t, idioma: i } = useT();
  const items = (lista: [string, string, string?][]) => (
    <div className="items">{lista.map(([c, t, borde]) => <span key={t}><i style={{ background: c, border: borde }} />{t}</span>)}</div>
  );
  switch (vista) {
    case "chacra": return <LeyendaCultivo><div className="meta">{t("leyenda.chacra.meta")}</div>{items([[HELADA.blanca, t("ui.leyenda.chacra.blanca"), "1px solid #9ab"], [HELADA.negra, t("ui.leyenda.chacra.negra")], [HELADA.cerca, t("leyenda.chacra.cerca0")], [HELADA.sin, `${t("etq.no")} · ${t("v.leyenda.sinHelada.r")}`, "1px solid #9ab"], ["transparent", t("v.leyenda.fueraAgricola"), "1px dashed #8a8a8a"]])}<div className="nota" style={{ marginTop: 6 }}>{t("leyenda.chacra.nota")}</div></LeyendaCultivo>;
    case "subir": return <><div className="meta">{t("leyenda.subir.meta")}</div>{items([[fondoCategoria("#3f9d6b", 0), semLeyenda("verde", i)], [fondoCategoria("#e3a032", 1), semLeyenda("ambar", i)], [fondoCategoria("#d2483c", 2), semLeyenda("rojo", i)]])}<div className="nota" style={{ marginTop: 6 }}>{t("leyenda.subir.nota")}</div></>;
    case "viajar": return <><div className="meta">{t("leyenda.viajar.meta")}</div>{items([["#40a06b", riesgoLeyenda("bajo", i)], ["#e3a032", riesgoLeyenda("medio", i)], [fondoCategoria("#d2483c", 2), riesgoLeyenda("alto", i)]])}<div className="nota" style={{ marginTop: 6 }}>{t("leyenda.viajar.nota")}</div></>;
    case "distrito": return <><div className="meta">{t("leyenda.distrito.meta")}</div>{items([["#d2483c", prioridadLeyenda("Alta", i)], ["#e3a032", prioridadLeyenda("Media", i)], ["#3f9d6b", prioridadLeyenda("Baja", i)], [DIS_GRIS, t("v.leyenda.distrito.gris")]])}<div className="nota" style={{ marginTop: 6 }}>{t("leyenda.distrito.nota")}</div></>;
    case "como": return <LeyendaVariable modo={1} clase="leyenda-int" />;
  }
}

const NOMBRES_MAPA = {
  satelital: { t: "mapa.satelital.t", d: "mapa.satelital.d" },
  mixta: { t: "mapa.mixta.t", d: "mapa.mixta.d" },
  datos: { t: "mapa.datos.t", d: "mapa.datos.d" },
} as const satisfies Record<VistaMapa, { t: string; d: string }>;

/** Selector de la vista del mapa (satelital, mixta o datos): se ve en la portada y en las vistas. */
export function SelectorMapa() {
  const mapa = useEstado((e) => e.mapa), { t } = useT(), { sin3d } = useSin3d();
  return (
    <div className="ver-mapa" data-guia="ver-mapa" role="group" aria-label={t("mapa.aria")}>
      {!sin3d && VISTAS_MAPA.map((m) => (
        <button key={m} className={mapa === m ? "on" : ""} aria-pressed={mapa === m} title={t(NOMBRES_MAPA[m].d)} onClick={() => tienda.set({ mapa: m })}>{t(NOMBRES_MAPA[m].t)}</button>
      ))}
      {!sin3d && <span className="ver-mapa-sep" aria-hidden="true" />}
      <button className={`modo-3d ${!sin3d ? "on" : ""}`} aria-pressed={!sin3d} title={t("sin3d.ver3d.title")} onClick={() => sin3d && modo3d.elegir(false)}>3D</button>
      <button className={`modo-3d ${sin3d ? "on" : ""}`} aria-pressed={sin3d} title={t("sin3d.ver2d.title")} onClick={() => !sin3d && modo3d.elegir(true)}>2D</button>
    </div>
  );
}

/** Colores del cielo por hora local, para la pista del reloj. */
const cieloDe = (hl: number) => (hl >= 19 || hl <= 4 ? "#2b3247" : hl <= 6 ? "#8b7aa0" : hl <= 8 ? "#f0c08a" : hl <= 16 ? "#bcd6ee" : "#e9a77e");

function Reloj() {
  const S = useEscena(), M = S.M, { t, idioma } = useT();
  const hora = useEstado((e) => e.hora), rep = useEstado((e) => e.reproduciendo);
  // pista «arrastre o toque la barra» solo hasta la primera vez que se usa
  const [pista, setPista] = useState(() => { try { return !localStorage.getItem("cordillera3km.reloj"); } catch { return true; } });
  const usado = () => { if (!pista) return; setPista(false); try { localStorage.setItem("cordillera3km.reloj", "1"); } catch { /* sin almacenamiento */ } };
  // cada marca con su hora; con el día («hoy», «mañana» o la fecha) en la primera y cuando el día cambia
  const marcas = [0, 0.25, 0.5, 0.75, 1].map((u) => Math.round(u * (M.H - 1))).map((h, k, hs) =>
    k === 0 || M.horas[h].dia !== M.horas[hs[k - 1]].dia ? S.tx.etiqueta(h) : horaAP(M.horas[h].local, idioma));
  return (
    <div className="reloj" data-guia="reloj">
      <button className="play" aria-label={rep ? t("reloj.pausar") : t("reloj.reproducir")} onClick={() => S.alternarReproduccion()}>{rep ? "❚❚" : "▶"}</button>
      <div className="pista">
        <div className="cielo">{M.horas.map((h, i) => <i key={i} style={{ background: cieloDe(h.local) }} />)}</div>
        <input type="range" min={0} max={M.H - 1} value={hora} aria-label={t("reloj.aria")} aria-valuetext={S.tx.etiqueta(hora)} title={t("v.reloj.arrastre")}
          onChange={(e) => { usado(); S.ponerHora(+e.target.value); }} onPointerDown={usado} />
        {pista && <span className="reloj-pista" aria-hidden="true">{t("v.reloj.arrastre")}</span>}
        <div className="marcas-h">{marcas.map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>
      <div className="hora-txt"><small>{S.tx.diaTxt(hora)}</small><b>{S.tx.horaAP(hora)}</b><BotonAhora clase="ahora-reloj" /></div>
    </div>
  );
}

/** Cinta de color arriba del panel: ícono grande de la vista y una línea «Para qué sirve». */
function CintaVista({ vista }: { vista: Vista }) {
  const { t, idioma } = useT(), n = nombreVista(vista, idioma);
  return (
    <div className="cinta-vista" data-vista={vista}>
      <span className="cinta-ico"><Icono vista={vista} /></span>
      <span className="cinta-txt"><b>{n.t} · <small>{t("vistas.paraque")}</small></b><span>{n.desc}</span></span>
    </div>
  );
}

/** Vistas claras: riel de íconos, panel con la respuesta, reloj, controles del mapa y leyenda. */
export function Vistas() {
  const S = useEscena(), { t, idioma } = useT();
  const vista = useEstado((e) => e.vista), girar = useEstado((e) => e.girar);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.scrollTo({ top: 0 }); }, [vista]);
  // leyenda del mapa en celular: se abre con su botón y se cierra al cambiar de vista
  const [leyAbierta, setLeyAbierta] = useState(false);
  useEffect(() => { setLeyAbierta(false); }, [vista]);
  return (
    <section id="vistas">
      <Ambiente />
      <nav className="riel" aria-label={t("vistas.riel.aria")}>
        {VISTAS.map((v) => (
          <button key={v} className={vista === v ? "on" : ""} aria-current={vista === v ? "page" : undefined} onClick={() => S.irA(v)}>
            <Icono vista={v} /><span>{nombreVista(v, idioma).t}<small>{nombreVista(v, idioma).sub}</small></span>
          </button>
        ))}
      </nav>
      <div className="panel" ref={panel} tabIndex={-1} data-vista={vista ?? undefined}><HojaManija vista={vista} />{vista && <CintaVista vista={vista} />}{vista && PANELES[vista]()}</div>
      <Reloj />
      <div className="mapa-ctrl" data-guia="mapa-ctrl">
        <button title={t("vistas.girar")} aria-label={t("vistas.girar")} aria-pressed={girar} className={girar ? "on" : ""} onClick={() => S.alternarGiro()}>⟲</button>
        <button title={t("vistas.volver")} aria-label={t("vistas.volver")} onClick={() => S.centrar()}>◎</button>
      </div>
      {(vista === "chacra" || vista === "distrito") && <RotuloCasoMapa />}
      {vista === "chacra" && <BarraCultivos />}
      <div className={`leyenda${leyAbierta ? " abierta" : ""}`} id="leyenda-mapa" data-guia="leyenda">
        {vista && <Leyenda vista={vista} />}
        <p className="leyenda-toque">{t("v.mapa.toque")}</p>
        <button type="button" className="leyenda-cerrar" aria-label={t("v.leyenda.cerrar")} onClick={() => setLeyAbierta(false)}>×</button>
      </div>
      <div className="mapa-movil">
        <button type="button" aria-expanded={leyAbierta} aria-controls="leyenda-mapa" className={leyAbierta ? "on" : ""} onClick={() => setLeyAbierta(!leyAbierta)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5" fill="#3d74d4" /><rect x="14" y="4" width="6" height="6" rx="1.5" fill="#d2483c" /><rect x="4" y="14" width="6" height="6" rx="1.5" fill="#3f9d6b" /><rect x="14" y="14" width="6" height="6" rx="1.5" fill="#e3a032" /></svg>
          {t("v.leyenda.btn")}
        </button>
        <button type="button" onClick={() => S.centrar()}><span aria-hidden="true">◎</span>{t("v.mapa.centrar")}</button>
      </div>
      <GlobosVista />
      <Guia /><BotonAyuda />
    </section>
  );
}
