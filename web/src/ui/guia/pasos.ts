/* Textos de la guía de primera vez, vista por vista. Solo datos: frases completas (sin
   fragmentos que se peguen en el código) para poder pasarlas luego al catálogo de
   src/i18n/textos.ts y traducirlas al quechua.

   Cada paso señala uno o más elementos de la pantalla con selectores CSS (casi siempre
   atributos data-guia="…" puestos en las vistas). Si ninguno está visible (por ejemplo, la
   leyenda o el reloj en el celular), el paso se salta solo.

   «hablado» es el mismo mensaje para la voz del navegador: números y símbolos en palabras
   (la voz leería «°C» o «km/h» letra por letra). Si falta, se lee el título y el texto. */

import { T, t, type Clave, type Idioma } from "../../i18n/textos";

/** Vistas que tienen guía. */
export type VistaGuia = "chacra" | "subir" | "viajar" | "distrito";
export const VISTAS_GUIA: VistaGuia[] = ["chacra", "subir", "viajar", "distrito"];
export const esVistaGuia = (v: string | null | undefined): v is VistaGuia => !!v && (VISTAS_GUIA as string[]).includes(v);

export interface PasoGuia {
  /** Identificador estable (también para el catálogo de traducción). */
  id: string;
  /** Selectores de los elementos a resaltar; se resalta el rectángulo que los abarca a todos. */
  objetivo: string[];
  titulo: string;
  texto: string;
  /** Versión para oírse (sin cifras ni símbolos). */
  hablado?: string;
  /**
   * Paso común a todas las vistas (mapa, selector, leyenda, reloj, «Escuchar»): en la guía
   * automática solo se muestra la primera vez que aparece en cualquier vista.
   */
  comun?: boolean;
  /** Si no hay elemento visible, en vez de saltar el paso se muestra el globo al centro. */
  centrarSiFalta?: boolean;
  /** Texto alternativo para cuando el globo va al centro (sin elemento que señalar). */
  textoCentro?: string;
  habladoCentro?: string;
}

/** Selector de un atributo data-guia dentro de las vistas claras. */
const g = (nombre: string) => `#vistas [data-guia="${nombre}"]`;

/* ---------------- pasos comunes ---------------- */

const ESCUCHAR: PasoGuia = {
  id: "comun.escuchar", objetivo: [g("escuchar")], comun: true,
  titulo: "Escuchar",
  texto: "¿Prefiere oír en vez de leer? Toque «Escuchar» y la página le leerá el aviso en voz alta. Tóquelo otra vez para que se calle.",
};

const RELOJ: PasoGuia = {
  id: "comun.reloj", objetivo: [g("reloj")], comun: true,
  titulo: "La hora del pronóstico",
  texto: "Con esta barra elige la hora. Deslícela con el dedo o con el ratón: la pantalla y el mapa cambian a esa hora. El botón ▶ hace pasar las horas solas, como una película. La franja de colores muestra el día (claro) y la noche (oscuro).",
  hablado: "La hora del pronóstico. Con esta barra elige la hora. Deslícela con el dedo o con el ratón: la pantalla y el mapa cambian a esa hora. El botón de reproducir hace pasar las horas solas, como una película. La franja de colores muestra el día, en claro, y la noche, en oscuro.",
};

const MAPA: PasoGuia = {
  id: "comun.mapa", objetivo: [g("mapa-ctrl")], comun: true, centrarSiFalta: true,
  titulo: "El mapa en 3D",
  texto: "Detrás está el mapa en 3D de la cordillera, con sus cerros y quebradas. Arrástrelo con el dedo o con el ratón para girarlo. Con la rueda del ratón se acerca o se aleja, y con el clic derecho se desplaza hacia los lados. Con estos botones el mapa gira solo (⟲) o vuelve a su lugar (◎).",
  hablado: "El mapa en tres D. Detrás está el mapa en tres D de la cordillera, con sus cerros y quebradas. Arrástrelo con el dedo o con el ratón para girarlo. Con la rueda del ratón se acerca o se aleja, y con el clic derecho se desplaza hacia los lados. Con estos botones el mapa gira solo, o vuelve a su lugar.",
  textoCentro: "Detrás de esta hoja está el mapa en 3D de la cordillera, con sus cerros y quebradas. Arrástrelo con el dedo para girarlo y mirarlo desde otro lado.",
  habladoCentro: "El mapa en tres D. Detrás de esta hoja está el mapa en tres D de la cordillera, con sus cerros y quebradas. Arrástrelo con el dedo para girarlo y mirarlo desde otro lado.",
};

const VER_MAPA: PasoGuia = {
  id: "comun.ver-mapa", objetivo: ['[data-guia="ver-mapa"]'], comun: true,
  titulo: "Cómo se ve el mapa",
  texto: "Satelital: solo la foto tomada desde el espacio. Mixta: la foto con los colores del pronóstico encima. Datos: solo los colores del pronóstico, sobre los cerros en gris.",
};

const LEYENDA: PasoGuia = {
  id: "comun.leyenda", objetivo: [g("leyenda")], comun: true,
  titulo: "Qué significan los colores",
  texto: "Esta leyenda explica los colores del mapa en cada pantalla. Cada color va con su palabra, por ejemplo «Verde · Bien», para no depender solo del color.",
  hablado: "Qué significan los colores. Esta leyenda explica los colores del mapa en cada pantalla. Cada color va con su palabra, por ejemplo verde, bien, para no depender solo del color.",
};

/** Pasos comunes, en el orden en que aparecen al final de cada guía. */
const COMUNES = [ESCUCHAR, RELOJ, MAPA, VER_MAPA, LEYENDA];

/* ---------------- pasos por vista ---------------- */

const CHACRA: PasoGuia[] = [
  {
    id: "chacra.buscador", objetivo: [g("buscador")],
    titulo: "Su pueblo",
    texto: "Primero elija su pueblo. Toque aquí y escriba el nombre (no importan las tildes), o toque «Usar mi ubicación» para que la página busque el lugar más cercano a usted.",
  },
  {
    id: "chacra.respuesta", objetivo: [g("titular"), g("cifra")],
    titulo: "La respuesta",
    texto: "La frase grande le dice si hiela en su pueblo la noche elegida arriba. El número grande es la mínima: lo más frío que hará en la noche, en grados. Al lado dice a qué hora. Si el número es 0 o menos (bajo cero), hiela.",
    hablado: "La respuesta. La frase grande le dice si hiela en su pueblo la noche elegida arriba. El número grande es la mínima: lo más frío que hará en la noche, en grados. Al lado dice a qué hora. Si el número es cero o menos, bajo cero, hiela.",
  },
  {
    id: "chacra.pastilla", objetivo: [g("pastilla")],
    titulo: "¿Qué tan fuerte?",
    texto: "Esta pastilla de color lo resume en una palabra: Sin helada, Cerca de 0 °C, Helada, o Helada fuerte (3 grados bajo cero o más frío). Al lado dice si es helada blanca, con escarcha, o negra, con aire seco.",
    hablado: "¿Qué tan fuerte? Esta pastilla de color lo resume en una palabra: sin helada, cerca de cero grados, helada, o helada fuerte, que es tres grados bajo cero o más frío. Al lado dice si es helada blanca, con escarcha, o negra, con aire seco.",
  },
  {
    id: "chacra.barras", objetivo: [g("barras")],
    titulo: "Hora por hora",
    texto: "Cada barrita es una hora de la noche, de izquierda a derecha. Mientras más alta, más frío hace. Las barras que pasan la línea de 0 °C son horas con helada. La barrita con borde negro es la hora más fría.",
    hablado: "Hora por hora. Cada barrita es una hora de la noche, de izquierda a derecha. Mientras más alta, más frío hace. Las barras que pasan la línea de cero grados son horas con helada. La barrita con borde negro es la hora más fría.",
  },
  {
    id: "chacra.copiar", objetivo: [g("copiar")],
    titulo: "Avise a su grupo",
    texto: "Toque «Copiar para WhatsApp». Luego abra WhatsApp, mantenga el dedo sobre el cuadro de mensaje, elija «Pegar» y envíelo a su grupo.",
  },
];

const SUBIR: PasoGuia[] = [
  {
    id: "subir.buscador", objetivo: [g("buscador")],
    titulo: "¿A dónde va a subir?",
    texto: "Elija el lugar al que va: un nevado, una laguna o un refugio. Toque aquí y escriba el nombre, o elíjalo de la lista.",
  },
  {
    id: "subir.titular", objetivo: [g("titular")],
    titulo: "La mejor hora",
    texto: "Esta frase le dice la mejor ventana para subir: las horas seguidas de día con frío y viento manejables. Solo cuentan las horas de luz, de 6 de la mañana a 5 de la tarde.",
    hablado: "La mejor hora. Esta frase le dice la mejor ventana para subir: las horas seguidas de día con frío y viento manejables. Solo cuentan las horas de luz, de seis de la mañana a cinco de la tarde.",
  },
  {
    id: "subir.cifra", objetivo: [g("cifra")],
    titulo: "Sensación térmica",
    texto: "El número grande es la sensación térmica: el frío que siente el cuerpo cuando además sopla viento. Con viento se siente más frío que lo que marca el termómetro. Es para la hora elegida.",
  },
  {
    id: "subir.pastilla", objetivo: [g("pastilla")],
    titulo: "El semáforo",
    texto: "Verde · Bien: frío y viento manejables. Ámbar · Cuidado: se siente más frío que 5 bajo cero, o hay viento desde 29 km/h. Rojo · Peligro: más frío que 10 bajo cero, o viento desde 43 km/h. Al lado dice el motivo.",
    hablado: "El semáforo. Verde, bien: frío y viento manejables. Ámbar, cuidado: se siente más frío que cinco grados bajo cero, o hay viento desde veintinueve kilómetros por hora. Rojo, peligro: más frío que diez grados bajo cero, o viento desde cuarenta y tres kilómetros por hora. Al lado dice el motivo.",
  },
  {
    id: "subir.semaforo", objetivo: [g("semaforo")],
    titulo: "El semáforo hora por hora",
    texto: "Cada cuadrito es una hora, de izquierda a derecha, con el color del semáforo. Las horas de noche se ven más pálidas: no cuentan para subir. Toque un cuadrito para ver esa hora. El rojo va rayado y el ámbar con puntitos, para distinguirlos sin ver el color.",
  },
  {
    id: "subir.antes", objetivo: [g("antes")],
    titulo: "Antes de salir",
    texto: "Lea esto antes de salir: la página no predice lluvia, nieve ni tormentas, y no reemplaza al SENAMHI ni a un guía de montaña.",
  },
];

const VIAJAR: PasoGuia[] = [
  {
    id: "viajar.sentido", objetivo: [g("sentido")],
    titulo: "¿Ida o vuelta?",
    texto: "Elija hacia dónde viaja por el túnel Punta Olímpica: de Carhuaz a Chacas (ida) o de Chacas a Carhuaz (vuelta).",
  },
  {
    id: "viajar.respuesta", objetivo: [g("titular"), g("cifra")],
    titulo: "¿Hay hielo en la carretera?",
    texto: "La frase grande dice en cuántos tramos puede haber hielo si sale a la hora elegida. El número grande es la temperatura en el túnel Punta Olímpica, a 4 735 m, la parte más alta del viaje.",
    hablado: "¿Hay hielo en la carretera? La frase grande dice en cuántos tramos puede haber hielo si sale a la hora elegida. El número grande es la temperatura en el túnel Punta Olímpica, a cuatro mil setecientos treinta y cinco metros, la parte más alta del viaje.",
  },
  {
    id: "viajar.perfil", objetivo: [g("perfil")],
    titulo: "La carretera de costado",
    texto: "Este dibujo es la carretera vista de costado: sube desde un pueblo hasta el túnel y baja al otro. Lo pintado en ámbar es «Cuidado» (hielo posible). Lo rojo rayado es «Peligro» (hielo probable).",
  },
  {
    id: "viajar.recorrer", objetivo: [g("recorrer")],
    titulo: "Recorra la ruta",
    texto: "Toque este botón y el mapa 3D lo llevará por la carretera, de un pueblo al otro. Tóquelo otra vez para detenerlo.",
    hablado: "Recorra la ruta. Toque este botón y el mapa en tres D lo llevará por la carretera, de un pueblo al otro. Tóquelo otra vez para detenerlo.",
  },
];

const DISTRITO: PasoGuia[] = [
  {
    id: "distrito.noche", objetivo: [g("noche")],
    titulo: "¿Qué noche?",
    texto: "Elija la noche que quiere revisar.",
  },
  {
    id: "distrito.respuesta", objetivo: [g("titular"), g("cifra")],
    titulo: "El resumen",
    texto: "La frase grande dice cuántos distritos tienen prioridad alta por helada. El número grande es del distrito más afectado: qué parte de su zona agrícola helaría.",
  },
  {
    id: "distrito.tabla", objetivo: [g("tabla")],
    titulo: "Distrito por distrito",
    texto: "Cada fila es un distrito. «Hiela»: qué parte de la zona agrícola helaría. «Mín.»: la temperatura más baja. «Prioridad»: alta, media o baja. Toque un distrito para verlo en el mapa, o el título de una columna para ordenar.",
    hablado: "Distrito por distrito. Cada fila es un distrito. Hiela: qué parte de la zona agrícola helaría. Mínima: la temperatura más baja. Prioridad: alta, media o baja. Toque un distrito para verlo en el mapa, o el título de una columna para ordenar.",
  },
  {
    id: "distrito.copiar", objetivo: [g("copiar")],
    titulo: "Comunicado listo",
    texto: "Toque «Copiar comunicado» y péguelo en WhatsApp, en un correo o en un documento para avisar a los productores.",
  },
];

/** Guía completa de cada vista: sus pasos propios y, al final, los comunes. */
export const PASOS: Record<VistaGuia, PasoGuia[]> = {
  chacra: [...CHACRA, ...COMUNES],
  subir: [...SUBIR, ...COMUNES],
  viajar: [...VIAJAR, ...COMUNES],
  distrito: [...DISTRITO, ...COMUNES],
};

/* ---------------- botones y rótulos de la guía ---------------- */

export const TEXTOS_GUIA = {
  siguiente: "Siguiente",
  atras: "Atrás",
  saltar: "Saltar guía",
  terminar: "Entendido",
  /** {n} y {total} se reemplazan por números. */
  contador: "Paso {n} de {total}",
  etiqueta: "Guía de la pantalla",
};

/* ---------------- textos según el idioma ----------------
   En español se usan tal cual los datos de arriba. En otro idioma, cada campo sale de la clave
   «guia.<id>.<campo>» de src/i18n/textos-guia.ts (o de una clave ya revisada cuyo español es
   idéntico); si falta, queda el español. La versión para la voz solo se usa si está traducida:
   si no, se lee el título y el texto del idioma. */

const CAMPOS = ["titulo", "texto", "hablado", "textoCentro", "habladoCentro"] as const;
type Campo = (typeof CAMPOS)[number];
/** Campos cuyo español ya está en el catálogo revisado con otra clave. */
const REUSO: Record<string, Clave> = {
  "chacra.barras.titulo": "chacra.horaxhora",
  "subir.antes.titulo": "subir.antes.titulo",
  "distrito.copiar.titulo": "distrito.com.tarjeta",
};

/** Clave del catálogo de un campo de un paso, o null si no está en el catálogo. */
export function claveCampo(id: string, campo: Campo): Clave | null {
  const k = REUSO[`${id}.${campo}`] ?? `guia.${id}.${campo}`;
  return k in T ? (k as Clave) : null;
}

/** Un paso con sus textos en el idioma pedido. */
export function pasoEn(p: PasoGuia, idioma: Idioma): PasoGuia {
  if (idioma === "es") return p;
  const out: PasoGuia = { ...p };
  for (const c of CAMPOS) {
    if (p[c] === undefined) continue;
    const k = claveCampo(p.id, c);
    if (c === "hablado" || c === "habladoCentro") out[c] = k ? t(k, idioma) : undefined;
    else if (k) out[c] = t(k, idioma);
  }
  return out;
}

/** Pasos de la guía de una vista en el idioma pedido. */
export const pasosEn = (v: VistaGuia, idioma: Idioma): PasoGuia[] => PASOS[v].map((p) => pasoEn(p, idioma));

/** Botones y rótulos de la guía en el idioma pedido. */
export function textosGuiaEn(idioma: Idioma): typeof TEXTOS_GUIA {
  if (idioma === "es") return TEXTOS_GUIA;
  return {
    siguiente: t("guia.btn.siguiente", idioma), atras: t("guia.btn.atras", idioma), saltar: t("guia.btn.saltar", idioma),
    terminar: t("guia.btn.terminar", idioma), contador: t("guia.btn.contador", idioma), etiqueta: t("guia.btn.etiqueta", idioma),
  };
}
