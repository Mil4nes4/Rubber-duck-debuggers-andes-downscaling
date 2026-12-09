/* Globo sobre el mapa: tarjeta chica con una flecha que apunta a un lugar del relieve y lo sigue al
   mover o girar el mapa (3D y modo sin 3D). La posición se calcula en cada cuadro, después de
   dibujar, con la misma proyección que usan las etiquetas de escena.ts (E.proyectar), y se escribe
   directo en el estilo: no pasa por React 60 veces por segundo.
   En pantallas angostas (panel abajo) se muestra como hoja inferior compacta, justo encima del
   panel, con un anillo que marca el punto en el mapa. Un solo globo abierto a la vez (estado.globo). */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "../i18n/usar";
import { useEscena } from "./contexto";
import { colocarGlobo, colocarHoja, esHoja, type Zona } from "./globoPosicion";
import { IconoGlobo } from "./IconosGlobo";
import "./GloboMapa.css";

type V3 = [number, number, number];

export interface PropsGlobo {
  /** Punto del mapa (coordenadas del motor) al que apunta el globo; se pide en cada cuadro. */
  ancla: () => V3 | null;
  /** Píxeles por encima del punto donde termina la flecha (alto del pin o la etiqueta del lugar). */
  elev?: number;
  /** Título visible del globo (también su nombre accesible si no se da `etiqueta`). */
  titulo: ReactNode;
  etiqueta?: string;
  /** Clase extra (p. ej. «pueblo», «fria», «distrito»). */
  clase?: string;
  /** Llevar el foco al globo al abrirlo. */
  foco?: boolean;
  alCerrar: () => void;
  children?: ReactNode;
}

/** Zona libre para el globo en escritorio: a la derecha del panel y debajo de la barra. */
function zonaLibre(): Zona {
  const panel = document.querySelector("#vistas .panel")?.getBoundingClientRect();
  const barra = document.getElementById("barra")?.getBoundingClientRect();
  const x0 = panel && panel.width > 0 && panel.right < innerWidth * 0.7 ? panel.right + 14 : 12;
  return { x0, y0: (barra?.bottom ?? 64) + 8, x1: innerWidth - 12, y1: innerHeight - 16 };
}

export function GloboMapa({ ancla, elev = 0, titulo, etiqueta, clase = "", foco, alCerrar, children }: PropsGlobo) {
  const S = useEscena(), { t } = useT(), id = useId();
  const caja = useRef<HTMLDivElement>(null), punta = useRef<HTMLDivElement>(null);
  const anclaRef = useRef(ancla), cerrarRef = useRef(alCerrar);
  anclaRef.current = ancla; cerrarRef.current = alCerrar;
  const [hoja, setHoja] = useState(() => esHoja(innerWidth));

  useEffect(() => {
    const alCambiar = () => setHoja(esHoja(innerWidth));
    addEventListener("resize", alCambiar);
    return () => removeEventListener("resize", alCambiar);
  }, []);

  // posición en cada cuadro, después de dibujar (la cámara ya está en su lugar)
  useLayoutEffect(() => {
    const E = S.E;
    const paso = () => {
      const el = caja.current, pt = punta.current;
      if (!el) return;
      const p = anclaRef.current(), s = p ? E.proyectar(p) : null;
      const visible = !!s && s[2] > 0 && s[0] > -50 && s[0] < innerWidth + 50 && s[1] > -50 && s[1] < innerHeight + 50;
      const ax = s ? s[0] : -1e4, ay = s ? s[1] - elev : -1e4;
      if (hoja) {
        const panel = document.querySelector("#vistas .panel")?.getBoundingClientRect();
        // tope de arriba: la barra y, debajo de ella, el selector del mapa (Satelital / Mixta / 3D)
        const barra = document.getElementById("barra")?.getBoundingClientRect(), ver = document.querySelector(".ver-mapa")?.getBoundingClientRect();
        const cultivos = document.querySelector(".barra-cultivos")?.getBoundingClientRect();
        const arriba = Math.max(barra?.bottom ?? 56, ver && ver.height > 0 && ver.top < innerHeight / 2 ? ver.bottom : 0,
          cultivos && cultivos.top < innerHeight / 2 ? cultivos.bottom : 0);
        const h = colocarHoja(innerHeight, panel && panel.height > 0 ? panel.top : null, arriba);
        el.style.bottom = `${h.bottom}px`; el.style.maxHeight = `${h.maxAlto}px`; el.style.transform = "";
        // anillo sobre el punto, si se ve por encima de la hoja
        const tope = innerHeight - h.bottom - el.offsetHeight;
        if (pt) {
          const ver = visible && ax >= 11 && ax <= innerWidth - 11 && ay > arriba + 11 && ay < tope - 11;
          pt.style.opacity = ver ? "1" : "0";
          if (ver) pt.style.transform = `translate(${ax.toFixed(1)}px,${ay.toFixed(1)}px)`;
        }
        return;
      }
      const c = colocarGlobo(ax, ay, el.offsetWidth, el.offsetHeight, zonaLibre(), 14, 18, s ? s[1] + 4 : ay);
      el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;
      el.style.setProperty("--flecha-x", `${c.flechaX.toFixed(1)}px`);
      el.dataset.lado = c.lado;
      el.classList.toggle("sin-flecha", !c.flecha || !visible);
      if (pt) pt.style.opacity = "0";
    };
    paso();
    return E.trasDibujar(paso);
  }, [S, elev, hoja]);

  // foco al abrir (si se pidió) y vuelta del foco al cerrar; Esc cierra
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null, el = caja.current;
    if (foco) el?.focus({ preventScroll: true });
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || ev.defaultPrevented) return;
      ev.preventDefault();
      cerrarRef.current();
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      // si el foco estaba dentro del globo, vuelve a donde estaba (si ese elemento sigue en la página)
      if ((!document.activeElement || document.activeElement === document.body || el?.contains(document.activeElement)) && previo?.isConnected && previo !== document.body) previo.focus({ preventScroll: true });
    };
  }, [foco]);

  return (
    <>
      <div ref={punta} className="globo-punta" aria-hidden="true" />
      <div ref={caja} className={`globo-mapa ${hoja ? "hoja" : "flota"} ${clase}`} role="dialog" aria-modal="false"
        aria-labelledby={etiqueta ? undefined : `${id}-t`} aria-label={etiqueta} tabIndex={-1}>
        <div className="globo-cuerpo">
          <div className="globo-cab">
            <h3 id={`${id}-t`} className="globo-t">{titulo}</h3>
            <button type="button" className="globo-cerrar" aria-label={t("glb.cerrar")} title={t("glb.cerrar")} onClick={alCerrar}>
              <IconoGlobo n="cerrar" />
            </button>
          </div>
          {children}
        </div>
        <i className="globo-flecha" aria-hidden="true" />
      </div>
    </>
  );
}
