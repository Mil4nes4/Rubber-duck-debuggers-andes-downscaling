import { useEffect, useRef, useState } from "react";
import { cargarPronostico } from "./datos/cargar";
import { aplicarEscenario, escenarioDeUrl } from "./datos/escenario";
import type { Celdas } from "./datos/formato";
import { Modelo, type DistritoCeldas } from "./datos/modelo";
import { Escena } from "./escena";
import { tienda, useEstado } from "./estado";
import { ta, useT } from "./i18n/usar";
import type { Motor, Terreno } from "./motor/motor";
import { iniciarMotorPlano } from "./motor/plano";
import { aplicar, destinoActual, registrarEscena } from "./navegacion";
import { leerPreferencia, modo3d, useSin3d } from "./sin3d";
import { Barra } from "./ui/Barra";
import { Carga } from "./ui/Carga";
import { EscenaCtx } from "./ui/contexto";
import { instalarEfectos } from "./ui/efectos";
import { AvisoEscenario } from "./ui/AvisoEscenario";
import { AvisoRed } from "./ui/AvisoRed";
import { Entrada } from "./ui/Entrada";
import { Portada } from "./ui/Portada";
import { PortadaSimple } from "./ui/PortadaSimple";
import { CON_RELOJ, SelectorMapa, Vistas } from "./ui/Vistas";

/** Escenario de demostración: solo con ?escenario=helada en la dirección (lo usa demo.html). */
const ESCENARIO = escenarioDeUrl();

async function leerCeldas(): Promise<Celdas> {
  const r = await fetch("terreno/celdas.json");
  if (!r.ok) throw new Error(`terreno/celdas.json: ${r.status}`);
  return (await r.json()) as Celdas;
}

/** Límites oficiales de los distritos cruzados con la grilla (tools/distritos_celdas.py).
    Si el archivo falta, «Mi distrito» usa el cuadrado alrededor de la capital (plan B). */
async function leerDistritos(): Promise<DistritoCeldas[] | null> {
  try {
    const r = await fetch("terreno/distritos_celdas.json");
    if (!r.ok) return null;
    return ((await r.json()) as { distritos: DistritoCeldas[] }).distritos;
  } catch {
    return null;
  }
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
    // «Voy a subir» y «Voy a viajar» llevan la hora dentro de la tarjeta; en el celular el reloj
    // de abajo solo se muestra en las demás vistas con reloj («Cómo funciona»)
    b.toggle("hora-en-tarjeta", e.vista === "subir" || e.vista === "viajar");
    b.toggle("ligero", e.ligero);
    b.toggle("en-entrada", e.pantalla !== "pagina");
    b.toggle("mapa-listo", e.mapaListo);
    // selector Satelital/Mixta/Datos: solo en los pasos de la portada con capa de datos (o explorando)
    b.toggle("con-capa", !e.vista && (["s-res", "s-ve", "s-callejon"].includes(e.seccion) || e.explorar));
    b.toggle("explorando", e.explorar && !e.vista);
  }, [e.cargando, e.enVista, e.saliendo, e.vistaLista, e.vista, e.ligero, e.pantalla, e.mapaListo, e.seccion, e.explorar]);
}

/** Mientras la entrada tapa la página, el motor no dibuja (ahorra batería); la carga sigue. */
function AvisoMapa() {
  const enVista = useEstado((e) => e.enVista), listo = useEstado((e) => e.mapaListo), carga = useEstado((e) => e.carga), { t } = useT();
  if (!enVista || listo) return null;
  return <div className="aviso-mapa" role="status">{t("app.aviso.mapa", { pct: Math.round(carga * 100) })}</div>;
}

export function App() {
  const lienzo = useRef<HTMLCanvasElement>(null), chispas = useRef<HTMLCanvasElement>(null);
  const [escena, setEscena] = useState<Escena | null>(null);
  const [celdas, setCeldas] = useState<Celdas | null>(null);
  const [datos, setDatos] = useState<{ c: Celdas; M: Modelo } | null>(null);
  const { sin3d } = useSin3d();
  const [falla, setFalla] = useState<{ webgl: boolean; msg: string } | null>(null);
  const aviso = useEstado((e) => e.aviso), pantalla = useEstado((e) => e.pantalla), { t, idioma } = useT();
  const error = falla ? (falla.webgl ? t("app.error.webgl") : t("app.error.carga", { msg: falla.msg })) : null;
  const avisoBreve = (m: string) => { tienda.set({ aviso: m }); setTimeout(() => { if (tienda.get().aviso === m) tienda.set({ aviso: null }); }, 6000); };
  useClasesBody();

  // idioma del documento (lectores de pantalla, separación silábica, traductores del navegador)
  useEffect(() => { document.documentElement.lang = idioma; }, [idioma]);

  useEffect(() => (chispas.current ? instalarEfectos(chispas.current) : undefined), []);

  // dirección explícita desde el inicio (#idioma, #elegir…) para que Atrás vuelva paso a paso
  useEffect(() => {
    const d = destinoActual();
    if (location.hash !== `#${d}`) history.replaceState(null, "", `#${d}`);
    const alCambiar = () => aplicar(destinoActual());
    addEventListener("hashchange", alCambiar);
    return () => removeEventListener("hashchange", alCambiar);
  }, []);

  useEffect(() => { if (escena) escena.E.pausado = pantalla !== "pagina"; }, [escena, pantalla]);

  // 1) datos del pronóstico (una sola vez: sirven para el 3D y para el modo sin 3D)
  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        tienda.set({ carga: 0.02 });
        const [c, real, dis] = await Promise.all([leerCeldas(), cargarPronostico(), leerDistritos()]);
        if (!vivo) return;
        const p = ESCENARIO ? aplicarEscenario(real, c.dem) : real;
        const M = new Modelo(p, c);
        M.ponerDistritos(dis);
        tienda.set({ pronosticoGuardado: !!p.desdeCache });
        setCeldas(c);
        setDatos({ c, M });
      } catch (err) {
        if (!vivo) return;
        const msg = err instanceof Error ? err.message : String(err);
        setFalla({ webgl: false, msg });
        tienda.set({ error: msg });
      }
    })();
    return () => { vivo = false; };
  }, []);

  // 2) mapa: relieve WebGL (motor/motor.ts, que se descarga solo si hace falta) o mapa plano (modo sin 3D).
  //    Si el 3D falla (sin WebGL, contexto perdido, imágenes que no llegan), se pasa solo al modo sin 3D.
  useEffect(() => {
    if (!datos) return;
    let vivo = true, sc: Escena | null = null, progreso = 0;
    const { c, M } = datos, cv = lienzo.current!;
    const caer3d = (msg: string) => {
      if (!vivo || sin3d) return;
      // quien pidió el 3D a mano y aún está en la pantalla de carga ve el aviso con la salida «Ver el
      // pronóstico sin 3D»; en los demás casos (y si el 3D se cae con la página abierta) se pasa solo
      if (leerPreferencia() === "no" && tienda.get().cargando) { setFalla({ webgl: true, msg }); tienda.set({ error: msg }); return; }
      modo3d.automatico("webgl");
      if (!tienda.get().cargando) avisoBreve(ta("sin3d.aviso.auto"));
    };
    const alPerder = (ev: Event) => { ev.preventDefault(); caer3d("contexto WebGL perdido"); };
    (async () => {
      try {
        const op = {
          // avance total para la entrada: los datos son el primer 10 %, el relieve y la imagen el resto
          progreso: (x: number) => { progreso = x; sc?.progresoReal(x); tienda.set({ carga: 0.1 + 0.9 * x }); },
          interp: (a: ArrayLike<number>, col: number, fila: number) => M.interp(a, col, fila),
        };
        let E: Motor;
        if (sin3d) E = iniciarMotorPlano(cv, terrenoDe(c, M), { ...op, dem: c.dem, claro: () => tienda.get().enVista, idioma: () => tienda.get().idioma });
        else {
          const { iniciarMotor } = await import("./motor/motor");
          if (!vivo) return;
          E = iniciarMotor(cv, terrenoDe(c, M), op);
          cv.addEventListener("webglcontextlost", alPerder);
        }
        sc = new Escena(M, E);
        sc.progresoReal(progreso);
        E.pausado = tienda.get().pantalla !== "pagina";
        registrarEscena(sc);
        setFalla(null);
        setEscena(sc);
        // al cambiar de modo con la página ya abierta, la nueva escena entra donde estaba la persona
        if (!tienda.get().cargando) {
          const v = tienda.get().vista;
          tienda.set({ vista: null, vistaLista: false, saliendo: false, enVista: false, seccion: "", explorar: false, mapaListo: false });
          sc.entrar(false, v ?? undefined);
        }
        await E.cargar();
        if (!vivo) return;
        tienda.set({ mapaListo: true });
        sc.mapaListo();
      } catch (err) {
        if (!vivo) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (!sin3d) { caer3d(msg); return; }
        setFalla({ webgl: false, msg });
        tienda.set({ error: msg });
      }
    })();
    return () => {
      vivo = false; cv.removeEventListener("webglcontextlost", alPerder);
      registrarEscena(null); sc?.destruir(); setEscena(null);
    };
  }, [datos, sin3d]);

  // 3) equipo lento: si el 3D ya está en modo ligero y aun así va a menos de 20 cuadros por segundo
  //    unos 8 s seguidos (con la página visible), se pasa al modo sin 3D (salvo que se haya pedido el 3D)
  useEffect(() => {
    if (!escena || sin3d) return;
    let lento = 0;
    const id = setInterval(() => {
      const e = tienda.get(), E = escena.E;
      if (!e.ligero || !E.listo || E.pausado || document.hidden || e.pantalla !== "pagina") { lento = 0; return; }
      lento = E.fps < 20 ? lento + 2 : 0;
      if (lento >= 8 && leerPreferencia() !== "no") { clearInterval(id); modo3d.automatico("lento"); avisoBreve(ta("sin3d.motivo.lento")); }
    }, 2000);
    return () => clearInterval(id);
  }, [escena, sin3d]);

  return (
    <>
      {/* un lienzo nuevo al cambiar de modo: un canvas con contexto WebGL ya no da contexto 2D */}
      <canvas id="lienzo" key={sin3d ? "plano" : "relieve"} ref={lienzo} aria-label={t(sin3d ? "sin3d.lienzo.aria" : "app.lienzo.aria")} />
      <div id="anot" />
      <canvas id="chispas" ref={chispas} aria-hidden="true" />
      <div className="grano" aria-hidden="true" />
      <div className="vineta" aria-hidden="true" />
      <div id="alba" aria-hidden="true" />
      <div id="cursor" aria-hidden="true"><i /><span /></div>
      {pantalla === "pagina" && <Carga escena={escena} M={datos?.M ?? null} dem={celdas?.dem ?? null} filas={celdas?.filas ?? 70} cols={celdas?.cols ?? 35} error={error} alSin3d={falla?.webgl ? () => modo3d.elegir(true) : undefined} />}
      <div id="pagina" inert={pantalla !== "pagina"}>
        {escena && (
          <EscenaCtx.Provider value={escena}>
            <Barra />
            {sin3d ? <PortadaSimple /> : <Portada />}
            <Vistas />
            <SelectorMapa />
          </EscenaCtx.Provider>
        )}
        <AvisoMapa />
      </div>
      <Entrada escena={escena} error={error} />
      <div id="tip" />
      <div id="aviso-copia" role="status" className={aviso ? "si" : ""}>{aviso}</div>
      <AvisoRed />
      {ESCENARIO && <AvisoEscenario />}
    </>
  );
}
