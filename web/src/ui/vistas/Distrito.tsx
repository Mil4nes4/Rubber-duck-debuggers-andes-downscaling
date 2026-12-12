import { casoDistrito, comunicadoDistrito, distritosAvisar, masFrios, mensajeRadio, selloPronostico, textoMasFrios } from "../../datos/consultas";
import { useEffect, useRef, useState } from "react";
import { DIS_GRIS, DIS_POCOS } from "../../escena";
import { useEstado, tienda, type Orden } from "../../estado";
import { horaAP, type Clave } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { prioridadLeyenda } from "../categorias";
import { useEscena } from "../contexto";
import { gradosHablados, horaHablada, numeroEnPalabras, porcientoHablado } from "../hablar";
import { fmt } from "../texto";
import { CasoGfsDistritos, CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, BotonesAviso, BotonVolverGeneral, ChipsNoche, Detalle, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";
import { FichaDistrito } from "./FichaDistrito";
import { Ico } from "../Iconos";
import { Picto } from "../Pictos";
import { Glosado } from "../Termino";
import { MarcaTono, Rotulo } from "./Chacra";
import type { ReactNode } from "react";

/** Resalta la hora («6 p. m.», «6 hora») dentro de la frase del aviso. */
function conHora(txt: string): ReactNode {
  const m = txt.match(/(?:las\s+)?6\s*(?:p\.\s*m\.|hora)/);
  if (!m || m.index === undefined) return txt;
  return <>{txt.slice(0, m.index)}<b className="hora-dest">{m[0]}</b>{txt.slice(m.index + m[0].length)}</>;
}

/** «A, B y C». */
const listaY = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

/** Colores de prioridad del mapa (los mismos de la leyenda flotante). */
import { Reparto } from "./Reparto";

const PRIORIDAD_COLORES: ["Alta" | "Media" | "Baja", string][] = [["Alta", "#d2483c"], ["Media", "#e3a032"], ["Baja", "#3f9d6b"]];

const REDUCIDO = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  // Primero los de prioridad alta. El resumen muestra hasta tres nombres.
  const nombresAviso = distritosAvisar(sc).filter((s) => situacion !== "alta" || s.prioridad === "Alta").map((s) => s.n);
  const hayAviso = nombresAviso.length > 0 && situacion !== "ninguno";
  // ficha del distrito elegido (en la tabla o en el mapa): al elegir otro, el foco va a su título;
  // al cerrarla, vuelve a la fila del distrito en la tabla (o a la tabla, si la fila ya no se ve)
  const sel = sector ? sc.find((s) => s.n === sector) : undefined;
  const montado = useRef(false);
  useEffect(() => {
    const primera = !montado.current;
    montado.current = true;
    if (!sector) return;
    const titulo = document.getElementById("ficha-distrito-titulo");
    // el foco no desplaza (preventScroll); luego la ficha se lleva arriba del panel, no centrada ni abajo
    if (!primera) titulo?.focus({ preventScroll: true });
    const ficha = titulo?.closest("section") ?? titulo;
    ficha?.scrollIntoView({ block: "start", behavior: REDUCIDO ? "auto" : "smooth" });
    if (ficha) { ficha.classList.remove("resaltado"); void ficha.offsetWidth; ficha.classList.add("resaltado"); window.setTimeout(() => ficha.classList.remove("resaltado"), 1600); }
  }, [sector]);
  const cerrarFicha = () => {
    const n = sector;
    S.quitarSector();
    requestAnimationFrame(() => {
      const fila = n ? [...document.querySelectorAll<HTMLElement>(".fila-btn")].find((b) => b.dataset.n === n) : undefined;
      (fila ?? document.getElementById("tabla-distritos"))?.focus();
    });
  };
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
      <Tarjeta respuesta>
        <div className="respuesta-contexto"><span><Ico n="luna" />{Noche}</span></div>
        <h1 className="resp-t distrito-titular" data-situacion={situacion} aria-live="polite" aria-atomic="true" data-guia="titular"><Picto n={situacion === "ninguno" ? "plantaSol" : situacion === "alta" ? "campana" : "helada"} />{titular}</h1>
        <div className="distrito-aviso" data-guia="cifra" data-situacion={hayAviso ? situacion : "ninguno"}>
          <p className="distrito-aviso-accion">
            <Ico n="reloj" />
            {hayAviso ? conHora(t("v.accion.avisar")) : t("v.distrito.siguiente")}
          </p>
          {hayAviso && <>
            <p className="distrito-destinos"><Ico n="personas" />{t(situacion === "alta" ? "v.distrito.aviso.destinos" : "v.distrito.aviso.agraria")}</p>
            <p><strong>{nombresAviso.join(", ")}</strong></p>
          </>}
        </div>
        <Rotulo ico="mensaje" tono="compartir" para="accion">{t("v.rot.compartir")}</Rotulo>
        <div className="respuesta-accion distrito-acciones">
          <BotonesAviso texto={com} copiar={t("distrito.btn.copiar")} copiado={t("distrito.copiado")} />
          <BotonEscuchar texto={hablado} />
        </div>
        {situacion !== "ninguno" && <p className="distrito-prioridad-nota">{t("v.distrito.prioridad.significado")}</p>}
        <div className="fila-sel"><ChipsNoche noches={noches} /></div>
        <BotonVolverGeneral />
        <AvisoEjemplo />
        <Detalle>
          {situacion !== "ninguno" && <Reparto titulo={t("v.distrito.reparto")} grupos={[
            { n: sc.filter((s) => !s.pocos && s.prioridad === "Alta").length, color: PRIORIDAD_COLORES[0][1], icono: "peligro", txt: t("prioridad.Alta") },
            { n: sc.filter((s) => !s.pocos && s.prioridad === "Media").length, color: PRIORIDAD_COLORES[1][1], icono: "cuidado", txt: t("prioridad.Media"), claro: true },
            { n: sc.filter((s) => !s.pocos && s.prioridad === "Baja" && s.helada > 0).length, color: PRIORIDAD_COLORES[2][1], icono: "copo", txt: t("prioridad.Baja") },
            { n: sc.filter((s) => !s.pocos && s.prioridad !== "Alta" && s.prioridad !== "Media" && !(s.helada > 0)).length, color: "#b9b4a8", icono: "bien", txt: t("etq.no"), claro: true },
            { n: sc.filter((s) => s.pocos).length, color: "#e7e3da", icono: "lista", txt: t("v.prioridad.pocos"), claro: true },
          ]} />}
          {situacion === "ninguno"
            ? txtFrios && <p className="contexto"><b>{txtFrios}</b> {t("v.distrito.frios.nota")}</p>
            : top && <p className="contexto"><b>{Math.round(top.pct * 100)} %</b> {t("distrito.cifra", { lugar: top.n, temp: fmt(top.tmin) })}</p>}
          <CasoGfsDistritos noche={noche} />
        </Detalle>
        <CasoHelada />
      </Tarjeta>
      {sel &&<FichaDistrito key={sel.n} sector={sel.n} noche={noche} alCerrar={cerrarFicha} />}
      <Tarjeta titulo={t("distrito.tabla.titulo")} extra={t("distrito.tabla.extra")} icono="lista">
        <MarcaTono tono="tabla" />
        <p className="nota"><Glosado texto={t("v.distrito.tabla.nota")} ids={["zona", "km3"]} buscar={{ km3: "3 km" }} /></p>
        <div className="distritos-tabla"><table data-guia="tabla" id="tabla-distritos" tabIndex={-1}>
          <thead>
            <tr>{COLUMNAS.map(([o, c]) => (
              <th key={c} title={c === "distrito.col.pct" ? t("v.distrito.col.pct.title") : c === "distrito.col.area" ? t("v.distrito.col.area.title") : undefined} className={o && orden === o ? "ord" : ""} aria-sort={o ? (orden === o ? (o === "n" || o === "tmin" ? "ascending" : "descending") : "none") : undefined}>
                {o ? <button type="button" className="th-btn" title={t("v.distrito.ordenar", { col: t(c) })} onClick={() => tienda.set({ orden: o })}>{t(c)}</button> : t(c)}
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {filas.map((s) => (
              <tr key={s.n} className={sector === s.n ? "sel" : ""} data-prio={s.pocos ? "pocos" : s.helada === 0 ? "sin" : s.prioridad} onClick={() => S.irSector(s.n)}>
                <td><button type="button" className="fila-btn" data-n={s.n} aria-pressed={sector === s.n} title={t("v.distrito.verFila", { n: s.n })} onClick={(ev) => { ev.stopPropagation(); S.irSector(s.n); }}>{s.n}</button></td>
                <td className="num">{s.pocos ? t("v.prioridad.pocos") : <><span className="minibarra" style={{ width: Math.round(s.pct * 38) }} />{Math.round(s.pct * 100)}&nbsp;%</>}</td>
                <td className="num">{Number.isFinite(s.tmin) ? `${fmt(s.tmin)} °C` : "—"}</td>
                <td className="num">{s.area}</td>
                <td className={s.pocos ? "p-pocos" : s.helada === 0 ? "p-sin" : `p-${s.prioridad}`}><span className="prioridad-etq" data-prio={s.pocos ? "pocos" : s.helada === 0 ? "sin" : s.prioridad}><Ico n={s.pocos ? "lista" : s.helada === 0 ? "bien" : s.prioridad === "Alta" ? "peligro" : s.prioridad === "Media" ? "cuidado" : "copo"} />{s.pocos ? t("v.prioridad.pocos") : s.helada === 0 ? t("etq.no") : t(`prioridad.${s.prioridad}`)}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {ord.length > VISIBLES && <button className="btn claro" onClick={() => setTodos(!todos)}>{todos ? t("v.distrito.verMenos") : t("v.distrito.verTodos", { n: ord.length })}</button>}
        {/* leyenda del mapa dentro de la tarjeta (en celular la leyenda flotante no se muestra) */}
        <p className="ley-prio-t"><Ico n="lista" />{t("v.rot.leyenda")}</p>
        <div className="ley-cat ley-prio">
          {PRIORIDAD_COLORES.map(([p, c]) => <span key={p} data-prio={p}><i style={{ background: c }} /><Ico n={p === "Alta" ? "peligro" : p === "Media" ? "cuidado" : "copo"} />{prioridadLeyenda(p, idioma)}</span>)}
          <span><i style={{ background: DIS_GRIS }} />{t("v.leyenda.distrito.gris")}</span>
          {sc.some((s) => s.pocos) && <span><i style={{ background: DIS_POCOS, border: "1px solid #bbb" }} />{t("v.leyenda.distrito.pocos")}</span>}
        </div>
        {conLimites && <button className={`btn claro${limites ? " on" : ""}`} aria-pressed={limites} onClick={() => S.alternarLimites()}>{t("v.distrito.limites.btn")}</button>}
        <Detalle>
          <p className="nota">{t(conLimites ? "v.distrito.zona" : "v.distrito.zona.b")} {t("v.distrito.mapa.nota")}</p>
          {conLimites && <p className="nota">{t("v.limites.fuente")}</p>}
        </Detalle>
      </Tarjeta>
      <Tarjeta titulo={t("acc.radio.tarjeta")} icono="radio">
        <MarcaTono tono="radio" />
        <BotonesAviso texto={radio} copiar={t("acc.radio.btn.copiar")} copiado={t("acc.radio.copiado")} guia={false} />
        <Detalle titulo={t("v.detalle.previa")} icono="radio"><p className="nota">{t("acc.radio.nota")}</p><div className="aviso">{radio}</div></Detalle>
      </Tarjeta>
      <Tarjeta titulo={t("distrito.com.tarjeta")} icono="mensaje">
        <MarcaTono tono="compartir" />
        <Detalle titulo={t("v.detalle.previa")} icono="mensaje"><div className="aviso">{com}</div></Detalle>
      </Tarjeta>
    </>
  );
}
