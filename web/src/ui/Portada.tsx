import { useEffect, useMemo } from "react";
import { calcChacra, CERCA_CERO } from "../datos/consultas";
import { colorT, PARADAS } from "../escena";
import { tienda, useEstado, type Vista } from "../estado";
import { aLas, t as tr, type Clave } from "../i18n/textos";
import { nocheDe, useT } from "../i18n/usar";
import { palabraTempI } from "./categorias";
import { BANDAS, gradienteBandas, HELADA } from "./leyendas";
import { useEscena } from "./contexto";
import { Icono, nombreVista } from "./Iconos";
import { Partido } from "./Partido";
import { CasoDestacado } from "./vistas/CasoHelada";
import { fmt, miles } from "./texto";

/** Palabra de la escala con su color y el rango (mismos cortes que usa la página).
    `t` es una clave del catálogo o, si empieza con «=», la palabra de esa temperatura (palabraTempI). */
interface Palabra { t: string; c: string; r?: Clave; borde?: boolean }
/** Leyenda de una capa: barra por clases (mismos colores y cortes que el sombreador, ver ui/leyendas.ts)
    o barra continua (altura), y las palabras con sus colores. */
interface Leyenda { t: Clave; bandas?: { colores: readonly string[]; cortes: readonly string[] }; g?: string; ext?: string[]; pal?: Palabra[] }
const LEYENDAS: Record<number, Leyenda> = {
  1: {
    t: "leyenda.temp", bandas: BANDAS.temp,
    // cortes de palabraTemp (categorias.ts): los mismos colores del mapa
    pal: [{ t: "=-3", c: BANDAS.temp.colores[1], r: "leyenda.pal.temp.fuerte" }, { t: "=0", c: BANDAS.temp.colores[2], r: "leyenda.pal.temp.helada" }, { t: "=3", c: BANDAS.temp.colores[3], r: "leyenda.pal.temp.cerca" }, { t: "=4", c: BANDAS.temp.colores[4], r: "leyenda.pal.temp.no" }],
  },
  2: {
    t: "leyenda.humedad", bandas: BANDAS.humedad,
    // 80 %: el corte entre helada blanca (escarcha) y negra (aire seco)
    pal: [{ t: "leyenda.pal.seco", c: BANDAS.humedad.colores[0], r: "leyenda.pal.seco.r" }, { t: "leyenda.pal.humedo", c: BANDAS.humedad.colores[3], r: "leyenda.pal.humedo.r" }],
  },
  3: {
    t: "leyenda.viento", bandas: BANDAS.viento,
    // cortes del semáforo de «Voy a subir»
    pal: [{ t: "leyenda.pal.suave", c: BANDAS.viento.colores[1], r: "leyenda.pal.suave.r" }, { t: "leyenda.pal.fuerte", c: BANDAS.viento.colores[2], r: "leyenda.pal.fuerte.r" }, { t: "leyenda.pal.muyFuerte", c: BANDAS.viento.colores[3], r: "leyenda.pal.muyFuerte.r" }],
  },
  4: {
    t: "leyenda.helada", bandas: { colores: [HELADA.negra, HELADA.blanca, HELADA.cerca, HELADA.sin], cortes: [] },
    pal: [{ t: "leyenda.helada.negra", c: HELADA.negra }, { t: "leyenda.helada.blanca", c: HELADA.blanca, borde: true }, { t: "leyenda.chacra.cerca0", c: HELADA.cerca }, { t: "etq.no", c: HELADA.sin, r: "v.leyenda.sinHelada.r", borde: true }],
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
  const n = L.bandas?.colores.length ?? 0;
  return (
    <div className={clase}>
      <div className={clase === "leyenda-osc" ? "" : "meta"}>{txt(L.t)}</div>
      <div className="barra" style={{ background: L.bandas ? gradienteBandas(L.bandas.colores) : L.g }} />
      {L.bandas
        ? L.bandas.cortes.length > 0 && <div className="ext cortes">{L.bandas.cortes.map((x, k) => <span key={x} style={{ left: `${((k + 1) / n) * 100}%` }}>{x}</span>)}</div>
        : <div className="ext">{(L.ext ?? []).map((x) => <span key={x}>{txt(x)}</span>)}</div>}
      {(clase === "leyenda-osc" || modo === 4) && L.pal && (
        <ul className="pal">{L.pal.map((p) => <li key={p.t}><i style={{ background: p.c, border: p.borde ? "1px solid rgba(128,128,128,.6)" : undefined }} /><b>{txt(p.t)}</b> {p.r ? txt(p.r) : ""}</li>)}</ul>
      )}
    </div>
  );
}

const OPCIONES: Vista[] = ["chacra", "distrito", "subir", "viajar", "como"];
/** Papel de cada vista: un usuario principal (el agricultor), el canal para llegar a él y usos secundarios. */
const ROL: Partial<Record<Vista, { clave: Clave; cls: string }>> = {
  chacra: { clave: "portada.rol.principal", cls: "principal" },
  distrito: { clave: "portada.rol.canal", cls: "canal" },
  subir: { clave: "portada.rol.tambien", cls: "tambien" },
  viajar: { clave: "portada.rol.tambien", cls: "tambien" },
  como: { clave: "portada.rol.metodo", cls: "metodo" },
};

/** Portada oscura con desplazamiento: presentación, afinado de 27 a 3 km, variables, recorrido y opciones. */
export function Portada() {
  const S = useEscena(), M = S.M, { t, idioma } = useT(), tx = S.tx;
  const modo = useEstado((e) => e.modoOsc), hOsc = useEstado((e) => e.hOsc), rep = useEstado((e) => e.reproduciendoOsc), explorar = useEstado((e) => e.explorar), seccion = useEstado((e) => e.seccion);
  // al explorar: la capa que se ve (la del paso, o la temperatura si el paso no tiene capa) con su leyenda
  const modoExp = seccion === "s-callejon" ? 4 : seccion === "s-ve" ? modo : 1;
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
      {/* cámara libre: girar, acercar y tocar un lugar; «Volver al recorrido» devuelve la cámara guiada */}
      <div className={`explorar${explorar ? " on" : ""}`}>
        <button type="button" className="btn-corte chico" aria-pressed={explorar} onClick={() => S.explorar(!explorar)}><span>{explorar ? `← ${t("v.explorar.volver")}` : t("v.explorar.btn")}</span></button>
        {explorar && <p className="explorar-ayuda">{t("v.explorar.ayuda")}</p>}
        {explorar && seccion !== "s-ve" && (
          <div className="explorar-ley">
            <LeyendaVariable modo={modoExp} clase="leyenda-osc" />
            {modoExp !== 4 && modoExp !== 6 && <p>{t("v.explorar.hora", { hora: tx.etiqueta(hOsc) })}</p>}
          </div>
        )}
      </div>
      {/* franja de día: el cielo 3D se ve de día; al bajar, el sol se esconde (escena.ts, progresoNoche) */}
      <section className="dia-franja" id="s-dia">
        <div className="dia-txt" data-rev>
          <p className="dia-frase">{t("portada.dia.frase")}</p>
          <ol className="dia-linea" aria-label={t("portada.dia.linea.aria")}>
            <li><span className="dia-ico sol" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></svg></span><b>{t("portada.dia.p1.t")}</b><small>{t("portada.dia.p1.d")}</small></li>
            <li><span className="dia-ico tarde" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 17h18M6 17a6 6 0 0 1 12 0M12 5v3M5 9l1.6 1.6M19 9l-1.6 1.6" /></svg></span><b>{t("portada.dia.p2.t")}</b><small>{t("portada.dia.p2.d")}</small></li>
            <li><span className="dia-ico noche" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 3a8 8 0 1 0 6 11.5A7 7 0 0 1 15 3Z" /><path d="M7 15v5M4.8 16.2l4.4 2.6M4.8 18.8l4.4-2.6" /></svg></span><b>{t("portada.dia.p3.t")}</b><small>{t("portada.dia.p3.d")}</small></li>
          </ol>
          <p className="dia-baje">{t("portada.dia.baje")}</p>
        </div>
        <button type="button" className="dia-bajar" onClick={() => S.irASeccion("s-inicio")} aria-label={t("portada.dia.baje")}>
          <span className="dia-raton" aria-hidden="true"><i /></span>
          <span>{t("portada.dia.btn")}</span>
          <span className="dia-chevrones" aria-hidden="true"><i /><i /></span>
        </button>
      </section>
      <section className="sec" id="s-inicio">
        <div className="hero" data-obst>
          <p className="ceja">{t("portada.ceja")}</p>
          <h1 id="titulo" data-split><Partido texto={t("portada.titulo")} resalte={t("portada.titulo.resalte")} /></h1>
          <p className="bajada" data-rev>{t("portada.bajada")}</p>
          <div className="hero-acc" data-rev>
            <button className="btn-corte" data-magnet onClick={() => S.irA("chacra")}><span data-scr>{t("portada.btn.chacra")}</span></button>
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
          <p className="bajada" data-rev><span className="solo-cursor">{t("portada.ve.bajada")}</span><span className="solo-tactil">{t("portada.ve.bajada.tactil")}</span></p>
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
          <p className="evidencia" data-rev><span className="evidencia-cifra">{t("portada.evidencia.cifra")}</span><span>{t("portada.evidencia.texto")} <a href="https://portal.indeci.gob.pe/wp-content/uploads/2025/12/REPORTE-COMPLEMENTARIO-N.%C2%BA-2148-18FEB2026-DESCENSO-DE-TEMPERATURA-EN-EL-DISTRITO-DE-YUNGAY-%C3%81NCASH-3.pdf#page=2" target="_blank" rel="noopener noreferrer">{t("portada.evidencia.fuente")}</a></span></p>
          <CasoDestacado alVer={() => S.irA("chacra")} />
          <ul className="opciones">
            {OPCIONES.map((v, i) => {
              const r = S.resumen[v], N = nombreVista(v, idioma);
              return (
                <li key={v}>
                  <button className={`op${i === 0 ? " principal" : ""}`} data-tilt data-cursor={t("cursor.abrir")} onClick={() => S.irA(v)}
                    onPointerEnter={() => S.previsualizar(v)} onPointerLeave={() => S.previsualizar(null)}>
                    <div className="cab"><Icono vista={v} /><span className="ir">→</span></div>
                    {ROL[v] && <span className={`op-rol ${ROL[v]!.cls}`}>{t(ROL[v]!.clave)}</span>}
                    <h3>{N.t}</h3>
                    <p>{N.desc}</p>
                    <div className="dato"><b>{r.b}</b><span>{r.s}</span></div>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="creditos">{t("portada.creditos", { fuente })}{M.distritos ? ` ${t("v.limites.fuente")}` : ""}</p>
        </div>
      </section>
    </main>
  );
}
