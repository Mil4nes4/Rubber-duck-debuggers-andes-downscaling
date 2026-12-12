/* Caso pasado con helada para «Mi chacra» y «Mi distrito»: la salida real del mismo modelo con el
   GFS de archivo de una fecha pasada (web/public/ejemplo-helada). Se carga solo si se pide, se rotula
   siempre con la fecha que traen sus metadatos y, mientras está activo, el mapa 3D de esas dos vistas también
   muestra ese día (capa de heladas, columnas y etiquetas), con el rótulo «Mostrando: …» sobre el mapa. */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cargarCasoHelada, leerMetaCasoHelada } from "../../datos/cargar";
import { comparacionGfs, distritosConHeladaGfs, fechaCasoPasado, nochesConFecha, pueblos } from "../../datos/consultas";
import type { MetaPronostico } from "../../datos/formato";
import { Modelo } from "../../datos/modelo";
import type { Escena } from "../../escena";
import type { Idioma } from "../../i18n/textos";
import { horasDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { useSin3d } from "../../sin3d";
import { Ico } from "../Iconos";
import { fmt, type textosHora } from "../texto";

interface EstadoCaso {
  /** null: aún no se consultó; false: no hay caso publicado. */
  meta: MetaPronostico | null | false;
  fase: "apagado" | "cargando" | "activo" | "error";
  M: Modelo | null;
}

let est: EstadoCaso = { meta: null, fase: "apagado", M: null };
const oyentes = new Set<() => void>();
const poner = (c: Partial<EstadoCaso>) => { est = { ...est, ...c }; oyentes.forEach((o) => o()); };
const suscribir = (o: () => void) => { oyentes.add(o); return () => { oyentes.delete(o); }; };
const useCaso = () => useSyncExternalStore(suscribir, () => est, () => est);

let consultando = false;
function consultarMeta() {
  if (est.meta !== null || consultando) return;
  consultando = true;
  leerMetaCasoHelada().then((m) => poner({ meta: m ?? false })).finally(() => { consultando = false; });
}

/** Modelo del caso pasado, cargado una sola vez (lo usan el botón y la tarjeta destacada). */
let cargaCaso: Promise<Modelo> | null = null;
function modeloDelCaso(S: Escena): Promise<Modelo> {
  if (est.M) return Promise.resolve(est.M);
  if (!cargaCaso) {
    const base = S.M;
    cargaCaso = cargarCasoHelada().then((p) => {
      const M = new Modelo(p, { filas: base.F, cols: base.C, dem: Array.from(base.dem) });
      M.ponerDistritos(base.distritos);
      return M;
    });
    cargaCaso.catch(() => { cargaCaso = null; });
  }
  return cargaCaso;
}

async function activar(S: Escena, alListo?: () => void) {
  if (est.fase === "cargando") return;
  if (est.M) { poner({ fase: "activo" }); S.ponerCaso(est.M); alListo?.(); return; }
  poner({ fase: "cargando" });
  try {
    const M = await modeloDelCaso(S);
    poner({ M, meta: M.meta, fase: "activo" });
    S.ponerCaso(M);
    alListo?.();
  } catch {
    poner({ fase: "error" });
  }
}

/** Fecha del caso para los textos: su primera noche, «11 al 12 de julio de 2025» (qu «11–12/7/2025»),
    la misma que el sello y los nombres de las noches. */
const fechaCaso = (m: MetaPronostico, idioma: Idioma) => fechaCasoPasado(m.horas_utc, idioma);

export interface ModeloVista {
  M: Modelo;
  tx: ReturnType<typeof textosHora>;
  /** Nombre de cada noche: «Esta noche»… o, en el caso pasado, «La noche del 11 al 12 de julio». */
  noches: { etiqueta: string; corta: string; clave?: number }[];
  /** Fecha del caso pasado si está activo («11 al 12 de julio de 2025»). */
  caso: string | null;
}

/** Modelo que deben usar «Mi chacra» y «Mi distrito»: el de hoy o el del caso pasado si está activo. */
export function useModeloVista(): ModeloVista {
  const S = useEscena(), c = useCaso(), { idioma } = useT();
  useEffect(consultarMeta, []);
  if (c.fase === "activo" && c.M && c.meta) {
    return { M: c.M, tx: horasDe(c.M, idioma), noches: nochesConFecha(c.M, idioma), caso: fechaCaso(c.meta, idioma) };
  }
  return { M: S.M, tx: S.tx, noches: S.M.noches, caso: null };
}

/** Rótulo sobre el mapa mientras el caso pasado está activo (el mapa muestra ese día, no el de hoy). */
export function RotuloCasoMapa() {
  const c = useCaso(), { t, idioma } = useT();
  if (c.fase !== "activo" || !c.meta) return null;
  return <div className="caso-mapa" role="status">{t("v.caso.mapa", { fecha: fechaCaso(c.meta, idioma) })}</div>;
}

const ROTULO = { marginTop: 12, padding: "10px 12px", borderRadius: 10, background: "#F0E5FF", border: "1px solid #532780", borderInlineStart: "4px solid #532780", color: "#532780" };

/**
 * Botón para ver el caso pasado y, mientras está activo, el rótulo que lo identifica.
 * `boton={false}`: solo el rótulo (en «Mi chacra», porque en el caso elegido ningún pueblo llega a 0 °C).
 */
export function CasoHelada({ boton = true, alVer }: { boton?: boolean; alVer?: () => void }) {
  const S = useEscena(), c = useCaso(), { t, idioma } = useT();
  if (c.fase === "activo" && c.meta) {
    return (
      <div className="caso-helada" role="status" style={ROTULO}>
        <p style={{ margin: 0 }}><b>{t("v.caso.ejemplo", { fecha: fechaCaso(c.meta, idioma) })}</b></p>
        <p className="nota" style={{ margin: "4px 0 0" }}>{t("v.caso.nota")}</p>
        <button className="btn" onClick={() => { poner({ fase: "apagado" }); S.ponerCaso(null); }}><Ico n="volver" />{t("v.caso.volver")}</button>
      </div>
    );
  }
  if (!c.meta || !boton) return null; // sin caso publicado (o sin botón aquí): no se ofrece
  return (
    <div className="caso-helada-boton">
      <button className="btn sec" disabled={c.fase === "cargando"} onClick={() => activar(S, alVer)}>
        <Ico n="calendario" />{c.fase === "cargando" ? t("v.caso.cargando") : t("v.caso.ver", { fecha: fechaCaso(c.meta, idioma) })}
      </button>
      {c.fase === "error" && <p className="nota">{t("v.caso.error")}</p>}
    </div>
  );
}

/** Un pueblo del caso donde el pronóstico de 27 km daba helada y el afinado a 3 km no (la falsa alarma
    de la noche del caso), con sus dos mínimas. Null si en el caso no hay ninguno. */
function falsaAlarma(M: Modelo): { pueblo: string; g: number; f: number } | null {
  let mejor: { pueblo: string; g: number; f: number } | null = null;
  for (const n of pueblos(M)) {
    const cmp = comparacionGfs(M, M.lugar(n), 0);
    if (!cmp.hielaGfs || cmp.hielaFino) continue;
    if (!mejor || cmp.fino - cmp.gfs > mejor.f - mejor.g) mejor = { pueblo: n, g: cmp.gfs, f: cmp.fino };
  }
  return mejor;
}

/** Conexión que pide poco (ahorro de datos o 2G): la tarjeta no descarga el caso por su cuenta. */
function conexionLimitada(): boolean {
  try {
    const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    return !!c && (c.saveData === true || /^(slow-2g|2g)$/.test(c.effectiveType ?? ""));
  } catch {
    return false;
  }
}

/** Tarjeta destacada del caso pasado (visible sin desplegar nada): título, las dos mínimas de un pueblo
    del caso, la acción que cambia y el botón para abrir el caso. Nada si el caso no tiene falsa alarma.
    El caso (~1 MB) se descarga solo cuando la tarjeta está cerca de la pantalla. Con la versión liviana
    (2D), ahorro de datos o 2G no se descarga: muestra el título, la acción y el botón, que lo descarga
    al tocarlo (sin las cifras, que salen del caso ya cargado). */
export function CasoDestacado({ alVer }: { alVer?: () => void }) {
  const S = useEscena(), c = useCaso(), { t } = useT();
  const { sin3d } = useSin3d();
  const liviano = sin3d || conexionLimitada();
  const [dato, setDato] = useState<{ pueblo: string; g: number; f: number } | null>(null);
  const [cerca, setCerca] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(consultarMeta, []);
  const hayMeta = !!c.meta;

  // solo se mira si la tarjeta está en pantalla (o a 200 px de entrar)
  useEffect(() => {
    if (!hayMeta || liviano || cerca) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setCerca(true); return; }
    const ob = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setCerca(true); ob.disconnect(); }
    }, { rootMargin: "200px 0px" });
    ob.observe(el);
    return () => ob.disconnect();
  }, [hayMeta, liviano, cerca]);

  useEffect(() => {
    if (!hayMeta || liviano || !cerca) return;
    let vivo = true;
    modeloDelCaso(S).then((M) => { if (vivo) setDato(falsaAlarma(M)); }).catch(() => { if (vivo) setDato(null); });
    return () => { vivo = false; };
  }, [S, hayMeta, liviano, cerca]);

  if (!c.meta) return null;
  // el contenedor va siempre (sin altura) para que la observación funcione antes de cargar nada
  return (
    <div ref={ref}>
      {(dato || liviano) && (
        <div className="caso-destacado">
          <p className="caso-destacado-t"><Ico n="calendario" /><b>{t("caso.destacado.titulo")}</b></p>
          {dato && <p className="caso-destacado-cifras">{t("caso.destacado.cifras", { pueblo: dato.pueblo, g: fmt(dato.g, 0), f: fmt(dato.f, 0) })}</p>}
          <p className="caso-destacado-accion">{t("caso.destacado.accion")}</p>
          <CasoHelada alVer={alVer} />
        </div>
      )}
    </div>
  );
}

/** «Mi distrito» en el caso pasado: cuántos distritos tenían helada según el pronóstico mundial
    (GFS 27 km) y según el afinado (3 km), la misma noche. Nada si no hay caso activo o si el
    caso no trae la entrada GFS. */
export function CasoGfsDistritos({ noche }: { noche: number }) {
  const c = useCaso(), { t } = useT();
  if (c.fase !== "activo" || !c.M) return null;
  const k = distritosConHeladaGfs(c.M, noche);
  if (!k) return null;
  return (
    <div className="caso-gfs" style={{ marginTop: 10 }}>
      <p className="contexto" style={{ margin: 0 }}><b>{t("v.caso.gfs", { n: k.gfs, m: k.fino })}</b></p>
      <p className="nota" style={{ margin: "2px 0 0" }}>{t("v.caso.gfs.nota")}</p>
    </div>
  );
}
