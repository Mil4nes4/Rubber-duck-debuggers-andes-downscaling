/* Trazado APROXIMADO de las caminatas de un día de «Voy a subir»: punto de partida, puntos de paso y
 * destino (latitud, longitud). Sirven para dibujar la ruta sobre el mapa y para estimar la altura en el
 * camino; NO son un track de GPS ni sirven para orientarse en el terreno.
 *
 * Fuentes (consultadas el 8/12/2026, a revisar por el equipo):
 *  - Puntos de partida y destinos: OpenStreetMap (Nominatim): Cebollapampa (parada), Pitec (caserío),
 *    Collón (caserío), Laguna 69, Laguna Churup, Refugio Ishinca; estacionamiento de Pastoruri = área
 *    de estacionamiento de OSM más cercana al glaciar.
 *  - Puntos de paso: vértices tomados a mano de los senderos de OpenStreetMap (Overpass), simplificados.
 *  - Glaciar Pastoruri: sin sendero en OSM a la mano; el tramo estacionamiento → glaciar va en línea recta.
 *  - Alturas de partida: valores redondeados de guías de caminata (Cebollapampa 3 850–3 915 m) o
 *    estimados (Pitec, Collón, estacionamiento de Pastoruri). Son aproximadas.
 * Las celdas del modelo son de 3 km: un error de unos cientos de metros no cambia el pronóstico. */

export type LatLon = [number, number];

export interface RutaMontana {
  /** Nombre del destino (el mismo de DESTINOS y lugares.ts). */
  destino: string;
  /** Altura aproximada del punto de partida (m). */
  altInicio: number;
  /** Trazo de inicio a destino, ambos incluidos ([lat, lon]). */
  trazo: LatLon[];
}

export const RUTAS_MONTANA: Partial<Record<string, RutaMontana>> = {
  "Laguna 69": {
    destino: "Laguna 69",
    altInicio: 3900,
    // Cebollapampa → fondo del valle → zigzag → pampa alta → Laguna 69 (sendero OSM 363655821)
    trazo: [[-9.0468, -77.6095], [-9.0369, -77.6066], [-9.0299, -77.6039], [-9.0255, -77.5994], [-9.0221, -77.5993],
      [-9.0195, -77.6006], [-9.0147, -77.6025], [-9.0120, -77.6052], [-9.0136, -77.6074], [-9.0104, -77.6120]],
  },
  "Laguna Churup": {
    destino: "Laguna Churup",
    altInicio: 3850,
    // Pitec → «Camino Laguna Churup» (OSM 77161438, 505291230) → Laguna Churup
    trazo: [[-9.5064, -77.4412], [-9.4980, -77.4405], [-9.4955, -77.4405], [-9.4913, -77.4373], [-9.4897, -77.4357],
      [-9.4860, -77.4348], [-9.4855, -77.4318], [-9.4853, -77.4290]],
  },
  "Refugio Ishinca": {
    destino: "Refugio Ishinca",
    altInicio: 3350,
    // Collón → pista hacia el valle → sendero del valle de Ishinca (OSM 706191420) → refugio
    trazo: [[-9.3941, -77.5262], [-9.3822, -77.5209], [-9.3726, -77.5115], [-9.3715, -77.4993], [-9.3803, -77.4886],
      [-9.3810, -77.4777], [-9.3798, -77.4674], [-9.3778, -77.4514], [-9.3698, -77.4281], [-9.3676, -77.4269]],
  },
  "Glaciar Pastoruri": {
    destino: "Glaciar Pastoruri",
    altInicio: 4700,
    // estacionamiento (OSM) → glaciar, en línea recta (sin sendero de referencia)
    trazo: [[-9.8992, -77.1853], [-9.9096, -77.1838], [-9.9200, -77.1822]],
  },
};
