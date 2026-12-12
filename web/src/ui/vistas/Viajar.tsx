import { useEffect, useMemo, useState } from "react";
import { selloPronostico } from "../../datos/consultas";
import {
  datosPaso, explicarTramo, mejorPlan, NIVEL, opcionesRegreso, planRegreso, rutasCubiertas,
  salidasPorHora, tramosConHielo, type RiesgoPaso, type RutaModelo, type Viaje,
} from "../../datos/plan-viajar";
import { RIESGO_HEX } from "../../escena";
import { useEstado } from "../../estado";
import { diaNombre } from "../../i18n/textos";
import { horasDe, useT, type FnT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { Ico, Icono, type NombreIcono } from "../Iconos";
import { Picto } from "../Pictos";
import { fmt, horaMinAPde, miles } from "../texto";
import { AvisoEjemplo, BotonAhora, BotonesAviso, BotonVolverGeneral, Detalle, esMovil, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";
import { Glosado } from "../Termino";
import "./viajar.css";
import "../../estilos/color-b.css";

const COLORES = { ...RIESGO_HEX, sinDatos: "#7d8186" } as const;
const ICONOS_RIESGO: Record<RiesgoPaso, NombreIcono> = { bajo: "bien", medio: "cuidado", alto: "peligro", sinDatos: "termometro" };
const riesgoTexto = (t: FnT, riesgo: RiesgoPaso) => t(`via.plan.${riesgo}`);
const nivelDe = (riesgo: RiesgoPaso) => riesgo === "sinDatos" ? null : NIVEL[riesgo];
/** Los parámetros del enlace (sentido y hora) se leen una sola vez al abrir la página. */
let urlViajarLeida = false;
const msUtc = (u: string) => Date.UTC(+u.slice(0, 4), +u.slice(4, 6) - 1, +u.slice(6, 8), +u.slice(8, 10));

function Riesgo({ riesgo, t }: { riesgo: RiesgoPaso; t: FnT }) {
  return <span className="via-riesgo" data-riesgo={riesgo}>
    <Ico n={ICONOS_RIESGO[riesgo]} /> {riesgoTexto(t, riesgo)}
  </span>;
}

function nombreTramo(viaje: Viaje, grupo: number, t: FnT) {
  const pasos = viaje.pasos.filter((p) => p.grupo === grupo);
  const a = pasos[0].a.nombre, b = pasos[pasos.length - 1].b.nombre;
  return `${a ?? t("via.plan.borde")} → ${b ?? t("via.plan.borde")}`;
}

function Perfil({ ruta, viaje, t, actual, elegir }: {
  ruta: RutaModelo; viaje: Viaje; t: FnT; actual: number | null; elegir: (n: number) => void;
}) {
  const W = 400, H = 118;
  const pts = [viaje.pasos[0].a, ...viaje.pasos.map((p) => p.b)];
  const zMin = Math.min(...pts.map((p) => p.z)), zMax = Math.max(...pts.map((p) => p.z));
  const y = (z: number) => 89 - (z - zMin) / Math.max(100, zMax - zMin) * 66;
  let km = 0;
  const lineas = viaje.pasos.map((p) => {
    const x1 = 7 + km / ruta.km * (W - 14);
    km += p.km;
    return { ...p, x1, x2: 7 + km / ruta.km * (W - 14), y1: y(p.a.z), y2: y(p.b.z) };
  });
  const cubierta = lineas.map((p) => `L${p.x2},${p.y2}`).join(" ");
  const cima = lineas.find((p) => p.a === ruta.alto || p.b === ruta.alto);
  const xCima = cima?.a === ruta.alto ? cima.x1 : cima?.x2;
  return <svg className="via-perfil" data-guia="perfil" viewBox={`0 0 ${W} ${H}`} aria-label={t("viajar.perfil.aria")}>
    <path d={`M7,94 L7,${y(pts[0].z)} ${cubierta} L393,94Z`} fill="#e5e9e2" />
    {viaje.tramos.map(({ grupo, riesgo }) => (
      <g key={grupo} role="button" tabIndex={0} aria-pressed={actual === grupo}
        aria-label={`${nombreTramo(viaje, grupo, t)} · ${riesgoTexto(t, riesgo)}`}
        onClick={() => elegir(grupo)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(grupo); } }}>
        {lineas.filter((p) => p.grupo === grupo).map(({ x1, y1, x2, y2, riesgo }, i) => (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORES[riesgo]} strokeWidth={actual === grupo ? 6 : 3} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={18} />
          </g>
        ))}
      </g>
    ))}
    {xCima !== undefined && <text x={Math.max(42, Math.min(358, xCima))} y={y(zMax) - 8} textAnchor="middle">{miles(zMax)} m</text>}
    <text x="7" y="111">0 km</text>
    <text x="393" y="111" textAnchor="end">{Math.round(ruta.km)} km</text>
  </svg>;
}

function Recorrido({ viaje, horaPaso }: { viaje: Viaje; horaPaso: (h: number) => string }) {
  const S = useEscena(), { t } = useT();
  const [reproducir, setReproducir] = useState(false), [avance, setAvance] = useState(0);
  useEffect(() => {
    if (!reproducir) return;
    const inicio = performance.now(), duracion = viaje.llegada - viaje.salida;
    const reducida = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const paso = (ahora: number) => {
      const u = Math.min(1, (ahora - inicio) / 9000);
      const progreso = (reducida ? Math.floor(u * 4) / 4 : u) * duracion;
      S.moverVehiculoVial(progreso);
      setAvance(progreso);
      if (u < 1) frame = requestAnimationFrame(paso);
      else setReproducir(false);
    };
    frame = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(frame);
  }, [S, viaje, reproducir]);
  return <div className="via-controles">
    <button type="button" className="btn" data-guia="recorrer" onClick={() => setReproducir(!reproducir)}>
      {t(reproducir ? "viajar.btn.detener" : "via.plan.simular")}
    </button>
    <label>{t("via.plan.posicion")}
      <input type="range" min={0} max={viaje.llegada - viaje.salida} step="any"
        value={Math.min(avance, viaje.llegada - viaje.salida)}
        aria-valuetext={horaPaso(viaje.salida + avance)}
        onChange={(e) => { const h = +e.target.value; setReproducir(false); setAvance(h); S.moverVehiculoVial(h); }} />
    </label>
  </div>;
}

export function Viajar() {
  const S = useEscena(), M = S.M, { t, idioma } = useT();
  const tx = horasDe(M, idioma);
  const hora = useEstado((e) => e.hora), sentido = useEstado((e) => e.sentido);
  const [id, setId] = useState(() => new URLSearchParams(location.search).get("ruta") ?? "olimpica");
  const [regresar, setRegresar] = useState(false), [horaRegreso, setHoraRegreso] = useState<number | null>(null);
  const [verRegreso, setVerRegreso] = useState(false);
  const [tramo, setTramo] = useState<number | null>(null);
  const [movil] = useState(esMovil); // en celular, lo secundario arranca plegado
  const rutas = useMemo(() => rutasCubiertas(M), [M]);
  const muestra = useMemo(() => datosPaso(M), [M]);
  const planes = useMemo(() => rutas.map((ruta) => {
    const ida = salidasPorHora(ruta, M.H, "ida", muestra);
    const vuelta = salidasPorHora(ruta, M.H, "vuelta", muestra);
    return { ruta, ida, vuelta, hielo: tramosConHielo([...ida, ...vuelta]) };
  }), [rutas, M.H, muestra]);
  const seleccion = planes.find(({ ruta }) => ruta.id === id) ?? planes[0];
  const { ruta } = seleccion;
  const salidas = seleccion[sentido], principal = salidas[hora];
  const retorno = opcionesRegreso(principal, M.H, M.horas[0].local);
  const hVuelta = horaRegreso !== null && retorno.includes(horaRegreso) ? horaRegreso : retorno[0];
  const vuelta = regresar && hVuelta !== undefined ? planRegreso(principal, seleccion[sentido === "ida" ? "vuelta" : "ida"][hVuelta]) : null;
  const viaje = verRegreso && vuelta ? vuelta.viaje : principal;
  // «Ahora» (hora de Perú): nunca se sugiere una salida que ya empezó. Sin datos vigentes, desde el inicio del pronóstico.
  const desde = M.enRango ? M.meta.horas_utc.findIndex((u) => msUtc(u) >= Date.now()) : 0;
  const recomendado = mejorPlan(salidas, desde < 0 ? M.H : desde);
  // el botón solo aparece si la alternativa baja de nivel respecto a la salida elegida
  const nivelElegido = nivelDe(principal.riesgo), nivelReco = recomendado ? nivelDe(recomendado.riesgo) : null;
  const mejora = recomendado && recomendado.salida !== principal.salida && nivelElegido !== null && nivelReco !== null && nivelReco < nivelElegido
    ? recomendado : undefined;
  const [origen, destino] = sentido === "ida" ? [ruta.origen, ruta.destino] : [ruta.destino, ruta.origen];
  const alta = ruta.alto.nombre ?? t("via.plan.borde");

  useEffect(() => () => S.limpiarPlanVial(), [S]);
  useEffect(() => { S.ponerPlanVial(ruta, viaje); }, [S, ruta, viaje]);
  // enlace compartido: ?sentido=ida|vuelta y ?hora=<hora UTC del pronóstico> (la misma que escribe el enlace)
  useEffect(() => {
    if (urlViajarLeida) return;
    urlViajarLeida = true;
    const q = new URLSearchParams(location.search);
    const s = q.get("sentido");
    if (s === "ida" || s === "vuelta") S.ponerSentido(s);
    const i = M.meta.horas_utc.indexOf(q.get("hora") ?? "");
    if (i >= 0) S.ponerHora(i);
  }, [S, M]);

  // La fecha y la hora de llegada pueden rebasar la última hora disponible del modelo.
  const horaPaso = (h: number, incluirFecha = true) => {
    const total = Math.round((M.horas[0].local + h) * 60);
    const dia = Math.floor(total / 1440), local = Math.floor(total / 60) % 24, min = total % 60;
    const fecha = M.desfase ? M.fechaDia(dia, idioma) : diaNombre(dia, idioma);
    const reloj = idioma === "es" ? horaMinAPde(local, min) : `${String(local).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    return incluirFecha ? t("hora.etiqueta", { dia: fecha, hora: reloj }) : reloj;
  };
  const diaPaso = (h: number) => Math.floor(Math.round((M.horas[0].local + h) * 60) / 1440);
  const paradas = [
    { icono: "reloj", etiqueta: t(ruta.parcial && sentido === "vuelta" ? "v.viajar.itinerario.entrada" : "via.plan.hora"), lugar: ruta.parcial && sentido === "vuelta" ? null : origen, hora: principal.salida },
    { icono: "altura", etiqueta: t("v.viajar.itinerario.paso"), lugar: alta, hora: principal.alto },
    { icono: "pin", etiqueta: t(ruta.parcial && sentido === "ida" ? "v.viajar.itinerario.limite" : "v.viajar.itinerario.llegada"), lugar: ruta.parcial && sentido === "ida" ? null : destino, hora: principal.llegada },
  ] as const;
  // riesgo en cada parada: el del tramo que se recorre a esa hora (o el más cercano)
  const riesgoEn = (h: number): RiesgoPaso => {
    if (!principal.pasos.length) return "sinDatos";
    let mejor = principal.pasos[0], dist = Infinity;
    for (const p of principal.pasos) {
      const d = h < p.entrada ? p.entrada - h : h > p.salida ? h - p.salida : 0;
      if (d < dist) { dist = d; mejor = p; }
    }
    return mejor.riesgo;
  };
  const reiniciar = () => setTramo(null);
  const elegirHora = (h: number) => { reiniciar(); setVerRegreso(false); S.ponerHora(h); };
  const cambiarRuta = (s: string) => { reiniciar(); setId(s); setHoraRegreso(null); setVerRegreso(false); };
  const seleccionTramo = viaje.tramos.find((p) => p.grupo === tramo);
  const evidencia = seleccionTramo && explicarTramo(seleccionTramo);
  const detalle = evidencia ? t("via.plan.detalle", {
    riesgo: riesgoTexto(t, evidencia.riesgo), z: miles(evidencia.lugar.z), T: fmt(evidencia.T, 1),
    RH: fmt(evidencia.RH, 1), hora: horaPaso(evidencia.hora), regla: t(`via.plan.regla.${evidencia.clave}`),
  }) : t("via.plan.sinPaso");
  const enlace = new URL(location.href);
  enlace.hash = "viajar";
  enlace.searchParams.set("ruta", ruta.id);
  enlace.searchParams.set("sentido", sentido);
  enlace.searchParams.set("hora", M.meta.horas_utc[hora] ?? "");
  const mensaje = [
    t("via.plan.mensaje", {
      origen, destino, hora: horaPaso(principal.salida), paso: t("via.plan.pasoAlto", { lugar: alta }),
      pasoHora: horaPaso(principal.alto), riesgo: riesgoTexto(t, principal.riesgo),
    }),
    vuelta ? t("via.plan.mensajeRegreso", { hora: horaPaso(vuelta.viaje.salida), riesgo: riesgoTexto(t, vuelta.viaje.riesgo) }) : "",
    ruta.parcial ? t("via.plan.parcialCompartir") : "",
    principal.incompleto || vuelta?.viaje.incompleto ? t("via.plan.horizonte") : "",
    selloPronostico(M, idioma), enlace.href,
  ].filter(Boolean).join("\n");

  return <div className="via-plan">
    <Tarjeta respuesta>
      <div className="respuesta-contexto"><span><Icono vista="viajar" />{ruta.nombre}</span><span><Ico n="distancia" />{Math.round(ruta.km)} km</span></div>
      {principal.riesgo !== "sinDatos" && <p className="cb-hielo"><Picto n="pistaHielo" tam={18} />{t("v.viajar.etq.hielo")}</p>}
      <h1 className="resp-t" data-guia="titular" data-riesgo={principal.riesgo} aria-live="polite">
        <Picto n={principal.riesgo === "alto" || principal.riesgo === "medio" ? "pistaHielo" : "camino"} />
        {principal.riesgo === "sinDatos" ? t("v.viajar.itinerario.incompleto")
          : <Glosado texto={t(`v.respuesta.hielo.${principal.riesgo}`)} ids={["hielo"]} buscar={{ hielo: idioma === "qu" ? "chullunku" : "hielo" }} />}
      </h1>
      <div className="via-itinerario" data-guia="cifra">
        <p className="via-fecha"><Ico n="calendario" />{tx.diaTxt(hora)}</p>
        <ol className="via-paradas" role="list">
          {paradas.map(({ icono, etiqueta, lugar, hora: h }, i) => <li key={icono} className={icono === "altura" ? "via-paso-alto" : undefined} data-riesgo={riesgoEn(h)}>
            <span className="via-parada-icono"><Ico n={icono} /></span>
            <span className="cb-parada-r"><Ico n={ICONOS_RIESGO[riesgoEn(h)]} />{riesgoTexto(t, riesgoEn(h))}</span>
            <span>{etiqueta}</span>
            {lugar && <strong>{lugar}</strong>}
            <time>{horaPaso(h, i > 0 && diaPaso(h) !== diaPaso(principal.salida))}</time>
          </li>)}
        </ol>
        {principal.incompleto && <p className="via-nota"><Glosado texto={t("via.plan.horizonte")} ids={["pronostico"]} /></p>}
      </div>
      {/* «Escuchar» junto al resumen (antes estaba al final, en «Compartir») */}
      <div className="via-escuchar"><BotonEscuchar texto={mensaje.replace(enlace.href, "")} /></div>
      <BotonVolverGeneral />
      {ruta.parcial && <p className="via-nota">{t("via.plan.parcial")}</p>}
      <div className="respuesta-accion" data-guia="reco">
        {mejora ? <>
          <button type="button" className="btn" onClick={() => elegirHora(mejora.salida)}>
            <Ico n="reloj" />{t("v.respuesta.salida")}
          </button>
          <span>{tx.etiqueta(mejora.salida)}</span>
          <Riesgo riesgo={mejora.riesgo} t={t} />
          <p className="nota">{t("v.respuesta.salida.nota")}</p>
        </> : recomendado && nivelElegido !== null ? <p>{t("via.plan.similar")}</p>
          : <p>{t("via.plan.sinReco")}</p>}
      </div>
      <p className="via-nota">{t("via.estimacion")} <a href="https://www.gob.pe/provias" target="_blank" rel="noopener noreferrer">{t("via.estimacion.enlace")}</a></p>
      <AvisoEjemplo />
      <Detalle titulo={t("via.plan.rutas")} icono="distancia" abierto={!movil}>
        <div className="via-rutas" role="group" aria-label={t("via.plan.rutas")}>
          {planes.map(({ ruta: r, hielo }) => <button key={r.id} type="button" aria-pressed={r.id === ruta.id}
            onClick={() => cambiarRuta(r.id)}>
            <strong><Icono vista="viajar" />{r.nombre}</strong>
            <span>{t("via.plan.tramos", { n: hielo })}</span>
            <span>{t("via.plan.cima", { lugar: r.alto.nombre ?? t("via.plan.borde"), z: miles(r.alto.z) })}</span>
          </button>)}
        </div>
      </Detalle>
    </Tarjeta>

    <Tarjeta titulo={t("v.viajar.salida.t")} icono="reloj">
      <div className="chips" role="group" aria-label={t("viajar.sentido.aria")} data-guia="sentido">
        {(["ida", "vuelta"] as const).map((s) => <button key={s} type="button" className={sentido === s ? "on" : ""}
          aria-pressed={sentido === s} onClick={() => { reiniciar(); setVerRegreso(false); S.ponerSentido(s); }}>
          {t(s === "ida" ? "v.viajar.ida.a" : "v.viajar.vuelta.a", { lugar: s === "ida" ? ruta.destino : ruta.origen })}
        </button>)}
      </div>
      <div className="via-controles" data-guia="salida">
        <label>{t(ruta.parcial && sentido === "vuelta" ? "via.plan.entrada" : "via.plan.hora")}
          <select value={hora} onChange={(e) => elegirHora(+e.target.value)}>
            {salidas.map(({ salida }) => <option key={salida} value={salida}>{tx.etiqueta(salida)}</option>)}
          </select>
        </label>
        <BotonAhora clase="ahora-reloj" />
      </div>
      <Detalle titulo={t("via.plan.salidas")} icono="reloj" abierto={!movil}>
      <p className="cb-peor"><Ico n="reloj" />{t("v.viajar.peor")}</p>
      <div className="via-franja" role="group" aria-label={t("via.plan.salidas")}>
        {[...new Set(M.horas.map((h) => h.dia))].map((dia) => {
          const diaSalidas = salidas.filter(({ salida }) => tx.dia(salida) === dia);
          return <div className="via-dia" key={dia}>
            <strong>{tx.diaTxt(diaSalidas[0].salida)}</strong>
            <div className="via-horas">{diaSalidas.map(({ salida, riesgo }) => (
              <button key={salida} type="button" aria-pressed={hora === salida} data-riesgo={riesgo}
                aria-label={`${tx.etiqueta(salida)} · ${riesgoTexto(t, riesgo)}`}
                title={riesgoTexto(t, riesgo)} onClick={() => elegirHora(salida)}>
                {hora === salida && <Ico n="bien" className="cb-visto" />}
                <time>{idioma === "es" ? tx.horaAP(salida) : `${String(tx.hl(salida)).padStart(2, "0")}:00`}</time>
                <Ico n={ICONOS_RIESGO[riesgo]} />
              </button>
            ))}</div>
          </div>;
        })}
      </div>
      <div className="via-leyenda cb-via-ley">{(Object.keys(COLORES) as RiesgoPaso[]).map((r) => <Riesgo key={r} riesgo={r} t={t} />)}</div>
      <p className="nota">{t("via.plan.franja")} {t("via.plan.aprox")}</p>
      </Detalle>
    </Tarjeta>

    <Tarjeta>
      <label className="via-check"><input type="checkbox" checked={regresar} onChange={(e) => {
        reiniciar(); setVerRegreso(false); setRegresar(e.target.checked);
      }} />{t("via.plan.regreso")}</label>
      {regresar && (vuelta ? <>
        <div className="via-controles">
          <label>{t(ruta.parcial && sentido === "ida" ? "via.plan.entrada" : "via.plan.horaRegreso")}
            <select value={hVuelta} onChange={(e) => { reiniciar(); setHoraRegreso(+e.target.value); }}>
              {retorno.map((h) => <option key={h} value={h}>{tx.etiqueta(h)}</option>)}
            </select>
          </label>
          <Riesgo riesgo={vuelta.viaje.riesgo} t={t} />
        </div>
        <p>{t(ruta.parcial && sentido === "vuelta" ? "via.plan.llegadaBorde" : "via.plan.llegada")} · {horaPaso(vuelta.viaje.llegada)}</p>
        {vuelta.masRiesgoso && <p className="via-nota">{t("via.plan.regresoMayor")}</p>}
        {vuelta.viaje.incompleto && <p className="via-nota">{t("via.plan.horizonte")}</p>}
        <button type="button" className="btn claro" onClick={() => { reiniciar(); setVerRegreso(!verRegreso); }}>
          {t(verRegreso ? "via.plan.verIda" : "via.plan.verRegreso")}
        </button>
      </> : <p>{t("via.plan.sinRegreso")}</p>)}
    </Tarjeta>

    <Tarjeta titulo={t("viajar.perfil.titulo")} icono="altura" extra={`${Math.round(ruta.km)} km`}>
      <Perfil ruta={ruta} viaje={viaje} t={t} actual={tramo} elegir={setTramo} />
      <Detalle><p className="nota">{t("via.plan.altitud")}</p></Detalle>
      <Detalle titulo={t("via.plan.simular")} icono="marcha" abierto={!movil}>
        <Recorrido key={`${ruta.id}-${sentido}-${verRegreso}-${viaje.salida}`} viaje={viaje} horaPaso={horaPaso} />
      </Detalle>
      {/* al tocar un tramo en el perfil se despliega esta lista, también en celular */}
      <Detalle titulo={t("viajar.tramoXtramo")} icono="lista" abierto={!movil || tramo !== null}>
        <div className="via-tramos">
          {viaje.tramos.map((p) => <div key={p.grupo}>
            <button type="button" aria-expanded={tramo === p.grupo} onClick={() => setTramo(tramo === p.grupo ? null : p.grupo)}>
              <b>{nombreTramo(viaje, p.grupo, t)}</b>
              <Riesgo riesgo={p.riesgo} t={t} />
            </button>
            {tramo === p.grupo && <p aria-live="polite">{detalle} {p.incompleto && evidencia ? t("via.plan.horizonte") : ""}</p>}
          </div>)}
        </div>
      </Detalle>
    </Tarjeta>

    <Tarjeta titulo={t("via.plan.consejos")} icono="cuidado">
      <ul className="via-consejos">
        <li><Ico n={ICONOS_RIESGO.bajo} /> <span>{t("via.plan.consejo.bajo")}</span></li>
        {(principal.peor !== "bajo" || (vuelta && vuelta.viaje.peor !== "bajo")) && <li><Picto n="carro" tam={22} /> <span>{t("via.plan.consejo.medio")}</span></li>}
        {(principal.peor === "alto" || vuelta?.viaje.peor === "alto") && <li><Picto n="cadena" tam={22} /> <span>{t("via.plan.consejo.alto")}</span></li>}
      </ul>
    </Tarjeta>

    <Tarjeta titulo={t("via.plan.compartir")} icono="mensaje">
      <BotonesAviso texto={mensaje} copiar={t("via.plan.copiar")} copiado={t("via.plan.copiado")} />
    </Tarjeta>
  </div>;
}
