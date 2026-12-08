/* «Palabras que puede no conocer»: glosario del panel de ayuda. Solo datos, en frases
   completas, para pasarlas luego al catálogo de src/i18n/textos.ts. Los umbrales que se
   citan son los que usa la página (datos/modelo.ts, datos/consultas.ts); cuando son un
   criterio del equipo o una estimación, se dice.

   «otros» son nombres parecidos que también encuentra el buscador. «hablado» es la versión
   para la voz (sin cifras ni símbolos); si falta, se lee término, explicación y ejemplo. */
import { normalizar } from "../../datos/buscar";

export interface Termino {
  id: string;
  termino: string;
  otros?: string[];
  explicacion: string;
  ejemplo?: string;
  hablado?: string;
}

export const GLOSARIO: Termino[] = [
  {
    id: "pronostico", termino: "Pronóstico",
    explicacion: "Lo que se calcula que va a pasar con el frío, el viento y la humedad en las próximas horas. No es seguro: es una estimación.",
    ejemplo: "«Esta noche hiela en Recuay» es un pronóstico.",
  },
  {
    id: "modelo", termino: "Modelo",
    explicacion: "Un programa de computadora que aprendió, con simulaciones del tiempo hechas con mucho detalle, a calcular el tiempo quebrada por quebrada. Lo hizo el equipo de esta página.",
  },
  {
    id: "gfs", termino: "GFS",
    explicacion: "Un pronóstico mundial de los Estados Unidos que cubre todo el planeta y se publica gratis. Es lo que recibe el modelo de esta página para empezar (llega a través del servicio Open-Meteo).",
  },
  {
    id: "wrf", termino: "WRF",
    explicacion: "Un programa que simula el tiempo con mucho detalle, pero necesita computadoras grandes y mucho tiempo. El modelo de esta página aprendió de simulaciones hechas con WRF para no tener que correrlo cada vez.",
  },
  {
    id: "cuadro-27", termino: "Cuadro de 27 km", otros: ["27 km", "cuadricula gruesa"],
    explicacion: "El GFS ve la tierra en cuadros de unos 27 km de lado. En un solo cuadro entran juntos un pueblo del valle y un nevado cercano, con un mismo número para los dos.",
    hablado: "Cuadro de veintisiete kilómetros. El GFS ve la tierra en cuadros de unos veintisiete kilómetros de lado. En un solo cuadro entran juntos un pueblo del valle y un nevado cercano, con un mismo número para los dos.",
  },
  {
    id: "afinado", termino: "Afinado a 3 km (celda)", otros: ["3 km", "celda", "cuadrito"],
    explicacion: "La página parte cada cuadro grande en cuadritos, llamados celdas, de 3 km de lado, y calcula un número para cada uno según su altura y la forma del terreno. Así la quebrada y la cumbre tienen números distintos.",
    ejemplo: "Cada celda tiene una sola altura, la de su ladera en promedio. Para una cumbre o el fondo de una quebrada, la página corrige por la altura, como estimación.",
    hablado: "Afinado a tres kilómetros, o celda. La página parte cada cuadro grande en cuadritos, llamados celdas, de tres kilómetros de lado, y calcula un número para cada uno según su altura y la forma del terreno. Así la quebrada y la cumbre tienen números distintos. Cada celda tiene una sola altura, la de su ladera en promedio. Para una cumbre o el fondo de una quebrada, la página corrige por la altura, como estimación.",
  },
  {
    id: "grados", termino: "Grados (°C)", otros: ["temperatura", "°C", "centigrados"],
    explicacion: "Miden cuánto calor o frío hace en el aire. A 0 °C el agua se congela.",
    hablado: "Grados. Miden cuánto calor o frío hace en el aire. A cero grados el agua se congela.",
  },
  {
    id: "bajo-cero", termino: "0 °C y bajo cero", otros: ["cero", "menos", "negativo", "bajo cero"],
    explicacion: "A 0 °C el agua se congela. «Bajo cero», o con el signo menos delante, quiere decir más frío todavía.",
    ejemplo: "−3 °C (tres bajo cero) es más frío que −1 °C (uno bajo cero).",
    hablado: "Cero grados y bajo cero. A cero grados el agua se congela. Bajo cero, o con el signo menos delante, quiere decir más frío todavía. Por ejemplo, tres grados bajo cero es más frío que un grado bajo cero.",
  },
  {
    id: "minima", termino: "Mínima", otros: ["temperatura minima"],
    explicacion: "La temperatura más baja de la noche. Suele llegar en la madrugada, poco antes de que salga el sol.",
    ejemplo: "«Mínima de −2° hacia las 5 a. m.»: a las 5 de la mañana hará dos grados bajo cero.",
    hablado: "Mínima. La temperatura más baja de la noche. Suele llegar en la madrugada, poco antes de que salga el sol. Por ejemplo, mínima de menos dos grados hacia las cinco de la mañana quiere decir que a esa hora hará dos grados bajo cero.",
  },
  {
    id: "helada", termino: "Helada",
    explicacion: "Cuando en la noche el aire baja a 0 °C o menos. Puede quemar los cultivos tiernos. En esta página, «Helada» es una mínima de 0 °C a −2,9 °C; desde −3 °C ya es «Helada fuerte».",
    hablado: "Helada. Cuando en la noche el aire baja a cero grados o menos. Puede quemar los cultivos tiernos. En esta página, helada es una mínima entre cero y casi tres grados bajo cero; desde tres bajo cero ya es helada fuerte.",
  },
  {
    id: "helada-fuerte", termino: "Helada fuerte",
    explicacion: "En esta página, cuando la mínima es de −3 °C o más fría. El daño a los cultivos puede ser mayor.",
    hablado: "Helada fuerte. En esta página, cuando la mínima es de tres grados bajo cero o más fría. El daño a los cultivos puede ser mayor.",
  },
  {
    id: "helada-blanca", termino: "Helada blanca (escarcha)", otros: ["escarcha"],
    explicacion: "Helada con aire húmedo: el agua del aire se congela sobre las hojas y el pasto, y al amanecer todo se ve blanco. Esa capa blanca es la escarcha. La página la llama así cuando la humedad es de 80 % o más.",
    hablado: "Helada blanca, o escarcha. Helada con aire húmedo: el agua del aire se congela sobre las hojas y el pasto, y al amanecer todo se ve blanco. Esa capa blanca es la escarcha. La página la llama así cuando la humedad es de ochenta por ciento o más.",
  },
  {
    id: "helada-negra", termino: "Helada negra (aire seco)",
    explicacion: "Helada con aire seco: no se forma escarcha y no se ve nada blanco, pero el frío igual daña las plantas por dentro. El daño se nota recién al día siguiente, cuando las hojas se oscurecen. La página la llama así cuando la humedad es menor de 80 %.",
    hablado: "Helada negra, o de aire seco. Helada con aire seco: no se forma escarcha y no se ve nada blanco, pero el frío igual daña las plantas por dentro. El daño se nota recién al día siguiente, cuando las hojas se oscurecen. La página la llama así cuando la humedad es menor de ochenta por ciento.",
  },
  {
    id: "sensacion", termino: "Sensación térmica", otros: ["sensacion"],
    explicacion: "El frío que siente el cuerpo cuando además hay viento. Con viento, el cuerpo pierde calor más rápido y se siente más frío que lo que marca el termómetro.",
    ejemplo: "Con −2 °C y viento de 30 km/h, se siente como unos −9 °C.",
    hablado: "Sensación térmica. El frío que siente el cuerpo cuando además hay viento. Con viento, el cuerpo pierde calor más rápido y se siente más frío que lo que marca el termómetro. Por ejemplo, con dos grados bajo cero y viento de treinta kilómetros por hora, se siente como unos nueve grados bajo cero.",
  },
  {
    id: "viento", termino: "Viento y km/h", otros: ["viento fuerte", "kilometros por hora", "km/h"],
    explicacion: "km/h (kilómetros por hora) dice qué tan rápido sopla el viento. En «Voy a subir», desde 29 km/h el semáforo se pone en ámbar y desde 43 km/h, en rojo.",
    ejemplo: "Con unos 29 km/h el viento ya mueve los árboles pequeños; con 43 km/h se mueven las ramas grandes.",
    hablado: "Viento y kilómetros por hora. Kilómetros por hora dice qué tan rápido sopla el viento. En Voy a subir, desde veintinueve kilómetros por hora el semáforo se pone en ámbar y desde cuarenta y tres, en rojo. Con unos veintinueve kilómetros por hora el viento ya mueve los árboles pequeños; con cuarenta y tres se mueven las ramas grandes.",
  },
  {
    id: "humedad", termino: "Humedad", otros: ["humedad relativa", "%"],
    explicacion: "Cuánta agua, en forma de vapor, lleva el aire, de 0 a 100 %. Con mucha humedad la helada deja escarcha; con aire seco hiela sin escarcha (helada negra).",
    hablado: "Humedad. Cuánta agua, en forma de vapor, lleva el aire, de cero a cien por ciento. Con mucha humedad la helada deja escarcha; con aire seco hiela sin escarcha, y eso es la helada negra.",
  },
  {
    id: "isoterma", termino: "«0 °C a … m» (isoterma de 0 °C)", otros: ["isoterma", "cero grados a", "altura del cero"],
    explicacion: "Desde esa altura hacia arriba, el aire está bajo cero; más abajo, en general, está sobre cero. Es un cálculo aproximado para toda la zona del mapa, a la hora elegida.",
    ejemplo: "«0 °C a 4 800 m»: a 4 800 m y más arriba hiela; en el valle, más abajo, no.",
    hablado: "La altura del cero, o isoterma de cero grados. Desde esa altura hacia arriba, el aire está bajo cero; más abajo, en general, está sobre cero. Es un cálculo aproximado para toda la zona del mapa, a la hora elegida. Por ejemplo, cero grados a cuatro mil ochocientos metros quiere decir que a esa altura y más arriba hiela; en el valle, más abajo, no.",
  },
  {
    id: "altura", termino: "Corrección por altura", otros: ["altura", "metros", "m"],
    explicacion: "Mientras más alto, más frío. Para un lugar más alto o más bajo que su celda, la página resta unos 6,5 °C por cada 1 000 m de subida. Es una regla general, no una medida del lugar.",
    ejemplo: "Si a 3 000 m hacen 10 °C, a 4 000 m serían unos 3,5 °C.",
    hablado: "Corrección por altura. Mientras más alto, más frío. Para un lugar más alto o más bajo que su celda, la página resta unos seis grados y medio por cada mil metros de subida. Es una regla general, no una medida del lugar. Por ejemplo, si a tres mil metros hacen diez grados, a cuatro mil metros serían unos tres grados y medio.",
  },
  {
    id: "ventana", termino: "Ventana para subir", otros: ["mejor ventana", "ventana"],
    explicacion: "Horas seguidas, de día (de 6 a. m. a 5 p. m.), con el semáforo en verde. La «mejor ventana» es la más larga del pronóstico.",
    hablado: "Ventana para subir. Horas seguidas, de día, de seis de la mañana a cinco de la tarde, con el semáforo en verde. La mejor ventana es la más larga del pronóstico.",
  },
  {
    id: "semaforo", termino: "Semáforo", otros: ["verde", "ambar", "rojo", "bien", "cuidado", "peligro"],
    explicacion: "Colores que resumen qué tan bueno es el momento: Verde · Bien, Ámbar · Cuidado, Rojo · Peligro. El rojo va rayado y el ámbar con puntitos, para distinguirlos sin ver el color. Los límites los puso el equipo para esta página; no son oficiales.",
    hablado: "Semáforo. Colores que resumen qué tan bueno es el momento: verde, bien; ámbar, cuidado; rojo, peligro. El rojo va rayado y el ámbar con puntitos, para distinguirlos sin ver el color. Los límites los puso el equipo para esta página; no son oficiales.",
  },
  {
    id: "tramo", termino: "Tramo", otros: ["carretera", "ruta"],
    explicacion: "Un pedazo de la carretera entre dos lugares conocidos.",
    ejemplo: "De Shilla al túnel Punta Olímpica es un tramo.",
  },
  {
    id: "hielo-via", termino: "Hielo en la vía", otros: ["hielo probable", "hielo posible", "pista"],
    explicacion: "Cuando en la carretera el aire está cerca de 0 °C o bajo cero, y además hay humedad, se puede formar hielo en la pista. Ámbar: hielo posible. Violeta: hielo probable. Es una estimación: la página no sabe si la pista está mojada.",
    hablado: "Hielo en la vía. Cuando en la carretera el aire está cerca de cero grados o bajo cero, y además hay humedad, se puede formar hielo en la pista. Ámbar: hielo posible. Violeta: hielo probable. Es una estimación: la página no sabe si la pista está mojada.",
  },
  {
    id: "prioridad", termino: "Prioridad alta, media o baja", otros: ["prioridad", "alta", "media", "baja"],
    explicacion: "Orden para avisar primero a los distritos con más helada. Alta: helaría el 70 % o más de su zona agrícola y la mínima baja de −3,5 °C. Media: helaría el 30 % o más, o la mínima llega a −3 °C. Baja: el resto. Es un criterio del equipo, no oficial.",
    hablado: "Prioridad alta, media o baja. Orden para avisar primero a los distritos con más helada. Alta: helaría el setenta por ciento o más de su zona agrícola y la mínima baja de tres grados y medio bajo cero. Media: helaría el treinta por ciento o más, o la mínima llega a tres grados bajo cero. Baja: el resto. Es un criterio del equipo, no oficial.",
  },
  {
    id: "zona-agricola", termino: "Zona agrícola", otros: ["chacra", "chacras"],
    explicacion: "En esta página, las tierras por debajo de 4 300 m, donde hay chacras y pueblos. Para cada distrito se miran los cuadritos alrededor de su capital, unos 15 km por 15 km.",
    hablado: "Zona agrícola. En esta página, las tierras por debajo de cuatro mil trescientos metros, donde hay chacras y pueblos. Para cada distrito se miran los cuadritos alrededor de su capital, unos quince por quince kilómetros.",
  },
  {
    id: "am-pm", termino: "a. m. y p. m.", otros: ["am", "pm", "hora"],
    explicacion: "a. m. es antes del mediodía: la madrugada y la mañana. p. m. es después del mediodía: la tarde y la noche.",
    ejemplo: "5 a. m. es de madrugada, antes de que salga el sol; 9 p. m. es de noche.",
    hablado: "A eme y pe eme. A eme es antes del mediodía: la madrugada y la mañana. Pe eme es después del mediodía: la tarde y la noche. Por ejemplo, las cinco a eme es de madrugada, antes de que salga el sol; las nueve pe eme es de noche.",
  },
  {
    id: "madrugada", termino: "Madrugada",
    explicacion: "Las horas después de la medianoche y antes de que salga el sol, más o menos de la 1 a las 5 de la mañana. Suele ser cuando hace más frío.",
    hablado: "Madrugada. Las horas después de la medianoche y antes de que salga el sol, más o menos de la una a las cinco de la mañana. Suele ser cuando hace más frío.",
  },
  {
    id: "mapa-3d", termino: "Mapa en 3D (relieve)", otros: ["relieve", "mapa", "3d"],
    explicacion: "Dibujo de la cordillera con sus alturas reales, que se puede girar con el dedo o el ratón. Los colores encima muestran el pronóstico.",
    hablado: "Mapa en tres D, o relieve. Dibujo de la cordillera con sus alturas reales, que se puede girar con el dedo o el ratón. Los colores encima muestran el pronóstico.",
  },
  {
    id: "vista-mapa", termino: "Satelital, Mixta y Datos", otros: ["satelital", "mixta", "datos", "foto"],
    explicacion: "Tres formas de ver el mapa. Satelital: solo la foto tomada desde el espacio. Mixta: la foto con los colores del pronóstico encima. Datos: solo los colores, sobre los cerros en gris.",
  },
  {
    id: "leyenda", termino: "Leyenda", otros: ["colores"],
    explicacion: "Cuadro que explica qué significa cada color del mapa. En el celular no se muestra, pero cada color también va con su palabra en las tarjetas.",
  },
  {
    id: "ubicacion", termino: "Usar mi ubicación", otros: ["ubicacion", "gps"],
    explicacion: "El celular le dice a la página dónde está usted, y la página elige el lugar de la lista más cercano. El navegador le pedirá permiso. Su ubicación se usa solo en su celular y no se envía a ningún lado.",
  },
  {
    id: "senamhi", termino: "SENAMHI",
    explicacion: "Servicio Nacional de Meteorología e Hidrología del Perú: la institución oficial del tiempo en el país. Sus avisos son los que valen; esta página es solo un apoyo.",
  },
  {
    id: "ejemplo", termino: "Datos de ejemplo",
    explicacion: "Números inventados que la página muestra cuando todavía no tiene el pronóstico del modelo, para enseñar cómo funciona. No sirven para decidir.",
  },
];

/**
 * Términos que coinciden con lo escrito, sin distinguir tildes ni mayúsculas: primero los que
 * coinciden en el nombre o en sus otros nombres; después los que lo mencionan en la explicación.
 * Con la consulta vacía devuelve todos.
 */
export function filtrarGlosario(lista: Termino[], consulta: string): Termino[] {
  const q = normalizar(consulta);
  if (!q) return lista.slice();
  const nombre: Termino[] = [], texto: Termino[] = [];
  for (const t of lista) {
    if ([t.termino, ...(t.otros ?? [])].some((n) => normalizar(n).includes(q))) nombre.push(t);
    else if (normalizar(`${t.explicacion} ${t.ejemplo ?? ""}`).includes(q)) texto.push(t);
  }
  return [...nombre, ...texto];
}

/** Texto que lee la voz para un término. */
export const habladoTermino = (t: Termino) => t.hablado ?? [t.termino, t.explicacion, t.ejemplo].filter(Boolean).join(". ").replace(/\.\./g, ".");
