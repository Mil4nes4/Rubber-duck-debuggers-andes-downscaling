type EtapaDocumentada = "germinacion" | "emergencia" | "hojas" | "floracion" | "grano" | "tuberculos" | "vainas";
export type EtapaCultivo = EtapaDocumentada | "desconocida" | "madurez";

export const FUENTES_CULTIVOS = {
  fao: { nombre: "FAO (2005), tabla 4.5", url: "https://www.fao.org/4/y7223e/y7223e0a.htm" },
  senamhi: { nombre: "SENAMHI–FAO (2010), tabla 2.2", url: "https://idesep.senamhi.gob.pe/portalidesep/files/tematica/atlas/helada/atlasheladas.pdf#page=10" },
  haba: { nombre: "Alharbi et al. (2021), §3.1", url: "https://doi.org/10.3390/plants10091925" },
  quinua: { nombre: "Jacobsen et al. (2005), tablas 2–3", url: "https://www.sciencedirect.com/science/article/pii/S1161030104000176" },
  tarwi: { nombre: "Simioniuc et al. (2021), §3.1", url: "https://doi.org/10.3390/agriculture11020155" },
  olluco: { nombre: "INIA (2023), manual de olluco", url: "https://repositorio.inia.gob.pe/items/b99eb513-db7a-4a14-babf-10ad6d787177" },
  oca: { nombre: "FAO EcoCrop, ficha de oca", url: "https://ecocrop.apps.fao.org/ecocrop/srv/en/cropView?id=2371" },
};

type Fuente = keyof typeof FUENTES_CULTIVOS;
interface FichaCultivo {
  fuente: Fuente;
  umbrales: Partial<Record<EtapaDocumentada, number | null>>;
}

// Cortes orientativos. Ver UMBRALES.md para la medición y los límites de cada fuente.
export const CULTIVOS = {
  papa: { fuente: "fao", umbrales: { germinacion: -2, floracion: -1, tuberculos: -1 } },
  maiz: { fuente: "senamhi", umbrales: { germinacion: 2, floracion: 2, grano: 1 } },
  haba: { fuente: "haba", umbrales: { emergencia: null, floracion: null, vainas: -3.9 } },
  olluco: { fuente: "olluco", umbrales: { emergencia: null, floracion: null, tuberculos: null } },
  arveja: { fuente: "fao", umbrales: { germinacion: -7, floracion: -2, vainas: -3 } },
  quinua: { fuente: "quinua", umbrales: { hojas: -2, floracion: -2 } },
  trigo: { fuente: "senamhi", umbrales: { germinacion: -5, floracion: 2, grano: 0 } },
  cebada: { fuente: "fao", umbrales: { germinacion: -7, floracion: -1, grano: -2 } },
  oca: { fuente: "oca", umbrales: { emergencia: null, floracion: null, tuberculos: null } },
  tarwi: { fuente: "tarwi", umbrales: { emergencia: -8, hojas: -6, floracion: null, grano: null } },
} satisfies Record<string, FichaCultivo>;

export type Cultivo = keyof typeof CULTIVOS;

export function etapasCultivo(cultivo: Cultivo): EtapaDocumentada[] {
  return Object.keys(CULTIVOS[cultivo].umbrales) as EtapaDocumentada[];
}

export function riesgoCultivo(minima: number, cultivo: Cultivo, etapa: EtapaCultivo = "desconocida") {
  const { umbrales, fuente }: FichaCultivo = CULTIVOS[cultivo];
  const valores = Object.values(umbrales).filter((valor) => typeof valor === "number");
  const umbral = etapa === "desconocida"
    ? (valores.length ? Math.max(...valores) : undefined)
    : etapa === "madurez" ? undefined : umbrales[etapa] ?? undefined;
  const fuenteUsada = FUENTES_CULTIVOS[fuente];
  return {
    umbral,
    fuente: fuenteUsada,
    riesgo: umbral === undefined || !Number.isFinite(minima) ? null : minima <= umbral,
  };
}
