import type { PointerEvent as RPointerEvent, ReactNode } from "react";
import { useEstado } from "../../estado";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";

/** Botones para elegir la noche (si el pronóstico cubre más de una). `noches` cambia los nombres (caso pasado). */
export function ChipsNoche({ noches }: { noches?: { etiqueta: string; corta: string; clave?: number }[] } = {}) {
  const S = useEscena(), noche = useEstado((e) => e.noche), lista = noches ?? S.M.noches, { t, idioma } = useT();
  if (lista.length < 2) return <span className="meta" data-guia="noche">{nocheDe(lista[0], idioma)}</span>;
  return (
    <div className="chips" role="group" aria-label={t("comunes.noche.aria")} data-guia="noche">
      {lista.map((n, i) => (
        <button key={i} className={noche === i ? "on" : ""} aria-pressed={noche === i} onClick={() => S.ponerNoche(i)}>{nocheDe(n, idioma, true)}</button>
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
  const S = useEscena(), { t } = useT();
  if (!S.M.ejemplo) return null;
  return <p className="nota aviso-ej">{t("comunes.ejemplo")}</p>;
}
