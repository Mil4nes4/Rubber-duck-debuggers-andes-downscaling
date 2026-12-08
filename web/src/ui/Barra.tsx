import { useLayoutEffect, useRef, useState } from "react";
import { tienda, useEstado, VISTAS } from "../estado";
import { ir } from "../navegacion";
import { AVISO_QUECHUA, BotonSonido } from "./BotonSonido";
import { useEscena } from "./contexto";
import { NOMBRES } from "./Iconos";
import { fechaHoraPeru } from "./texto";

/** Barra superior: oscura en la portada, clara en las vistas. «Inicio» y la marca llevan a los
    cuatro paneles de la entrada; «Cordillera 3D» a la portada con el relieve (#inicio). */
export function Barra() {
  const S = useEscena(), M = S.M;
  const vista = useEstado((e) => e.vista), idioma = useEstado((e) => e.idioma);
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

  const sello = M.ejemplo
    ? "Datos de ejemplo"
    : `Pronóstico · ${fechaHoraPeru(M.meta.generado_utc)}`;

  return (
    <header id="barra">
      <a className="marca" href="#elegir" title="Volver a las cuatro opciones" onClick={(e) => { e.preventDefault(); ir("elegir"); }}><i /><span>Cordillera a 3 km</span></a>
      <nav className="pestanas" ref={nav} aria-label="Secciones">
        <button onClick={() => ir("elegir")} title="Las cuatro opciones: chacra, viaje, montaña y distrito">Inicio</button>
        <button className={actual === "inicio" ? "on" : ""} aria-current={actual === "inicio" ? "page" : undefined} onClick={() => S.irA("inicio")}>Cordillera 3D</button>
        {VISTAS.map((v) => (
          <button key={v} className={actual === v ? "on" : ""} aria-current={actual === v ? "page" : undefined} onClick={() => S.irA(v)}>{NOMBRES[v].t}</button>
        ))}
        <span className="pildora" style={{ left: pildora.left, width: pildora.width }} />
      </nav>
      <div className="barra-der">
        {idioma === "qu" && (
          <button className="aviso-qu" title={AVISO_QUECHUA} aria-label={AVISO_QUECHUA}
            onClick={() => { tienda.set({ aviso: AVISO_QUECHUA }); setTimeout(() => tienda.set({ aviso: null }), 4500); }}>
            Quechua · en revisión
          </button>
        )}
        <BotonSonido />
        <span className={`ejemplo${M.ejemplo ? "" : " real"}`} title={M.meta.modelo.descripcion ?? ""}>{sello}</span>
      </div>
    </header>
  );
}
