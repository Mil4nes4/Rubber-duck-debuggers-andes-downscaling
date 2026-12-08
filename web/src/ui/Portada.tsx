import { useEffect } from "react";
import { useEstado, type Vista } from "../estado";
import { t as tr, type Clave } from "../i18n/textos";
import { useT } from "../i18n/usar";
import { useEscena } from "./contexto";
import { Icono, nombreVista } from "./Iconos";
import { Partido } from "./Partido";

/* `t` y los extremos que no son cifras son claves del catálogo. */
const LEYENDAS: Record<number, { t: Clave; g: string; ext: string[] }> = {
  1: { t: "leyenda.temp", g: "linear-gradient(90deg,#3d1a7a,#296bdb,#8cdcf5,#faed9e,#fa8c38,#d12933)", ext: ["−14", "4", "22"] },
  2: { t: "leyenda.humedad", g: "linear-gradient(90deg,#f2cc85,#1a6bcc)", ext: ["15", "100"] },
  3: { t: "leyenda.viento", g: "linear-gradient(90deg,#4cd9bf,#fa619e)", ext: ["0", "54"] },
  4: { t: "leyenda.helada", g: "linear-gradient(90deg,#8cb8f0,#f2f8ff 50%,#6b3399 50%,#3d1260)", ext: ["leyenda.helada.blanca", "leyenda.helada.negra"] },
};

export function LeyendaVariable({ modo, clase }: { modo: number; clase: string }) {
  const L = LEYENDAS[modo] ?? LEYENDAS[1], { idioma } = useT();
  const txt = (x: string) => (/^[a-z]/.test(x) ? tr(x as Clave, idioma) : x);
  return (
    <div className={clase}>
      <div className={clase === "leyenda-osc" ? "" : "meta"}>{txt(L.t)}</div>
      <div className="barra" style={{ background: L.g }} />
      <div className="ext">{L.ext.map((x) => <span key={x}>{txt(x)}</span>)}</div>
    </div>
  );
}

const OPCIONES: Vista[] = ["chacra", "subir", "viajar", "distrito", "como"];

/** Portada oscura con desplazamiento: presentación, afinado de 27 a 3 km, variables y opciones. */
export function Portada() {
  const S = useEscena(), M = S.M, { t, idioma } = useT();
  const modo = useEstado((e) => e.modoOsc), hOsc = useEstado((e) => e.hOsc), rep = useEstado((e) => e.reproduciendoOsc);
  useEffect(() => { S.medir(); }, [S]);
  const etq = S.tx.etiqueta(hOsc).toUpperCase();
  const fuente = M.ejemplo ? t("portada.fuente.ejemplo") : t("portada.fuente.real", { modelo: M.meta.modelo.descripcion ?? "ensamble" });
  // los textos «revueltos» (cejas, botones) se escriben fuera de React: con key={idioma} se rehacen al cambiar de idioma

  return (
    <main id="portada">
      <section className="sec" id="s-inicio">
        <div className="hero">
          <p className="ceja" key={`c0${idioma}`}>{t("portada.ceja")}</p>
          <h1 id="titulo" data-split><Partido texto={t("portada.titulo")} resalte={t("portada.titulo.resalte")} /></h1>
          <p className="bajada" data-rev>{t("portada.bajada")}</p>
          <div className="hero-acc" data-rev>
            <button className="btn-corte" data-magnet onClick={() => S.irASeccion("s-elige")}><span data-scr key={idioma}>{t("portada.btn.elige")}</span></button>
            <button className="btn-corte fant" data-magnet onClick={() => S.irASeccion("s-res")}><span data-scr key={idioma}>{t("portada.btn.ver")}</span></button>
          </div>
        </div>
        <div className="baja" aria-hidden="true"><span>{t("portada.baje")}</span><i /></div>
      </section>

      <div className="cinta-mov" aria-hidden="true"><div>{t("portada.cinta1").repeat(2)}</div></div>

      <section className="sec alta" id="s-res">
        <div className="pegado">
          <div className="res-txt">
            <p className="ceja" key={`c1${idioma}`}>{t("portada.res.ceja")}</p>
            <div className="cifra-res"><b id="resKm">27</b><span>km</span></div>
            <p className="res-frase" data-rev>{t("portada.res.frase")}</p>
            <div className="res-barra"><i id="resBar" /></div>
            <p className="res-nota" id="resNota">{t("portada.res.nota.gfs")}</p>
          </div>
        </div>
      </section>

      <section className="sec" id="s-ve">
        <div className="ve">
          <p className="ceja" key={`c2${idioma}`}>{t("portada.ve.ceja")}</p>
          <h2 className="t2" data-split><Partido texto={t("portada.ve.titulo")} /></h2>
          <p className="bajada" data-rev>{t("portada.ve.bajada")}</p>
          <div className="vars" role="group" aria-label={t("portada.ve.grupo.aria")}>
            {([["var.temperatura", 1], ["var.humedad", 2], ["var.viento", 3], ["var.heladas", 4]] as const).map(([c, m]) => (
              <button key={m} className={`btn-corte chico${modo === m ? " on" : ""}`} aria-pressed={modo === m} data-magnet onClick={() => S.ponerModoOsc(m as number)}><span data-scr key={idioma}>{t(c)}</span></button>
            ))}
          </div>
          <LeyendaVariable modo={modo} clase="leyenda-osc" />
          <div className="reloj-osc">
            <button className="play" aria-label={rep ? t("reloj.pausar") : t("reloj.reproducirHoras", { n: M.H })} onClick={() => S.alternarReproduccionOsc()}>{rep ? "❚❚" : "▶"}</button>
            <input type="range" min={0} max={M.H - 1} value={hOsc} aria-label={t("reloj.aria")} aria-valuetext={etq} onChange={(e) => S.ponerHoraOsc(+e.target.value)} />
            <b>{etq}</b>
          </div>
        </div>
        <div className="lectura" id="lectura" aria-live="polite" />
      </section>

      <div className="cinta-mov inv" aria-hidden="true"><div>{t("portada.cinta2").repeat(2)}</div></div>

      <section className="sec" id="s-elige">
        <div className="elige">
          <p className="ceja" key={`c3${idioma}`}>{t("portada.elige.ceja")}</p>
          <h2 className="t2 grande" data-split><Partido texto={t("portada.btn.elige")} /></h2>
          <ul className="opciones">
            {OPCIONES.map((v, i) => {
              const r = S.resumen[v], N = nombreVista(v, idioma);
              return (
                <li key={v}>
                  <button className={`op${i === 0 ? " principal" : ""}`} data-tilt data-cursor={t("cursor.abrir")} onClick={() => S.irA(v)}
                    onPointerEnter={() => S.previsualizar(v)} onPointerLeave={() => S.previsualizar(null)}>
                    <div className="cab"><Icono vista={v} /><span className="ir">→</span></div>
                    <h3>{N.t}</h3>
                    <p>{N.desc}</p>
                    <div className="dato"><b>{r.b}</b><span>{r.s}</span></div>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="creditos">{t("portada.creditos", { fuente })}</p>
        </div>
      </section>
    </main>
  );
}
