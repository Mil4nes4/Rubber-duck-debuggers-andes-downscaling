import { useEffect, useRef, useState } from "react";
import { cargarPronostico } from "./datos/cargar";
import type { Celdas } from "./datos/formato";
import { Modelo, type DistritoCeldas } from "./datos/modelo";
import { Escena } from "./escena";
import { nocheDeTema, tienda, useEstado } from "./estado";
import { useT } from "./i18n/usar";
import { iniciarMotor, type Terreno } from "./motor/motor";
import { aplicar, destinoActual, registrarEscena } from "./navegacion";
import { Barra } from "./ui/Barra";
import { Carga } from "./ui/Carga";
import { EscenaCtx } from "./ui/contexto";
import { instalarEfectos } from "./ui/efectos";
import { Entrada } from "./ui/Entrada";
import { Portada } from "./ui/Portada";
import { CON_RELOJ, SelectorMapa, Vistas } from "./ui/Vistas";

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
    b.toggle("tema-dia", !e.noche_);
    b.toggle("tema-noche", e.noche_);
  }, [e.cargando, e.enVista, e.saliendo, e.vistaLista, e.vista, e.ligero, e.pantalla, e.mapaListo, e.seccion, e.explorar, e.noche_]);

  // «Hora actual»: se revisa cada minuto si ya es de día o de noche en el Perú
  useEffect(() => {
    const revisar = () => tienda.set({ noche_: nocheDeTema(tienda.get().tema) });
    revisar();
    const id = setInterval(revisar, 60_000), quitar = tienda.suscribir(revisar);
    return () => { clearInterval(id); quitar(); };
  }, []);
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
  const [falla, setFalla] = useState<{ webgl: boolean; msg: string } | null>(null);
  const aviso = useEstado((e) => e.aviso), pantalla = useEstado((e) => e.pantalla), { t, idioma } = useT();
  const error = falla ? (falla.webgl ? t("app.error.webgl") : t("app.error.carga", { msg: falla.msg })) : null;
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

  useEffect(() => {
    let vivo = true, sc: Escena | null = null, progreso = 0;
    (async () => {
      try {
        tienda.set({ carga: 0.02 });
        const [c, p, dis] = await Promise.all([leerCeldas(), cargarPronostico(), leerDistritos()]);
        if (!vivo) return;
        setCeldas(c);
        const M = new Modelo(p, c);
        M.ponerDistritos(dis);
        const E = iniciarMotor(lienzo.current!, terrenoDe(c, M), {
          // avance total para la entrada: los datos son el primer 10 %, el relieve y la imagen el resto
          progreso: (x) => { progreso = x; sc?.progresoReal(x); tienda.set({ carga: 0.1 + 0.9 * x }); },
          interp: (a, col, fila) => M.interp(a, col, fila),
        });
        sc = new Escena(M, E);
        sc.progresoReal(progreso);
        E.pausado = tienda.get().pantalla !== "pagina";
        registrarEscena(sc);
        setEscena(sc);
        await E.cargar();
        if (!vivo) return;
        tienda.set({ mapaListo: true });
        sc.mapaListo();
      } catch (err) {
        if (!vivo) return;
        const msg = err instanceof Error ? err.message : String(err);
        setFalla({ webgl: /WebGL/.test(msg), msg });
        tienda.set({ error: msg });
      }
    })();
    return () => { vivo = false; registrarEscena(null); sc?.destruir(); };
  }, []);

  return (
    <>
      <canvas id="lienzo" ref={lienzo} aria-label={t("app.lienzo.aria")} />
      <div id="anot" />
      <canvas id="chispas" ref={chispas} aria-hidden="true" />
      <div className="grano" aria-hidden="true" />
      <div className="vineta" aria-hidden="true" />
      <div id="alba" aria-hidden="true" />
      <div id="cursor" aria-hidden="true"><i /><span /></div>
      {pantalla === "pagina" && <Carga escena={escena} dem={celdas?.dem ?? null} filas={celdas?.filas ?? 70} cols={celdas?.cols ?? 35} error={error} />}
      <div id="pagina" inert={pantalla !== "pagina"}>
        {escena && (
          <EscenaCtx.Provider value={escena}>
            <Barra />
            <Portada />
            <Vistas />
            <SelectorMapa />
          </EscenaCtx.Provider>
        )}
        <AvisoMapa />
      </div>
      <Entrada escena={escena} error={error} />
      <div id="tip" />
      <div id="aviso-copia" role="status" className={aviso ? "si" : ""}>{aviso}</div>
    </>
  );
}
