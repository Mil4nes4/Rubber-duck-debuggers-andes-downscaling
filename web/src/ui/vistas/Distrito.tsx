import { casoDistrito, comunicadoDistrito, cuadritoMasFrio, distritosAvisar, masFrios, mensajeRadio, selloPronostico, textoMasFrios } from "../../datos/consultas";
import { useMemo, useState } from "react";
import { DIS_GRIS, DIS_POCOS } from "../../escena";
import { useEstado, tienda, type Orden } from "../../estado";
import { horaAP, type Clave } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { prioridadLeyenda } from "../categorias";
import { useEscena } from "../contexto";
import { gradosHablados, horaHablada, numeroEnPalabras, porcientoHablado } from "../hablar";
import { fmt, miles } from "../texto";
import { CasoGfsDistritos, CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, BotonesAviso, ChipsNoche, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** «A, B y C». */
const listaY = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

/** Colores de prioridad del mapa (los mismos de la leyenda flotante). */
const PRIORIDAD_COLORES: ["Alta" | "Media" | "Baja", string][] = [["Alta", "#d2483c"], ["Media", "#e3a032"], ["Baja", "#3f9d6b"]];

const COLUMNAS: [Orden | null, Clave][] = [["n", "distrito.col.n"], ["pct", "distrito.col.pct"], ["tmin", "distrito.col.tmin"], ["area", "distrito.col.area"], [null, "distrito.col.prio"]];

export function Distrito() {
  const S = useEscena(), { M, noches, caso } = useModeloVista(), { t, idioma } = useT(), es = idioma === "es";
  const noche = useEstado((e) => e.noche), orden = useEstado((e) => e.orden), sector = useEstado((e) => e.sector), limites = useEstado((e) => e.limites);
  const [todos, setTodos] = useState(false), conLimites = !!M.distritos || !!S.M.distritos;
  const sc = M.sectores(noche), al = sc.filter((s) => s.prioridad === "Alta"), situacion = casoDistrito(sc);
  // los de pocos datos siempre al final; en la tabla, los primeros 12 (con «Ver los N distritos» para el resto)
  const ord = sc.slice().sort((a, b) => Number(!!a.pocos) - Number(!!b.pocos) || (orden === "tmin" ? a.tmin - b.tmin : orden === "n" ? a.n.localeCompare(b.n, "es") : orden === "area" ? b.area - a.area : b.pct - a.pct));
  const VISIBLES = 12, filas = todos ? ord : ord.slice(0, VISIBLES).concat(ord.slice(VISIBLES).filter((s) => s.n === sector));
  const top = sc[0], nombreNoche = nocheDe(noches[noche], idioma, false, t("noche.1")).toLowerCase();
  const frios = masFrios(sc), txtFrios = textoMasFrios(frios, idioma);
  const pie = t("aviso.pie", { ejemplo: M.ejemplo ? t("aviso.pie.ejemplo") : caso ? t("v.caso.pie", { caso }) : "" });
  const com = comunicadoDistrito(sc, nombreNoche, `${pie}\n${selloPronostico(M, idioma)}`, idioma);
  // mensaje corto para la radio o el grupo, y a quién avisar (en pantalla, no solo en la voz)
  const radio = mensajeRadio(sc, nombreNoche, `${pie}\n${selloPronostico(M, idioma)}`, idioma);
  // a quién avisar primero: los de prioridad alta (o, sin ella, los de más helada), hasta 5 nombres
  const aAvisar = distritosAvisar(sc, 99).filter((s) => situacion !== "alta" || s.prioridad === "Alta");
  const listaCorta = (xs: string[]) => (xs.length > 5 ? t("acc.dis.mas", { lista: xs.slice(0, 5).join(", "), n: xs.length - 5 }) : listaY(xs));
  const avisar = !aAvisar.length || situacion === "ninguno" ? ""
    : t(situacion === "alta" ? "acc.dis.avisar.alta" : "acc.dis.avisar.zonas", { lista: listaCorta(aAvisar.map((s) => s.n)) });
  // cuadrito agrícola más frío del distrito elegido
  const sel = sector ? sc.find((s) => s.n === sector) : undefined;
  const friaOn = useEstado((e) => e.fria);
  const fria = useMemo(() => (sel ? cuadritoMasFrio(M, sel.f, sel.c, noche, sel.limites ? (M.distritos ?? S.M.distritos) : null, sel.limites ? sel.ubigeo : undefined) : null), [M, S, sel, noche]);
  const difFria = fria && sel && !fria.esLaDelLugar ? Math.round(M.minimaNoche(sel.f, sel.c, noche).T) - Math.round(fria.T) : 0;
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  const Noche = nombreNoche.charAt(0).toUpperCase() + nombreNoche.slice(1);
  // en quechua: horas del catálogo («paqas 6 hora»); las cifras, en palabras castellanas
  const hora18 = es ? horaHablada(18) : horaAP(18, idioma);
  const hablado = [
    caso ? t("v.caso.voz", { caso }) : "",
    situacion === "ninguno"
      ? t("v.distrito.voz.ninguno", { noche: Noche })
      : al.length
        ? t(al.length === 1 ? "v.distrito.voz.alta.uno" : "v.distrito.voz.alta.varios", { noche: Noche, n: numeroEnPalabras(al.length, true), lista: listaY(al.map((s) => s.n)) })
        : t("v.distrito.voz.sinAlta", { noche: Noche }),
    situacion === "ninguno"
      ? (frios.length ? t(frios.length === 1 ? "v.distrito.voz.frio.uno" : "v.distrito.voz.frio.varios", { lista: listaY(frios.map((s) => s.n)), grados: gradosHablados(frios[0].tmin) }) : "")
      : top ? t("v.distrito.voz.top", { lugar: top.n, pct: porcientoHablado(top.pct * 100), grados: gradosHablados(top.tmin) }) : "",
    situacion === "alta" ? t("v.distrito.voz.avisar", { hora: hora18 })
      : situacion === "parcial" ? t("v.distrito.voz.avisarZonas", { hora: hora18 }) : "",
  ].filter(Boolean).join(" ");
  // sin prioridad alta, el titular dice lo que sí hay: distritos en prioridad media o helada leve (sin inventar gravedad)
  const nMedia = sc.filter((s) => !s.pocos && s.prioridad === "Media").length, nHelada = sc.filter((s) => !s.pocos && s.helada > 0).length;
  const titular = situacion === "ninguno" ? t("v.distrito.titulo.sinHelada")
    : al.length ? t(al.length === 1 ? "distrito.titulo.uno" : "distrito.titulo.varios", { n: al.length })
      : nMedia ? t(nMedia === 1 ? "v.distrito.titulo.media.uno" : "v.distrito.titulo.media.varios", { n: nMedia })
        : nHelada ? t(nHelada === 1 ? "v.distrito.titulo.leve.uno" : "v.distrito.titulo.leve.varios", { n: nHelada }) : t("v.distrito.titulo.ninguno");
  return (
    <>
      <Tarjeta>
        <div className="fila-sel"><ChipsNoche noches={noches} /></div>
        <p className="meta">{t("distrito.meta", { n: sc.length })}</p>
        <h1 className="resp-t" aria-live="polite" aria-atomic="true" data-guia="titular">{titular} <em>{nombreNoche}</em>{situacion === "ninguno" ? "." : ""}</h1>
        {situacion === "ninguno"
          ? txtFrios && <p className="contexto" data-guia="cifra"><b>{txtFrios}</b> {t("v.distrito.frios.nota")}</p>
          : top && <div className="cifra" data-guia="cifra"><b>{Math.round(top.pct * 100)} %</b><span>{t("distrito.cifra", { lugar: top.n, temp: fmt(top.tmin) })}</span></div>}
        {avisar && <p className="accion-limite"><b>{avisar}</b></p>}
        <CasoGfsDistritos noche={noche} />
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <CasoHelada />
      </Tarjeta>
      <Tarjeta titulo={t("distrito.tabla.titulo")} extra={t("distrito.tabla.extra")}>
        <table data-guia="tabla">
          <thead>
            <tr>{COLUMNAS.map(([o, c]) => (
              <th key={c} title={c === "distrito.col.pct" ? t("v.distrito.col.pct.title") : c === "distrito.col.area" ? t("v.distrito.col.area.title") : undefined} className={o && orden === o ? "ord" : ""} aria-sort={o && orden === o ? "descending" : undefined}>
                {o ? <button type="button" className="th-btn" title={t("v.distrito.ordenar", { col: t(c) })} onClick={() => tienda.set({ orden: o })}>{t(c)}</button> : t(c)}
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {filas.map((s) => (
              <tr key={s.n} className={sector === s.n ? "sel" : ""} onClick={() => S.irSector(s.n)}>
                <td><button type="button" className="fila-btn" aria-pressed={sector === s.n} title={t("v.distrito.verFila", { n: s.n })} onClick={(ev) => { ev.stopPropagation(); S.irSector(s.n); }}>{s.n}</button></td>
                <td className="num"><span className="minibarra" style={{ width: Math.round(s.pct * 38) }} />{Math.round(s.pct * 100)}&nbsp;%</td>
                <td className="num">{Number.isFinite(s.tmin) ? `${fmt(s.tmin)}°` : "—"}</td>
                <td className="num">{s.area}</td>
                <td className={s.pocos ? "p-pocos" : s.helada === 0 ? "p-sin" : `p-${s.prioridad}`}>{s.pocos ? t("v.prioridad.pocos") : s.helada === 0 ? t("etq.no") : t(`prioridad.${s.prioridad}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {ord.length > VISIBLES && <button className="btn claro" onClick={() => setTodos(!todos)}>{todos ? t("v.distrito.verMenos") : t("v.distrito.verTodos", { n: ord.length })}</button>}
        {/* leyenda del mapa dentro de la tarjeta (en celular la leyenda flotante no se muestra) */}
        <div className="ley-cat">
          {PRIORIDAD_COLORES.map(([p, c]) => <span key={p}><i style={{ background: c }} />{prioridadLeyenda(p, idioma)}</span>)}
          <span><i style={{ background: DIS_GRIS }} />{t("v.leyenda.distrito.gris")}</span>
          {sc.some((s) => s.pocos) && <span><i style={{ background: DIS_POCOS, border: "1px solid #bbb" }} />{t("v.leyenda.distrito.pocos")}</span>}
        </div>
        {conLimites && <button className={`btn claro${limites ? " on" : ""}`} aria-pressed={limites} onClick={() => S.alternarLimites()}>{t("v.distrito.limites.btn")}</button>}
        <p className="nota">{t(conLimites ? "v.distrito.zona" : "v.distrito.zona.b")} {t("v.distrito.mapa.nota")}</p>
        {conLimites && <p className="nota">{t("v.limites.fuente")}</p>}
      </Tarjeta>
      {sel && fria && (
        <Tarjeta titulo={t("acc.fria.titulo.de", { distrito: sel.n })}>
          <div className="cifra"><b>{fmt(fria.T, 0)}°</b><span>{miles(fria.z)} m</span></div>
          <p className="contexto">
            {t("acc.fria.dato", { zona: fria.distrito ? t("acc.fria.zona.distrito", { distrito: sel.n }) : t("acc.fria.zona.alrededor", { lugar: sel.n }), temp: fmt(fria.T, 0), alt: miles(fria.z) })}{" "}
            {difFria > 0 ? t("acc.fria.dif", { dif: difFria, lugar: sel.n }) : ""}
          </p>
          <p className="nota">{t("acc.fria.porque")}</p>
          <button className={`btn claro${friaOn ? " on" : ""}`} aria-pressed={friaOn} onClick={() => S.senalarFria()}>{t(friaOn ? "acc.fria.btn.quitar" : "acc.fria.btn")}</button>
        </Tarjeta>
      )}
      <Tarjeta titulo={t("acc.radio.tarjeta")}>
        <p className="nota" style={{ marginTop: 0 }}>{t("acc.radio.nota")}</p>
        <div className="aviso">{radio}</div>
        <BotonesAviso texto={radio} copiar={t("acc.radio.btn.copiar")} copiado={t("acc.radio.copiado")} guia={false} />
      </Tarjeta>
      <Tarjeta titulo={t("distrito.com.tarjeta")}>
        <div className="aviso">{com}</div>
        <BotonesAviso texto={com} copiar={t("distrito.btn.copiar")} copiado={t("distrito.copiado")} />
      </Tarjeta>
    </>
  );
}
