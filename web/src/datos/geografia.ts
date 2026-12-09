import { RUTAS } from "./rutas";

type Coordenada = readonly [lat: number, lon: number];

// Trazado aproximado de la PE-3N. Clasificador MTC:
// https://portal.mtc.gob.pe/transportes/caminos/documentos/D.S.%20N%C2%B0%20012-2013-MTC%20%28Clasificador%20de%20Rutas%29.pdf#page=8
// Conococha–Huaraz reutiliza rutas.ts. Huaraz–Caraz, vía Carhuaz y Yungay:
// OpenStreetMap (ODbL), geometría simplificada de https://routing.openstreetmap.de/.
export const CARRETERA_CALLEJON: readonly Coordenada[] = [
  ...RUTAS.find((ruta) => ruta.id === "conococha")!.vias.flat().reverse(),
  [-9.52996, -77.52927], [-9.46141, -77.53893], [-9.44464, -77.55014],
  [-9.42986, -77.54972], [-9.39200, -77.58398], [-9.30879, -77.60894],
  [-9.28092, -77.64593], [-9.26993, -77.65728], [-9.27235, -77.67169],
  [-9.26679, -77.68004], [-9.24541, -77.67735], [-9.20762, -77.69167],
  [-9.19402, -77.71326], [-9.17914, -77.71823], [-9.14919, -77.74439],
  [-9.13894, -77.74290], [-9.13032, -77.75759], [-9.09434, -77.77070],
  [-9.07462, -77.78651], [-9.06436, -77.78846], [-9.04444, -77.80795],
];

// Río Santa, trazado aproximado por el fondo del valle entre puntos de paso.
// ANA, cuadro 5 (WGS84/UTM 18 sur: confluencia del Yanayacu, Ticapampa,
// Huaraz, Monterrey, Marcará y Balbas):
// https://sinia.minam.gob.pe/sites/default/files/siar-ancash/archivos/public/docs/monitoreo_cuenca_del_rio_santa_2015.pdf#page=10
// Cabecera: https://es.wikipedia.org/wiki/Laguna_Conococha y https://www.geonames.org/3929301/rio-santa.html
// Extremo norte: referencia del Cañón del Pato en la ruta «huallanca» de rutas.ts.
// Puntos intermedios ajustados al valle con el DEM local y simplificados.
export const RIO_SANTA: readonly Coordenada[] = [
  [-10.12778, -77.28333], [-10.11079, -77.28346], [-10.08947, -77.29324],
  [-10.06667, -77.31667], [-10.00205, -77.33236], [-9.98073, -77.34458],
  [-9.95515, -77.37881], [-9.93169, -77.39593], [-9.91250, -77.40571],
  [-9.90000, -77.40100], [-9.89545, -77.41060], [-9.84428, -77.41060],
  [-9.80164, -77.43505], [-9.77573, -77.43622], [-9.75739, -77.44209],
  [-9.74724, -77.44501], [-9.72400, -77.45200], [-9.71209, -77.45950],
  [-9.69503, -77.45950], [-9.67585, -77.47906], [-9.64600, -77.48639],
  [-9.61615, -77.50840], [-9.59909, -77.51084], [-9.56498, -77.54018],
  [-9.54153, -77.53285], [-9.52739, -77.53587], [-9.48215, -77.53790],
  [-9.46264, -77.53774], [-9.44558, -77.54996], [-9.42426, -77.55241],
  [-9.41360, -77.57197], [-9.40721, -77.56952], [-9.39228, -77.58175],
  [-9.35177, -77.59153], [-9.33130, -77.60321], [-9.32406, -77.61109],
  [-9.31126, -77.60864], [-9.27900, -77.65900], [-9.26649, -77.68444],
  [-9.24304, -77.68199], [-9.21319, -77.69177], [-9.15775, -77.75534],
  [-9.14000, -77.75800], [-9.07887, -77.78468], [-9.05115, -77.82136],
  [-9.04400, -77.82100], [-9.04049, -77.83358], [-9.02983, -77.83847],
  [-9.01704, -77.83603], [-9.00425, -77.82136], [-8.99359, -77.82136],
  [-8.97866, -77.84092], [-8.95521, -77.83358], [-8.92536, -77.84825],
  [-8.89978, -77.84581], [-8.87702, -77.82704], [-8.87206, -77.83114],
  [-8.86206, -77.82700],
];

// Prioridad de los rótulos de cumbre, con distancia máxima de cámara.
export const NEVADOS = [
  // https://es.wikipedia.org/wiki/Huascarán (altitud) y
  // https://www.evolutiontreksperu.com/huascaran-peru-guide-history-hiking-facts-maps-and-tours/ (cumbre sur)
  { clave: "plano.huascaran", lat: -9.12167, lon: -77.60417, altura: 6757, distancia: 30 },
  // https://es.wikipedia.org/wiki/Alpamayo
  { clave: "plano.alpamayo", lat: -8.87917, lon: -77.65333, altura: 5947, distancia: 30 },
  // https://www.openstreetmap.org/node/4216261592 (coordenadas) y https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=564
  { clave: "plano.pastoruri", lat: -9.93001, lon: -77.18931, altura: 5240, distancia: 30 },
  // https://www.andeshandbook.org/details/hill/577 (cumbre norte)
  { clave: "plano.huandoy", lat: -9.02764, lon: -77.66339, altura: 6395, distancia: 13 },
  // https://en.wikipedia.org/wiki/Nevado_Copa
  { clave: "plano.copa", lat: -9.27019, lon: -77.48090, altura: 6188, distancia: 11 },
  // https://es.wikipedia.org/wiki/Chinchey
  { clave: "plano.chinchey", lat: -9.38244, lon: -77.33000, altura: 6310, distancia: 15 },
  // https://es.wikipedia.org/wiki/Hualcán
  { clave: "plano.hualcan", lat: -9.20306, lon: -77.51810, altura: 6125, distancia: 7 },
] as const;
