/* Textos del uso con poca señal: bloque de texto de la pantalla de carga (ui/Carga.tsx), aviso de
 * pronóstico guardado junto al sello (ui/vistas/comunes.tsx) y la sección de la Ayuda.
 * Quechua de Áncash SIN revisar por un hablante nativo: certeza baja en todas las entradas. */
import type { Entrada } from "./textos";

const NUEVA = "traducción nueva, sin revisar";

export const TEXTOS_OFFLINE = {
  "carga.texto.titulo": { es: "Ya llegó el pronóstico de hoy", qu: "Kanan punchawpa pronósticonqa chaamushqanam", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: título del bloque de texto que aparece antes que el mapa. Revisar con hablante." },
  "carga.texto.mapa": { es: "El mapa sigue cargando. Mientras tanto, aquí tiene la respuesta corta de cada tarea.", qu: "Mapaqa kargakuykanraqmi. Chaykamaqa, kaychaw llapan rurapaq pisilla kutichiita rikanki.", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: bajada del bloque de texto. «rura» = tarea; revisar con hablante." },
  "carga.texto.abrir": { es: "Abrir", qu: "Kichay", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: botón de cada tarea. Revisar con hablante." },
  "carga.texto.abrir.aria": { es: "Abrir {vista}", qu: "{vista}ta kichay", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: nombre accesible del botón (con el nombre de la tarea). Revisar con hablante." },
  "carga.texto.abriendo": { es: "Abriendo {vista}… el mapa termina de cargar.", qu: "{vista}ta kichaykaa… mapaqa kargakuykanraqmi.", certeza: "baja", fuente: NUEVA, nota: "ui/Carga.tsx: aviso tras tocar «Abrir» mientras el mapa sigue cargando. Revisar con hablante." },
  "offline.sello": { es: "Sin señal: mostrando el último pronóstico guardado (de {fecha}).", qu: "Mana señalnintsu: qepa waqaychashqa pronósticota rikatsiykaa ({fecha}manta).", certeza: "baja", fuente: NUEVA, nota: "ui/vistas/comunes.tsx y ui/Carga.tsx: junto al sello cuando los datos salen de lo guardado en el celular. Revisar con hablante." },
  "offline.ayuda.t": { es: "Sin señal", qu: "Mana señalnintsu", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx: título de la sección. Revisar con hablante." },
  "offline.ayuda.guardado": { es: "Si abrió la página una vez con señal, se queda guardada: sin señal verá el último pronóstico que se guardó.", qu: "Huk kutilla señalwan páginata kichashqa kaptiykiqa, waqaychashqam qeedan: mana señal kaptinqa, qepa waqaychashqa pronósticota rikanki.", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx. Revisar con hablante." },
  "offline.ayuda.inicio": { es: "Para tenerla a mano, agréguela a la pantalla de inicio del celular. En Chrome: menú ⋮ → «Agregar a la pantalla principal». En iPhone (Safari): botón Compartir → «Agregar a inicio».", qu: "Makiykichaw kananpaq, celularnikipa qallanan pantallanman yapay. Chromechaw: menú ⋮ → «Agregar a la pantalla principal». iPhonechaw (Safari): Compartir botón → «Agregar a inicio».", certeza: "baja", fuente: NUEVA, nota: "ui/ayuda/Ayuda.tsx. Los nombres de los menús se dejan en castellano (así aparecen en el celular). Revisar con hablante." },
} as const satisfies Record<string, Entrada>;
