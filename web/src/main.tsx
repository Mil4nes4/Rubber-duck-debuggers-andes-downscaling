import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./estilos/estilo.css";
import "./estilos/entrada.css";
import "./estilos/marca.css";
import "./estilos/sin3d.css";
import "./estilos/transicion.css";
import "./estilos/hoja.css";
import "./estilos/pictos.css";
import "./estilos/mejoras.css";
import "./estilos/ambiente.css";

createRoot(document.getElementById("raiz")!).render(<StrictMode><App /></StrictMode>);

/* Uso sin señal: service worker escrito a mano (public/sw.js), solo en la compilación publicada.
   Rutas relativas: sirve en GitHub Pages (/<repo>/), en /pagina/ y en local. updateViaCache "none":
   el navegador revisa sw.js sin su caché HTTP, así una versión nueva se detecta en la siguiente visita. */
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" }).catch(() => { /* sin service worker: la página funciona igual con red */ });
  });
}
