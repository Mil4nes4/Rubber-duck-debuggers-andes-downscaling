import { useEstado } from "../../estado";
import { horaAP, type Idioma } from "../../i18n/textos";
import { useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { fechaHoraPeru } from "../texto";
import { Tarjeta } from "./comunes";

/** Fecha de generación: en español la de siempre; en quechua en números (8/12/2026, chisi 2:30 hora),
    sin nombres de mes en castellano. */
function fechaGenerado(iso: string, idioma: Idioma): string {
  if (idioma === "es") return fechaHoraPeru(iso, true);
  const ms = new Date(iso).getTime();
  if (isNaN(ms)) return iso;
  const p = new Date(ms - 5 * 3600e3), h = p.getUTCHours(), min = p.getUTCMinutes();
  const hora = horaAP(h, idioma);
  const conMin = min && /\d/.test(hora) ? hora.replace(/(\d+)/, `$1:${String(min).padStart(2, "0")}`) : hora;
  return `${p.getUTCDate()}/${p.getUTCMonth() + 1}/${p.getUTCFullYear()}, ${conMin}`;
}

export function Como() {
  const S = useEscena(), M = S.M, meta = M.meta, { t, idioma } = useT();
  const on = useEstado((e) => e.mantener27);
  const g = meta.gfs_grilla;
  return (
    <>
      <Tarjeta>
        <p className="meta">{t("vista.como.t")}</p>
        <h1 className="resp-t">{t("como.titulo")}</h1>
        <p className="contexto">{t("como.contexto")}</p>
        <button className={`btn mantener${on ? " on" : ""}`}
          onPointerDown={(e) => { e.preventDefault(); S.ver27(true); }} onPointerUp={() => S.ver27(false)} onPointerLeave={() => S.ver27(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) S.ver27(true); }} onKeyUp={(e) => { if (e.key === "Enter") S.ver27(false); }}>
          {on ? t("como.btn.viendo") : t("como.btn.mantenga")}
        </button>
        <p className="nota">{t("como.nota")}</p>
      </Tarjeta>
      <Tarjeta titulo={t("como.pasos")}>
        <div className="pasos3">
          <div><b>1</b><div><h4>{t("como.paso1.t")}</h4><p>{t("como.paso1.p", { filas: g.filas, cols: g.cols })}</p></div></div>
          <div><b>2</b><div><h4>{t("como.paso2.t")}</h4><p>{t("como.paso2.p")}</p></div></div>
          <div><b>3</b><div><h4>{t("como.paso3.t")}</h4><p>{t("como.paso3.p", { filas: meta.grilla.filas, cols: meta.grilla.cols, total: meta.grilla.filas * meta.grilla.cols, n: M.H })}</p></div></div>
        </div>
      </Tarjeta>
      <Tarjeta titulo={t("como.este")}>
        <ul className="consejo">
          <li>{t("como.modelo", { modelo: meta.modelo.descripcion ?? meta.modelo.nombre ?? "—" })}</li>
          <li>{t("como.entrada", { origen: meta.origen_gfs })}</li>
          <li>{t("como.generado", { fecha: fechaGenerado(meta.generado_utc, idioma) })}</li>
          {meta.avisos.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </Tarjeta>
      <Tarjeta titulo={t("como.limites")}>
        <ul className="consejo">
          <li>{t("como.lim1")}</li>
          <li>{t("como.lim2")}</li>
          <li>{t("como.lim3")}</li>
          {M.ejemplo && <li>{t("como.lim4")}</li>}
        </ul>
        <p className="nota">{t("como.creditos")}</p>
      </Tarjeta>
    </>
  );
}
