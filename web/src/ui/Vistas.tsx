import { useEffect, useRef, type ReactNode } from "react";
import { tienda, useEstado, VISTAS, VISTAS_MAPA, type Vista, type VistaMapa } from "../estado";
import { fondoCategoria, PRIORIDAD_LEYENDA, RIESGO_LEYENDA, SEM_LEYENDA } from "./categorias";
import { useEscena } from "./contexto";
import { Icono, NOMBRES } from "./Iconos";
import { LeyendaVariable } from "./Portada";
import { horaAPde } from "./texto";
import { Chacra } from "./vistas/Chacra";
import { Como } from "./vistas/Como";
import { Distrito } from "./vistas/Distrito";
import { Subir } from "./vistas/Subir";
import { Viajar } from "./vistas/Viajar";
import { BotonAyuda } from "./ayuda/Ayuda";
import { Guia } from "./guia/Guia";

export const CON_RELOJ: Vista[] = ["subir", "viajar", "como"];

const PANELES: Record<Vista, () => ReactNode> = {
  chacra: () => <Chacra />, subir: () => <Subir />, viajar: () => <Viajar />, distrito: () => <Distrito />, como: () => <Como />,
};

function Leyenda({ vista }: { vista: Vista }) {
  const items = (lista: [string, string, string?][]) => (
    <div className="items">{lista.map(([c, t, borde]) => <span key={t}><i style={{ background: c, border: borde }} />{t}</span>)}</div>
  );
  switch (vista) {
    case "chacra": return <><div className="meta">Helada · mínima de la noche</div>{items([["#eef6ff", "Helada blanca (escarcha)", "1px solid #9ab"], ["#4a1f73", "Helada negra (aire seco)"], ["#8fb7ea", "Cerca de 0 °C"]])}<div className="nota" style={{ marginTop: 6 }}>Solo zona agrícola y poblada (bajo 4 300 m).</div></>;
    case "subir": return <><div className="meta">Semáforo sobre el 0 °C</div>{items([[fondoCategoria("#3f9d6b", 0), SEM_LEYENDA.verde], [fondoCategoria("#e3a032", 1), SEM_LEYENDA.ambar], [fondoCategoria("#d2483c", 2), SEM_LEYENDA.rojo]])}<div className="nota" style={{ marginTop: 6 }}>Las líneas finas son el viento del modelo.</div></>;
    case "viajar": return <><div className="meta">Hielo probable en la vía</div>{items([["#40a06b", RIESGO_LEYENDA.bajo], ["#e3a032", RIESGO_LEYENDA.medio], ["#8c33bf", RIESGO_LEYENDA.alto]])}<div className="nota" style={{ marginTop: 6 }}>Trazo aproximado de la carretera. Fondo: temperatura.</div></>;
    case "distrito": return <><div className="meta">Prioridad por distrito</div>{items([["#d2483c", PRIORIDAD_LEYENDA.Alta], ["#e3a032", PRIORIDAD_LEYENDA.Media], ["#3f9d6b", PRIORIDAD_LEYENDA.Baja]])}<div className="nota" style={{ marginTop: 6 }}>Altura de la columna: parte de la zona agrícola que hiela.</div></>;
    case "como": return <LeyendaVariable modo={1} clase="leyenda-int" />;
  }
}

const NOMBRES_MAPA: Record<VistaMapa, { t: string; d: string }> = {
  satelital: { t: "Satelital", d: "Solo la imagen satelital, sin la capa de datos" },
  mixta: { t: "Mixta", d: "Imagen satelital con la capa de datos encima" },
  datos: { t: "Datos", d: "Solo la capa de datos sobre el relieve en gris" },
};

/** Selector de la vista del mapa (satelital, mixta o datos): se ve en la portada y en las vistas. */
export function SelectorMapa() {
  const mapa = useEstado((e) => e.mapa);
  return (
    <div className="ver-mapa" data-guia="ver-mapa" role="group" aria-label="Vista del mapa">
      {VISTAS_MAPA.map((m) => (
        <button key={m} className={mapa === m ? "on" : ""} aria-pressed={mapa === m} title={NOMBRES_MAPA[m].d} onClick={() => tienda.set({ mapa: m })}>{NOMBRES_MAPA[m].t}</button>
      ))}
    </div>
  );
}

/** Colores del cielo por hora local, para la pista del reloj. */
const cieloDe = (hl: number) => (hl >= 19 || hl <= 4 ? "#2b3247" : hl <= 6 ? "#8b7aa0" : hl <= 8 ? "#f0c08a" : hl <= 16 ? "#bcd6ee" : "#e9a77e");

function Reloj() {
  const S = useEscena(), M = S.M;
  const hora = useEstado((e) => e.hora), rep = useEstado((e) => e.reproduciendo);
  const marcas = [0, 0.25, 0.5, 0.75, 1].map((u) => horaAPde(M.horas[Math.round(u * (M.H - 1))].local));
  return (
    <div className="reloj" data-guia="reloj">
      <button className="play" aria-label={rep ? "Pausar" : "Reproducir"} onClick={() => S.alternarReproduccion()}>{rep ? "❚❚" : "▶"}</button>
      <div className="pista">
        <div className="cielo">{M.horas.map((h, i) => <i key={i} style={{ background: cieloDe(h.local) }} />)}</div>
        <input type="range" min={0} max={M.H - 1} value={hora} aria-label="Hora del pronóstico" aria-valuetext={S.tx.etiqueta(hora)} onChange={(e) => S.ponerHora(+e.target.value)} />
        <div className="marcas-h">{marcas.map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>
      <div className="hora-txt"><small>{S.tx.diaTxt(hora)}</small><b>{S.tx.horaAP(hora)}</b></div>
    </div>
  );
}

/** Vistas claras: riel de íconos, panel con la respuesta, reloj, controles del mapa y leyenda. */
export function Vistas() {
  const S = useEscena();
  const vista = useEstado((e) => e.vista), girar = useEstado((e) => e.girar);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.scrollTo({ top: 0 }); }, [vista]);
  return (
    <section id="vistas" aria-live="polite">
      <nav className="riel" aria-label="Vistas">
        {VISTAS.map((v) => (
          <button key={v} className={vista === v ? "on" : ""} aria-current={vista === v ? "page" : undefined} onClick={() => S.irA(v)}>
            <Icono vista={v} /><span>{NOMBRES[v].t}<small>{NOMBRES[v].sub}</small></span>
          </button>
        ))}
      </nav>
      <div className="panel" ref={panel}>{vista && PANELES[vista]()}</div>
      <Reloj />
      <div className="mapa-ctrl" data-guia="mapa-ctrl">
        <button title="Girar" aria-pressed={girar} className={girar ? "on" : ""} onClick={() => S.alternarGiro()}>⟲</button>
        <button title="Volver al lugar" onClick={() => S.centrar()}>◎</button>
      </div>
      <div className="leyenda" data-guia="leyenda">{vista && <Leyenda vista={vista} />}</div>
      <Guia /><BotonAyuda />
    </section>
  );
}
