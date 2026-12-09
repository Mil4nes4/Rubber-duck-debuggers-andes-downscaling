import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./estilos/estilo.css";
import "./estilos/entrada.css";
import "./estilos/marca.css";
import "./estilos/sin3d.css";
import "./estilos/transicion.css";
import "./estilos/hoja.css";

createRoot(document.getElementById("raiz")!).render(<StrictMode><App /></StrictMode>);
