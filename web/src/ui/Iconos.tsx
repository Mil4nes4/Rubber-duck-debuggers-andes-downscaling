import type { JSX } from "react";
import type { Vista } from "../estado";
import { t, type Idioma } from "../i18n/textos";

const RUTAS: Record<Vista, JSX.Element> = {
  chacra: <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" />,
  subir: <><path d="M2 20l7-12 4 6 3-4 6 10z" /><path d="M7.5 10.5l1.5 1 1.5-1" /></>,
  viajar: <><path d="M5 21c0-6 6-5 6-10S6 6 9 3M19 21c0-5-5-6-4-11" /><circle cx="9" cy="3" r="1" /></>,
  distrito: <><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
  como: <><rect x="3" y="3" width="18" height="18" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" /></>,
};

export function Icono({ vista }: { vista: Vista }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{RUTAS[vista]}</svg>;
}

export const NOMBRES: Record<Vista, { t: string; sub: string; desc: string }> = {
  chacra: { t: "Mi chacra", sub: "heladas", desc: "Saber si hiela esta noche y qué hacer antes." },
  subir: { t: "Voy a subir", sub: "montaña", desc: "Frío, viento y la mejor ventana en la montaña." },
  viajar: { t: "Voy a viajar", sub: "carretera", desc: "Hielo en la carretera por Punta Olímpica." },
  distrito: { t: "Mi distrito", sub: "municipio", desc: "Qué sectores priorizar esta noche." },
  como: { t: "Cómo funciona", sub: "método", desc: "Del pronóstico global a 3 km, para curiosos y jurado." },
};

/** Nombre, subtítulo y descripción de una vista en un idioma (en español, los de NOMBRES). */
export function nombreVista(v: Vista, i: Idioma): { t: string; sub: string; desc: string } {
  return { t: t(`vista.${v}.t`, i), sub: t(`vista.${v}.sub`, i), desc: t(`vista.${v}.desc`, i) };
}
