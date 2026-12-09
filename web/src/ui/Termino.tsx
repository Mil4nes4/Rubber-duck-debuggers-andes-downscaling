/* Palabra difícil subrayada con puntos: al tocarla o enfocarla (teclado), abre una burbuja corta
   con su explicación. Se cierra al tocar fuera o con Esc. Los textos están en i18n/textos-terminos.ts. */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "../i18n/usar";
import "./Termino.css";

/** Términos del glosario (claves «termino.<id>.t» y «termino.<id>.d»). */
export const TERMINOS = ["km3", "km27", "pronostico", "heladaBlanca", "heladaNegra", "sensacion", "umbral", "minima", "zona", "hielo"] as const;
export type IdTermino = (typeof TERMINOS)[number];

/** Palabra con su explicación. El globo se dibuja en <body> (fixed) para que no lo recorte ningún contenedor. */
export function Termino({ id, children }: { id: IdTermino; children: ReactNode }) {
  const { t } = useT();
  const [abierta, setAbierta] = useState(false);
  const uid = useId(), boton = useRef<HTMLButtonElement>(null), globo = useRef<HTMLSpanElement>(null), porPuntero = useRef(false);
  const globoId = `${uid}-g`;

  // posición: bajo la palabra (o encima si no cabe), dentro del ancho de la pantalla
  useLayoutEffect(() => {
    const g = globo.current, b = boton.current;
    if (!abierta || !g || !b) return;
    const r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const w = Math.min(300, vw - 16);
    g.style.width = `${w}px`;
    const h = g.offsetHeight;
    const left = Math.min(Math.max(8, r.left), vw - w - 8);
    let top = r.bottom + 8;
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 8);
    g.style.left = `${left}px`;
    g.style.top = `${top}px`;
  }, [abierta]);

  useEffect(() => {
    if (!abierta) return;
    const fuera = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!boton.current?.contains(n) && !globo.current?.contains(n)) setAbierta(false);
    };
    // Esc cierra solo esta burbuja (el panel de Ayuda lo deja pasar si hay una abierta)
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setAbierta(false);
      boton.current?.focus({ preventScroll: true });
    };
    const mover = () => setAbierta(false);
    document.addEventListener("pointerdown", fuera, true);
    addEventListener("keydown", tecla, true);
    addEventListener("resize", mover);
    addEventListener("scroll", mover, true);
    return () => {
      document.removeEventListener("pointerdown", fuera, true);
      removeEventListener("keydown", tecla, true);
      removeEventListener("resize", mover);
      removeEventListener("scroll", mover, true);
    };
  }, [abierta]);

  return (
    <>
      <button ref={boton} type="button" className="termino" aria-expanded={abierta}
        aria-describedby={abierta ? globoId : undefined}
        onPointerDown={() => { porPuntero.current = true; }}
        onFocus={() => { if (!porPuntero.current) setAbierta(true); porPuntero.current = false; }}
        onClick={() => { porPuntero.current = false; setAbierta((v) => !v); }}>
        {children}
      </button>
      {abierta && createPortal(
        <span ref={globo} id={globoId} role="tooltip" className="termino-globo" style={{ left: 8, top: 8 }}>
          <b>{t(`termino.${id}.t`)}</b>
          {t(`termino.${id}.d`)}
        </span>,
        document.body,
      )}
    </>
  );
}

/** Texto con una palabra del glosario subrayada (la primera vez que aparece). `buscar` cambia el
    tramo subrayado cuando no es el nombre del término. Solo para textos que se muestran: los que se
    copian o se leen en voz alta siguen como texto plano. */
export function Glosado({ texto, ids, buscar }: { texto: string; ids: IdTermino[]; buscar?: Partial<Record<IdTermino, string>> }) {
  const { t } = useT();
  let partes: (string | ReactElement)[] = [texto];
  for (const id of ids) {
    const frase = (buscar?.[id] ?? t(`termino.${id}.t`)).toLowerCase();
    if (!frase) continue;
    partes = partes.flatMap((p): (string | ReactElement)[] => {
      if (typeof p !== "string") return [p];
      const k = p.toLowerCase().indexOf(frase);
      if (k < 0) return [p];
      const tramo = p.slice(k, k + frase.length);
      return [p.slice(0, k), <Termino key={id} id={id}>{tramo}</Termino>, p.slice(k + frase.length)];
    });
  }
  return <>{partes}</>;
}
