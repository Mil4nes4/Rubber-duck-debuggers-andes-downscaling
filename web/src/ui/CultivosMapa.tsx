/* «Cultivos sobre el mapa» en «Mi chacra»: barra flotante de cultivos (abajo al centro) y leyenda del
   riesgo para el cultivo elegido. La elección es la misma de la tarjeta (datos/eleccionCultivo.ts). */
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { riesgoCultivo, type Cultivo } from "../datos/cultivos";
import { LISTA_CULTIVOS, MARGEN_CERCA, umbralMapa, type EleccionCultivo } from "../datos/cultivosMapa";
import { eleccionCultivo, useEleccionCultivo } from "../datos/eleccionCultivo";
import { tienda } from "../estado";
import type { Idioma } from "../i18n/textos";
import { useT, type FnT } from "../i18n/usar";
import { fondoCategoria } from "./categorias";
import { IconoCultivo, IconoSinCultivo } from "./IconosCultivos";
import { HELADA } from "./leyendas";
import { fmt } from "./texto";
import { resaltarTarjeta } from "./vistas/comunes";
import "./CultivosMapa.css";

/** Colores de la capa por cultivo: los mismos del sombreador (motor/sombreadores.ts) y del mapa 2D (motor/plano.ts). */
export const CULTIVO_MAPA = { riesgo: "#d2483c", cerca: "#f2c773" } as const;

/** Nombre corto del cultivo en minúsculas, para «su papa» / «papaykipaq». */
export const nombreCultivo = (t: FnT, c: Cultivo, idioma: Idioma) => t(`cmapa.corto.${c}`).toLocaleLowerCase(idioma === "es" ? "es" : undefined);
/** Primera letra en mayúscula (en quechua el rótulo empieza con el nombre del cultivo). */
export const mayus = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
export const umbralTexto = (u: number) => fmt(u, Number.isInteger(u) ? 0 : 1);

function elegir(c: Cultivo | null, actual: EleccionCultivo) {
  if (!c) eleccionCultivo.set({ mapa: false });
  else eleccionCultivo.set({ cultivo: c, mapa: true, etapa: c === actual.cultivo ? actual.etapa : "desconocida" });
}

/** Tras elegir en la barra: el panel lleva el resultado a la vista (con destello en escritorio) y un aviso breve.
    En celular el panel está abajo: solo el desplazamiento y el aviso. */
function mostrarRiesgoEnPanel(c: Cultivo | null, t: FnT, idioma: Idioma) {
  const caja = document.querySelector<HTMLElement>("#vistas .panel [data-cultivo-resultado]");
  if (caja) {
    const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    caja.scrollIntoView({ block: "start", behavior: reducido ? "auto" : "smooth" });
    if (!matchMedia("(max-width: 860px)").matches) resaltarTarjeta(caja.closest<HTMLElement>(".tarjeta") ?? caja);
  }
  const aviso = c ? t("cmapa.foco.cultivo", { cultivo: nombreCultivo(t, c, idioma) }) : t("cmapa.foco.ninguno");
  tienda.set({ aviso });
  setTimeout(() => { if (tienda.get().aviso === aviso) tienda.set({ aviso: null }); }, 2500);
}

/** Fila de botones redondos (radiogroup): «Ninguno» y los diez cultivos. En el celular, carrusel horizontal. */
export function BarraCultivos() {
  const { t, idioma } = useT(), el = useEleccionCultivo();
  const opciones: (Cultivo | null)[] = [null, ...LISTA_CULTIVOS];
  const idx = el.mapa ? opciones.indexOf(el.cultivo) : 0;
  const fila = useRef<HTMLDivElement>(null), botones = useRef<(HTMLButtonElement | null)[]>([]);
  // el elegido siempre a la vista dentro del carrusel (sin mover la página)
  useEffect(() => {
    const f = fila.current, b = botones.current[idx];
    if (!f || !b || f.scrollWidth <= f.clientWidth) return;
    f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [idx]);
  const teclas = (ev: KeyboardEvent) => {
    const n = opciones.length;
    const paso = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
    const destino = paso ? (idx + paso + n) % n : ev.key === "Home" ? 0 : ev.key === "End" ? n - 1 : -1;
    if (destino < 0) return;
    ev.preventDefault();
    elegir(opciones[destino], el);
    mostrarRiesgoEnPanel(opciones[destino], t, idioma);
    botones.current[destino]?.focus();
  };
  const u = el.mapa ? umbralMapa(el.cultivo, el.etapa) : undefined, sinUmbral = el.mapa && u === undefined;
  const nombre = t(`cmapa.corto.${el.cultivo}`);
  return (
    <div className="barra-cultivos" data-guia="barra-cultivos">
      <div className="bc-fila" ref={fila} role="radiogroup" aria-label={t("cmapa.barra.aria")} onKeyDown={teclas}>
        {opciones.map((c, i) => (
          <button key={c ?? "ninguno"} ref={(b) => { botones.current[i] = b; }} type="button" role="radio" aria-checked={i === idx} tabIndex={i === idx ? 0 : -1}
            className={`bc-op${i === idx ? " on" : ""}`} title={c ? t("cmapa.btn.title", { cultivo: nombreCultivo(t, c, idioma) }) : t("cmapa.ninguno.title")}
            onClick={() => { elegir(c, el); mostrarRiesgoEnPanel(c, t, idioma); }}>
            <span className="bc-circ">{c ? <IconoCultivo cultivo={c} /> : <IconoSinCultivo />}</span>
            <span className="bc-nom">{c ? t(`cmapa.corto.${c}`) : t("cmapa.ninguno")}</span>
          </button>
        ))}
      </div>
      {sinUmbral && <p className="bc-aviso" role="status">{t("cmapa.sinUmbral", { cultivo: nombre })}</p>}
      {u !== undefined && (
        <p className="bc-mini" aria-hidden="true">
          <span><i style={{ background: fondoCategoria(CULTIVO_MAPA.riesgo, 2) }} />{t("cmapa.mini.riesgo", { umbral: umbralTexto(u) })}</span>
          <span><i style={{ background: fondoCategoria(CULTIVO_MAPA.cerca, 1) }} />{t("cmapa.mini.cerca")}</span>
        </p>
      )}
    </div>
  );
}

/** Leyenda de «Mi chacra»: con un cultivo elegido, el riesgo para ese cultivo; si no, la de heladas (children). */
export function LeyendaCultivo({ children }: { children: ReactNode }) {
  const { t, idioma } = useT(), el = useEleccionCultivo();
  if (!el.mapa) return <>{children}</>;
  const u = umbralMapa(el.cultivo, el.etapa);
  if (u === undefined) {
    return <><div className="ley-cultivo-aviso"><IconoCultivo cultivo={el.cultivo} /><span>{t("cmapa.sinUmbral", { cultivo: t(`cmapa.corto.${el.cultivo}`) })}</span></div>{children}</>;
  }
  const items: [string, string, string?][] = [
    [fondoCategoria(CULTIVO_MAPA.riesgo, 2), mayus(t("cmapa.ley.riesgo", { cultivo: nombreCultivo(t, el.cultivo, idioma), umbral: umbralTexto(u) }))],
    [fondoCategoria(CULTIVO_MAPA.cerca, 1), t("cmapa.ley.cerca", { margen: MARGEN_CERCA })],
    [HELADA.sin, t("cmapa.ley.sin"), "1px solid #9ab"],
    ["transparent", t("v.leyenda.fueraAgricola"), "1px dashed #8a8a8a"],
  ];
  return (
    <>
      <div className="meta">{t("cmapa.ley.meta")}</div>
      <div className="ley-cultivo-cab"><IconoCultivo cultivo={el.cultivo} /><span>{t("cmapa.ley.etapa", { etapa: t(`cultivo.etapa.${el.etapa}`) })}</span></div>
      <div className="items">{items.map(([c, txt, borde]) => <span key={txt}><i style={{ background: c, border: borde }} />{txt}</span>)}</div>
      <div className="nota" style={{ marginTop: 6 }}>{t("cmapa.ley.nota", { fuente: riesgoCultivo(0, el.cultivo, el.etapa).fuente.nombre })}</div>
    </>
  );
}
