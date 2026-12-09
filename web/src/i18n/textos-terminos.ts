/* Palabras que se explican al tocarlas (ui/Termino.tsx) y sección «Palabras que usamos» de la Ayuda.
 * Cada término tiene dos claves: «termino.<id>.t» (la palabra) y «termino.<id>.d» (su explicación).
 * La palabra en quechua es la misma que aparece en los textos de las vistas (así se subraya).
 * Traducción nueva al quechua de Áncash, SIN revisar por un hablante nativo: certeza baja. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";
const REV = "Revisar con hablante.";

export const TEXTOS_TERMINOS = {
  "termino.ui.titulo": { es: "Palabras que usamos", qu: "Rimaykuna ñiqanchik", certeza: "baja", fuente: NUEVA, nota: "Ayuda: título de la sección del glosario. " + REV },

  "termino.km3.t": { es: "Estimación a 3 km", qu: "3 km-man pronóstico", certeza: "baja", fuente: NUEVA, nota: "Igual que v.respuesta.estimacion (la palabra subrayada). " + REV },
  "termino.km3.d": { es: "Cada cuadradito del mapa mide 3 km por lado, más o menos el tamaño de un caserío con sus chacras.", qu: "Mapapi sapa cuadradu 3 km-mi, huk ayllu chakrawan hina tamanmi.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.km27.t": { es: "27 km", qu: "27 km", certeza: "baja", fuente: NUEVA, nota: "La cifra no cambia en quechua. " + REV },
  "termino.km27.d": { es: "El pronóstico mundial usa cuadros de 27 km: uno solo puede juntar una quebrada, un cerro y un pueblo, aunque el frío no sea igual en todos.", qu: "Pachantinpa pronósticoqa 27 km cuadrukunata ruwan. Huk cuadrullapi quebrada, qaqa, ayllu tiyanman; chaymi llapa chiriqa mana huk hinachu kanman.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.pronostico.t": { es: "Pronóstico", qu: "Willakuy", certeza: "baja", fuente: NUEVA, nota: "Igual que el «willakuy» del aviso de tiempo. " + REV },
  "termino.pronostico.d": { es: "Lo que se espera del tiempo en las próximas horas; es una estimación, no una certeza.", qu: "Kay horakunapi tiempo suyasqanmi; yachaymi, mana cheqaq kaqchu.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.heladaBlanca.t": { es: "Helada blanca", qu: "Yuraq qasa", certeza: "baja", fuente: NUEVA, nota: "Igual que «yuraq qasa» en los textos de Mi chacra. " + REV },
  "termino.heladaBlanca.d": { es: "Hiela y se forma escarcha blanca sobre las plantas.", qu: "Qasan, plantakunapi yuraq escarcha tarikun.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.heladaNegra.t": { es: "Helada negra", qu: "Yana qasa", certeza: "baja", fuente: NUEVA, nota: "Igual que «yana qasa» en los textos de Mi chacra. " + REV },
  "termino.heladaNegra.d": { es: "Hiela con aire seco: no se ve escarcha, pero las hojas se ponen negras; es más dañina porque no avisa.", qu: "Qasan wayra chiri-wan: mana escarchata rikunchu, aswanpas plantakuna yanayanmi; chaymi aswan millay, mana willakunchu.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.sensacion.t": { es: "Sensación térmica", qu: "Chiri musyakun", certeza: "baja", fuente: NUEVA, nota: "Igual que «chiri musyakun» en Voy a subir. " + REV },
  "termino.sensacion.d": { es: "Cuánto frío siente el cuerpo con el viento; suele ser menor que la temperatura del aire.", qu: "Wayrawan chiri musyakuynin; aswanta pisi kanman aire chiri hina.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.umbral.t": { es: "Umbral", qu: "Qallariy chiri", certeza: "baja", fuente: NUEVA, nota: REV },
  "termino.umbral.d": { es: "La temperatura desde la que el cultivo empieza a dañarse.", qu: "Chay chiri hinamanta cultivo millay qallarin.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.minima.t": { es: "Mínima", qu: "Mas chiri", certeza: "baja", fuente: NUEVA, nota: "Igual que «mas chiri» en Mi chacra. " + REV },
  "termino.minima.d": { es: "La temperatura más baja de la noche, casi siempre antes del amanecer.", qu: "Tutapi aswan uray chiri, paqarinapaq ñawpaqtaraqmi.", certeza: "baja", fuente: NUEVA, nota: REV },

  "termino.zona.t": { es: "Zona bajo 4 300 m", qu: "4 300 m uraypi zona", certeza: "baja", fuente: NUEVA, nota: REV },
  "termino.zona.d": { es: "Las partes del distrito donde hay chacras y pueblos; más arriba casi no se siembra.", qu: "Distritopa chakranikuna y llaqtakuna kaq chaymi; aswan hawaman chakra mana tarpunchu.", certeza: "baja", fuente: NUEVA, nota: REV },
  "termino.hielo.t": { es: "Hielo en la pista", qu: "Ñanpi chullunku", certeza: "baja", fuente: NUEVA, nota: "Palabra nueva para el hielo de la vía; «chullunku» como en Viajar. " + REV },
  "termino.hielo.d": { es: "Capa fina de hielo que casi no se ve: el carro patina aunque la pista parezca seca.", qu: "Pisi chullunku, mana aswan rikukuq: ñanqa chaqnaraqpas, carruqa sirirun.", certeza: "baja", fuente: NUEVA, nota: REV },
} satisfies Record<string, Entrada>;
