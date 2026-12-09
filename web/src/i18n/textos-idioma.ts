/* Claves del aviso «¿Volver al quechua?» (ui/AvisoVolverQu.tsx): aparece al pasar de QU a ES en la barra.
 * Se muestra SIEMPRE en quechua y en español, sin depender del idioma actual.
 * Traducción nueva, sin revisar por un hablante nativo: certeza baja en todas las entradas. */
const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_IDIOMA = {
  "idioma.volver.pregunta": { es: "¿Volver al quechua?", qu: "¿Runasimiman kutiyta munankichu?", certeza: "baja", fuente: NUEVA, nota: "AvisoVolverQu.tsx: pregunta del aviso (la línea en español va debajo)." },
  "idioma.volver.boton": { es: "Toque aquí", qu: "Kaychö llapiy", certeza: "baja", fuente: NUEVA, nota: "AvisoVolverQu.tsx: botón que vuelve a QU. «llapiy» = tocar; validar." },
  "idioma.volver.cerrar": { es: "Cerrar", qu: "Wisqay", certeza: "baja", fuente: NUEVA, nota: "AvisoVolverQu.tsx: aria-label de la X del aviso. Validar el verbo para cerrar." },
};
