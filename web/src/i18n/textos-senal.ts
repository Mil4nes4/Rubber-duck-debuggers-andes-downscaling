/* Claves de la señal baja y la red: carga lenta (ui/Carga.tsx), aviso de versión liviana automática
 * (ui/AvisoLiviana.tsx), franja sin internet (ui/AvisoRed.tsx), enlace en la entrada de idioma
 * (ui/Entrada.tsx) y sección «Si tiene poca señal» de la ayuda (ui/ayuda/Ayuda.tsx).
 * Quechua de Áncash con las convenciones de textos.ts. SIN revisar por un hablante nativo: certeza baja. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_SENAL = {
  /* ---------- ui/Carga.tsx: carga lenta ---------- */
  "senal.lenta.titulo": { es: "¿No carga el mapa?", qu: "¿Mapaqa mana kargakunchu?", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: título de la tarjeta de carga lenta. Revisar con hablante." },
  "senal.lenta.texto": { es: "Con poca señal, use la versión liviana: mapa plano, mismo pronóstico y carga más rápido.", qu: "Pisi señalwan kaptiyki, pisi llasaq versiónta utilizay: pampa mapa, kikin pronóstico y utqaylla kargakun.", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: texto de la tarjeta. Revisar con hablante." },
  "senal.lenta.usar": { es: "Usar versión liviana (2D)", qu: "Pisi llasaq versiónta (2D) utilizay", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: botón principal de la tarjeta. Revisar con hablante." },
  "senal.lenta.esperar": { es: "Seguir esperando", qu: "Suyaykuy", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: botón secundario; oculta la tarjeta. Revisar con hablante." },

  /* ---------- ui/Carga.tsx: sin conexión ---------- */
  "senal.error.sinConexion": { es: "Sin conexión. Revise sus datos móviles o el wifi y toque Reintentar.", qu: "Manan conexiónchu. Datos móvilesniykita o wifiniykita qhawariy, Reintentar llapiy.", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: error de carga sin red. Revisar con hablante." },
  "senal.error.reintentar": { es: "Reintentar", qu: "Huk kutiy ruway", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: botón que recarga la página. Revisar con hablante." },

  /* ---------- ui/AvisoRed.tsx: franja de red ---------- */
  "senal.offline.franja": { es: "Sin internet. Lo que ya cargó sigue a la vista; el pronóstico se actualizará cuando vuelva la señal.", qu: "Manan internetchu. Kargasqanqa ñawiykipin kashan; señal kutimuptinqa pronósticoqa musqunqa.", certeza: "baja", fuente: NUEVA, nota: "ui/AvisoRed.tsx: franja mientras no hay conexión. Revisar con hablante." },
  "senal.online.franja": { es: "Conexión de nuevo", qu: "Conexiónqa kutimun", certeza: "baja", fuente: NUEVA, nota: "ui/AvisoRed.tsx: franja de 3 s al volver la conexión. Revisar con hablante." },

  /* ---------- ui/AvisoLiviana.tsx: versión liviana automática ---------- */
  "senal.liviana.aviso": { es: "Abrimos la versión liviana porque su señal o su equipo va lento. Para ver el relieve en 3D, toque 3D.", qu: "Pisi llasaq versiónta kichanakurqan, señalniki o equiponiki pasaypa ullqallanmi kashan. 3D hirkata rikanaykipaq, 3Dta llapiy.", certeza: "baja", fuente: NUEVA, nota: "ui/AvisoLiviana.tsx: aviso de una vez, con X. Revisar con hablante." },
  "senal.liviana.cerrar": { es: "Cerrar aviso", qu: "Willakuyta wisqay", certeza: "baja", fuente: NUEVA, nota: "ui/AvisoLiviana.tsx: aria-label de la X. Revisar con hablante." },

  /* ---------- ui/Entrada.tsx: enlace en la pantalla de idioma ---------- */
  "senal.entrada.enlace": { es: "¿Poca señal? Entrar en versión liviana (2D)", qu: "¿Pisi señalchu? Pisi llasaq versiónman (2D) yaykuy", certeza: "baja", fuente: NUEVA, nota: "ui/Entrada.tsx: enlace bajo las mitades de idioma. Revisar con hablante." },
  "senal.entrada.activa": { es: "Versión liviana (2D) activa. Elija su idioma.", qu: "Pisi llasaq versión (2D) kallpachasqa. Simiykita akllay.", certeza: "baja", fuente: NUEVA, nota: "ui/Entrada.tsx: texto cuando la versión liviana ya está activa. Revisar con hablante." },

  /* ---------- ui/ayuda/Ayuda.tsx: poca señal ---------- */
  "senal.ayuda.t": { es: "Si tiene poca señal", qu: "Pisi señal kaptiyki", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: título de la sección. Revisar con hablante." },
  "senal.ayuda.liviana": { es: "Use la versión liviana 2D: toque «Ver sin 3D (más liviano)». Carga más rápido.", qu: "Pisi llasaq 2D versiónta utilizay: «Mana 3Dyuq rikay (mas pisi llasaq)» llapiy. Utqaylla kargakun.", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: punto 1 de la sección. Revisar con hablante." },
  "senal.ayuda.wa": { es: "Cuando tenga señal, comparta el aviso por WhatsApp. El aviso se lee sin internet.", qu: "Señal kaptiyki, willakuyta WhatsAppwan apatsiy. Willakuyta internetniyoq mana kaptinpas rikankim.", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: punto 2 de la sección. Revisar con hablante." },
  "senal.ayuda.escuchar": { es: "«Escuchar» lee el aviso en voz alta, para quien no puede leerlo.", qu: "«Wiyay» willakuyta sapa rimaywan wiyachin, qillqayta atinmanqa.", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: punto 3 de la sección. Revisar con hablante." },
} as const satisfies Record<string, Entrada>;
