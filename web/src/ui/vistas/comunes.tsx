import type { PointerEvent as RPointerEvent, ReactNode } from "react";
import { useEstado } from "../../estado";
import { useEscena } from "../contexto";

/** Botones para elegir la noche (si el pronóstico cubre más de una). */
export function ChipsNoche() {
  const S = useEscena(), noche = useEstado((e) => e.noche);
  if (S.M.noches.length < 2) return <span className="meta" data-guia="noche">{S.M.noches[0]?.etiqueta ?? ""}</span>;
  return (
    <div className="chips" role="group" aria-label="Noche" data-guia="noche">
      {S.M.noches.map((n, i) => (
        <button key={n.clave} className={noche === i ? "on" : ""} aria-pressed={noche === i} onClick={() => S.ponerNoche(i)}>{n.corta}</button>
      ))}
    </div>
  );
}

/** Muestra un globo con el texto de `data-tip` del elemento bajo el puntero. */
export function tipMover(e: RPointerEvent<HTMLElement>) {
  const tip = document.getElementById("tip"), el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
  if (!tip) return;
  if (!el) { tip.style.display = "none"; return; }
  tip.textContent = el.dataset.tip ?? "";
  tip.style.display = "block"; tip.style.left = `${e.clientX}px`; tip.style.top = `${e.clientY}px`;
}
export function tipSalir() { const tip = document.getElementById("tip"); if (tip) tip.style.display = "none"; }

export function Tarjeta({ children, titulo, extra }: { children: ReactNode; titulo?: string; extra?: ReactNode }) {
  return (
    <div className="tarjeta">
      {titulo && <h2><span>{titulo}</span>{extra && <span>{extra}</span>}</h2>}
      {children}
    </div>
  );
}

export function AvisoEjemplo() {
  const S = useEscena();
  if (!S.M.ejemplo) return null;
  return <p className="nota aviso-ej">Datos de ejemplo: la página todavía no muestra la salida del modelo.</p>;
}
