import type { Entrada } from "./textos";

const meta = { certeza: "baja", fuente: "traducción nueva, sin revisar" } as const;

export const TEXTOS_PLANO = {
  "plano.norte": { es: "N", qu: "N", ...meta, nota: "Símbolo cartográfico de norte." },
  "plano.escala": { es: "{km} km", qu: "{km} km", ...meta },
  "plano.altura": { es: "{m} m", qu: "{m} m", ...meta },
  "plano.credito": { es: "© OpenStreetMap", qu: "© OpenStreetMap", ...meta },
  "plano.huascaran": { es: "Huascarán", qu: "Matarahu", ...meta },
  "plano.alpamayo": { es: "Alpamayo", qu: "Shuytu Rahu", ...meta },
  "plano.pastoruri": { es: "Pastoruri", qu: "Pastoruri", ...meta },
  "plano.huandoy": { es: "Huandoy", qu: "Tullparahu", ...meta },
  "plano.copa": { es: "Copa", qu: "Qupa", ...meta },
  "plano.chinchey": { es: "Chinchey", qu: "Ruri Chinchay", ...meta },
  "plano.hualcan": { es: "Hualcán", qu: "Hualcán", ...meta },
} as const satisfies Record<string, Entrada>;
