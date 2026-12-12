import { modeloProvisional } from "../../datos/consultas";
import { useEstado } from "../../estado";
import { useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { Ico } from "../Iconos";
import { fechaHoraPeruI, fmt } from "../texto";
import { Tarjeta } from "./comunes";
import "../../estilos/color-b.css";

/* Cerros comunes a los tres dibujos (viewBox 64 × 44). */
const CERROS = "M4 40L17 20l6 7 10-17 11 15 5-5 11 20z";
const NIEVE = "M29.5 15.5L33 10l3.6 5";
/* Tono de cada cuadrito del paso 3 (cada uno con su propio valor). */
const TONOS = [.15, .22, .4, .55, .3, .18, .2, .35, .6, .75, .45, .22, .28, .45, .65, .8, .55, .3, .35, .5, .55, .6, .5, .4];

/** Dibujo sencillo de cada paso: 1 = cuadros grandes, 2 = forma del terreno, 3 = cuadritos. */
function Dibujo({ paso }: { paso: 1 | 2 | 3 }) {
  if (paso === 1) return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <rect x="4" y="4" width="56" height="36" className="relleno" style={{ opacity: .3 }} />
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M4 4h56v36H4zM32 4v36" className="reja" />
    </svg>
  );
  if (paso === 2) return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M12 34q5-3 9 0M38 23q5-3 8 1M27 35q6-4 11 0" className="fino" />
      <path d="M46 5c-6 1-10 4-11 9M32.6 11.6l2.4 2.9 2.4-2.8" />
    </svg>
  );
  return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      {TONOS.map((o, i) => <rect key={i} x={4 + (i % 6) * 28 / 3} y={4 + Math.floor(i / 6) * 9} width={28 / 3} height="9" className="relleno" style={{ opacity: o }} />)}
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M4 4h56v36H4zM13.33 4v36M22.67 4v36M32 4v36M41.33 4v36M50.67 4v36M4 13h56M4 22h56M4 31h56" className="reja" />
    </svg>
  );
}

/* Figura de escala: un cuadro de 27 km frente a 9 × 9 cuadritos de 3 km, con un pueblo en la misma posición. */
const N9 = Array.from({ length: 81 }, (_, i) => i);
const CELDA = 100 / 9, PUEBLO = { f: 5, c: 3 };
const tono = (i: number) => .14 + (((i * 37 + Math.floor(i / 9) * 17) % 11) / 11) * .62;

function Escala() {
  const { t } = useT();
  const px = (PUEBLO.c + .5) * CELDA, py = (PUEBLO.f + .5) * CELDA;
  const pin = <circle cx={px} cy={py} r={3.2} className="cb-pin" />;
  return (
    <figure className="como-escala">
      <div className="como-escala-fila">
        <div>
          <svg viewBox="-1 -1 102 102" aria-hidden="true">
            <rect x={0} y={0} width={100} height={100} className="esc-grande" />
            {pin}
          </svg>
          <span>{t("v.como.escala.27")}</span>
        </div>
        <span className="como-escala-flecha" aria-hidden="true">→</span>
        <div>
          <svg viewBox="-1 -1 102 102" aria-hidden="true">
            {N9.map((i) => <rect key={i} x={(i % 9) * CELDA} y={Math.floor(i / 9) * CELDA} width={CELDA} height={CELDA} className="esc-celda" style={{ fillOpacity: tono(i) }} />)}
            <rect x={PUEBLO.c * CELDA} y={PUEBLO.f * CELDA} width={CELDA} height={CELDA} className="cb-celda-sel" />
            <path d={`M${(PUEBLO.c + 1) * CELDA + 1.5} ${(PUEBLO.f + 1) * CELDA + 1.5}L${(PUEBLO.c + 2.6) * CELDA} ${(PUEBLO.f + 2.6) * CELDA}`} className="cb-guia" />
            {pin}
          </svg>
          <span>{t("v.como.escala.3")}</span>
        </div>
      </div>
      <p className="cb-clave" aria-hidden="true">
        <span><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="3.6" className="cb-pin" /></svg>{t("v.como.escala.clave.pueblo")}</span>
        <span className="cb-sep">·</span>
        <span><svg viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" className="cb-celda-sel" /></svg>{t("v.como.escala.clave.zona")}</span>
      </p>
      <figcaption>{t("v.como.escala.nota")}</figcaption>
    </figure>
  );
}

export function Como() {
  const S = useEscena(), M = S.M, meta = M.meta;
  const on = useEstado((e) => e.mantener27);
  const g = meta.gfs_grilla;
  const { t, idioma } = useT();
  /* Las cifras de validación son del modelo provisional (ensamble peso_mayjun); otro modelo aún no tiene cifra publicada. */
  const provisional = /provisional/i.test(meta.modelo.archivo ?? "");
  const medido = !M.ejemplo && (provisional || meta.modelo.nombre === "peso_mayjun");
  return (
    <>
      <Tarjeta>
        <p className="meta">{t("vista.como.t")}</p>
        <h1 className="resp-t" aria-live="polite" aria-atomic="true">{t("como.titulo")}</h1>
        <p className="contexto">{t("v.como.intro")}</p>
        <Escala />
        <button className={`btn mantener${on ? " on" : ""}`}
          onPointerDown={(e) => { e.preventDefault(); S.ver27(true); }} onPointerUp={() => S.ver27(false)} onPointerLeave={() => S.ver27(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) S.ver27(true); }} onKeyUp={(e) => { if (e.key === "Enter") S.ver27(false); }}>
          {on ? t("como.btn.viendo") : t("como.btn.mantenga")}
        </button>
        <p className="nota">{t("v.como.mantener.nota")}</p>
      </Tarjeta>
      <Tarjeta titulo={t("v.como.val.t")} icono="lista">
        <p className="contexto val-activo"><b>{t("v.como.val.activo")}</b> {meta.modelo.descripcion ?? meta.modelo.nombre}. {t(meta.modelo.nombre === "mezcla" ? "v.como.val.activo.mezcla" : "v.como.val.activo.d")}</p>
        <p className="val-sub">{t("v.como.val.sub")}</p>
        {/* cifras de README.md («Envío final del equipo») y REPORTE_PRODUCTO.md §1: misma validación de 3 cortes temporales */}
        <p className="contexto">{t("v.como.val.que")}</p>
        <p className="val-dif"><Ico n="comparar" />{t("v.como.val.dif", { d: fmt(0.5162 - 0.4422, 3) })}</p>
        <div className="val-barras" role="img" aria-label={t("v.como.val.aria")}>
          {([["v.como.val.starter", 0.4422, "base"], ["v.como.val.equipo", 0.5162, "equipo"]] as const).map(([k, v, c]) => (
            <div key={k} className={`val-fila ${c}`}>
              <span className="val-nom">{t(k)}</span>
              <span className="val-pista"><i style={{ width: `${(v / 0.6) * 100}%` }} /></span>
              <b>{fmt(v, 3)}</b>
            </div>
          ))}
        </div>
        <p className="nota">{t("v.como.val.kaggle")}</p>
        <p className="nota">{t("v.como.val.noche")}</p>
      </Tarjeta>
      <Tarjeta titulo={t("v.como.pasos")} icono="lista">
        <div className="pasos-dib">
          <div className="cb-paso" data-n="1"><Dibujo paso={1} /><div><h4><span className="cb-num" aria-hidden="true">1</span>{t("v.como.p1.t").replace(/^\d+\.\s*/, "")}</h4><p>{t("v.como.p1.d")}</p></div></div>
          <div className="cb-paso" data-n="2"><Dibujo paso={2} /><div><h4><span className="cb-num" aria-hidden="true">2</span>{t("v.como.p2.t").replace(/^\d+\.\s*/, "")}</h4><p>{t("v.como.p2.d")}</p></div></div>
          <div className="cb-paso" data-n="3"><Dibujo paso={3} /><div><h4><span className="cb-num" aria-hidden="true">3</span>{t("v.como.p3.t").replace(/^\d+\.\s*/, "")}</h4><p>{t("v.como.p3.d", { h: M.H })}</p></div></div>
        </div>
      </Tarjeta>
      <Tarjeta titulo={t("v.como.ctx.t")} icono="pueblos">
        <div className="ctx-cifras">
          <p><b>99,8 %</b><span>{t("v.como.ctx.senal")}</span></p>
          <p><b>44,2 %</b><span>{t("v.como.ctx.internet")}</span></p>
        </div>
        <p className="contexto">{t("v.como.ctx.por")}</p>
        <p className="nota">{t("v.como.ctx.fuente")} <a href="https://proyectos.inei.gob.pe/iinei/srienaho/Descarga/DocumentosMetodologicos/2024-18/26_Resultados_Programas_Presupuestales_2024.pdf#page=76" target="_blank" rel="noopener noreferrer">INEI, ENAPRES 2024</a></p>
      </Tarjeta>
      <Tarjeta titulo={t("v.como.seguro.t")} icono="bien">
        {/* pronóstico mundial (GFS 27 km) frente a la simulación WRF de 3 km, con los datos oficiales de la competencia */}
        <p className="cifra"><b>{t("v.como.gfs.cifra")}</b><span>{t("v.como.gfs.cifra.d")}</span></p>
        <p className="contexto">{t("v.como.gfs.dato")}</p>
        <p className="nota">{t("v.como.gfs.ojo")}</p>
        {medido ? (
          <>
            <p className="cifra"><b>0,9 °C</b><span>{t("v.como.cifra.d")}</span></p>
            <p className="contexto">{t("v.como.seguro.medido")}</p>
            <p className="nota">{t("v.como.seguro.nota")}</p>
          </>
        ) : (
          <p className="contexto">{t("v.como.seguro.midiendo")}</p>
        )}
      </Tarjeta>
      <Tarjeta titulo={t("v.como.no.t")} icono="cuidado">
        <ul className="consejo">
          <li>{t("v.como.no.lluvia")}</li>
          <li>{t("v.como.no.senamhi")}</li>
          {provisional && <li>{t("v.como.no.prov")}</li>}
          <li>{t("v.como.no.horas", { h: M.H })}</li>
          <li>{t("v.como.no.celda")}</li>
          {M.ejemplo && <li>{t("v.como.no.ejemplo")}</li>}
        </ul>
      </Tarjeta>
      <Tarjeta titulo={t("v.como.quien.t")} icono="personas">
        <p className="contexto">{t("v.como.quien.d")}</p>
        <p className="nota">{t("v.como.usa")}</p>
        <ul className="consejo fuentes">
          <li>{t("v.como.f.gfs")}</li>
          <li>{t("v.como.f.wrf")}</li>
          <li>{t("v.como.f.sat")}</li>
          <li>{t("v.como.f.relieve")}</li>
          {M.distritos && <li>{t("v.limites.fuente")}</li>}
        </ul>
      </Tarjeta>
      <Tarjeta>
        <details className="tecnico">
          <summary>{t("v.como.tec.t")}</summary>
          <ul className="consejo">
            <li>{t("v.como.tec.entrada", { filas: g.filas, cols: g.cols })}</li>
            <li>{t("v.como.tec.modelo")}</li>
            <li>{t("v.como.tec.salida", { filas: meta.grilla.filas, cols: meta.grilla.cols, total: meta.grilla.filas * meta.grilla.cols, h: M.H })}</li>
            {medido && <li>{t("v.como.tec.validacion")}</li>}
            <li>{t("v.como.tec.este", { desc: meta.modelo.descripcion ?? meta.modelo.nombre ?? "—" })}</li>
            {modeloProvisional(meta) && <li><b>{t("como.provisional.prueba")}</b></li>}
            <li>{t("v.como.tec.usada", { origen: meta.origen_gfs })}</li>
            <li>{t("v.como.tec.generado", { fecha: fechaHoraPeruI(meta.generado_utc, idioma, true) })}</li>
            {M.distritos && <li>{t("v.como.limites")} {t("v.limites.fuente")}</li>}
            <li>{t("como.lim3")}</li>
            {meta.avisos.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </details>
      </Tarjeta>
    </>
  );
}
