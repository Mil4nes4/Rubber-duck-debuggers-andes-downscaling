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

/* ---- Íconos de línea para la interfaz (mismo trazo que los del riel: 24 × 24, currentColor, 1,5) ---- */
const UI = {
  termometro: <><path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z" /><path d="M12 9v7.5" /></>,
  reloj: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  altura: <><path d="M3 20l6-11 4 6 2.5-3.5L21 20z" /><path d="M19 3v5M17.5 4.5L19 3l1.5 1.5" /></>,
  area: <><rect x="3.5" y="3.5" width="17" height="17" rx="1" /><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17" /></>,
  pueblos: <><path d="M3 20v-8.5l5-4 5 4V20" /><path d="M13 20v-5.5l4-3 4 3V20" /><path d="M2 20h20M7 20v-4h2v4" /></>,
  copo: <><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M9.6 4.6L12 6l2.4-1.4M9.6 19.4L12 18l2.4 1.4" /></>,
  frio: <><rect x="3.5" y="3.5" width="17" height="17" rx="1" /><path d="M12 7.5v9M8.1 9.75l7.8 4.5M8.1 14.25l7.8-4.5" /></>,
  comparar: <><rect x="2.5" y="6" width="8.5" height="8.5" /><path d="M13.5 6h8v8.5h-8zM17.5 6v8.5M13.5 10.25h8" /><path d="M5 18.5h14M16.5 16.5l2.5 2-2.5 2" /></>,
  brote: <><path d="M12 21v-9" /><path d="M12 12c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z" /><path d="M12 14.5c0-3-2.5-5-6-5 0 3 2.5 5 6 5z" /><path d="M7 21h10" /></>,
  radio: <><rect x="3" y="9" width="18" height="11" rx="2" /><circle cx="8.5" cy="14.5" r="2.5" /><path d="M14 13h4M14 16h4M7 9l10-5" /></>,
  personas: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20c0-3.4 2.5-6 5.5-6s5.5 2.6 5.5 6" /><path d="M16 5.3a3 3 0 0 1 0 5.4M17.5 14.4c1.9.7 3 2.8 3 5.6" /></>,
  lista: <><path d="M10 6.5h10M10 12h10M10 17.5h10" /><path d="M3.5 6.5l1.5 1.5L7.5 5.5M3.5 12l1.5 1.5L7.5 11M3.5 17.5l1.5 1.5 2.5-2.5" /></>,
  copiar: <><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" /><path d="M15.5 8.5V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9.5a1 1 0 0 0 1 1h3.5" /></>,
  mensaje: <path d="M4.5 19.5l1.2-3.6A7.8 7.8 0 1 1 8.4 18.5z" />,
  altavoz: <><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" /></>,
  detener: <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />,
  pin: <><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.3" /></>,
  calendario: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /><path d="M12 12v6M9.4 13.5l5.2 3M9.4 16.5l5.2-3" /></>,
  gota: <path d="M12 3.5s6 6.3 6 10.8a6 6 0 0 1-12 0C6 9.8 12 3.5 12 3.5z" />,
  cubrir: <><path d="M3 13.5c3-5.5 15-5.5 18 0" /><path d="M12 20.5v-5M12 17.5c0-1.6 1.2-2.6 3-2.6M12 18.5c0-1.4-1-2.3-2.7-2.3" /><path d="M4 20.5h16" /></>,
  animales: <><circle cx="6.5" cy="10" r="1.8" /><circle cx="10" cy="6" r="1.8" /><circle cx="14.5" cy="6" r="1.8" /><circle cx="18" cy="10" r="1.8" /><path d="M12.2 11.5c-3 0-5.4 3.6-5.4 6 0 1.6 1.6 2.2 3 1.6 1.2-.5 1.7-.5 2.9 0 1.4.6 3 0 3-1.6 0-2.4-2.4-6-3.5-6z" /></>,
  cosechar: <><path d="M4 10.5h16l-2 9.5H6z" /><path d="M8 10.5l4-6 4 6M9.5 14v3M12 14v3M14.5 14v3" /></>,
  volver: <path d="M19 12H5.5M11 6l-6 6 6 6" />,
  encuadre: <><path d="M3 7.5V4.5A1.5 1.5 0 0 1 4.5 3h3M16.5 3h3A1.5 1.5 0 0 1 21 4.5v3M21 16.5v3a1.5 1.5 0 0 1-1.5 1.5h-3M7.5 21h-3A1.5 1.5 0 0 1 3 19.5v-3" /><path d="M8.5 8.2 12 6.8l3.5 1.4v7.6L12 17.2l-3.5-1.4z" /></>,
  bien: <><circle cx="12" cy="12" r="8.5" /><path d="M8 12.3l2.8 2.7L16.2 9.5" /></>,
  viento: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h9" />,
  sensacion: <path d="M6 4v9a4 4 0 1 0 4 0V4a2 2 0 0 0-4 0zM8 10v7m6-11h7m-7 5h5m-5 5h7" />,
  cuidado: <path d="M12 3 2.5 20h19L12 3zm0 6v5m0 3v.5" />,
  peligro: <><path d="m8 3 8 0 5 5v8l-5 5H8l-5-5V8zM12 7v6m0 3v.5" /></>,
  distancia: <path d="M3 16h18V8H3zm4-8v4m5-4v3m5-3v4" />,
  marcha: <><circle cx="14" cy="4" r="2" /><path d="m4 12 4-4h5l3 4h4M13 8l-2 7 5 5m-5-5-4 5H3" /></>,
  linterna: <path d="M9 21v-9L6 8V5h12v3l-3 4v9zm-3-13h12m-7 7h2M9 2l-2-1m8 1 2-1" />,
  guantes: <path d="M8 21v-4L4 12a1.5 1.5 0 0 1 2-2l2 2V5a1.5 1.5 0 0 1 3 0v4-5a1.5 1.5 0 0 1 3 0v5-3a1.5 1.5 0 0 1 3 0v4-1a1.5 1.5 0 0 1 3 0v4l-4 4v4zM8 18h8" />,
  mochila: <><path d="M5 20V10a7 7 0 0 1 14 0v10z" /><rect x="8" y="12" width="8" height="5" rx="1" /></>,
  luna: <path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z" />,
} satisfies Record<string, JSX.Element>;

export type NombreIcono = keyof typeof UI;

/** Ícono de línea decorativo (aria-hidden): toma el color del texto y mide 1,15 em (clase .ico). */
export function Ico({ n, className }: { n: NombreIcono; className?: string }) {
  return <svg className={`ico${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{UI[n]}</svg>;
}
