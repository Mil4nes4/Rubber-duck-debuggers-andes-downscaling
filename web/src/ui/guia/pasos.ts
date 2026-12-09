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
  texto: "¿Prefiere oír? Toque «Escuchar» y la página le leerá el aviso en voz alta.",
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
    texto: "Elija su pueblo: escriba su nombre aquí o toque «Usar mi ubicación».",
  },
  {
    id: "chacra.respuesta", objetivo: [g("titular"), g("cifra")],
    titulo: "La respuesta",
    texto: "La frase dice si hiela en su pueblo esa noche. El número grande es la temperatura más baja de la noche: si es 0 o menos, hiela.",
    hablado: "La respuesta. La frase dice si hiela en su pueblo esa noche. El número grande es la temperatura más baja de la noche: si es cero o menos, hiela.",
  },
  {
    id: "chacra.pastilla", objetivo: [g("pastilla")],
    titulo: "¿Qué tan fuerte?",
    texto: "Esta pastilla resume la helada en una palabra. «Helada fuerte» quiere decir 3 grados bajo cero o más frío.",
    hablado: "¿Qué tan fuerte? Esta pastilla resume la helada en una palabra. Helada fuerte quiere decir tres grados bajo cero o más frío.",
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
    texto: "Toque «Copiar para WhatsApp» y péguelo en su grupo.",
  },
];

const SUBIR: PasoGuia[] = [
  {
    id: "subir.buscador", objetivo: [g("buscador")],
    titulo: "¿A dónde va a subir?",
    texto: "Elija el lugar al que va: un nevado, una laguna o un refugio.",
  },
  {
    id: "subir.titular", objetivo: [g("titular")],
    titulo: "Horas con menos frío y viento",
    texto: "Esta frase dice la mejor ventana para subir: horas seguidas de día con frío y viento manejables.",
  },
  {
    id: "subir.cifra", objetivo: [g("cifra")],
    titulo: "Sensación térmica",
    texto: "El número grande es la sensación térmica: el frío que siente el cuerpo cuando además sopla viento. Con viento se siente más frío que lo que marca el termómetro. Es para la hora elegida.",
  },
  {
    id: "subir.pastilla", objetivo: [g("pastilla")],
    titulo: "El semáforo",
    texto: "El color resume la hora elegida: Verde · Bien, Ámbar · Cuidado o Rojo · Peligro. Al lado dice el motivo.",
    hablado: "El semáforo. El color resume la hora elegida: verde, bien; ámbar, cuidado; o rojo, peligro. Al lado dice el motivo.",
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
    id: "viajar.sentido", objetivo: [g("sentido"), g("salida")],
    titulo: "¿Ida o vuelta?",
    texto: "Elija si va de ida o de vuelta. Abajo puede elegir la hora de salida.",
  },
  {
    id: "viajar.respuesta", objetivo: [g("cifra")],
    titulo: "¿Hay hielo en la carretera?",
    texto: "El riesgo dice si puede haber hielo a la hora elegida. Abajo están las horas de llegada y de paso por la cima.",
  },
  {
    id: "viajar.perfil", objetivo: [g("perfil")],
    titulo: "La carretera de costado",
    texto: "Es la carretera vista de costado: sube al túnel y baja al otro lado. Los tramos en ámbar o rojo son los de riesgo.",
  },
  {
    id: "viajar.recorrer", objetivo: [g("recorrer")],
    titulo: "Recorra la ruta",
    texto: t("via.plan.guia.recorrer", "es"),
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
    texto: "La frase dice cuántos distritos tienen prioridad alta por helada. El número grande es la parte de la zona agrícola del más afectado que helaría.",
  },
  {
    id: "distrito.tabla", objetivo: [g("tabla")],
    titulo: "Distrito por distrito",
    texto: "Cada fila es un distrito, con su prioridad: alta, media o baja. Toque uno para verlo en el mapa.",
    hablado: "Distrito por distrito. Cada fila es un distrito, con su prioridad: alta, media o baja. Toque uno para verlo en el mapa.",
  },
  {
    id: "distrito.ficha", objetivo: [g("ficha")],
    titulo: "La ficha del distrito",
    texto: "Al tocar un distrito se abre su ficha: su prioridad, qué parte helaría y la temperatura mínima de cada noche.",
  },
  {
    id: "distrito.copiar", objetivo: [g("copiar")],
    titulo: "Comunicado listo",
    texto: "Toque «Copiar comunicado» y péguelo en WhatsApp o en un correo para avisar a los productores.",
  },
];

/** Guía completa de cada vista: sus pasos propios y, al final, los comunes. */
export const PASOS: Record<VistaGuia, PasoGuia[]> = {
  chacra: [...CHACRA, ...COMUNES],
  subir: [...SUBIR, ...COMUNES],
  viajar: [...VIAJAR, ...COMUNES],
  distrito: [...DISTRITO, ...COMUNES],
};

/**
 * Guía automática de la primera visita: como mucho 4 pasos por vista, los que más importan a
 * esa persona (ids de arriba, en orden). Los demás pasos solo salen en la guía completa de «Ayuda».
 */
const BREVES: Record<VistaGuia, string[]> = {
  chacra: ["chacra.buscador", "chacra.respuesta", "chacra.pastilla", "chacra.copiar"],
  subir: ["subir.buscador", "subir.titular", "subir.pastilla", "comun.escuchar"],
  viajar: ["viajar.sentido", "viajar.respuesta", "viajar.perfil", "comun.escuchar"],
  distrito: ["distrito.respuesta", "distrito.tabla", "distrito.ficha", "distrito.copiar"],
};
const brevesDe = (v: VistaGuia): PasoGuia[] => BREVES[v].flatMap((id) => PASOS[v].filter((p) => p.id === id));
export const PASOS_BREVES: Record<VistaGuia, PasoGuia[]> = {
  chacra: brevesDe("chacra"),
  subir: brevesDe("subir"),
  viajar: brevesDe("viajar"),
  distrito: brevesDe("distrito"),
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
  "viajar.recorrer.texto": "via.plan.guia.recorrer",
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
