/* Claves del modo sin 3D (sin3d.ts, motor/plano.ts, ui/PortadaSimple.tsx, ui/Interruptor3d.tsx).
 * Quechua de Áncash (Quechua I, Huaylas) con las convenciones de textos.ts. SIN revisar por un
 * hablante nativo: certeza baja en todas las entradas nuevas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_SIN3D = {
  "sin3d.ver2d": { es: "Ver sin 3D (más liviano)", qu: "Mana 3Dyuq rikay (mas pisi llasaq)", certeza: "baja", fuente: NUEVA, nota: "ui/Interruptor3d.tsx. «pisi llasaq» = poco pesado (liviano); validar." },
  "sin3d.ver3d": { es: "Ver en 3D", qu: "3Dchaw rikay", certeza: "baja", fuente: NUEVA, nota: "ui/Interruptor3d.tsx. Locativo -chaw." },
  "sin3d.ver2d.title": { es: "Mapa plano que carga más rápido y gasta menos datos y batería. El pronóstico es el mismo.", qu: "Pampa mapa, mas utqaylla kargakun y pisi datosta y bateríata gastan. Pronósticoqa kikinmi.", certeza: "baja", fuente: NUEVA, nota: "ui/Interruptor3d.tsx: título del botón." },
  "sin3d.ver3d.title": { es: "Relieve 3D con imagen satelital (necesita un equipo y una conexión más rápidos).", qu: "3D hirkakuna satélite fotowan (mas utqay equipota y conexiónta munan).", certeza: "baja", fuente: NUEVA, nota: "ui/Interruptor3d.tsx: título del botón." },
  "sin3d.carga.btn": { es: "Ver el pronóstico sin 3D", qu: "Pronósticota mana 3Dyuq rikay", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: salida cuando el relieve 3D no puede mostrarse." },
  "sin3d.portada.frase": { es: "El pronóstico de su chacra, su camino y su montaña.", qu: "Chakraykipa, ñanniykipa y hirkaykipa pronósticon.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx. Misma frase que el comienzo de ent.qu.bajada." },
  "sin3d.portada.titulo": { es: "La cordillera, a 3 km", qu: "Cordilleraqa, 3 km-man", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx: título de la portada sin 3D." },
  "sin3d.portada.mapa": { es: "Mapa: heladas de la próxima noche en la zona agrícola, en cuadros de 3 km. Toque un lugar para ver su pronóstico.", qu: "Mapa: shamuq paqaspa qasankuna chakra kaqchaw, 3 km cuadrokunachaw. Huk kitita tupay pronósticonta rikanaykipaq.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx: qué muestra el mapa plano." },
  "sin3d.motivo.manual": { es: "Está viendo la versión liviana, sin 3D.", qu: "Pisi llasaq versiónta rikaykanki, mana 3Dyuq.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx." },
  "sin3d.motivo.webgl": { es: "Este navegador no puede mostrar el relieve 3D: le mostramos el pronóstico en un mapa plano.", qu: "Kay navegadorqa manam 3D hirkakunata rikatsiyta puedintsu: pronósticota pampa mapachaw rikatsiikiyaa.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx. Causativo -tsi- como app.error.webgl." },
  "sin3d.motivo.debil": { es: "Su equipo o su conexión son limitados: le mostramos la versión liviana, sin 3D.", qu: "Equipoyki o conexiónniki pisillam: pisi llasaq versiónta rikatsiikiyaa, mana 3Dyuq.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx." },
  "sin3d.motivo.lento": { es: "El 3D iba lento en su equipo: cambiamos a la versión liviana.", qu: "3Dqa equipoykichaw pasaypa ullqalla karqan: pisi llasaq versiónman tikratsiyaa.", certeza: "baja", fuente: NUEVA, nota: "ui/PortadaSimple.tsx y aviso breve." },
  "sin3d.aviso.auto": { es: "Se cambió a la versión sin 3D (más liviana). Puede volver al 3D en «Ayuda».", qu: "Mana 3Dyuq versiónman tikrakurqan (mas pisi llasaq). «Yanapay»chaw 3Dman kutiyta puedinki.", certeza: "baja", fuente: NUEVA, nota: "App.tsx: aviso breve al cambiar solo. «Yanapay» = nombre del botón de ayuda en quechua." },
  "sin3d.lienzo.aria": { es: "Mapa plano de la Cordillera Blanca con la grilla de 3 km y la capa del pronóstico", qu: "Cordillera Blancapa pampa mapan 3 km grillawan y pronósticopa capanwan", certeza: "baja", fuente: NUEVA, nota: "App.tsx: etiqueta del lienzo en el modo sin 3D." },
  "sin3d.ayuda.t": { es: "Versión liviana", qu: "Pisi llasaq versión", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: título de la sección." },
  "sin3d.ayuda.d": { es: "Sin 3D, la página muestra un mapa plano: carga más rápido y gasta menos datos y batería. Las respuestas, tablas y avisos son los mismos.", qu: "Mana 3Dyuq, páginaqa pampa mapata rikatsin: mas utqaylla kargakun y pisi datosta y bateríata gastan. Kutichiikuna, tablakuna y willakuykuna kikinmi.", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx." },
} as const satisfies Record<string, Entrada>;
