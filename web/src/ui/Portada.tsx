import { useEffect, useMemo } from "react";
import { calcChacra, CERCA_CERO } from "../datos/consultas";
import { colorT, PARADAS, SEMC } from "../escena";
import { tienda, useEstado, type Vista } from "../estado";
import { aLas, t as tr, type Clave } from "../i18n/textos";
import { nocheDe, useT } from "../i18n/usar";
import { palabraTempI } from "./categorias";
import { useEscena } from "./contexto";
import { Icono, nombreVista } from "./Iconos";
import { Partido } from "./Partido";
import { fmt, miles } from "./texto";

/** Palabra de la escala con su color y el rango (mismos cortes que usa la página).
    `t` es una clave del catálogo o, si empieza con «=», la palabra de esa temperatura (palabraTempI). */
interface Palabra { t: string; c: string; r: Clave }
/* `t` y los extremos que no son cifras son claves del catálogo. */
const LEYENDAS: Record<number, { t: Clave; g: string; ext: string[]; pal?: Palabra[] }> = {
  1: {
    t: "leyenda.temp", g: "linear-gradient(90deg,#3d1a7a,#296bdb,#8cdcf5,#faed9e,#fa8c38,#d12933)", ext: ["−14", "4", "22"],
    // cortes de palabraTemp (categorias.ts) con los colores del mapa
    pal: [{ t: "=-3", c: "#33309a", r: "leyenda.pal.temp.fuerte" }, { t: "=0", c: "#3f83df", r: "leyenda.pal.temp.helada" }, { t: "=3", c: "#8cdcf5", r: "leyenda.pal.temp.cerca" }, { t: "=4", c: "#faed9e", r: "leyenda.pal.temp.no" }],
  },
  2: {
    t: "leyenda.humedad", g: "linear-gradient(90deg,#f2cc85,#1a6bcc)", ext: ["15", "100"],
    // 80 %: el corte entre helada blanca (escarcha) y negra (aire seco)
    pal: [{ t: "leyenda.pal.seco", c: "#f2cc85", r: "leyenda.pal.seco.r" }, { t: "leyenda.pal.humedo", c: "#1a6bcc", r: "leyenda.pal.humedo.r" }],
  },
  3: {
    t: "leyenda.viento", g: "linear-gradient(90deg,#4cd9bf,#fa619e)", ext: ["0", "54"],
    // cortes del semáforo de «Voy a subir»
    pal: [{ t: "leyenda.pal.suave", c: SEMC.verde, r: "leyenda.pal.suave.r" }, { t: "leyenda.pal.fuerte", c: SEMC.ambar, r: "leyenda.pal.fuerte.r" }, { t: "leyenda.pal.muyFuerte", c: SEMC.rojo, r: "leyenda.pal.muyFuerte.r" }],
  },
  4: {
    t: "leyenda.helada", g: "linear-gradient(90deg,#8cb8f0,#f2f8ff 50%,#6b3399 50%,#3d1260)", ext: ["leyenda.helada.blanca", "leyenda.helada.negra"],
    pal: [{ t: "leyenda.pal.sinColor", c: "transparent", r: "leyenda.pal.sinColor.r" }, { t: "leyenda.pal.conColor", c: "#6b3399", r: "leyenda.pal.conColor.r" }],
  },
  6: {
    t: "leyenda.altura", g: "linear-gradient(90deg,#1f6b3a,#8fbf4a 23%,#e0b85a 51%,#a8643a 71%,#7a3fa0 91%)", ext: ["2 000", "3 800", "leyenda.altura.max"],
    // mismos cortes que el sombreador (motor/sombreadores.ts, capa 6)
    pal: [{ t: "leyenda.pal.valle", c: "#4f9a3c", r: "leyenda.pal.valle.r" }, { t: "leyenda.pal.ladera", c: "#e0b85a", r: "leyenda.pal.ladera.r" }, { t: "leyenda.pal.puna", c: "#a8643a", r: "leyenda.pal.puna.r" }, { t: "leyenda.pal.nevado", c: "#7a3fa0", r: "leyenda.pal.nevado.r" }],
  },
};

export function LeyendaVariable({ modo, clase }: { modo: number; clase: string }) {
  const L = LEYENDAS[modo] ?? LEYENDAS[1], { idioma } = useT();
  const txt = (x: string) => (x.startsWith("=") ? palabraTempI(Number(x.slice(1)), idioma) : /^[a-z]/.test(x) ? tr(x as Clave, idioma) : x);
  return (
    <div className={clase}>
      <div className={clase === "leyenda-osc" ? "" : "meta"}>{txt(L.t)}</div>
      <div className="barra" style={{ background: L.g }} />
      <div className="ext">{L.ext.map((x) => <span key={x}>{txt(x)}</span>)}</div>
      {clase === "leyenda-osc" && L.pal && (
        <ul className="pal">{L.pal.map((p) => <li key={p.t}><i style={{ background: p.c }} /><b>{txt(p.t)}</b> {txt(p.r)}</li>)}</ul>
      )}
    </div>
  );
}

const OPCIONES: Vista[] = ["chacra", "subir", "viajar", "distrito", "como"];

/** Portada oscura con desplazamiento: presentación, afinado de 27 a 3 km, variables, recorrido y opciones. */
export function Portada() {
  const S = useEscena(), M = S.M, { t, idioma } = useT(), tx = S.tx;
  const modo = useEstado((e) => e.modoOsc), hOsc = useEstado((e) => e.hOsc), rep = useEstado((e) => e.reproduciendoOsc);
  useEffect(() => { S.medir(); }, [S]);
  const etq = tx.etiqueta(hOsc).toUpperCase();
  const fuente = M.ejemplo ? t("portada.fuente.ejemplo") : t("portada.fuente.real", { modelo: M.meta.modelo.descripcion ?? "ensamble" });

  // caso real del paso «27 km → 3 km»: dos pueblos del mismo cuadro grande, con sus cifras
  const k = S.caso(hOsc);
  const cuando = !k ? "" : k.cuando === "hora" ? tx.cuando(k.h) : t("portada.caso.cuandoNoche", { noche: nocheDe(M.noches[k.noche], idioma, false, t("noche.1")).toLowerCase() });
  const conHiela = (T: number) => `${fmt(T)} °C${T <= 0 ? ` ${t("portada.caso.hiela")}` : ""}`;
  const punto = (s: string) => (s.endsWith(".") ? s : `${s}.`);
  const dif = k ? k.tibio.T - k.frio.T : 0;
  const caso27 = k ? ` ${punto(t("portada.caso.27", { a: k.frio.n, b: k.tibio.n, temp: fmt(k.gfs), cuando }))}` : "";
  const caso3 = k ? ` ${t(dif < 2 ? "portada.caso.3.poca" : "portada.caso.3.mismo", { a: k.frio.n, ta: conHiela(k.frio.T), b: k.tibio.n, tb: conHiela(k.tibio.T), dif: fmt(dif) })}` : "";

  // recorrido por el Callejón: la próxima noche en cada pueblo (mismo criterio que «Mi chacra»)
  const paradas = useMemo(() => PARADAS.map((n) => {
    const c = calcChacra(M, n, 0), T = c.m.T;
    const veredicto: Clave = c.cat === "fuerte" ? "portada.cj.fuerte" : c.cat === "helada" ? "portada.cj.helada" : T <= CERCA_CERO ? "portada.cj.cerca" : "portada.cj.no";
    return { n, alt: c.L.alt, T, hora: aLas(tx.hl(c.m.h), idioma), veredicto: tr(veredicto, idioma), palabra: palabraTempI(T, idioma), color: colorT(T) };
  }), [M, tx, idioma]);
  const noche0 = nocheDe(M.noches[0], idioma, false, t("noche.1"));
  const verChacra = (n: string) => { tienda.set({ pueblo: n }); S.irA("chacra"); };

  return (
    <main id="portada">
      <section className="sec" id="s-inicio">
        <div className="hero" data-obst>
          <p className="ceja">{t("portada.ceja")}</p>
          <h1 id="titulo" data-split><Partido texto={t("portada.titulo")} resalte={t("portada.titulo.resalte")} /></h1>
          <p className="bajada" data-rev>{t("portada.bajada")}</p>
          <div className="hero-acc" data-rev>
            <button className="btn-corte" data-magnet onClick={() => S.irASeccion("s-elige")}><span data-scr>{t("portada.btn.elige")}</span></button>
            <button className="btn-corte fant" data-magnet onClick={() => S.irASeccion("s-res")}><span data-scr>{t("portada.btn.ver")}</span></button>
          </div>
        </div>
        <div className="baja" aria-hidden="true"><span>{t("portada.baje")}</span><i /></div>
      </section>

      <div className="cinta-mov" aria-hidden="true"><div>{t("portada.cinta1").repeat(2)}</div></div>

      <section className="sec alta" id="s-res">
        <div className="pegado">
          <div className="res-txt" data-obst>
            <p className="ceja">{t("portada.res.ceja")}</p>
            <div className="cifra-res"><b id="resKm">27</b><span>km</span></div>
            <div className="res-frases" id="resFrases" data-rev aria-live="polite">
              <p className="res-frase" data-fase="27">{t("portada.res.frase.27")}{caso27}</p>
              <p className="res-frase" data-fase="medio">{t("portada.res.frase.medio")}</p>
              <p className="res-frase" data-fase="3">{t("portada.res.frase.3")}{caso3}</p>
            </div>
            <div className="res-barra"><i id="resBar" /></div>
            <p className="res-nota" id="resNota">{t("portada.res.nota.gfs")}</p>
          </div>
        </div>
      </section>

      <section className="sec" id="s-ve">
        <div className="ve" data-obst>
          <p className="ceja">{t("portada.ve.ceja")}</p>
          <h2 className="t2" data-split><Partido texto={t("portada.ve.titulo")} /></h2>
          <p className="bajada" data-rev>{t("portada.ve.bajada")}</p>
          <div className="vars" role="group" aria-label={t("portada.ve.grupo.aria")}>
            {([["var.temperatura", 1], ["var.humedad", 2], ["var.viento", 3], ["var.heladas", 4], ["var.altura", 6]] as const).map(([c, m]) => (
              <button key={m} className={`btn-corte chico${modo === m ? " on" : ""}`} aria-pressed={modo === m} data-magnet onClick={() => S.ponerModoOsc(m as number)}><span data-scr>{t(c)}</span></button>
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

      <section className="sec alta" id="s-callejon" data-act="0">
        <div className="pegado">
          <div className="cj-txt" data-obst>
            <p className="ceja">{t("portada.cj.ceja")}</p>
            <div className="cj-paradas">
              {paradas.map((p, i) => (
                <div className="cj-parada" data-i={i} key={p.n}>
                  <p className="cj-num">{t("portada.cj.num", { i: i + 1, n: paradas.length })}</p>
                  <h3>{p.n}</h3>
                  <p className="cj-alt">{t("portada.cj.alt", { alt: miles(p.alt) })}</p>
                  <p className="cj-pron"><span className="cj-pill" style={{ background: p.color, color: p.T <= 0 ? "#fff" : "#10131a" }}>{p.palabra}</span> {t("portada.cj.minima", { noche: noche0 })} <b>{fmt(p.T)}{" "}°C</b> {p.hora} {p.veredicto}</p>
                  <button className="btn-corte chico" data-magnet onClick={() => verChacra(p.n)}><span data-scr>{t("portada.cj.ver", { pueblo: p.n })}</span></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="cinta-mov inv" aria-hidden="true"><div>{t("portada.cinta2").repeat(2)}</div></div>

      <section className="sec" id="s-elige">
        <div className="elige">
          <p className="ceja">{t("portada.elige.ceja")}</p>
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
