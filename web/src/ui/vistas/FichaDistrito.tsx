/* Ficha de un distrito («Mi distrito»): todo lo que la página sabe del distrito elegido en una sola
   tarjeta. Componente autónomo: recibe el nombre del distrito (el de la tabla) y la noche, así puede
   mostrarse en el panel o, más adelante, dentro de un globo sobre el mapa. Los cálculos viven en
   datos/ficha.ts (funciones puras). */
import { useMemo } from "react";
import { cuadritoMasFrio, selloPronostico } from "../../datos/consultas";
import { avisoDistrito, fichaDistrito } from "../../datos/ficha";
import { colorSector } from "../../escena";
import { useEstado } from "../../estado";
import { haciaLas } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { Porque } from "./Chacra";
import { Ico, type NombreIcono } from "../Iconos";
import { fmt, miles } from "../texto";
import { useModeloVista } from "./CasoHelada";
import { BotonesAviso, Detalle } from "./comunes";

/** Color del texto sobre la pastilla de prioridad (el fondo es el color del mapa). */
const TINTA_PRIO: Record<string, string> = { "#e3a032": "#1d1f24", "#f4f2ec": "#5b5850" };
const FONDO_PRIO: Record<string, string> = { "#d2483c": "#9e3128", "#3f9d6b": "#286344", "#9a9890": "#626058" };

function Dato({ icono, etiqueta, valor, nota }: { icono: NombreIcono; etiqueta: string; valor: string; nota?: string }) {
  return (
    <li>
      <Ico n={icono} />
      <span className="ficha-dato-et">{etiqueta}</span>
      <b>{valor}</b>
      {nota && <small>{nota}</small>}
    </li>
  );
}

export interface PropsFicha {
  /** Nombre del distrito tal como sale en la tabla (Sector.n). */
  sector: string;
  /** Índice de la noche del pronóstico. */
  noche: number;
  /** Si se da, muestra «Volver a la lista» y lo llama al tocarlo. */
  alCerrar?: () => void;
  /** id del título (para aria-labelledby y para llevar el foco a la ficha). */
  idTitulo?: string;
}

export function FichaDistrito({ sector, noche, alCerrar, idTitulo = "ficha-distrito-titulo" }: PropsFicha) {
  const S = useEscena(), { M, tx, noches, caso } = useModeloVista(), { t, idioma } = useT();
  const friaOn = useEstado((e) => e.fria);
  const dis = M.distritos ?? S.M.distritos;
  const s = M.sectores(noche).find((q) => q.n === sector);
  const fi = useMemo(() => (s ? fichaDistrito(M, s, noche, {
    distritos: dis, pueblos: S.PUEBLOS, gfs: M.meta.gfs_grilla?.filas ? M.sectoresGfs(noche) : null, porNoche: (n) => M.sectores(n),
  }) : null), [M, s, noche, dis, S]);
  const fria = useMemo(() => (s ? cuadritoMasFrio(M, s.f, s.c, noche, s.limites ? dis : null, s.limites ? s.ubigeo : undefined) : null), [M, s, noche, dis]);
  if (!s || !fi) return null;

  const nombreNoche = nocheDe(noches[noche], idioma, false, t("noche.1")).toLowerCase();
  const hay = s.helada > 0, pct = Math.round(s.pct * 100);
  const color = colorSector(s);
  const prio = s.pocos ? t("v.prioridad.pocos") : !hay ? t("etq.no") : t("ficha.prioridad", { prio: t(`prioridad.${s.prioridad}`) });
  const hacia = fi.fria ? haciaLas(tx.hl(fi.fria.h), idioma) : "";
  const difFria = fria && !fria.esLaDelLugar ? Math.round(M.minimaNoche(s.f, s.c, noche).T) - Math.round(fria.T) : 0;
  const pie = t("aviso.pie", { ejemplo: M.ejemplo ? t("aviso.pie.ejemplo") : caso ? t("v.caso.pie", { caso }) : "" });
  const aviso = avisoDistrito(fi, M, nombreNoche, `${pie}\n${selloPronostico(M, idioma)}`, idioma);
  const g = fi.gfs;
  const tipoTxt = fi.tipo.predomina ? t(`ficha.tipo.${fi.tipo.predomina}`) : "";

  return (
    <section className="tarjeta ficha" aria-labelledby={idTitulo} data-guia="ficha" data-prio={s.pocos ? "pocos" : !hay ? "sin" : s.prioridad}>
      <div className="ficha-cab">
        <span className="meta">{t("ficha.ceja")}</span>
        {alCerrar && <button type="button" className="btn claro ficha-cerrar" title={t("ficha.cerrar.title")} onClick={alCerrar}><Ico n="volver" />{t("ficha.cerrar")}</button>}
      </div>
      <h2 id={idTitulo} className="ficha-nombre" tabIndex={-1}>{s.n}</h2>
      {s.provincia && <p className="meta ficha-prov">{t("ficha.provincia", { provincia: s.provincia })}</p>}
      {!s.limites && <p className="nota">{t("ficha.zona.aprox")}</p>}
      <div className="ficha-fila">
        <span className="etq ficha-prio" style={{ background: FONDO_PRIO[color] ?? color, color: TINTA_PRIO[color] ?? "#fff" }}><Ico n={s.pocos ? "cuidado" : !hay ? "bien" : s.prioridad === "Alta" ? "peligro" : s.prioridad === "Media" ? "cuidado" : "copo"} />{prio}</span>
        <button type="button" className="btn claro" onClick={() => S.irSector(s.n)}><Ico n="pin" />{t("ficha.mapa")}</button>
      </div>
      {hay && !s.pocos && <p className="distrito-prioridad-nota">{t("v.distrito.prioridad.significado")}</p>}
      <div className="cifra">{s.pocos
        ? <b>{t("v.prioridad.pocos")}</b>
        : <><b>{pct} %</b><span>{hay ? t("ficha.cifra", { noche: nombreNoche, area: miles(s.area) }) : t("ficha.cifra.sin", { noche: nombreNoche })}</span></>}</div>
      {s.pocos && <p className="nota aviso-ej">{t("ficha.pocos")}</p>}

      <ul className="ficha-datos">
        {fi.fria && <Dato icono="termometro" etiqueta={t("ficha.dato.minima")} valor={t("ficha.dato.minima.v", { temp: fmt(fi.fria.T), hacia })} />}
        {fi.tipica != null && <Dato icono="termometro" etiqueta={t("ficha.dato.tipica")} valor={`${fmt(fi.tipica)} °C`} />}
        {fi.alt && <Dato icono="altura" etiqueta={t("ficha.dato.altura")} valor={t("ficha.dato.altura.v", { min: miles(Math.round(fi.alt.min)), max: miles(Math.round(fi.alt.max)) })} />}
        <Dato icono="area" etiqueta={t("ficha.dato.celdas")} valor={t("ficha.dato.celdas.v", { n: fi.n, km2: miles(fi.n * 9) })} />
        {hay && tipoTxt && <Dato icono="copo" etiqueta={t("ficha.dato.tipo")} valor={tipoTxt} nota={t("ficha.tipo.cuenta", { blanca: fi.tipo.blanca, negra: fi.tipo.negra })} />}
      </ul>

      {fi.noches.length > 1 && (
        <div className="ficha-sec">
          <h3><Ico n="luna" />{t("ficha.noches.titulo")}</h3>
          <div className="ficha-noches">
            {fi.noches.map((n) => (
              <button key={n.noche} type="button" className={n.noche === noche ? "on" : ""} aria-pressed={n.noche === noche} onClick={() => S.ponerNoche(n.noche)}>
                <span className="meta">{nocheDe(noches[n.noche], idioma, true)}</span>
                <b>{Number.isFinite(n.tmin) ? `${fmt(n.tmin)} °C` : "—"}</b>
                <span>{t("ficha.noches.pct", { pct: Math.round(n.pct * 100) })}</span>
                {n.noche === noche && <small>{t("ficha.noches.elegida")}</small>}
              </button>
            ))}
          </div>
        </div>
      )}

      {g && (
        <div className="ficha-sec">
          <h3><Ico n="comparar" />{t("ficha.gfs.titulo")}</h3>
          <div className="gfs-cmp">
            <p className={g.hielaGfs ? "si" : "no"}>{t("ficha.gfs.mundial", { pct: Math.round(g.pct * 100), temp: fmt(g.tmin) })}</p>
            <p className={g.hielaFino ? "si" : "no"}><b>{t("ficha.gfs.afinado", { pct, temp: fmt(s.tmin) })}</b></p>
          </div>
          <p className="contexto"><b>{g.cambia ? t(g.hielaFino ? "ficha.gfs.cambia.si" : "ficha.gfs.cambia.no") : t(g.hielaFino ? "ficha.gfs.ambos" : "ficha.gfs.ninguno")}</b></p>
          <Porque><p className="nota">{t("ficha.gfs.nota")}</p></Porque>
        </div>
      )}

      {fria && (
        <div className="ficha-sec">
          <h3><Ico n="frio" />{t("ficha.fria.titulo")}</h3>
          <div className="cifra"><b>{fmt(fria.T, 0)}°</b><span>{miles(fria.z)} m</span></div>
          <p className="contexto">
            {t("acc.fria.dato", { zona: fria.distrito ? t("acc.fria.zona.distrito", { distrito: s.n }) : t("acc.fria.zona.alrededor", { lugar: s.n }), temp: fmt(fria.T, 0), alt: miles(fria.z) })}{" "}
            {difFria > 0 ? t("acc.fria.dif", { dif: difFria, lugar: s.n }) : ""}
          </p>
          <Porque><p className="nota">{t("acc.fria.porque")}</p></Porque>
          <button type="button" className={`btn claro${friaOn ? " on" : ""}`} aria-pressed={friaOn} onClick={() => S.senalarFria()}><Ico n="pin" />{t(friaOn ? "acc.fria.btn.quitar" : "acc.fria.btn")}</button>
        </div>
      )}

      <div className="ficha-sec">
        <h3><Ico n="pueblos" />{t(s.limites ? "ficha.pueblos.titulo" : "ficha.pueblos.titulo.zona")}</h3>
        {fi.pueblos.length
          ? <ul className="ficha-pueblos">
              {fi.pueblos.map((p) => (
                <li key={p}>
                  <span>{p} <small>{miles(M.lugar(p).alt)} m</small></span>
                  <button type="button" className="btn claro" title={t("ficha.pueblos.ver.title", { pueblo: p })} onClick={() => S.abrirChacra(p)}><Ico n="brote" />{t("ficha.pueblos.ver")}</button>
                </li>
              ))}
            </ul>
          : <p className="nota">{t("ficha.pueblos.ninguno")}</p>}
      </div>

      <div className="ficha-sec">
        <h3><Ico n="mensaje" />{t("ficha.aviso.tarjeta")}</h3>
        <BotonesAviso texto={aviso} copiar={t("ficha.btn.copiar")} copiado={t("ficha.copiado")} guia={false} />
        <Detalle titulo={t("v.detalle.previa")} icono="mensaje"><div className="aviso">{aviso}</div></Detalle>
      </div>
    </section>
  );
}
