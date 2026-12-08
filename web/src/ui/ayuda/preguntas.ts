/* Preguntas frecuentes del panel de ayuda. Solo datos, en frases completas, para pasarlas
   luego al catálogo de src/i18n/textos.ts. Lo que se afirma sale de lo que la página
   calcula (datos/modelo.ts, datos/consultas.ts) y de las notas de «Antes de salir» y
   «Cómo funciona»; lo que es estimación se dice.

   «hablado» es la versión para la voz (sin cifras ni símbolos); si falta, se lee la
   pregunta y la respuesta tal cual. */

export interface Pregunta {
  id: string;
  pregunta: string;
  /** Párrafos de la respuesta. */
  respuesta: string[];
  hablado?: string;
}

export const PREGUNTAS: Pregunta[] = [
  {
    id: "origen",
    pregunta: "¿De dónde sale este pronóstico?",
    respuesta: [
      "Parte de un pronóstico mundial llamado GFS, que mira la cordillera en cuadros grandes de unos 27 km. En un cuadro así entran juntos un valle y un nevado, con un solo número.",
      "Un modelo de computadora hecho por el equipo lo afina a cuadritos de 3 km, usando la forma de los cerros y las quebradas. Así su quebrada tiene su propio número.",
    ],
    hablado: "¿De dónde sale este pronóstico? Parte de un pronóstico mundial llamado GFS, que mira la cordillera en cuadros grandes de unos veintisiete kilómetros. En un cuadro así entran juntos un valle y un nevado, con un solo número. Un modelo de computadora hecho por el equipo lo afina a cuadritos de tres kilómetros, usando la forma de los cerros y las quebradas. Así su quebrada tiene su propio número.",
  },
  {
    id: "seguro",
    pregunta: "¿Qué tan seguro es?",
    respuesta: [
      "Es una estimación de un modelo, no una medición: puede equivocarse. En las cumbres y en el fondo de las quebradas la página corrige la temperatura por la altura, y eso también es aproximado.",
      "Como todo pronóstico, mientras más lejos está la hora, menos seguro es. Úselo como una ayuda más, junto con lo que usted ve en el cielo y los avisos del SENAMHI.",
    ],
  },
  {
    id: "actualiza",
    pregunta: "¿Cada cuánto se actualiza?",
    respuesta: [
      "En la página publicada, el pronóstico se vuelve a calcular cada 6 horas, después de cada nueva corrida del GFS. Si una actualización falla, se queda la anterior.",
      "La fecha y hora en que se hizo aparecen arriba en la computadora, y también en «Cómo funciona». Cada pronóstico cubre más o menos los dos días siguientes.",
    ],
    hablado: "¿Cada cuánto se actualiza? En la página publicada, el pronóstico se vuelve a calcular cada seis horas, después de cada nueva corrida del GFS. Si una actualización falla, se queda la anterior. La fecha y hora en que se hizo aparecen arriba en la computadora, y también en Cómo funciona. Cada pronóstico cubre más o menos los dos días siguientes.",
  },
  {
    id: "pueblo",
    pregunta: "¿Por qué mi pueblo no aparece?",
    respuesta: [
      "En «Mi chacra» la lista tiene las capitales y las zonas agrícolas del mapa que están por debajo de 4 000 m. Pruebe escribiendo solo una parte del nombre; no importan las tildes.",
      "Si no está, elija el lugar más cercano y de altura parecida, o toque «Usar mi ubicación». Si usted está fuera del Callejón de Huaylas y la Cordillera Blanca, la página no tiene pronóstico para su zona.",
    ],
    hablado: "¿Por qué mi pueblo no aparece? En Mi chacra la lista tiene las capitales y las zonas agrícolas del mapa que están por debajo de cuatro mil metros. Pruebe escribiendo solo una parte del nombre; no importan las tildes. Si no está, elija el lugar más cercano y de altura parecida, o toque Usar mi ubicación. Si usted está fuera del Callejón de Huaylas y la Cordillera Blanca, la página no tiene pronóstico para su zona.",
  },
  {
    id: "helada-fuerte",
    pregunta: "¿Qué hago si dice «Helada fuerte»?",
    respuesta: [
      "Riegue en la tarde: el suelo húmedo guarda más calor. Cubra los almácigos y las hortalizas tiernas con paja o plástico antes de las 9 de la noche. Abrigue a los animales tiernos.",
      "Si dice helada negra, no verá escarcha, pero el daño se nota al día siguiente. Avise a sus vecinos con «Copiar para WhatsApp» y siga también los avisos del SENAMHI y de su agencia agraria.",
    ],
    hablado: "¿Qué hago si dice helada fuerte? Riegue en la tarde: el suelo húmedo guarda más calor. Cubra los almácigos y las hortalizas tiernas con paja o plástico antes de las nueve de la noche. Abrigue a los animales tiernos. Si dice helada negra, no verá escarcha, pero el daño se nota al día siguiente. Avise a sus vecinos con Copiar para WhatsApp y siga también los avisos del SENAMHI y de su agencia agraria.",
  },
  {
    id: "lluvia",
    pregunta: "¿Sirve para saber si va a llover?",
    respuesta: [
      "No. El modelo solo calcula temperatura, humedad y viento. No predice lluvia, nieve, granizo, nubes ni tormentas.",
      "De noviembre a abril es temporada de lluvias en la cordillera: para la lluvia, consulte los avisos del SENAMHI.",
    ],
  },
  {
    id: "senamhi",
    pregunta: "¿Reemplaza al SENAMHI?",
    respuesta: [
      "No. El SENAMHI es la institución oficial del tiempo en el Perú y sus avisos son los que valen. Esta página es solo un apoyo para decidir.",
      "Tampoco reemplaza a un guía de montaña ni las normas del Parque Nacional Huascarán.",
    ],
  },
  {
    id: "ejemplo",
    pregunta: "¿Por qué dice «Datos de ejemplo»?",
    respuesta: [
      "Cuando la página todavía no tiene el pronóstico del modelo, muestra números inventados para enseñar cómo funciona. Esos números no son reales: no los use para decidir.",
      "Cuando arriba dice «Pronóstico» con fecha y hora, ya son datos del modelo.",
    ],
  },
  {
    id: "whatsapp",
    pregunta: "¿Cómo comparto el aviso por WhatsApp?",
    respuesta: [
      "En «Mi chacra», toque «Copiar para WhatsApp» (en «Mi distrito», «Copiar comunicado»). Abajo aparece un mensaje que confirma que se copió.",
      "Abra WhatsApp y entre al grupo. Mantenga el dedo sobre el cuadro donde se escribe, toque «Pegar» y envíe el mensaje.",
    ],
  },
  {
    id: "datos-moviles",
    pregunta: "¿Gasta muchos datos?",
    respuesta: [
      "La primera vez descarga unos 4 a 5 MB: la foto satelital, el relieve y el pronóstico.",
      "Las siguientes veces suele gastar menos, porque el navegador guarda la foto y el relieve; el pronóstico (cerca de 1 MB) se vuelve a bajar cuando hay uno nuevo. El mapa en 3D también gasta batería.",
    ],
    hablado: "¿Gasta muchos datos? La primera vez descarga unos cuatro a cinco megas: la foto satelital, el relieve y el pronóstico. Las siguientes veces suele gastar menos, porque el navegador guarda la foto y el relieve; el pronóstico, cerca de un mega, se vuelve a bajar cuando hay uno nuevo. El mapa en tres D también gasta batería.",
  },
  {
    id: "internet",
    pregunta: "¿Funciona sin internet?",
    respuesta: [
      "No. Necesita internet para abrir la página y traer el pronóstico.",
      "Si va a un lugar sin señal, antes de salir copie el aviso o tome una captura de la pantalla.",
    ],
  },
  {
    id: "termometro",
    pregunta: "¿Por qué no coincide con mi termómetro?",
    respuesta: [
      "Cada cuadrito de 3 km tiene una sola temperatura, como un promedio de su ladera. Su chacra puede estar más arriba o más abajo, en una hondonada donde se junta el aire frío, o cerca de un río.",
      "Además, el pronóstico es una estimación. Si con el tiempo nota que en su chacra siempre hace más frío que lo que dice la página, téngalo en cuenta al leerla.",
    ],
    hablado: "¿Por qué no coincide con mi termómetro? Cada cuadrito de tres kilómetros tiene una sola temperatura, como un promedio de su ladera. Su chacra puede estar más arriba o más abajo, en una hondonada donde se junta el aire frío, o cerca de un río. Además, el pronóstico es una estimación. Si con el tiempo nota que en su chacra siempre hace más frío que lo que dice la página, téngalo en cuenta al leerla.",
  },
  {
    id: "mapa",
    pregunta: "¿Cómo muevo el mapa?",
    respuesta: [
      "Arrastre el mapa con un dedo o con el ratón para girarlo e inclinarlo. En la computadora, la rueda del ratón lo acerca o lo aleja.",
      "En «Mi chacra», «Voy a subir» y «Mi distrito», si toca un lugar en el mapa, la página lo elige. En la computadora, el botón ◎ devuelve el mapa a su lugar.",
    ],
    hablado: "¿Cómo muevo el mapa? Arrastre el mapa con un dedo o con el ratón para girarlo e inclinarlo. En la computadora, la rueda del ratón lo acerca o lo aleja. En Mi chacra, Voy a subir y Mi distrito, si toca un lugar en el mapa, la página lo elige. En la computadora, un botón redondo al costado devuelve el mapa a su lugar.",
  },
  {
    id: "escuchar",
    pregunta: "¿Puedo oír en vez de leer?",
    respuesta: [
      "Sí. Toque «Escuchar» y la página le lee el aviso en voz alta, con la voz de su celular o computadora. Tóquelo otra vez para que se calle.",
      "Si su navegador no tiene voz, el botón no aparece.",
    ],
  },
];

/** Rótulos del panel de ayuda. */
export const TEXTOS_AYUDA = {
  boton: "Ayuda",
  botonAria: "Abrir la ayuda",
  titulo: "Ayuda",
  cerrar: "Cerrar",
  verGuia: "Ver la guía de esta pantalla",
  sinGuia: "Entre a «Mi chacra», «Voy a subir», «Voy a viajar» o «Mi distrito» y vuelva aquí para ver la guía de esa pantalla.",
  preguntas: "Preguntas frecuentes",
  glosario: "Palabras que puede no conocer",
  buscar: "Buscar una palabra",
  buscarEjemplo: "Por ejemplo: helada",
  ninguna: "Ninguna palabra coincide. Pruebe con otra o borre lo escrito.",
  ejemplo: "Ejemplo:",
};
