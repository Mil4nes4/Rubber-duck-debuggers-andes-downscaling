import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "../../estilos/guia.css";
import { tienda, useEstado } from "../../estado";
import { BotonEscuchar } from "../vistas/Escuchar";
import { abrirGuia, cerrarGuia, tiendaGuia, useGuia } from "./estadoGuia";
import {
  almacenNavegador, colocarGlobo, comunesVistos, contarMostrables, guiaVista, habladoDe, marcarComunVisto, marcarGuiaVista,
  pasosDeGuia, recortar, rellenar, siguienteMostrable, unirCajas, type Caja, type Lado,
} from "./logica";
import { useIdioma } from "../../i18n/usar";
import { esVistaGuia, PASOS, PASOS_BREVES, pasoEn, textosGuiaEn, type PasoGuia, type VistaGuia } from "./pasos";

const REDUCIDO = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOLGURA = 6; // px alrededor del elemento resaltado

/** ¿El elemento se ve? (existe, tiene tamaño y no está oculto ni transparente). */
function seVe(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const h = el as HTMLElement & { checkVisibility?: (o?: object) => boolean };
  if (h.checkVisibility) return h.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const cs = getComputedStyle(el);
  return cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0";
}

/** Primer elemento visible de cada selector del paso. */
function elementosDe(p: PasoGuia): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const sel of p.objetivo) {
    const el = Array.from(document.querySelectorAll<HTMLElement>(sel)).find(seVe);
    if (el) out.push(el);
  }
  return out;
}
const pasoVisible = (p: PasoGuia) => elementosDe(p).length > 0;

/** Lleva el elemento al centro de su panel con desplazamiento (sin mover la página entera). */
function traerALaVista(el: HTMLElement) {
  const cont = el.closest<HTMLElement>(".panel");
  if (!cont) return;
  const rc = cont.getBoundingClientRect(), re = el.getBoundingClientRect();
  const arriba = cont.scrollTop + (re.top - rc.top) - Math.max(8, (rc.height - re.height) / 2);
  cont.scrollTo({ top: Math.max(0, arriba), behavior: REDUCIDO ? "auto" : "smooth" });
}

/**
 * Guía de primera vez: la primera vez que se entra a cada vista (también por enlace directo),
 * oscurece la pantalla, resalta un elemento a la vez y explica para qué sirve. Se monta una
 * sola vez; arranca sola o desde el botón de ayuda.
 */
export function Guia() {
  const vista = useEstado((e) => e.vista), lista = useEstado((e) => e.vistaLista), cargando = useEstado((e) => e.cargando);
  const enPagina = useEstado((e) => e.pantalla) === "pagina";
  const guia = useGuia((e) => e.guia), ayuda = useGuia((e) => e.ayuda);

  // arranque automático: primera vez en la vista, cuando ya terminó el vuelo y entraron las tarjetas
  useEffect(() => {
    if (!enPagina || cargando || !lista || !esVistaGuia(vista) || guia || ayuda) return;
    if (guiaVista(vista, almacenNavegador())) return;
    // Mi chacra: no se abre sola, para que la primera acción (buscar el pueblo) no quede tapada
    if (vista === "chacra") return;
    // celular (≤ 860 px): no se abre sola, porque tapa la respuesta; el botón «?» sigue abriéndola
    if (typeof matchMedia !== "undefined" && matchMedia("(max-width: 860px)").matches) return;
    const t = setTimeout(() => {
      const e = tienda.get(), g = tiendaGuia.get();
      if (e.vista === vista && e.vistaLista && !g.guia && !g.ayuda) abrirGuia(vista, false);
    }, REDUCIDO ? 350 : 900);
    return () => clearTimeout(t);
  }, [enPagina, cargando, lista, vista, guia, ayuda]);

  // si la persona cambia de vista o vuelve a la entrada (idioma o paneles), la guía se cierra
  useEffect(() => { if (guia && (guia.vista !== vista || !enPagina)) cerrarGuia(); }, [vista, guia, enPagina]);

  if (!guia || guia.vista !== vista || !enPagina) return null;
  return createPortal(<Recorrido key={guia.n} vista={guia.vista} completa={guia.completa} />, document.body);
}

interface Lugar { caja: Caja | null; x: number; y: number; lado: Lado }

function Recorrido({ vista, completa }: { vista: VistaGuia; completa: boolean }) {
  const pasos = useMemo(() => pasosDeGuia(completa ? PASOS[vista] : PASOS_BREVES[vista], completa, comunesVistos(almacenNavegador())), [vista, completa]);
  // el idioma solo cambia los textos que se muestran (los pasos y su orden son los mismos)
  const idioma = useIdioma(), TEXTOS_GUIA = textosGuiaEn(idioma);
  const [i, setI] = useState(-1);
  const [lugar, setLugar] = useState<Lugar | null>(null);
  const globo = useRef<HTMLDivElement>(null), siguienteBtn = useRef<HTMLButtonElement>(null);
  const previo = useRef<Element | null>(null);

  // al empezar: se marca como vista (aunque la salte) y se busca el primer paso que se pueda mostrar
  useLayoutEffect(() => {
    previo.current = document.activeElement;
    marcarGuiaVista(vista, almacenNavegador());
    const j = siguienteMostrable(pasos, 0, 1, pasoVisible);
    if (j < 0) cerrarGuia(); else setI(j);
    return () => { (previo.current as HTMLElement | null)?.focus?.({ preventScroll: true }); };
  }, [vista, pasos]);

  const p = i >= 0 ? pasos[i] : null;

  // en cada paso: marcar el común como visto, traer el elemento a la vista y dar el foco al globo
  useEffect(() => {
    if (!p) return;
    if (p.comun) marcarComunVisto(p.id, almacenNavegador());
    const els = elementosDe(p);
    if (els[0]) traerALaVista(els[0]);
    siguienteBtn.current?.focus({ preventScroll: true });
  }, [p]);

  // posición del resaltado y del globo, cuadro a cuadro (sigue al desplazamiento y al cambio de tamaño)
  useEffect(() => {
    if (!p) return;
    let id = 0, ultimo = "";
    const medir = () => {
      const els = elementosDe(p);
      const caja0 = unirCajas(els.map((el) => { const r = el.getBoundingClientRect(); return { x: r.x - HOLGURA, y: r.y - HOLGURA, w: r.width + 2 * HOLGURA, h: r.height + 2 * HOLGURA }; }));
      const W = innerWidth, H = innerHeight;
      const caja = caja0 ? recortar(caja0, W, H) : null;
      const g = globo.current, tam = { w: g?.offsetWidth ?? 320, h: g?.offsetHeight ?? 200 };
      const pos = colocarGlobo(caja && caja.w > 0 && caja.h > 0 ? caja : null, tam, { w: W, h: H });
      const firma = JSON.stringify([caja, pos]);
      if (firma !== ultimo) { ultimo = firma; setLugar({ caja, ...pos }); }
      id = requestAnimationFrame(medir);
    };
    medir();
    return () => cancelAnimationFrame(id);
  }, [p]);

  const ir = (dir: 1 | -1) => {
    const j = siguienteMostrable(pasos, i + dir, dir, pasoVisible);
    if (j < 0) { if (dir === 1) cerrarGuia(); return; }
    setI(j);
  };

  // teclado: Escape cierra, flechas avanzan o retroceden, Tab no sale del globo
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrarGuia(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); ir(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); ir(-1); }
      else if (e.key === "Tab" && globo.current) {
        const f = Array.from(globo.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (!f.length) return;
        const a = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (a === f.length - 1 || a < 0)) { e.preventDefault(); f[0].focus(); }
      }
    };
    addEventListener("keydown", tecla, true);
    return () => removeEventListener("keydown", tecla, true);
  });

  if (!p) return null;
  const centrado = !lugar?.caja || lugar.lado === "centro";
  const { n, total } = contarMostrables(pasos, i, pasoVisible);
  const ultimo = siguienteMostrable(pasos, i + 1, 1, pasoVisible) < 0;
  const primero = siguienteMostrable(pasos, i - 1, -1, pasoVisible) < 0;
  const pt = pasoEn(p, idioma);
  const texto = centrado && pt.textoCentro ? pt.textoCentro : pt.texto;
  const caja = lugar?.caja;

  return (
    <div className={`guia${REDUCIDO ? " quieta" : ""}`} role="dialog" aria-modal="true" aria-labelledby="guia-titulo" aria-describedby="guia-texto">
      <div className={`guia-velo${caja && !centrado ? "" : " lleno"}`} onClick={(e) => e.stopPropagation()} />
      {caja && !centrado && <div className="guia-hueco" style={{ left: caja.x, top: caja.y, width: caja.w, height: caja.h }} />}
      <div ref={globo} className={`guia-globo lado-${lugar?.lado ?? "centro"}`} style={{ left: lugar?.x ?? -9999, top: lugar?.y ?? 0 }}>
        <div className="guia-cab">
          <span className="guia-cont" aria-live="polite">{rellenar(TEXTOS_GUIA.contador, { n, total })}</span>
          <button type="button" className="guia-saltar" onClick={() => cerrarGuia()}>{TEXTOS_GUIA.saltar}</button>
        </div>
        <h2 id="guia-titulo">{pt.titulo}</h2>
        <p id="guia-texto">{texto}</p>
        <div className="guia-acc">
          <BotonEscuchar texto={habladoDe(pt, centrado)} />
          <span className="guia-esp" />
          {!primero && <button type="button" className="btn claro" onClick={() => ir(-1)}>{TEXTOS_GUIA.atras}</button>}
          <button type="button" ref={siguienteBtn} className="btn" onClick={() => ir(1)}>{ultimo ? TEXTOS_GUIA.terminar : TEXTOS_GUIA.siguiente}</button>
        </div>
      </div>
    </div>
  );
}
