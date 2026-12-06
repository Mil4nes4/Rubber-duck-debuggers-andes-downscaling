import { useLayoutEffect, useRef, useState } from "react";
import { useEstado, VISTAS } from "../estado";
import { useEscena } from "./contexto";
import { NOMBRES } from "./Iconos";

/** Barra superior: oscura en la portada, clara en las vistas. */
export function Barra() {
  const S = useEscena(), M = S.M;
  const vista = useEstado((e) => e.vista), sonido = useEstado((e) => e.sonido);
  const nav = useRef<HTMLElement>(null), [pildora, setPildora] = useState({ left: 0, width: 0 });
  const actual = vista ?? "inicio";

  useLayoutEffect(() => {
    const medir = () => {
      const on = nav.current?.querySelector<HTMLElement>("button.on");
      if (on) setPildora({ left: on.offsetLeft, width: on.offsetWidth });
    };
    medir();
    addEventListener("resize", medir);
    return () => removeEventListener("resize", medir);
  }, [actual]);

  const generado = new Date(M.meta.generado_utc);
  const sello = M.ejemplo
    ? "Datos de ejemplo"
    : `Pronóstico · ${generado.toLocaleString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`;

  return (
    <header id="barra">
      <a className="marca" href="#inicio" onClick={(e) => { e.preventDefault(); S.irA("inicio"); }}><i /><span>Cordillera a 3 km</span></a>
      <nav className="pestanas" ref={nav} aria-label="Secciones">
        <button className={actual === "inicio" ? "on" : ""} onClick={() => S.irA("inicio")}>Inicio</button>
        {VISTAS.map((v) => (
          <button key={v} className={actual === v ? "on" : ""} aria-current={actual === v ? "page" : undefined} onClick={() => S.irA(v)}>{NOMBRES[v].t}</button>
        ))}
        <span className="pildora" style={{ left: pildora.left, width: pildora.width }} />
      </nav>
      <div className="barra-der">
        <button className="sonido" aria-pressed={sonido} title="Sonido" onClick={() => S.alternarSonido()}>
          <span className="ondas"><i /><i /><i /><i /></span><b>Sonido</b>
        </button>
        <span className={`ejemplo${M.ejemplo ? "" : " real"}`} title={M.meta.modelo.descripcion ?? ""}>{sello}</span>
      </div>
    </header>
  );
}
