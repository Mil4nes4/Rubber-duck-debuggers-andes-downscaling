import { calcChacra, CERCA_CERO, sinHeladaEnTodas, textosNoHiela } from "../../datos/consultas";
import { colorT } from "../../escena";
import { useEstado } from "../../estado";
import { haciaLas, horaAP, type Clave } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { palabraTempI } from "../categorias";
import { gradosHablados, horaHablada } from "../hablar";
import { fmt, miles } from "../texto";
import { Buscador } from "./Buscador";
import { CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, ChipsNoche, Tarjeta, tipMover, tipSalir } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** Cortes de color de las barras (los de colorT), con su palabra. */
const ESCALA_NOCHE: [number, Clave][] = [[-4, "cat.violeta"], [-1, "v.color.azul"], [2, "v.color.celeste"], [6, "v.color.beige"]];

export function Chacra() {
  const S = useEscena(), { M, tx, noches, caso } = useModeloVista(), { t, idioma } = useT();
  const pueblo = useEstado((e) => e.pueblo), noche = useEstado((e) => e.noche);
  const k = calcChacra(M, pueblo, noche), L = k.L, m = k.m;
  const nombreNoche = nocheDe(noches[noche], idioma, false, t("noche.1"));
  const otraNombre = nocheDe(noches[1 - Math.min(1, noche)], idioma, false, idioma === "es" ? "La otra noche" : t("noche.2"));
  // «hacia las 5 a. m.» / «yaqa tutapa 5 horachaw»; en español, la hora con artículo («las 5 a. m.»)
  const haciaMin = haciaLas(tx.hl(m.h), idioma);
  const horaMin = idioma === "es" ? haciaMin.replace(/^hacia /, "") : horaAP(tx.hl(m.h), idioma);
  // sin helada: titular, dato y consejo útiles (y si tampoco hiela la otra noche, decirlo)
  const nh = k.cat !== "no" ? null : textosNoHiela({
    lugar: L.n, noche: nombreNoche, T: m.T, hora: horaMin, ningunaNoche: sinHeladaEnTodas(M, L), H: M.H,
    otra: k.otra ? { noche: otraNombre, T: k.otra.T } : null, idioma,
  });
  const titulo = nh ? nh.titulo : t("chacra.titulo.hiela", { noche: nombreNoche, lugar: L.n });
  const tipoTxt = k.tipo === "negra" ? t("chacra.tipo.negra") : k.tipo === "blanca" ? t("chacra.tipo.blanca") : "";
  const otraHiela = !!k.otra && k.otra.T <= 0;
  const masFria = !k.otra || (nh && otraHiela) ? "" : m.T <= k.otra.T ? t("chacra.masfria.esta", { n: M.H }) : t("chacra.masfria.otra", { otra: otraNombre, temp: fmt(k.otra.T) });
  const pie = M.ejemplo ? t("aviso.pie.ejemplo") : caso ? t("v.caso.pie", { caso }) : "";
  const horas = M.noches[noche]?.horas ?? [];
  const temps = horas.map((h) => M.punto(L.f, L.c, h).T);
  // escala de las barras: siempre incluye el 0 °C y se adapta a noches cálidas o muy frías
  const arriba = Math.min(-4, Math.min(...temps, 0) - 1), abajo = Math.max(8, Math.max(...temps, 0) + 1);
  const altoDe = (t: number) => Math.max(0.05, Math.min(1, (abajo - t) / (abajo - arriba)));
  const consejo = nh
    ? <><p className="consejo">{nh.dato}</p><p className="consejo"><b>{nh.consejo}</b></p></>
    : (
      <ul className="consejo">
        {k.tipo === "negra"
          ? <li><b>{t("chacra.consejo.ojo")}</b> {t("chacra.consejo.negra")}</li>
          : <li>{t("chacra.consejo.blanca")}</li>}
        <li>{t("chacra.consejo.riegue")}</li>
        <li>{t("chacra.consejo.cubra")}</li>
        <li>{t("chacra.consejo.animales")}</li>
      </ul>
    );
  const tipoCorto = k.tipo ? t(`tipo.${k.tipo}`) : "";
  const detalle = k.cat === "fuerte"
    ? (k.tipo ? t("chacra.detalle.fuerteTipo", { tipo: tipoCorto }) : t("chacra.detalle.fuerte"))
    : (k.tipo ? t("chacra.detalle.heladaTipo", { tipo: tipoCorto }) : t("chacra.detalle.helada"));
  const piePron = t("aviso.pie", { ejemplo: pie });
  const aviso = nh
    ? `${t("v.chacra.aviso.pron", { lugar: L.n })}\n${t("v.chacra.aviso.noSeEspera", { noche: nombreNoche, dato: nh.dato })}\n${nh.consejo}\n` +
      `${nh.resumen ? `${nh.resumen}\n` : ""}${piePron}`
    : `${t("chacra.aviso.titulo", { lugar: L.n })}\n${t("chacra.aviso.linea", { noche: nombreNoche, temp: fmt(m.T, 0), haciaLas: haciaMin, detalle })}\n` +
      `${t("chacra.aviso.si")}\n${piePron}`;
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  // en quechua: el texto quechua con las horas del catálogo; las cifras, en palabras castellanas
  const hablado = [
    caso ? t("v.caso.voz", { caso }) : "",
    `${titulo}.`,
    t("v.chacra.voz.minima", { grados: gradosHablados(m.T), hora: idioma === "es" ? horaHablada(tx.hl(m.h)) : horaAP(tx.hl(m.h), idioma) }),
    k.cat === "fuerte" ? t("v.chacra.voz.fuerte") : "",
    k.tipo === "negra" ? t("v.chacra.voz.negra") : "",
    k.tipo === "blanca" ? t("v.chacra.voz.blanca") : "",
    !nh ? t("v.chacra.voz.riegue")
      : m.T <= CERCA_CERO ? t("v.chacra.voz.cerca") : nh.consejo,
    nh && otraHiela ? t("v.chacra.voz.otra", { otra: otraNombre.toLowerCase() }) : nh?.resumen ?? "",
  ].filter(Boolean).join(" ");

  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <Buscador etiqueta={t("v.chacra.buscar")} nombres={S.PUEBLOS} valor={pueblo} alElegir={(n) => S.elegirPueblo(n)} />
          <ChipsNoche noches={noches} />
        </div>
        <p className="meta">{t("chacra.meta", { alt: miles(L.alt) })}</p>
        <h1 className="resp-t" data-guia="titular">{titulo}</h1>
        <div className="cifra" data-guia="cifra"><b>{fmt(m.T)}°</b><span>{t("chacra.cifra", { haciaLas: haciaMin })}</span></div>
        <div style={{ marginTop: 12 }} data-guia="pastilla">
          <span className={`etq ${k.cat === "fuerte" ? "fuerte" : k.cat === "helada" ? "helada" : "no"}`}><i />{t(k.cat === "fuerte" ? "etq.fuerte" : k.cat === "helada" ? "etq.helada" : "etq.no")}</span>
          {tipoTxt && <span className="meta" style={{ marginLeft: 8, textTransform: "none", letterSpacing: 0 }}>{tipoTxt}</span>}
        </div>
        {nh?.resumen && <p className="contexto"><b>{nh.resumen}</b></p>}
        {masFria && <p className="contexto">{masFria}</p>}
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <CasoHelada boton={false} />
      </Tarjeta>
      <Tarjeta titulo={t("chacra.horaxhora")} extra={horas.length ? `${tx.horaAP(horas[0])} → ${tx.horaAP(horas[horas.length - 1])}` : ""}>
        <div className="barras" data-guia="barras" onPointerMove={tipMover} onPointerLeave={tipSalir}>
          <div className="cero" style={{ bottom: `${(altoDe(0) * 100).toFixed(0)}%` }}><span>0 °C</span></div>
          {horas.map((h) => {
            const p = M.punto(L.f, L.c, h), alto = altoDe(p.T);
            return <i key={h} data-tip={`${tx.horaAP(h)} · ${fmt(p.T)} °C · ${palabraTempI(p.T, idioma)}`} style={{ height: `${(alto * 100).toFixed(0)}%`, background: colorT(p.T), outline: h === m.h ? "2px solid #1d1f24" : undefined, outlineOffset: 1 }} />;
          })}
        </div>
        <div className="eje"><span>{horas.length ? tx.horaAP(horas[0]) : ""}</span><span>{horaAP(0, idioma)}</span><span>{horas.length ? tx.horaAP(horas[horas.length - 1]) : ""}</span></div>
        <div className="ley-cat">{ESCALA_NOCHE.map(([x, color]) => <span key={color}><i style={{ background: colorT(x) }} />{t(color)} · {palabraTempI(x, idioma)}</span>)}</div>
        <p className="nota">{t("chacra.barra.nota")}</p>
      </Tarjeta>
      <Tarjeta titulo={t("chacra.quehacer")}>{consejo}</Tarjeta>
      <Tarjeta titulo={t("chacra.aviso.tarjeta")}>
        <div className="aviso">{aviso}</div>
        <button className="btn" data-guia="copiar" onClick={() => S.copiar(aviso, t("chacra.copiado"))}>{t("chacra.btn.copiar")}</button>
      </Tarjeta>
    </>
  );
}
