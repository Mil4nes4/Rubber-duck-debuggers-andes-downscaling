/* Globos de «Mi chacra» y «Mi distrito» sobre el mapa (componente genérico: ui/GloboMapa.tsx).
   - Pueblo: nombre y altura, mínima de la noche y hora, tipo de helada, hasta qué hora proteger.
   - Cuadrito más frío: mínima, altura, cuánto más frío que el pueblo y por qué.
   - Distrito: prioridad, % agrícola con helada, mínima más fría y «Ver ficha completa».
   Usan el modelo de la vista (el de hoy o el del caso pasado «Ver un día con helada»). */
import { useEffect, useMemo, type ReactNode } from "react";
import { accionesChacra, calcChacra, cuadritoMasFrio, horaLimiteChacra } from "../../datos/consultas";
import { colorSector } from "../../escena";
import { tienda, useEstado, type Globo } from "../../estado";
import { haciaLas, horaAP } from "../../i18n/textos";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { GloboMapa } from "../GloboMapa";
import { gradosHablados, horaHablada } from "../hablar";
import { IconoGlobo } from "../IconosGlobo";
import { fmt, miles } from "../texto";
import { useModeloVista } from "./CasoHelada";
import { BotonEscuchar } from "./Escuchar";

const REDUCIDO = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tarjeta resaltada al llegar desde un globo, y su temporizador. */
let tarjetaResaltada: HTMLElement | null = null;
let temporizadorResalte: ReturnType<typeof setTimeout> | undefined;
const DURACION_RESALTE = 1600;

/** Resalta la tarjeta un momento; si se pide de nuevo, reinicia la animación. */
function resaltarTarjeta(tarjeta: HTMLElement) {
  if (temporizadorResalte !== undefined) clearTimeout(temporizadorResalte);
  tarjetaResaltada?.classList.remove("resaltado");
  tarjeta.classList.remove("resaltado");
  void tarjeta.offsetWidth; // reflow: el navegador ve la clase quitada antes de volver a ponerla
  tarjeta.classList.add("resaltado");
  tarjetaResaltada = tarjeta;
  temporizadorResalte = setTimeout(() => {
    tarjeta.classList.remove("resaltado");
    tarjetaResaltada = null;
    temporizadorResalte = undefined;
  }, DURACION_RESALTE);
}

/** Lleva la vista del panel a la tarjeta del elemento (queda arriba), le pasa el foco y la resalta.
    Usa el primero de los selectores que exista. */
export function enfocarEnPanel(selectores: string[]) {
  // espera a que React pinte el cambio (p. ej. el distrito recién elegido)
  setTimeout(() => {
    for (const q of selectores) {
      const el = document.querySelector<HTMLElement>(`#vistas .panel ${q}`);
      if (!el) continue;
      if (!el.matches("button,a,input,select,textarea,[tabindex]")) el.tabIndex = -1;
      const tarjeta = el.closest<HTMLElement>(".tarjeta") ?? el;
      tarjeta.scrollIntoView({ block: "start", behavior: REDUCIDO ? "auto" : "smooth" });
      el.focus({ preventScroll: true });
      resaltarTarjeta(tarjeta);
      return;
    }
  }, 80);
}

const cerrar = () => tienda.set({ globo: null });

/** Globo abierto de la vista actual (o nada). Va dentro de #vistas. */
export function GlobosVista() {
  const g = useEstado((e) => e.globo), vista = useEstado((e) => e.vista), lista = useEstado((e) => e.vistaLista);
  // al cambiar de vista (o volver a la portada) se cierra el globo
  useEffect(() => { if (tienda.get().globo) cerrar(); }, [vista]);
  if (!g || !lista) return null;
  const k = `${g.tipo}:${g.n}`;
  if (vista === "chacra" && g.tipo === "pueblo") return <GloboPueblo key={k} g={g} />;
  if ((vista === "chacra" || vista === "distrito") && g.tipo === "fria") return <GloboFria key={k} g={g} />;
  if (vista === "distrito" && g.tipo === "distrito") return <GloboDistrito key={k} g={g} />;
  return null;
}

/* ---------------- Mi chacra: el pueblo ---------------- */
function GloboPueblo({ g }: { g: Globo }) {
  const S = useEscena(), { M, tx, noches } = useModeloVista(), { t, idioma } = useT();
  const noche = useEstado((e) => e.noche);
  const k = calcChacra(M, g.n, noche), L = k.L, m = k.m;
  const limite = useMemo(() => horaLimiteChacra(M, L, noche), [M, L, noche]);
  const acc = accionesChacra(m.T, k.tipo, limite != null);
  const horaConArt = (h: number) => (idioma === "es" ? haciaLas(tx.hl(h), "es").replace(/^hacia /, "") : horaAP(tx.hl(h), idioma));
  const may = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), min = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const nombreNoche = nocheDe(noches[noche], idioma, false, t("noche.1"));
  const proteger = !acc.proteger ? "" : may(limite != null ? t("acc.limite", { hora: horaConArt(limite) }) : t("acc.limite.sin"));
  const hiela = k.cat !== "no";
  const hablado = [
    `${L.n}.`,
    t("v.chacra.voz.minima", { grados: gradosHablados(m.T), hora: idioma === "es" ? horaHablada(tx.hl(m.h)) : horaAP(tx.hl(m.h), idioma) }),
    hiela && k.tipo ? `${t(k.tipo === "negra" ? "acc.tipo.negra.t" : "acc.tipo.blanca.t")}.` : "",
    !hiela && !acc.proteger ? t("glb.sinHelada", { noche: min(nombreNoche) }) : "",
    acc.proteger && limite != null ? t("acc.voz.limite", { hora: idioma === "es" ? horaHablada(tx.hl(limite)) : horaAP(tx.hl(limite), idioma) }) : "",
  ].filter(Boolean).join(" ");
  return (
    <GloboMapa clase="pueblo" ancla={() => S.anclaPueblo(g.n)} elev={118} foco={g.foco} alCerrar={cerrar}
      etiqueta={t("glb.pueblo.aria", { lugar: L.n })}
      titulo={<>{L.n} <small><IconoGlobo n="altura" tam={14} />{t("glb.altura", { alt: miles(L.alt) })}</small></>}>
      <div className="globo-cifra">
        <IconoGlobo n="termometro" tam={18} />
        <span><small>{t("glb.minima")}</small><b>{fmt(m.T, 0)} °C</b> {haciaLas(tx.hl(m.h), idioma)}</span>
      </div>
      {hiela ? (
        <p className={`globo-tipo ${k.tipo ?? ""}`}>
          <IconoGlobo n={k.tipo === "negra" ? "hoja" : "copo"} />
          {k.tipo ? t(k.tipo === "negra" ? "acc.tipo.negra.t" : "acc.tipo.blanca.t") : t(k.cat === "fuerte" ? "etq.fuerte" : "etq.helada")}
        </p>
      ) : (
        <p className="globo-tipo no"><IconoGlobo n="copo" />{t("etq.no")}</p>
      )}
      {proteger
        ? <p className="globo-limite"><IconoGlobo n="reloj" /><b>{proteger}</b></p>
        : <p className="globo-nota">{t("glb.sinHelada", { noche: min(nombreNoche) })}</p>}
      <div className="globo-acc">
        <button type="button" className="btn globo-btn" onClick={() => { cerrar(); enfocarEnPanel(['[data-guia="titular"]']); }}>
          <IconoGlobo n="detalle" />{t("glb.verDetalle")}
        </button>
        <BotonEscuchar texto={hablado} />
      </div>
    </GloboMapa>
  );
}

/* ---------------- Cuadrito más frío ---------------- */
function GloboFria({ g }: { g: Globo }) {
  const S = useEscena(), { M } = useModeloVista(), { t } = useT();
  const noche = useEstado((e) => e.noche), vista = useEstado((e) => e.vista), friaOn = useEstado((e) => e.fria);
  const dis = M.distritos ?? S.M.distritos;
  const datos = useMemo(() => {
    if (vista === "distrito") {
      const s = M.sectores(noche).find((q) => q.n === g.n);
      if (!s) return null;
      const q = cuadritoMasFrio(M, s.f, s.c, noche, s.limites ? dis : null, s.limites ? s.ubigeo : undefined);
      return q && { q, ref: M.minimaNoche(s.f, s.c, noche).T, lugar: s.n, distrito: s.n };
    }
    const L = M.lugar(g.n), q = cuadritoMasFrio(M, L.f, L.c, noche, dis);
    return q && { q, ref: M.minimaNoche(L.f, L.c, noche).T, lugar: L.n, distrito: q.distrito };
  }, [M, g.n, noche, vista, dis]);
  if (!datos) return null;
  const { q } = datos, dif = Math.round(datos.ref) - Math.round(q.T);
  const comparacion: ReactNode = q.esLaDelLugar ? t("acc.fria.mismo", { lugar: datos.lugar })
    : dif > 0 ? <b>{vista === "distrito" ? t("glb.fria.dif.lugar", { dif, lugar: datos.lugar }) : t("glb.fria.dif.pueblo", { dif })}</b> : null;
  const titulo = vista === "distrito" || datos.distrito ? t("acc.fria.titulo.de", { distrito: datos.distrito ?? datos.lugar }) : t("acc.fria.titulo");
  return (
    <GloboMapa clase="fria" ancla={() => S.anclaCelda(q.f, q.c)} elev={friaOn ? 84 : 30} foco={g.foco} alCerrar={cerrar} titulo={<><IconoGlobo n="copo" tam={16} />{titulo}</>}>
      <div className="globo-cifra">
        <IconoGlobo n="termometro" tam={18} />
        <span><small>{t("glb.minima")}</small><b>{fmt(q.T, 0)} °C</b> · <IconoGlobo n="altura" tam={14} />{t("glb.altura", { alt: miles(q.z) })}</span>
      </div>
      {comparacion && <p className="globo-dif">{comparacion}</p>}
      <p className="globo-nota">{t("glb.fria.porque")}</p>
    </GloboMapa>
  );
}

/* ---------------- Mi distrito ---------------- */
/** children: lugar preparado para una ficha más completa dentro del globo (p. ej. <FichaDistrito>). */
function GloboDistrito({ g, children }: { g: Globo; children?: ReactNode }) {
  const S = useEscena(), { M } = useModeloVista(), { t, idioma } = useT();
  const noche = useEstado((e) => e.noche);
  const s = M.sectores(noche).find((q) => q.n === g.n);
  if (!s) return null;
  const prio = t(`prioridad.${s.prioridad}`);
  const verFicha = () => {
    cerrar();
    S.irSector(s.n);
    // la vista Distrito lleva la ficha arriba y le pasa el foco (Distrito.tsx); aquí no se mueve el scroll

  };
  return (
    <GloboMapa clase="distrito" ancla={() => S.anclaSector(s.n)} elev={30} foco={g.foco} alCerrar={cerrar}
      etiqueta={t("glb.dis.aria", { distrito: s.n })} titulo={<><IconoGlobo n="ficha" tam={16} />{s.n}</>}>
      <p className="globo-prio">
        <i style={{ background: colorSector(s) }} />
        {s.pocos ? t("v.prioridad.pocos") : t("glb.dis.prioridad", { p: idioma === "es" ? prio.toLowerCase() : prio })}
      </p>
      <ul className="globo-datos">
        <li><IconoGlobo n="copo" />{t("glb.dis.pct", { pct: Math.round(s.pct * 100) })}</li>
        {Number.isFinite(s.tmin) && <li><IconoGlobo n="termometro" />{t("glb.dis.tmin", { temp: fmt(s.tmin) })}</li>}
      </ul>
      {s.limites === false && <p className="globo-nota">{t("glb.dis.sinZona")}</p>}
      {/* Aquí irá la ficha completa dentro del globo, cuando exista: <FichaDistrito sector={s} compacta /> */}
      {children}
      <div className="globo-acc">
        <button type="button" className="btn globo-btn" onClick={verFicha}><IconoGlobo n="detalle" />{t("glb.dis.ficha")}</button>
      </div>
    </GloboMapa>
  );
}
