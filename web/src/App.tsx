import { useEffect, useRef, useState } from "react";
import { cargarPronostico } from "./datos/cargar";
import type { Celdas } from "./datos/formato";
import { Modelo } from "./datos/modelo";
import { Escena } from "./escena";
import { tienda, useEstado } from "./estado";
import { iniciarMotor, type Terreno } from "./motor/motor";
import { Barra } from "./ui/Barra";
import { Carga } from "./ui/Carga";
import { EscenaCtx } from "./ui/contexto";
import { instalarEfectos } from "./ui/efectos";
import { Portada } from "./ui/Portada";
import { CON_RELOJ, SelectorMapa, Vistas } from "./ui/Vistas";

async function leerCeldas(): Promise<Celdas> {
  const r = await fetch("terreno/celdas.json");
  if (!r.ok) throw new Error(`terreno/celdas.json: ${r.status}`);
  return (await r.json()) as Celdas;
}

function terrenoDe(c: Celdas, M: Modelo): Terreno {
  const hua = M.lugar("Huascarán");
  return {
    marco: c.marco, lat0: c.lats[0], lat1: c.lats[c.lats.length - 1], lon0: c.lons[0], lon1: c.lons[c.lons.length - 1],
    F: c.filas, C: c.cols, altoUrl: `terreno/${c.alto.archivo}`, altoW: c.alto.ancho, altoH: c.alto.alto, satUrl: `terreno/${c.sat.archivo}`,
    gfsMapa: M.gfsMapa, centro: { lat: hua.lat, lon: hua.lon },
    luces: M.lugares.filter((L) => /capital|zona_agricola/.test(L.t)).map((L) => ({ lat: L.lat, lon: L.lon, grande: /provincia/.test(L.t) })),
  };
}

/** Sincroniza las clases del <body> con el estado (el CSS cambia de tema con ellas). */
function useClasesBody() {
  const e = useEstado((s) => s);
  useEffect(() => {
    const b = document.body.classList;
    b.toggle("cargando", e.cargando);
    b.toggle("en-vista", e.enVista);
    b.toggle("en-portada", !e.enVista);
    b.toggle("saliendo", e.saliendo);
    b.toggle("vista-lista", e.vistaLista);
    b.toggle("con-reloj", !!e.vista && CON_RELOJ.includes(e.vista));
    b.toggle("ligero", e.ligero);
  }, [e.cargando, e.enVista, e.saliendo, e.vistaLista, e.vista, e.ligero]);
}

export function App() {
  const lienzo = useRef<HTMLCanvasElement>(null), chispas = useRef<HTMLCanvasElement>(null);
  const [escena, setEscena] = useState<Escena | null>(null);
  const [celdas, setCeldas] = useState<Celdas | null>(null);
  const [error, setError] = useState<string | null>(null);
  const aviso = useEstado((e) => e.aviso);
  useClasesBody();

  useEffect(() => (chispas.current ? instalarEfectos(chispas.current) : undefined), []);

  useEffect(() => {
    let vivo = true, sc: Escena | null = null, progreso = 0;
    (async () => {
      try {
        const [c, p] = await Promise.all([leerCeldas(), cargarPronostico()]);
        if (!vivo) return;
        setCeldas(c);
        const M = new Modelo(p, c);
        const E = iniciarMotor(lienzo.current!, terrenoDe(c, M), {
          progreso: (x) => { progreso = x; sc?.progresoReal(x); },
          interp: (a, col, fila) => M.interp(a, col, fila),
        });
        sc = new Escena(M, E);
        sc.progresoReal(progreso);
        setEscena(sc);
        await E.cargar();
      } catch (err) {
        if (!vivo) return;
        const msg = err instanceof Error ? err.message : String(err);
        setError(/WebGL/.test(msg) ? "Este navegador no puede mostrar el relieve 3D (WebGL)." : `No se pudo cargar la página: ${msg}`);
        tienda.set({ error: msg });
      }
    })();
    return () => { vivo = false; sc?.destruir(); };
  }, []);

  return (
    <>
      <canvas id="lienzo" ref={lienzo} aria-label="Relieve 3D de la Cordillera Blanca con imagen satelital y capas del pronóstico" />
      <div id="anot" aria-hidden="true" />
      <canvas id="chispas" ref={chispas} aria-hidden="true" />
      <div className="grano" aria-hidden="true" />
      <div className="vineta" aria-hidden="true" />
      <div id="alba" aria-hidden="true" />
      <div id="cursor" aria-hidden="true"><i /><span /></div>
      <Carga escena={escena} dem={celdas?.dem ?? null} filas={celdas?.filas ?? 70} cols={celdas?.cols ?? 35} error={error} />
      {escena && (
        <EscenaCtx.Provider value={escena}>
          <Barra />
          <Portada />
          <Vistas />
          <SelectorMapa />
        </EscenaCtx.Provider>
      )}
      <div id="tip" />
      <div id="aviso-copia" role="status" className={aviso ? "si" : ""}>{aviso}</div>
    </>
  );
}
