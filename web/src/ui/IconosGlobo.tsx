/* Íconos de línea de los globos del mapa (mismo trazo que ui/Iconos.tsx: 24 × 24, sin relleno).
   El copo de nieve también se usa como texto HTML en escena.ts (marcador del cuadrito más frío). */
import type { JSX } from "react";

/** Copo de nieve: los tres ejes del ícono de «Mi chacra» con sus ramitas. */
const COPO = "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M17.4 5.4l-.2 3.6 3.2 1.6M6.6 18.6l.2-3.6-3.2-1.6M3.6 10.6l3.2-1.6-.2-3.6M20.4 13.4l-3.2 1.6.2 3.6";

const RUTAS = {
  copo: <path d={COPO} />,
  // helada negra: hoja que se oscurece sin escarcha visible
  hoja: <><path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" /><path d="M5 19l8-8" /></>,
  altura: <><path d="M2 20l7-12 4 6 3-4 6 10z" /><path d="M7.5 10.5l1.5 1 1.5-1" /></>,
  reloj: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  termometro: <><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z" /><path d="M12 10v7" /></>,
  cerrar: <path d="M6 6l12 12M18 6L6 18" />,
  detalle: <><path d="M4 5h16M4 10h16M4 15h10" /><path d="M17 15l3 3-3 3" /></>,
  ficha: <><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
} satisfies Record<string, JSX.Element>;

export type NombreIconoGlobo = keyof typeof RUTAS;

export function IconoGlobo({ n, tam = 16 }: { n: NombreIconoGlobo; tam?: number }) {
  return (
    <svg className="ico-globo" width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {RUTAS[n]}
    </svg>
  );
}

/** El copo como HTML, para las marcas del mapa que arma escena.ts fuera de React. */
export const COPO_HTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${COPO}"/></svg>`;
