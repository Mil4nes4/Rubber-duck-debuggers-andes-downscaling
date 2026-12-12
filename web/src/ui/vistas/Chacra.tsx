import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { accionesChacra, calcChacra, CERCA_CERO, comparacionGfs, cuadritoMasFrio, horaLimiteChacra, primeraHoraBajo, selloPronostico, sinHeladaEnTodas, textosNoHiela, UMBRAL_PROTEGER } from "../../datos/consultas";
import { riesgoCultivo } from "../../datos/cultivos";
import { useEleccionCultivo } from "../../datos/eleccionCultivo";
import { colorT } from "../../escena";
import { useEstado } from "../../estado";
import { haciaLas, horaAP, type Clave } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { palabraTempI } from "../categorias";
import { gradosHablados, horaHablada } from "../hablar";
import { fmt, miles } from "../texto";
import { Buscador } from "./Buscador";
import { CasoDestacado, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, BotonesAviso, BotonVolverGeneral, ChipsNoche, DatoBreve, Detalle, Tarjeta, tipMover, tipSalir } from "./comunes";
import { BotonEscuchar } from "./Escuchar";
import { SelectorCultivo } from "./SelectorCultivo";
import { Ico, type NombreIcono } from "../Iconos";
import { Picto, PictoHora, PICTO_ACCION } from "../Pictos";
import { Glosado } from "../Termino";
import { Termometro } from "./Termometro";


const ACCION_BREVE: Partial<Record<Clave, Clave>> = {
  "acc.riegue": "v.accion.riego", "acc.cubra": "v.accion.cubrir", "acc.cubra.anochecer": "v.accion.cubrir",
  "acc.animales": "v.accion.animales", "acc.coseche": "v.accion.cosecha",
};

/** Cortes de color de las barras (los de colorT), con su palabra. */
const ESCALA_NOCHE: [number, Clave][] = [[-4, "cat.violeta"], [-1, "v.color.azul"], [2, "v.color.celeste"], [6, "v.color.beige"]];

/** Umbral de cultivo con la misma cifra que la tarjeta de cultivo. */
const fmtUmbral = (u: number) => fmt(u, Number.isInteger(u) ? 0 : 1);

/** Globo de `data-tip` junto a un elemento enfocado (el mismo #tip que usa el puntero). */
function tipEnElemento(el: HTMLElement) {
  const tip = document.getElementById("tip");
  if (!tip) return;
  const r = el.getBoundingClientRect();
  tip.textContent = el.dataset.tip ?? "";
  tip.style.display = "block"; tip.style.left = `${r.left + r.width / 2}px`; tip.style.top = `${r.top}px`;
}

/** Rótulo de sección con ícono de color (el color sale de data-tono, en mejoras.css). */
export function Rotulo({ ico, tono, para, children }: { ico: NombreIcono; tono: string; para?: string; children: ReactNode }) {
  return <p className="rotulo-sec" data-tono={tono} data-para={para}><Ico n={ico} />{children}</p>;
}
/** Marca invisible que da color a la tarjeta que la contiene (.tarjeta:has(> .marca-tono)). */
export const MarcaTono = ({ tono }: { tono: string }) => <i className="marca-tono" data-tono={tono} aria-hidden="true" />;
/** «¿Por qué?» plegado, con lupa (display: contents: no cambia la maqueta). */
export function Porque({ children }: { children: ReactNode }) {
  const { t } = useT();
  return <div className="det-porque"><Detalle titulo={t("v.detalle.porque")}>{children}</Detalle></div>;
}

export function Chacra() {
  const S = useEscena(), { M, tx, noches, caso } = useModeloVista(), { t, idioma } = useT();
  const pueblo = useEstado((e) => e.pueblo), noche = useEstado((e) => e.noche);
  // tira de horas con teclado: una barra es enfocable a la vez (la de la hora de la respuesta al inicio)
  const [barraFoco, setBarraFoco] = useState<number | null>(null);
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
    pasado: !!caso,
  });
  const titulo = nh ? nh.titulo : t("v.chacra.titulo.si", { noche: nombreNoche, lugar: L.n });
  // GFS 27 km frente al afinado de 3 km, misma noche y mismo umbral
  const cmp = useMemo(() => comparacionGfs(M, L, noche), [M, L, noche]);
  const difTxt = cmp.dif > 0 ? `+${cmp.dif}` : fmt(cmp.dif, 0);
  const tipoTxt = k.tipo === "negra" ? t("chacra.tipo.negra") : k.tipo === "blanca" ? t("chacra.tipo.blanca") : "";
  const otraHiela = !!k.otra && k.otra.T <= 0;
  // empate (misma cifra a la vista): no se dice que las dos son «la más fría»
  const masFria = !k.otra || (nh && otraHiela) ? "" : fmt(m.T, 0) === fmt(k.otra.T, 0) ? t("v.chacra.masfria.igual") : m.T < k.otra.T ? t("chacra.masfria.esta", { n: M.H }) : t("chacra.masfria.otra", { otra: otraNombre, temp: fmt(k.otra.T, 0) });
  const pie = M.ejemplo ? t("aviso.pie.ejemplo") : caso ? t("v.caso.pie", { caso }) : "";
  const horas = M.noches[noche]?.horas ?? [];
  const temps = horas.map((h) => M.punto(L.f, L.c, h).T);
  // escala de las barras: siempre incluye el 0 °C y se adapta a noches cálidas o muy frías
  const arriba = Math.min(-4, Math.min(...temps, 0) - 1), abajo = Math.max(8, Math.max(...temps, 0) + 1);
  const altoDe = (t: number) => Math.max(0.05, Math.min(1, (abajo - t) / (abajo - arriba)));
  // acción concreta: hasta qué hora hay tiempo (primera hora de la noche bajo 2 °C) y qué hacer
  const limite = useMemo(() => horaLimiteChacra(M, L, noche), [M, L, noche]);
  const horaConArt = (h: number) => (idioma === "es" ? haciaLas(tx.hl(h), "es").replace(/^hacia /, "") : horaAP(tx.hl(h), idioma));
  const acc = accionesChacra(m.T, k.tipo, limite != null);
  const fraseAccion0 = !acc.proteger ? t("acc.noHace", { lugar: L.n })
    : limite != null ? t("acc.limite", { hora: horaConArt(limite) }) : t("acc.limite.sin");
  // en quechua la frase empieza con la hora («paqas 2 horakama…»): mayúscula inicial
  const fraseAccion = fraseAccion0.charAt(0).toUpperCase() + fraseAccion0.slice(1);
  // «a. m.» ya trae punto: no se repite
  const cercaCero = !!nh && m.T <= CERCA_CERO;
  const acciones = acc.acciones.map((c) => t(c, { hora: limite != null ? horaConArt(limite) : "" }).replace(/\.\.$/, "."));
  // cultivo elegido («Mi chacra» o la barra del mapa): su umbral (riesgoCultivo, el de la tarjeta de cultivo)
  // y la hora en que la mínima de esta noche baja de ese umbral. Sin cultivo elegido, no hay línea.
  const elec = useEleccionCultivo();
  const cultivo = elec.mapa ? elec.cultivo : null;
  const rc = cultivo ? riesgoCultivo(m.T, cultivo, elec.etapa) : null;
  const umbralC = rc?.umbral;
  const horaCult = rc && umbralC !== undefined && rc.riesgo ? primeraHoraBajo(horas, temps, umbralC) : null;
  const cultBase = cultivo ? { cultivo: t(`cultivo.${cultivo}`), etapa: t(`cultivo.etapa.${elec.etapa}`).toLowerCase() } : null;
  const cultTxt = !cultBase || !rc ? "" : umbralC === undefined
    ? t("v.chacra.cult.sinUmbral", cultBase)
    : !rc.riesgo
      ? t("v.chacra.cult.sinRiesgo", { ...cultBase, minima: fmt(m.T, 0), umbral: fmtUmbral(umbralC) })
      : `${t("v.chacra.cult.riesgo", { ...cultBase, minima: fmt(m.T, 0), umbral: fmtUmbral(umbralC) })} ${horaCult != null ? t("v.chacra.cult.proteja.hora", { hora: horaConArt(horaCult) }) : t("v.chacra.cult.proteja.noche")}`.replace(/\.\.$/, ".");
  const cultVoz = !cultBase || !rc ? "" : umbralC === undefined
    ? t("v.chacra.cult.voz.sinUmbral", cultBase)
    : !rc.riesgo
      ? t("v.chacra.cult.voz.sinRiesgo", { ...cultBase, grados: gradosHablados(m.T), umbral: gradosHablados(umbralC) })
      : `${t("v.chacra.cult.voz.riesgo", { ...cultBase, grados: gradosHablados(m.T), umbral: gradosHablados(umbralC) })} ${horaCult != null ? t("v.chacra.cult.proteja.hora", { hora: idioma === "es" ? horaHablada(tx.hl(horaCult)) : horaAP(tx.hl(horaCult), idioma) }) : t("v.chacra.cult.proteja.noche")}`;
  // sin cultivo elegido: enlace al selector de cultivo y etapa (más abajo en la página)
  const cultivoRef = useRef<HTMLDivElement>(null);
  const irACultivo = () => {
    const el = cultivoRef.current;
    el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    el?.querySelector("select")?.focus({ preventScroll: true });
  };
  const consejo = (
    <>
      {cultTxt && <p className="accion-limite con-ico" data-accion={rc?.riesgo ? "proteger" : "bien"}><Ico n={rc?.riesgo ? "cuidado" : "bien"} /><b>{cultTxt}</b></p>}
      {(!cultTxt || umbralC === undefined) && <p className="accion-limite con-ico" data-accion={acc.proteger ? "proteger" : nh ? "bien" : "revisar"}>{acc.proteger && limite != null ? <PictoHora hl={tx.hl(limite)} /> : <Ico n={acc.proteger ? "reloj" : "bien"} />}<b>{!acc.proteger ? fraseAccion : limite != null ? t("v.accion.hasta", { hora: horaConArt(limite) }) : t("v.accion.delicado")}</b></p>}
      {!cultivo && <p><button type="button" className="btn claro" onClick={irACultivo}>{t("v.chacra.cult.revisar")}</button></p>}
      {acc.acciones.length > 0 && <ul className="consejo acciones-ico">{acc.acciones.map((a, i) => { const ic = PICTO_ACCION[a]; return <li key={a}>{ic && <Picto n={ic} tam={30} />}<span>{ACCION_BREVE[a] ? t(ACCION_BREVE[a]) : acciones[i]}</span></li>; })}</ul>}
      <Porque>
        {acc.proteger && <p className="nota">{t("v.chacra.proteger.porque", { u: UMBRAL_PROTEGER })}</p>}
        <p className="contexto cmp-linea">{t("v.chacra.cmp.linea", { g: fmt(cmp.gfs, 0), f: fmt(cmp.fino, 0) })} <b>{t(cmp.cambia ? "v.chacra.cmp.cambia" : "v.chacra.cmp.coinciden")}</b></p>
        {acc.proteger && limite == null && <p className="nota">{fraseAccion}</p>}
        {acc.proteger && limite != null && <p className="nota">{t("acc.limite.porque")}</p>}
        {acciones.length > 0 && <ul className="consejo">{acciones.map((a) => <li key={a}>{a}</li>)}</ul>}
        {acc.negra && <p className="consejo"><b>{t("chacra.consejo.ojo")}</b> {t("acc.negra").charAt(0).toLowerCase() + t("acc.negra").slice(1)}</p>}
        {!acc.proteger && nh && <p className="consejo">{nh.consejo}</p>}
        <p className="nota"><Ico n="reloj" /> {t("v.chacra.ventana")}</p>
      </Porque>
    </>
  );
  // la misma acción en el aviso copiable
  const accionTxt = [cultTxt, fraseAccion, ...acciones.map((a) => `• ${a}`), acc.negra ? t("acc.negra") : "", !acc.proteger && nh ? nh.consejo : ""].filter(Boolean).join("\n");
  // el cuadrito agrícola más frío del distrito del pueblo, esa noche
  const fria = useMemo(() => cuadritoMasFrio(M, L.f, L.c, noche, M.distritos ?? S.M.distritos), [M, L, noche, S]);
  const friaOn = useEstado((e) => e.fria);
  const difFria = fria ? Math.round(m.T) - Math.round(fria.T) : 0;
  const tipoCorto = k.tipo ? t(`tipo.${k.tipo}`) : "";
  const detalle = k.cat === "fuerte"
    ? (k.tipo ? t("chacra.detalle.fuerteTipo", { tipo: tipoCorto }) : t("chacra.detalle.fuerte"))
    : (k.tipo ? t("chacra.detalle.heladaTipo", { tipo: tipoCorto }) : t("chacra.detalle.helada"));
  // cifras enteras en titular, tarjeta y aviso (el decimal queda en el detalle de las barras)
  const piePron = `${t("aviso.pie", { ejemplo: pie })}\n${selloPronostico(M, idioma)}`;
  const aviso = nh
    ? `${t("v.chacra.aviso.pron", { lugar: L.n })}\n${t("v.chacra.aviso.noSeEspera", { noche: nombreNoche, dato: nh.dato })}\n${accionTxt}\n` +
      `${nh.resumen ? `${nh.resumen}\n` : ""}${piePron}`
    : `${t("chacra.aviso.titulo", { lugar: L.n })}\n${t("chacra.aviso.linea", { noche: nombreNoche, temp: fmt(m.T, 0), haciaLas: haciaMin, detalle })}\n` +
      `${accionTxt}\n${piePron}`;
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  // en quechua: el texto quechua con las horas del catálogo; las cifras, en palabras castellanas
  const hablado = [
    caso ? t("v.caso.voz", { caso }) : "",
    `${titulo}.`,
    cultVoz,
    t("v.chacra.voz.minima", { grados: gradosHablados(m.T), hora: idioma === "es" ? horaHablada(tx.hl(m.h)) : horaAP(tx.hl(m.h), idioma) }),
    k.cat === "fuerte" ? t("v.chacra.voz.fuerte") : "",
    k.tipo === "negra" ? t("v.chacra.voz.negra") : "",
    k.tipo === "blanca" ? t("v.chacra.voz.blanca") : "",
    acc.proteger && limite != null ? t("acc.voz.limite", { hora: idioma === "es" ? horaHablada(tx.hl(limite)) : horaAP(tx.hl(limite), idioma) }) : "",
    !nh ? t("v.chacra.voz.riegue")
      : m.T <= CERCA_CERO ? t("v.chacra.voz.cerca") : nh.consejo,
    nh && otraHiela ? t("v.chacra.voz.otra", { otra: otraNombre.toLowerCase() }) : nh?.resumen ?? "",
  ].filter(Boolean).join(" ");

  return (
    <>
      <Tarjeta respuesta>
        <div className="fila-sel">
          <Buscador etiqueta={t("v.chacra.buscar")} nombres={S.PUEBLOS} valor={pueblo} alElegir={(n) => S.elegirPueblo(n)} />
          <ChipsNoche noches={noches} />
        </div>
        <BotonVolverGeneral />
        <div className="respuesta-contexto"><span className="ctx-lugar"><Ico n="pin" /><b>{L.n}</b></span><span className="ctx-noche"><Ico n="luna" /><b>{nombreNoche}</b></span><span><Ico n="altura" />{t("chacra.meta", { alt: miles(L.alt) })}</span><span><Ico n="area" /><Glosado texto={t("v.respuesta.estimacion")} ids={["km3"]} /></span></div>
        <h1 className="resp-t titular-estado" data-estado={cercaCero ? "cerca" : nh ? "no" : "helada"} aria-live="polite" aria-atomic="true" data-guia="titular"><Picto n={cercaCero ? "termometro" : nh ? "plantaSol" : "helada"} />{t(cercaCero ? "v.respuesta.posible" : nh ? "v.respuesta.noHelada" : "v.respuesta.helada")}</h1>
        <Rotulo ico="termometro" tono={cercaCero ? "cerca" : nh ? "no" : "helada"} para="cifra">{t("v.rot.minima")}</Rotulo>
        <div className="cifra" data-guia="cifra"><b>{fmt(m.T, 0)} °C</b><span><PictoHora hl={tx.hl(m.h)} /><Glosado texto={t("chacra.cifra", { haciaLas: haciaMin })} ids={["minima"]} /></span></div>
        <Termometro T={m.T} umbral={umbralC} cultivo={cultBase?.cultivo} />
        <div style={{ marginTop: 12 }} data-guia="pastilla">
          <span className={`etq ${k.cat === "fuerte" ? "fuerte" : k.cat === "helada" ? "helada" : cercaCero ? "cerca" : "no"}`}><Ico n={k.cat !== "no" ? "copo" : cercaCero ? "cuidado" : "bien"} />{t(k.cat === "fuerte" ? "etq.fuerte" : k.cat === "helada" ? "etq.helada" : cercaCero ? "leyenda.chacra.cerca0" : "etq.no")}</span>
          {tipoTxt && <span className={`tipo-chip ${k.tipo}`}><Ico n={k.tipo === "negra" ? "viento" : "gota"} />{tipoTxt}</span>}
        </div>
        <Rotulo ico="gota" tono="hacer" para="accion">{t("v.rot.hacer")}</Rotulo>
        <div className="respuesta-accion">{consejo}</div>
        <Rotulo ico="mensaje" tono="compartir" para="escuchar">{t("v.rot.escuchar")}</Rotulo>
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <Detalle>
          <p className="nota">{titulo}. {t("v.chacra.zona3km", { lugar: L.n })}</p>
          {nh?.resumen && <p className="contexto"><b>{nh.resumen}</b></p>}
          {masFria && <p className="contexto">{masFria}</p>}
        </Detalle>
      </Tarjeta>
      {!caso && <Tarjeta><CasoDestacado /></Tarjeta>}
      <Tarjeta><Rotulo ico="brote" tono="cultivo">{t("v.rot.cultivo")}</Rotulo><div ref={cultivoRef}><SelectorCultivo minima={m.T} /></div></Tarjeta>
      {k.tipo && (
        <Tarjeta titulo={<Glosado texto={t("acc.tipo.titulo")} ids={["heladaBlanca", "heladaNegra"]} />} icono="copo">
          <MarcaTono tono="helada" />
          <div className="tipo-helada" aria-hidden="true">
            <span className={k.tipo === "blanca" ? "on" : ""}>{t("tipo.blanca")}</span>
            <span className={k.tipo === "negra" ? "on negra" : "negra"}>{t("tipo.negra")}</span>
          </div>
          <dl className="datos-breves"><DatoBreve icono="gota" etiqueta={t("var.humedad")} valor={Math.round(m.RH) + " %"} /></dl>
          <Porque>
            <p className="contexto"><b><Glosado texto={t(k.tipo === "negra" ? "acc.tipo.negra.t" : "acc.tipo.blanca.t")} ids={["heladaBlanca", "heladaNegra"]} />.</b> {t(k.tipo === "negra" ? "acc.tipo.negra.d" : "acc.tipo.blanca.d")}</p>
            <p className="consejo">{t(k.tipo === "negra" ? "acc.tipo.cambia.negra" : "acc.tipo.cambia.blanca")}</p>
            <p className="nota">{t("acc.tipo.calculo", { rh: Math.round(m.RH) })}</p>
          </Porque>
        </Tarjeta>
      )}
      {fria && (
        <Tarjeta titulo={t("acc.fria.titulo")} icono="frio">
          <MarcaTono tono="helada" />
          <div className="cifra"><b>{fmt(fria.T, 0)} °C</b><span>{miles(fria.z)} m</span></div>
          <Detalle>
            <p className="contexto">
              {t("acc.fria.dato", { zona: fria.distrito ? t("acc.fria.zona.distrito", { distrito: fria.distrito }) : t("acc.fria.zona.alrededor", { lugar: L.n }), temp: fmt(fria.T, 0), alt: miles(fria.z) })}{" "}
              {fria.esLaDelLugar ? t("acc.fria.mismo", { lugar: L.n }) : difFria > 0 ? t("acc.fria.dif", { dif: difFria, lugar: L.n }) : ""}
            </p>
            <p className="nota">{t("acc.fria.porque")}</p>
          </Detalle>
          <button className={`btn claro${friaOn ? " on" : ""}`} aria-pressed={friaOn} onClick={() => S.senalarFria()}><Ico n="pin" />{t(friaOn ? "acc.fria.btn.quitar" : "acc.fria.btn")}</button>
        </Tarjeta>
      )}
      <Tarjeta titulo={t("v.gfs.titulo")} icono="comparar">
        <MarcaTono tono="comparar" />
        <div className="gfs-cmp">
          <p className={cmp.hielaGfs ? "si" : "no"} data-res="27 km"><Glosado texto={t("v.gfs.mundial", { temp: fmt(cmp.gfs, 0), hiela: t(cmp.hielaGfs ? "v.gfs.hiela" : "v.gfs.nohiela") })} ids={["km27"]} /></p>
          <p className={cmp.hielaFino ? "si" : "no"} data-res="3 km"><b>{t("v.gfs.afinado", { temp: fmt(cmp.fino, 0), hiela: t(cmp.hielaFino ? "v.gfs.hiela" : "v.gfs.nohiela") })}</b></p>
        </div>
        <p className="contexto"><b>{t(cmp.cambia ? "v.gfs.accion.cambia" : "v.gfs.accion.coinciden")}</b></p>
        <Porque>
          <p className="contexto"><b>{cmp.cambia ? t("v.gfs.cambia") : cmp.dif === 0 ? t("v.gfs.igual") : t("v.gfs.coincide", { dif: difTxt })}</b></p>
          {/* la altura solo se menciona si hay diferencia que explicar */}
          {cmp.dif !== 0 && Math.abs(cmp.altCuadro - cmp.alt) >= 300 && <p className="nota">{t("v.gfs.altura", { altG: miles(Math.round(cmp.altCuadro / 10) * 10), alt: miles(cmp.alt) })}</p>}
          <p className="nota"><Glosado texto={t("v.gfs.nota")} ids={["umbral"]} /></p>
        </Porque>
      </Tarjeta>
      <Tarjeta icono="reloj" titulo={t("chacra.horaxhora")} extra={horas.length ? `${tx.horaAP(horas[0])} → ${tx.horaAP(horas[horas.length - 1])}` : ""}>
        <MarcaTono tono="hora" />
        <div className="barras" data-guia="barras" role="group" aria-label={t("chacra.horaxhora")} onPointerMove={tipMover} onPointerLeave={tipSalir}>
          <div className="cero" style={{ bottom: `${(altoDe(0) * 100).toFixed(0)}%` }}><span>0 °C</span></div>
          {horas.map((h, j) => {
            const p = M.punto(L.f, L.c, h), alto = altoDe(p.T);
            const etiq = `${tx.horaAP(h)} · ${fmt(p.T)} °C · ${palabraTempI(p.T, idioma)}`;
            const enfocable = j === (barraFoco ?? Math.max(0, horas.indexOf(m.h)));
            // flechas, Inicio y Fin: mueven el foco entre las barras (el de la hora de la respuesta es el primero)
            const teclado = (e: KeyboardEvent<HTMLElement>) => {
              const nj = e.key === "ArrowRight" ? j + 1 : e.key === "ArrowLeft" ? j - 1 : e.key === "Home" ? 0 : e.key === "End" ? horas.length - 1 : -1;
              if (nj < 0 || nj >= horas.length) return;
              e.preventDefault();
              setBarraFoco(nj);
              const sig = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(":scope > i")[nj];
              sig?.focus();
            };
            return <i key={h} role="img" tabIndex={enfocable ? 0 : -1} aria-label={etiq} data-tip={etiq} onFocus={(e) => { setBarraFoco(j); tipEnElemento(e.currentTarget); }} onBlur={tipSalir} onKeyDown={teclado} style={{ height: `${(alto * 100).toFixed(0)}%`, background: colorT(p.T), outline: h === m.h ? "2px solid #1d1f24" : undefined, outlineOffset: 1 }} />;
          })}
        </div>
        <div className="eje"><span>{horas.length ? tx.horaAP(horas[0]) : ""}</span><span>{horas.length ? tx.horaAP(horas[Math.floor((horas.length - 1) / 2)]) : ""}</span><span>{horas.length ? tx.horaAP(horas[horas.length - 1]) : ""}</span></div>
        <div className="ley-cat">{ESCALA_NOCHE.map(([x, color]) => <span key={color}><i style={{ background: colorT(x) }} />{t(color)} · {palabraTempI(x, idioma)}</span>)}</div>
        <Detalle>
          <p className="nota">{t("chacra.barra.nota")} {t("v.leyenda.temp.barras")}</p>
        </Detalle>
      </Tarjeta>
      <Tarjeta titulo={t("chacra.aviso.tarjeta")} icono="mensaje">
        <MarcaTono tono="compartir" />
        <BotonesAviso texto={aviso} copiar={t("chacra.btn.copiar")} copiado={t("chacra.copiado")} />
        <Detalle titulo={t("v.detalle.previa")} icono="mensaje"><div className="aviso">{aviso}</div></Detalle>
      </Tarjeta>
    </>
  );
}
