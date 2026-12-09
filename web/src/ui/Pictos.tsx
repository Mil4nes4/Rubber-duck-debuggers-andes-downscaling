import type { JSX } from "react";

/* Pictogramas grandes y de acción: 24 × 24, trazo currentColor 1,5 (mismo estilo que ui/Iconos.tsx).
   Son decorativos (aria-hidden): el sentido siempre va en un texto junto a cada uno. */
export type NombrePicto = "regadera" | "manta" | "oveja" | "hoz" | "chompa" | "sol" | "amanecer" | "luna"
  | "helada" | "plantaSol" | "termometro" | "viento" | "pistaHielo" | "camino" | "campana" | "carro" | "cadena" | "altavoz";

const RUTAS: Record<NombrePicto, JSX.Element> = {
  regadera: <><path d="M3.5 11h12v6.5a3.5 3.5 0 0 1-3.5 3.5H7a3.5 3.5 0 0 1-3.5-3.5z" /><path d="M5.5 11V8a3.5 3.5 0 0 1 7 0v3" /><path d="M15.5 13l4.5-5.5 1.5 1.2-4.5 5.8" /><path d="M7 22.5h.01M11 22.5h.01M15 22.5h.01" /></>,
  manta: <><path d="M3 14c2.5-5 15.5-5 18 0v6.5H3z" /><path d="M8 13v7.5M12 11.7v8.8M16 13v7.5" /><path d="M1.5 20.5h21" /></>,
  oveja: <><path d="M6 16.5a3.5 3.5 0 0 1 .4-6.9 4.8 4.8 0 0 1 8.9-.9 3.4 3.4 0 0 1 2.2 6.6 2.7 2.7 0 0 1-1 .2H6.5z" /><circle cx="18.5" cy="11" r="1.8" /><path d="M8.5 17v4M14.5 17v4" /></>,
  hoz: <><path d="M4 20.5l8-8" /><path d="M12 12.5c.5-4.5 3.5-7.5 8.5-8.5-.8 3.8-3 6.2-6.5 7.2" /></>,
  chompa: <><path d="M8.5 3.5L4 6l1.5 4.5 2.5-1v11h10v-11l2.5 1L20 6l-4.5-2.5c-.7 1.6-2.2 2.6-3.5 2.6S9.2 5.1 8.5 3.5z" /><path d="M12 6.1v14.4" /></>,
  sol: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>,
  amanecer: <><path d="M6 17a6 6 0 0 1 12 0" /><path d="M2 17h20M12 4.5v3M5.5 9.8l2 1.6M18.5 9.8l-2 1.6M2.5 14.5h2M19.5 14.5h2" /></>,
  luna: <><path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z" /><path d="M18 3v3M16.5 4.5h3" /></>,
  helada: <><path d="M7 2.5v8M3.5 4.5l7 4M3.5 8.5l7-4" /><path d="M16 22v-8M16 16c0-2.5-1.8-3.8-4.5-3.8 0 2.5 1.8 3.8 4.5 3.8zM16 14c0-2.5 1.8-4 4.5-4 0 2.5-1.8 4-4.5 4z" /><path d="M10.5 22h11" /></>,
  plantaSol: <><circle cx="6" cy="6" r="2.5" /><path d="M6 1v1M1 6h1M2.5 2.5l.7.7M9.5 2.5l-.7.7" /><path d="M16 22v-8M16 16c0-2.5-1.8-3.8-4.5-3.8 0 2.5 1.8 3.8 4.5 3.8zM16 14c0-2.5 1.8-4 4.5-4 0 2.5-1.8 4-4.5 4z" /><path d="M10.5 22h11" /></>,
  termometro: <><path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z" /><path d="M12 9v7.5" /></>,
  viento: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h9" />,
  pistaHielo: <><path d="M5 22L9.5 8.5h5L19 22" /><path d="M12 11v2M12 15.5v2.5" /><path d="M19 1.5v5M16.8 3l4.4 2.5M16.8 5.5l4.4-2.5" /></>,
  camino: <><path d="M5 22L9.5 8.5h5L19 22" /><path d="M12 11v2M12 15.5v2.5" /><path d="M16.5 4.5l2 2 3.5-3.5" /></>,
  campana: <><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l2 2H4z" /><path d="M10 20.5a2 2 0 0 0 4 0M12 3v2" /></>,
  carro: <><path d="M3 16.5v-3.5l2.5-4.5h13L21 13v3.5z" /><path d="M3 13h18" /><circle cx="7.5" cy="17.5" r="2" /><circle cx="16.5" cy="17.5" r="2" /></>,
  cadena: <><path d="M9.5 15.5l-1.2 1.2a2.8 2.8 0 0 1-4-4l3-3a2.8 2.8 0 0 1 4 0" /><path d="M14.5 8.5l1.2-1.2a2.8 2.8 0 0 1 4 4l-3 3a2.8 2.8 0 0 1-4 0" /></>,
  altavoz: <><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" /></>,
};

/** Pictograma grande (tam en px). Decorativo: el sentido va en el texto vecino. */
export function Picto({ n, tam = 44, className }: { n: NombrePicto; tam?: number; className?: string }) {
  return <svg className={`picto${className ? ` ${className}` : ""}`} width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{RUTAS[n]}</svg>;
}

/** Hora con dibujo: luna de 18 h a 5 h, sol naciendo de 5 h a 8 h, sol el resto del día. `hl` = hora local (0–23). */
export function PictoHora({ hl, tam = 18 }: { hl: number; tam?: number }) {
  const n: NombrePicto = hl >= 18 || hl < 5 ? "luna" : hl < 8 ? "amanecer" : "sol";
  return <Picto n={n} tam={tam} className="pic-hora" />;
}

/** Pictograma de cada acción de «Qué hacer» (clave del texto de la acción). */
export const PICTO_ACCION: Partial<Record<string, NombrePicto>> = {
  "acc.riegue": "regadera", "acc.cubra": "manta", "acc.cubra.anochecer": "manta", "acc.animales": "oveja", "acc.coseche": "hoz",
};
