/* Ilustraciones propias de los cultivos (SVG en línea, sin imágenes externas ni librerías).
   Estilo plano con contorno fino, colores suaves, cuadro de 32 × 32. Se exportan como texto
   (para las etiquetas HTML del mapa, que viven fuera de React) y como componente. */
import type { Cultivo } from "../datos/cultivos";

const TINTA = "#4a4236";
const HOJA = "#9fcf86", HOJA_O = "#6fae5c";

/** Contenido interior de cada ilustración (cuadro 0 0 32 32). */
export const DIBUJOS_CULTIVOS: Record<Cultivo, string> = {
  // tubérculo ovalado con ojos y un brote
  papa: `<path d="M19.5 9.5c.2-2.6 1.9-4.6 4.8-5-.1 2.8-1.9 4.7-4.8 5z" fill="${HOJA}"/><path d="M19.5 9.5l-.6 2.2" fill="none"/>`
    + `<path d="M6.2 20.6c-1.4-4.6 1.9-8.6 7.6-9.6 6-1 11.4.8 12 5.2.6 4.3-3.3 8.5-9.6 9.2-5.2.6-8.8-1.2-10-4.8z" fill="#dcb97f"/>`
    + `<g fill="#9a7444" stroke="none"><circle cx="11" cy="17" r="1"/><circle cx="16.5" cy="20.5" r="1"/><circle cx="21.5" cy="16" r="1"/><circle cx="12.5" cy="22.4" r=".8"/></g>`,
  // mazorca con granos y hojas que la envuelven
  maiz: `<path d="M16 3.5c3.2 0 5 5.2 5 12.3S19.2 28 16 28s-5-5-5-12.2S12.8 3.5 16 3.5z" fill="#f3d36c"/>`
    + `<g fill="none" stroke="#c9a23c" stroke-width=".9"><path d="M11.6 10h8.8M11.1 14h9.8M11.1 18h9.8M11.6 22h8.8M13.4 4.8v21.6M16 3.5V28M18.6 4.8v21.6"/></g>`
    + `<path d="M16 28.5c-5.6-1.4-8.8-6.4-9.4-13.6 3.3 2.6 5.6 7.3 6.6 13.2z" fill="${HOJA}"/><path d="M16 28.5c5.6-1.4 8.8-6.4 9.4-13.6-3.3 2.6-5.6 7.3-6.6 13.2z" fill="${HOJA}"/>`,
  // vaina ancha abierta con tres habas
  haba: `<path d="M4.5 23.5C6 13.5 15.5 6 27.5 6.5c-.8 10.5-10.8 18.6-23 17z" fill="${HOJA}"/>`
    + `<path d="M7 21.5c2.5-7.5 10-12.8 18.3-13.2" fill="none" stroke="${HOJA_O}"/>`
    + `<g fill="#d9edc0"><ellipse cx="10.5" cy="18.6" rx="2.8" ry="2.1" transform="rotate(-35 10.5 18.6)"/><ellipse cx="15.6" cy="14.4" rx="2.8" ry="2.1" transform="rotate(-35 15.6 14.4)"/><ellipse cx="20.7" cy="10.9" rx="2.8" ry="2.1" transform="rotate(-30 20.7 10.9)"/></g>`,
  // vaina abierta con arvejas redondas y un zarcillo
  arveja: `<path d="M3.5 15.5c4.5 8 20.5 8 25 0-5.2 3.6-19.8 3.6-25 0z" fill="${HOJA_O}"/>`
    + `<g fill="#bfe39a"><circle cx="9" cy="16.6" r="2.4"/><circle cx="13.7" cy="17.4" r="2.4"/><circle cx="18.3" cy="17.4" r="2.4"/><circle cx="23" cy="16.6" r="2.4"/></g>`
    + `<path d="M24 12c1.5-3 4.5-3 4.5-.5S26 13.5 26 11.5" fill="none" stroke="${HOJA_O}"/><path d="M16 13c0-3 2-6 6-7-1 3-3 5.5-6 7z" fill="${HOJA}"/>`,
  // panoja de granos en racimo sobre un tallo con hojas
  quinua: `<path d="M16 29V14" fill="none" stroke="${HOJA_O}" stroke-width="1.6"/>`
    + `<path d="M16 22c-3.2-.2-5.6-2-6.4-5 3.1-.1 5.4 1.8 6.4 5zM16 19.5c3.2-.2 5.6-2 6.4-5-3.1-.1-5.4 1.8-6.4 5z" fill="${HOJA}"/>`
    + `<g fill="#e7a06a"><circle cx="16" cy="4.5" r="2"/><circle cx="13.6" cy="7" r="2"/><circle cx="18.4" cy="7" r="2"/><circle cx="16" cy="8.6" r="2"/><circle cx="12.8" cy="10.4" r="2"/><circle cx="19.2" cy="10.4" r="2"/><circle cx="16" cy="12.4" r="2"/></g>`,
  // espiga corta y llena, con barbas cortas
  trigo: `<path d="M16 29V7" fill="none" stroke="#b8923a" stroke-width="1.4"/>`
    + `<g fill="#ecc767"><ellipse cx="13.3" cy="9" rx="2" ry="3" transform="rotate(-25 13.3 9)"/><ellipse cx="18.7" cy="9" rx="2" ry="3" transform="rotate(25 18.7 9)"/><ellipse cx="13.3" cy="13.4" rx="2" ry="3" transform="rotate(-25 13.3 13.4)"/><ellipse cx="18.7" cy="13.4" rx="2" ry="3" transform="rotate(25 18.7 13.4)"/><ellipse cx="13.3" cy="17.8" rx="2" ry="3" transform="rotate(-25 13.3 17.8)"/><ellipse cx="18.7" cy="17.8" rx="2" ry="3" transform="rotate(25 18.7 17.8)"/><ellipse cx="16" cy="5.4" rx="1.8" ry="2.8"/></g>`
    + `<path d="M16 2.6V1M12 6.5l-1.5-2M20 6.5l1.5-2" fill="none" stroke="#b8923a" stroke-width=".9"/>`,
  // espiga delgada con barbas largas
  cebada: `<path d="M16 29.5c0-7 .6-13 1.4-19" fill="none" stroke="#b39c52" stroke-width="1.4"/>`
    + `<path d="M13.6 9.5L6 2M13.8 13.5L5.5 7.5M14 17.5L6.5 13M18.6 8.8L24 1.5M18.4 12.8L26 6.5M18.2 16.8L25.5 12" fill="none" stroke="#c2ab62" stroke-width=".9"/>`
    + `<g fill="#e8d69a"><ellipse cx="15.2" cy="10" rx="1.6" ry="2.4" transform="rotate(-20 15.2 10)"/><ellipse cx="18.4" cy="9.4" rx="1.6" ry="2.4" transform="rotate(20 18.4 9.4)"/><ellipse cx="15.3" cy="14" rx="1.6" ry="2.4" transform="rotate(-20 15.3 14)"/><ellipse cx="18.3" cy="13.4" rx="1.6" ry="2.4" transform="rotate(20 18.3 13.4)"/><ellipse cx="15.4" cy="18" rx="1.6" ry="2.4" transform="rotate(-20 15.4 18)"/><ellipse cx="18.2" cy="17.4" rx="1.6" ry="2.4" transform="rotate(20 18.2 17.4)"/></g>`,
  // tubérculos redondos amarillos con pintas rosadas
  olluco: `<circle cx="11.5" cy="19" r="6.5" fill="#f2d65e"/><circle cx="21.5" cy="15" r="5.2" fill="#f5df7c"/><circle cx="20.5" cy="24.5" r="3.6" fill="#f2d65e"/>`
    + `<g fill="#e27fa4" stroke="none"><circle cx="9.5" cy="17" r=".9"/><circle cx="13" cy="21.5" r=".9"/><circle cx="14" cy="16.6" r=".7"/><circle cx="20" cy="13.4" r=".8"/><circle cx="23.2" cy="16.6" r=".8"/><circle cx="20.6" cy="24.6" r=".7"/></g>`
    + `<path d="M21.5 9.8c.5-2.3 2.2-3.7 4.4-3.8-.4 2.2-2 3.6-4.4 3.8z" fill="${HOJA}"/>`,
  // tubérculos alargados, con anillos, rosado anaranjado
  oca: `<path d="M5.5 22.5c-1.4-2.4.3-5.4 3.8-7.2l7.6-4c3.3-1.7 6.4-1.3 7.3.7.9 2-.9 4.4-4.2 6.2l-7.6 4c-3.4 1.8-5.9 2.6-6.9.3z" fill="#f09a86"/>`
    + `<path d="M9.4 16.3l1.8 3.4M13 14.3l1.8 3.5M16.6 12.4l1.8 3.5M20.2 11l1.4 3" fill="none" stroke="#c96a5a" stroke-width=".9"/>`
    + `<path d="M15 27c-.8-1.6.4-3.4 2.6-4.4l5-2.2c2.2-1 4.1-.6 4.6.6.5 1.3-.7 2.8-2.9 3.8l-5 2.2c-2.2 1-3.7 1.4-4.3 0z" fill="#f6b39f"/>`
    + `<path d="M24 9.6c.4-2.4 2-4 4.3-4.4-.2 2.4-1.8 4-4.3 4.4z" fill="${HOJA}"/>`,
  // espiga de flores azul lila y hoja palmeada
  tarwi: `<path d="M17 29.5V8" fill="none" stroke="${HOJA_O}" stroke-width="1.5"/>`
    + `<g fill="#9aa6e6"><ellipse cx="14.6" cy="8.4" rx="2.2" ry="1.6"/><ellipse cx="19.4" cy="8.4" rx="2.2" ry="1.6"/><ellipse cx="14.4" cy="12" rx="2.4" ry="1.7"/><ellipse cx="19.6" cy="12" rx="2.4" ry="1.7"/><ellipse cx="14.2" cy="15.6" rx="2.5" ry="1.8"/><ellipse cx="19.8" cy="15.6" rx="2.5" ry="1.8"/></g>`
    + `<g fill="#f3f1fb"><ellipse cx="17" cy="4.6" rx="1.7" ry="1.9"/></g>`
    + `<g fill="${HOJA}"><path d="M17 23l-6.5-3.2c.2 1.9 3 3.4 6.5 3.2zM17 23l-7.2.6c1 1.6 4.2 1.6 7.2-.6zM17 23l-5 4.4c1.8.6 4.3-1.3 5-4.4z"/></g>`,
};

/** Ícono de «Ninguno»: el copo de la capa normal de heladas. */
const DIBUJO_NINGUNO = `<circle cx="16" cy="16" r="12" fill="#e4eef8"/><path d="M16 7v18M8.2 11.5l15.6 9M8.2 20.5l15.6-9M13.6 8.6L16 10.6l2.4-2M13.6 23.4l2.4-2 2.4 2" fill="none" stroke="#3d73d4" stroke-width="1.4"/>`;

const ATRIB = `viewBox="0 0 32 32" aria-hidden="true" focusable="false" stroke="${TINTA}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"`;

/** SVG completo de un cultivo como texto (etiquetas HTML del mapa). */
export function svgCultivo(cultivo: Cultivo, clase = "ic-cultivo"): string {
  return `<svg class="${clase}" ${ATRIB}>${DIBUJOS_CULTIVOS[cultivo]}</svg>`;
}

const PROPS = {
  viewBox: "0 0 32 32", "aria-hidden": true, focusable: false, stroke: TINTA, strokeWidth: 1.1, strokeLinejoin: "round", strokeLinecap: "round",
} as const;

/** Ilustración de un cultivo (decorativa: el nombre va siempre en texto al lado). */
export function IconoCultivo({ cultivo, className = "ic-cultivo" }: { cultivo: Cultivo; className?: string }) {
  return <svg className={className} {...PROPS} dangerouslySetInnerHTML={{ __html: DIBUJOS_CULTIVOS[cultivo] }} />;
}

/** Ícono de «Ninguno» (mapa normal de heladas). */
export function IconoSinCultivo({ className = "ic-cultivo" }: { className?: string }) {
  return <svg className={className} {...PROPS} dangerouslySetInnerHTML={{ __html: DIBUJO_NINGUNO }} />;
}
