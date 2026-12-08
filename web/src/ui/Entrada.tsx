/* Entrada de la página: 1) elegir idioma (y sonido) y 2) elegir para qué se va a usar (cuatro
   paneles con imagen). Mientras tanto el motor 3D y el pronóstico cargan detrás. Los paneles
   muestran un dato real del pronóstico (los mismos resúmenes de las tarjetas de la portada) y la
   invitación «Recórrala aquí» lleva a la portada 3D; su línea fina es el avance real del mapa. */
import { useEffect, useRef, useState, type JSX } from "react";
import type { Escena } from "../escena";
import { useEstado, type Vista } from "../estado";
import { elegirIdioma, ir } from "../navegacion";
import { AVISO_QUECHUA, BotonSonido } from "./BotonSonido";
import { fondoCategoria } from "./categorias";
import { Icono } from "./Iconos";

const BASE = import.meta.env.BASE_URL;
/* Ruta completa del fondo: dentro de una variable CSS, una ruta relativa se resuelve desde la hoja
   de estilos (assets/) y no desde la página, y en GitHub Pages la imagen no se encontraba. */
const fondoIdioma = (f: string) => `url("${new URL(`${BASE}entrada/${f}`, document.baseURI).href}")`;
const conHover = () => matchMedia("(hover: hover)").matches;

const SVG = (hijos: JSX.Element, extra?: string) => <svg viewBox="0 0 24 24" aria-hidden="true" className={extra}>{hijos}</svg>;
const I_SON = SVG(<><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></>);
const I_MUDO = SVG(<><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="m17 9 5 6M22 9l-5 6" /></>);
const I_FLECHA = (c?: string) => SVG(<path d="M5 12h14M13 6l6 6-6 6" />, c);
const I_CUBO = SVG(<><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" /><path d="m3 7 9 5 9-5M12 12v10" /></>, "cubo");

interface Opcion { v: Exclude<Vista, "como">; quien: string; pregunta: string; texto: string; boton: string }
const OPCIONES: Opcion[] = [
  { v: "chacra", quien: "Mi chacra · Agricultores", pregunta: "¿Va a helar hoy en mi chacra?", boton: "Ver mi chacra",
    texto: "Aquí verá si hiela esta noche, a qué hora hará más frío y qué hacer antes: regar, cubrir almácigos, abrigar a los animales." },
  { v: "viajar", quien: "Voy a viajar · Conductores", pregunta: "¿Habrá hielo en la carretera?", boton: "Ver mi ruta",
    texto: "Aquí verá en qué tramos de la ruta por Punta Olímpica puede haber hielo y a qué hora conviene salir." },
  { v: "subir", quien: "Voy a subir · Montaña", pregunta: "¿A qué hora es mejor subir?", boton: "Ver la montaña",
    texto: "Aquí verá el frío y el viento en la montaña, y la mejor hora del día para subir a la Laguna 69, el Huascarán y otros destinos." },
  { v: "distrito", quien: "Mi distrito · Municipalidades", pregunta: "¿A qué sectores avisar primero?", boton: "Ver mi distrito",
    texto: "Aquí verá qué distritos tienen más riesgo de helada esta noche y un comunicado listo para enviar a los productores." },
];

/** Pantalla 1: dos mitades, español | quechua, cada una con entrar con o sin sonido. */
function Idioma({ activa }: { activa: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (activa) ref.current?.focus({ preventScroll: true }); }, [activa]);
  return (
    <section ref={ref} tabIndex={-1} className={`ent-pantalla ent-idioma${activa ? "" : " oculta"}`} aria-label="Elegir idioma" aria-hidden={!activa} inert={!activa}>
      <div className="ent-marca"><span className="marca"><i />Cordillera a 3 km</span></div>
      <div className="ent-mitad es" style={{ "--fondo": fondoIdioma("idioma-es.jpg") } as React.CSSProperties}>
        <div className="ent-etiq">Español</div>
        <h2 className="ent-saludo">Bienvenido</h2>
        <p className="ent-bajada">El pronóstico de su chacra, su camino y su montaña, afinado quebrada por quebrada en el Callejón de Huaylas.</p>
        <div className="ent-entradas">
          <button className="ent-btn lleno" onClick={() => elegirIdioma("es", true)}>{I_SON} Entrar con sonido</button>
          <button className="ent-btn" onClick={() => elegirIdioma("es", false)}>{I_MUDO} Entrar sin sonido</button>
        </div>
      </div>
      <div className="ent-mitad qu" lang="qu" style={{ "--fondo": fondoIdioma("idioma-qu.jpg") } as React.CSSProperties}>
        <div className="ent-etiq">Runa simi · Quechua</div>
        <h2 className="ent-saludo">Allillanchu</h2>
        <p className="ent-bajada" lang="es">[Texto en quechua de Áncash en preparación: aquí irá la misma bienvenida traducida.]</p>
        <div className="ent-entradas">
          <button className="ent-btn lleno" onClick={() => elegirIdioma("qu", true)}>{I_SON} Yaykuy · con sonido</button>
          <button className="ent-btn" onClick={() => elegirIdioma("qu", false)}>{I_MUDO} Yaykuy · sin sonido</button>
        </div>
        <span className="ent-provisional" lang="es">Traducción provisional: debe revisarla un hablante de quechua de Áncash.</span>
      </div>
      <p className="ent-creditos-idioma">Fotos vía Wikimedia Commons: Huascarán, ZiaLater (dominio público); Cordillera Negra desde Caraz, James W. Sykes (CC BY-SA 4.0).</p>
    </section>
  );
}

/** Dato de muestra de un panel: sale del pronóstico cargado; mientras tanto, «Calculando…». */
function Dato({ escena, v, error }: { escena: Escena | null; v: Vista; error: string | null }) {
  const r = escena?.resumen[v];
  if (!r) return <div className="ent-dato espera">{error ? "No se pudo cargar el pronóstico." : "Calculando…"}</div>;
  return (
    <div className="ent-dato">
      <b>{r.b}</b> <span>{r.s}</span>
      {r.cat && <span className="ent-pill" style={{ background: fondoCategoria(r.cat.c, r.cat.nivel), color: r.cat.claro ? "var(--tinta)" : "#fff" }}>{r.cat.t}</span>}
    </div>
  );
}

/** Invitación a la portada 3D; la línea bajo «Recórrala aquí» es el avance real de carga del mapa. */
function Recorrer() {
  const carga = useEstado((e) => e.carga), listo = useEstado((e) => e.mapaListo);
  const pct = listo ? 100 : Math.round(carga * 100);
  return (
    <button className={`ent-recorrer${listo ? " listo" : ""}`} onClick={() => ir("inicio")}
      title="El mapa 3D se carga en segundo plano mientras usted elige"
      aria-label={`¿Quiere ver toda la cordillera en 3D? Recórrala aquí. ${listo ? "El mapa 3D está listo." : `Mapa 3D cargado al ${pct} %.`}`}>
      <span className="preg">¿Quiere ver toda la cordillera en 3D?</span>
      <span className="accion">{I_CUBO}Recórrala aquí{I_FLECHA("fl")}<span className="linea" /><span className="barrita" style={{ width: `${pct}%` }} /></span>
    </button>
  );
}

/** Pantalla 2: cuatro paneles de usuario. Con ratón, el panel se abre al pasar y un clic entra;
    en pantallas táctiles, el primer toque abre el panel y el botón de adentro entra. */
function Paneles({ activa, escena, error }: { activa: boolean; escena: Escena | null; error: string | null }) {
  const ref = useRef<HTMLHeadingElement>(null), idioma = useEstado((e) => e.idioma);
  const [abierto, setAbierto] = useState<number | null>(null);
  useEffect(() => { if (activa) ref.current?.focus({ preventScroll: true }); else setAbierto(null); }, [activa]);
  return (
    <section className={`ent-pantalla ent-usuarios${activa ? "" : " oculta"}`} aria-label="¿Para qué lo va a usar?" aria-hidden={!activa} inert={!activa}>
      <div className="ent-barra">
        <span className="marca"><i /><span>Cordillera a 3 km</span></span>
        <button className="ent-chip" title="Cambiar idioma" aria-label="Cambiar idioma (español o quechua)" onClick={() => ir("idioma")}>ES · QU</button>
        <BotonSonido />
      </div>

      <div className="ent-pregunta">
        <Recorrer />
        <h1 ref={ref} tabIndex={-1}>¿Para qué lo va a usar hoy?</h1>
        <p>Pase el cursor o toque una opción.</p>
        {idioma === "qu" && <p className="ent-aviso-qu" role="note">{AVISO_QUECHUA}</p>}
      </div>

      <div className="ent-paneles">
        {OPCIONES.map((o, i) => (
          <article key={o.v} className={`ent-panel${abierto === i ? " abierto" : ""}${escena?.resumen[o.v]?.alerta ? " con-alerta" : ""}`} aria-labelledby={`ent-p-${o.v}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              if (conHover()) ir(o.v); else setAbierto(i);
            }}>
            <div className="fondo" style={{ backgroundImage: `url(${BASE}entrada/${o.v}.jpg)` }} aria-hidden="true" />
            {escena?.resumen[o.v]?.alerta && <div className="ent-alerta"><i aria-hidden="true" />{escena.resumen[o.v].alerta}</div>}
            <Icono vista={o.v} />
            <div className="quien">{o.quien}</div>
            <h2 id={`ent-p-${o.v}`}>{o.pregunta}</h2>
            <div className="mas">
              <p>{o.texto}</p>
              <Dato escena={escena} v={o.v} error={error} />
              <div className="ir"><button className="ent-btn lleno" onClick={() => ir(o.v)}>{o.boton} {I_FLECHA()}</button></div>
            </div>
          </article>
        ))}
      </div>

      <div className="ent-pie">
        <span>¿Curioso?</span> <button onClick={() => ir("como")}>Cómo funciona el pronóstico</button> <span aria-hidden="true">·</span> <button onClick={() => ir("idioma")}>Volver al idioma</button>
        <span className="ent-creditos">Fotos vía Wikimedia Commons: chacras, Fronsvir (CC BY-SA 4.0); Laguna 69, Christian Cruzado (CC BY 2.0); Túnel Punta Olímpica, Manuel Roca (CC BY-SA 3.0); Plaza de Armas de Huaraz, Andy.pm (CC BY-SA 4.0).</span>
      </div>
    </section>
  );
}

export function Entrada({ escena, error }: { escena: Escena | null; error: string | null }) {
  const pantalla = useEstado((e) => e.pantalla);
  return (
    <>
      <Idioma activa={pantalla === "idioma"} />
      <Paneles activa={pantalla === "paneles"} escena={escena} error={error} />
    </>
  );
}
