/** Lugares de referencia (coordenadas y altitudes públicas). La celda del modelo se calcula
 *  con la grilla al cargar (ver modelo.ts). */
export type TipoLugar = string;

export interface LugarBase {
  n: string;
  t: TipoLugar;
  alt: number;
  lat: number;
  lon: number;
}

export const LUGARES: LugarBase[] = [
  { n: "Huaraz", t: "capital_provincia", alt: 3052, lat: -9.533333, lon: -77.533333 },
  { n: "Marcará", t: "capital_distrito / zona_agricola", alt: 2767, lat: -9.322589, lon: -77.603908 },
  { n: "Carhuaz", t: "capital_provincia", alt: 2688, lat: -9.281389, lon: -77.646389 },
  { n: "Shilla", t: "capital_distrito", alt: 3036, lat: -9.231452, lon: -77.625237 },
  { n: "Mancos", t: "capital_distrito / zona_agricola", alt: 2542, lat: -9.190335, lon: -77.712321 },
  { n: "Yungay", t: "capital_provincia", alt: 2458, lat: -9.138889, lon: -77.744444 },
  { n: "Caraz", t: "capital_provincia", alt: 2256, lat: -9.048333, lon: -77.810833 },
  { n: "Recuay", t: "capital_provincia", alt: 3422, lat: -9.722222, lon: -77.455833 },
  { n: "Cátac", t: "capital_distrito", alt: 3579, lat: -9.80178, lon: -77.43111 },
  { n: "Aija", t: "capital_provincia", alt: 3147, lat: -9.766667, lon: -77.633333 },
  { n: "Chiquián", t: "capital_provincia", alt: 3374, lat: -10.151, lon: -77.156 },
  { n: "Huari", t: "capital_provincia", alt: 3149, lat: -9.347222, lon: -77.170833 },
  { n: "Chavín de Huántar", t: "atractivo_turistico", alt: 3180, lat: -9.592775, lon: -77.178453 },
  { n: "Chacas", t: "capital_distrito", alt: 3359, lat: -9.161944, lon: -77.366111 },
  { n: "Yanama", t: "capital_distrito", alt: 3389, lat: -9.020943, lon: -77.471023 },
  { n: "Piscobamba", t: "capital_provincia", alt: 3281, lat: -8.883333, lon: -77.35 },
  { n: "Laguna 69", t: "atractivo_turistico", alt: 4625, lat: -9.009722, lon: -77.612222 },
  { n: "Lagunas de Llanganuco", t: "atractivo_turistico", alt: 3850, lat: -9.0675, lon: -77.638056 },
  { n: "Laguna Churup", t: "atractivo_turistico", alt: 4450, lat: -9.485306, lon: -77.432863 },
  { n: "Laguna Querococha", t: "atractivo_turistico", alt: 3980, lat: -9.716111, lon: -77.324167 },
  { n: "Glaciar Pastoruri", t: "atractivo_turistico", alt: 4883, lat: -9.92, lon: -77.182222 },
  { n: "Túnel Punta Olímpica", t: "ruta_carretera", alt: 4735, lat: -9.13889, lon: -77.5083 },
  { n: "Refugio Ishinca", t: "refugio", alt: 4350, lat: -9.36763, lon: -77.4269 },
  { n: "Huascarán", t: "cumbre_andinismo", alt: 6768, lat: -9.116667, lon: -77.6 },
  { n: "Alpamayo (cumbre)", t: "cumbre_andinismo", alt: 5947, lat: -8.879167, lon: -77.653333 },
];
