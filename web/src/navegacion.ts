/* Navegación entre la entrada (idioma y paneles) y la página (portada 3D y vistas). Todo pasa por
   el hash: cada paso de la entrada agrega una entrada al historial, así el botón Atrás del
   navegador vuelve de la vista a los paneles y de los paneles al idioma. Los cambios entre vistas
   dentro de la página siguen reemplazando el hash (Escena.irA), como antes. */
import { CLAVE_IDIOMA, destinoDeHash, leerIdioma, pantallaDe, type Destino } from "./destino";
import type { Escena } from "./escena";
import { tienda } from "./estado";
import type { Idioma } from "./i18n/textos";
import { sonido } from "./sonido";

let escena: Escena | null = null;
/** App registra la escena cuando los datos del pronóstico están listos. */
export function registrarEscena(e: Escena | null) { escena = e; }

export function idiomaGuardado(): Idioma | null {
  try { return leerIdioma(localStorage.getItem(CLAVE_IDIOMA)); } catch { return null; }
}

/** Destino que indica la dirección actual. */
export const destinoActual = (): Destino => destinoDeHash(location.hash, idiomaGuardado(), new URLSearchParams(location.search).has("rapido"));

/** Va a un destino: escribe el hash (como entrada nueva del historial, o reemplazando la actual) y lo aplica. */
export function ir(d: Destino, historial: "nueva" | "reemplazar" = "nueva") {
  if (location.hash !== `#${d}`) {
    if (historial === "nueva") history.pushState(null, "", `#${d}`);
    else history.replaceState(null, "", `#${d}`);
  }
  aplicar(d);
}

/** Muestra la pantalla del destino sin tocar el historial (también lo usa el botón Atrás). Si la
    página aún no entró (sigue «cargando»), la entrada la hace Carga al montarse, leyendo el hash. */
export function aplicar(d: Destino) {
  const p = pantallaDe(d);
  tienda.set({ pantalla: p });
  if (p !== "pagina" || !escena || tienda.get().cargando) return;
  escena.irA(d, true);
}

/** Cambia el idioma al momento (sin recargar ni moverse de pantalla) y lo guarda. */
export function cambiarIdioma(idioma: Idioma) {
  tienda.set({ idioma });
  try { localStorage.setItem(CLAVE_IDIOMA, idioma); } catch { /* sin almacenamiento */ }
}

/** Pantalla de idioma: guarda el idioma y aprovecha el clic (gesto del usuario) para encender el audio. */
export function elegirIdioma(idioma: Idioma, conSonido: boolean) {
  cambiarIdioma(idioma);
  sonido.poner(conSonido);
  tienda.set({ sonido: conSonido });
  if (conSonido) sonido.toque(true);
  ir("elegir");
}

/** Enciende o apaga el sonido (botón de la barra y de los paneles). */
export function alternarSonido() {
  const on = !sonido.on;
  sonido.poner(on);
  tienda.set({ sonido: on });
  if (on) sonido.toque(true);
}
