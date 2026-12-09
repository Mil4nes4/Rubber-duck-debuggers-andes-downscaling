import type { JSX } from "react";

/* Íconos de línea de «Voy a subir» (24 x 24, trazo del color del texto), del mismo estilo que ui/Iconos.tsx. */
export type IconoSubir = "salida" | "mitad" | "destino" | "regreso" | "noche" | "frio" | "viento" | "alerta" | "ok" | "mochila" | "mensaje" | "altura" | "lluvia" | "comparar";

const RUTAS: Record<IconoSubir, JSX.Element> = {
  salida: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  mitad: <><path d="M4 20c3-1 4-5 8-8s6-6 8-8" /><circle cx="12" cy="12" r="2" /></>,
  destino: <><path d="M6 21V4" /><path d="M6 4h11l-2.5 4L17 12H6" /></>,
  regreso: <><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 010 12h-3" /></>,
  noche: <path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" />,
  frio: <><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5" /></>,
  viento: <><path d="M3 8h11a3 3 0 10-3-3" /><path d="M3 12h16a3 3 0 11-3 3" /><path d="M3 16h7" /></>,
  alerta: <><path d="M12 3L2 20h20z" /><path d="M12 10v4M12 17v.5" /></>,
  ok: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.5 2.5L16 9.5" /></>,
  mochila: <><path d="M6 9a6 6 0 0112 0v11H6z" /><path d="M9 3.5h6M9 14h6M9 20v-6M15 20v-6" /></>,
  mensaje: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  altura: <><path d="M2 20l7-12 4 6 3-4 6 10z" /><path d="M16 4v4M14.5 5.5L16 4l1.5 1.5" /></>,
  lluvia: <><path d="M7 15a4 4 0 01-.5-8A5.5 5.5 0 0117 8a3.5 3.5 0 010 7z" /><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" /></>,
  comparar: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
};

export function IcoSub({ n, titulo }: { n: IconoSubir; titulo?: string }) {
  return (
    <svg className="ico-sub" viewBox="0 0 24 24" aria-hidden={titulo ? undefined : true} role={titulo ? "img" : undefined} aria-label={titulo}>
      {RUTAS[n]}
    </svg>
  );
}
