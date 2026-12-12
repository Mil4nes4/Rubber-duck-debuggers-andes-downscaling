import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useT } from "../i18n/usar";
import { anclaAl, anclaAlTocar, anclaPaso, type Ancla, type Posiciones } from "./hojaAnclas";

/** Celular en vertical: el mismo rango en el que el panel es una hoja (ver estilo.css y hoja.css). */
const MOVIL_ALTO = "(max-width:860px) and (min-height:501px)";

/** Posición del borde de arriba del panel en cada punto, como CSS (la misma que se ve al anclar). */
const EXPRESION: Record<Ancla, string> = {
  alta: "calc(var(--barra-movil) + 8px)",
  media: "50dvh",
  baja: "calc(100dvh - var(--riel-movil) - 118px)",
};

const enMovil = () => matchMedia(MOVIL_ALTO).matches;

/** Las mismas posiciones en px, para decidir a qué punto se ancla al soltar. */
function posiciones(): Posiciones {
  const barra = document.getElementById("barra")?.getBoundingClientRect().bottom ?? 50;
  const riel = document.querySelector(".riel")?.getBoundingClientRect().height || 68;
  return { alta: barra + 8, media: innerHeight * 0.5, baja: innerHeight - riel - 118 };
}

/** Altura bajo la que la hoja choca con los controles del mapa (capas, 3D/2D, cultivos, Leyenda/Centrar). */
function limiteControles(): number {
  const fondo = Math.max(0, ...[".ver-mapa", ".barra-cultivos", "#vistas .ayuda-boton"].map((s) => document.querySelector(s)?.getBoundingClientRect().bottom ?? 0));
  return fondo + 56;
}

interface Arrastre { id: number; y0: number; top0: number; muestras: [number, number][]; movido: boolean }

/**
 * Manija de la hoja del panel (solo celular en vertical). Va dentro del panel, pegada arriba
 * (sticky), así no se desplaza con el contenido; arrastrar la mueve 1:1 y al soltar ancla a un punto.
 * El borde de arriba del panel está en la variable --panel-top de #vistas.
 */
export function HojaManija({ vista }: { vista: string | null }) {
  const { t } = useT();
  const boton = useRef<HTMLButtonElement>(null);
  const [ancla, setAncla] = useState<Ancla>("media");
  const actual = useRef<Ancla>("media");
  const arrastre = useRef<Arrastre | null>(null);
  const sinToque = useRef(false);

  /** Pone la hoja en un punto; «animar» solo al anclar (no mientras se arrastra). */
  const fijar = (a: Ancla, animar: boolean) => {
    const vistas = boton.current?.closest<HTMLElement>("#vistas");
    if (!vistas) return;
    vistas.classList.toggle("hoja-anclando", animar);
    vistas.style.setProperty("--panel-top", EXPRESION[a]);
    vistas.dataset.ancla = a;
    // hoja arriba: los controles del mapa (capas, 3D/2D, ayuda, leyenda) se ocultan para no taparla
    document.body.classList.toggle("hoja-alta", a === "alta");
    actual.current = a;
    setAncla(a);
  };

  // al cambiar de vista, vuelve a la altura media
  useEffect(() => { fijar("media", false); }, [vista]);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const panel = e.currentTarget.closest<HTMLElement>(".panel");
    if (e.button !== 0 || !enMovil() || !panel) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    boton.current?.closest("#vistas")?.classList.remove("hoja-anclando");
    arrastre.current = { id: e.pointerId, y0: e.clientY, top0: panel.getBoundingClientRect().top, muestras: [[performance.now(), e.clientY]], movido: false };
    sinToque.current = false;
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arrastre.current, vistas = e.currentTarget.closest<HTMLElement>("#vistas");
    if (!a || a.id !== e.pointerId || !vistas) return;
    const dy = e.clientY - a.y0;
    if (Math.abs(dy) > 6) a.movido = true;
    const p = posiciones();
    // 1:1 con el dedo, sin salirse de los puntos alto y bajo
    const top = Math.min(p.baja, Math.max(p.alta, a.top0 + dy));
    vistas.style.setProperty("--panel-top", `${top}px`);
    document.body.classList.toggle("hoja-alta", top < limiteControles());
    const ahora = performance.now();
    a.muestras = [...a.muestras.filter(([t]) => ahora - t < 200), [ahora, e.clientY]];
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    arrastre.current = null;
    if (!a.movido) return; // fue un toque: lo atiende onClick
    sinToque.current = true; // el clic que llega después de arrastrar no cuenta
    const panel = e.currentTarget.closest<HTMLElement>(".panel");
    const top = panel?.getBoundingClientRect().top ?? a.top0;
    // velocidad de los últimos 120 ms (px/ms, positiva hacia abajo)
    const ahora = performance.now();
    const w = a.muestras.filter(([t]) => ahora - t <= 120);
    const [t0, y0] = w[0] ?? [ahora, 0], [t1, y1] = w[w.length - 1] ?? [ahora, 0];
    const v = t1 > t0 ? (y1 - y0) / (t1 - t0) : 0;
    fijar(anclaAl(top, v, posiciones()), true);
  };

  const onClick = () => {
    if (sinToque.current) { sinToque.current = false; return; }
    if (!enMovil()) return;
    fijar(anclaAlTocar(actual.current), true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!enMovil() || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    fijar(anclaPaso(actual.current, e.key === "ArrowUp" ? -1 : 1), true);
  };

  return (
    <>
    <button ref={boton} type="button" className="hoja-manija" aria-label={t("hoja.manija.aria")} aria-expanded={ancla !== "baja"}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onClick={onClick} onKeyDown={onKeyDown}>
      <span className="hoja-barra" aria-hidden="true" />
      <span className={`hoja-pista ${ancla}`} aria-hidden="true">{t(ancla === "alta" ? "hoja.pista.alta" : ancla === "baja" ? "hoja.pista.baja" : vista === "chacra" ? "hoja.pista.media.chacra" : vista === "distrito" ? "hoja.pista.media.distrito" : "hoja.pista.media")}</span>
    </button>
    <span className="sr-solo" role="status">{enMovil() ? t(ancla === "alta" ? "hoja.estado.alta" : ancla === "baja" ? "hoja.estado.baja" : "hoja.estado.media") : ""}</span>
    </>
  );
}
