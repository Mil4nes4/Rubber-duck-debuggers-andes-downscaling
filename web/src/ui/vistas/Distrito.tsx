import { casoDistrito, comunicadoDistrito, masFrios, textoMasFrios } from "../../datos/consultas";
import { useEstado, tienda, type Orden } from "../../estado";
import { horaAP, type Clave } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { prioridadLeyenda } from "../categorias";
import { useEscena } from "../contexto";
import { gradosHablados, horaHablada, numeroEnPalabras, porcientoHablado } from "../hablar";
import { fmt } from "../texto";
import { CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, ChipsNoche, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** «A, B y C». */
const listaY = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

/** Colores de prioridad del mapa (los mismos de la leyenda flotante). */
const PRIORIDAD_COLORES: ["Alta" | "Media" | "Baja", string][] = [["Alta", "#d2483c"], ["Media", "#e3a032"], ["Baja", "#3f9d6b"]];

const COLUMNAS: [Orden | null, Clave][] = [["n", "distrito.col.n"], ["pct", "distrito.col.pct"], ["tmin", "distrito.col.tmin"], ["area", "distrito.col.area"], [null, "distrito.col.prio"]];

export function Distrito() {
  const S = useEscena(), { M, noches, caso } = useModeloVista(), { t, idioma } = useT(), es = idioma === "es";
  const noche = useEstado((e) => e.noche), orden = useEstado((e) => e.orden), sector = useEstado((e) => e.sector);
  const sc = M.sectores(noche), al = sc.filter((s) => s.prioridad === "Alta"), situacion = casoDistrito(sc);
  const ord = sc.slice().sort((a, b) => orden === "tmin" ? a.tmin - b.tmin : orden === "n" ? a.n.localeCompare(b.n, "es") : orden === "area" ? b.area - a.area : b.pct - a.pct);
  const top = sc[0], nombreNoche = nocheDe(noches[noche], idioma, false, t("noche.1")).toLowerCase();
  const frios = masFrios(sc), txtFrios = textoMasFrios(frios, idioma);
  const pie = t("aviso.pie", { ejemplo: M.ejemplo ? t("aviso.pie.ejemplo") : caso ? t("v.caso.pie", { caso }) : "" });
  const com = comunicadoDistrito(sc, nombreNoche, pie, idioma);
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
  const titular = situacion === "ninguno" ? t("v.distrito.titulo.sinHelada")
    : al.length ? t(al.length === 1 ? "distrito.titulo.uno" : "distrito.titulo.varios", { n: al.length }) : t("v.distrito.titulo.ninguno");
  return (
    <>
      <Tarjeta>
        <div className="fila-sel"><ChipsNoche noches={noches} /></div>
        <p className="meta">{t("distrito.meta", { n: sc.length })}</p>
        <h1 className="resp-t" data-guia="titular">{titular} <em>{nombreNoche}</em>{situacion === "ninguno" ? "." : ""}</h1>
        {situacion === "ninguno"
          ? txtFrios && <p className="contexto" data-guia="cifra"><b>{txtFrios}</b> {t("v.distrito.frios.nota")}</p>
          : top && <div className="cifra" data-guia="cifra"><b>{Math.round(top.pct * 100)} %</b><span>{t("distrito.cifra", { lugar: top.n, temp: fmt(top.tmin) })}</span></div>}
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <CasoHelada />
      </Tarjeta>
      <Tarjeta titulo={t("distrito.tabla.titulo")} extra={t("distrito.tabla.extra")}>
        <table data-guia="tabla">
          <thead>
            <tr>{COLUMNAS.map(([o, c]) => (
              <th key={c} className={o && orden === o ? "ord" : ""} aria-sort={o && orden === o ? "descending" : undefined} onClick={() => o && tienda.set({ orden: o })}>{t(c)}</th>
            ))}</tr>
          </thead>
          <tbody>
            {ord.map((s) => (
              <tr key={s.n} className={sector === s.n ? "sel" : ""} onClick={() => S.irSector(s.n)}>
                <td>{s.n}</td>
                <td className="num"><span className="minibarra" style={{ width: Math.round(s.pct * 38) }} />{Math.round(s.pct * 100)}&nbsp;%</td>
                <td className="num">{fmt(s.tmin, 0)}°</td>
                <td className="num">{s.area}</td>
                <td className={`p-${s.prioridad}`}>{t(`prioridad.${s.prioridad}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* leyenda del mapa dentro de la tarjeta (en celular la leyenda flotante no se muestra) */}
        <div className="ley-cat">{PRIORIDAD_COLORES.map(([p, c]) => <span key={p}><i style={{ background: c }} />{prioridadLeyenda(p, idioma)}</span>)}</div>
        <p className="nota">{t("v.distrito.mapa.nota")}</p>
      </Tarjeta>
      <Tarjeta titulo={t("distrito.com.tarjeta")}>
        <div className="aviso">{com}</div>
        <button className="btn" data-guia="copiar" onClick={() => S.copiar(com, t("distrito.copiado"))}>{t("distrito.btn.copiar")}</button>
      </Tarjeta>
    </>
  );
}
