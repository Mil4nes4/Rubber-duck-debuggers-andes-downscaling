import { Ico, Icono } from "../Iconos";
import { Picto } from "../Pictos";
import { Glosado } from "../Termino";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { DESTINOS, LUZ_FIN, LUZ_INI, esDeDia, horaSalidaDestino, isoceroCelda, ventana } from "../../datos/consultas";
import { LAPSO, type Lugar, type Modelo } from "../../datos/modelo";
import { SEMC } from "../../escena";
import { useEstado } from "../../estado";
import { aLas, haciaLas, horaAP } from "../../i18n/textos";
import { useT, type FnT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { fondoCategoria, NIVEL_SEM, semLeyenda, semPalabra } from "../categorias";
import { gradosHablados, horaHablada, kmhHablados, limpiarParaVoz, metrosHablados } from "../hablar";
import { corto, fmt, miles } from "../texto";
import { Buscador } from "./Buscador";
import { BotonVolverGeneral, AvisoEjemplo, BotonAhora, DatoBreve, Detalle, ICONO_SEMAFORO, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";
import { SubirPlan } from "./SubirPlan";
import "../../estilos/color-b.css";
import { cuandoSubir, franjaDe } from "../../datos/planSubir";

const SEMAFOROS = ["verde", "ambar", "rojo"] as const;

const MONO = "Cascadia Mono,Consolas,monospace";

/** Temperatura con la altura en el destino: recta con el gradiente estándar desde la celda. */
function PerfilAltura({ M, L, h, t }: { M: Modelo; L: Lugar; h: number; t: FnT }) {
  const p = M.punto(L.f, L.c, h), z0 = 2400, z1 = Math.max(L.alt + 300, 5000), W = 400, H = 150;
  const T = (z: number) => p.T - (LAPSO * (z - p.z)) / 1000;
  const t0 = T(z1) - 2, t1 = T(z0) + 2;
  const X = (t: number) => 30 + ((t - t0) / (t1 - t0)) * (W - 40), Y = (z: number) => H - 18 - ((z - z0) / (z1 - z0)) * (H - 30);
  const iso = isoceroCelda(p); // mismo valor que «0 °C a» en «Ver detalles»
  return (
    <svg className="perfil" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("subir.perfil.aria", { lugar: corto(L.n) })}>
      <line x1={X(0)} y1={8} x2={X(0)} y2={H - 18} stroke="#9b958a" strokeDasharray="3 3" />
      <text x={X(0) + 4} y={16} fontSize={13} fill="#6d6a62" fontFamily={MONO}>0 °C</text>
      <line x1={X(T(z0))} y1={Y(z0)} x2={X(T(z1))} y2={Y(z1)} stroke="#1d1f24" strokeWidth={2} />
      {iso > z0 && iso < z1 && <>
        <line x1={30} y1={Y(iso)} x2={W - 10} y2={Y(iso)} stroke="#3d74d4" strokeDasharray="2 3" />
        <text x={32} y={Y(iso) - 4} fontSize={13} fill="#3d74d4" fontFamily={MONO}>{t("subir.perfil.iso", { alt: miles(iso) })}</text>
      </>}
      <circle cx={X(T(L.alt))} cy={Y(L.alt)} r={5} fill="#1d1f24" />
      <text x={X(T(L.alt)) + 9} y={Y(L.alt) + 4} fontSize={14} fontWeight={700} fill="#1d1f24">{t("subir.perfil.lugar", { lugar: corto(L.n), temp: fmt(T(L.alt), 0) })}</text>
      {[3000, 4000, 5000, 6000].filter((z) => z > z0 && z < z1).map((z) => <text key={z} x={0} y={Y(z) + 4} fontSize={12.5} fill="#6d6a62" fontFamily={MONO}>{z / 1000}k</text>)}
    </svg>
  );
}

export function Subir() {
  const S = useEscena(), M = S.M, tx = S.tx, { t, idioma } = useT();
  const destino = useEstado((e) => e.destino), hora = useEstado((e) => e.hora);
  const w = ventana(M, destino), L = w.L, d = M.enDestino(L, hora);
  /** Tramo como texto: «hoy de 9 a. m. a 1 p. m.» (la hora final es el cierre de la última hora verde). */
  const tramo = (t: { ini: number; fin: number }) => {
    const fin = Math.min(M.H - 1, t.fin + 1);
    return tx.dia(t.ini) === tx.dia(fin) ? tr("subir.tramo.mismoDia", { dia: tx.diaTxt(t.ini), ini: tx.horaAP(t.ini), fin: tx.horaAP(fin) })
      : tr("subir.tramo.otroDia", { diaIni: tx.diaTxt(t.ini), ini: tx.horaAP(t.ini), diaFin: tx.diaTxt(fin), fin: tx.horaAP(fin) });
  };
  const tr = t;
  // franja principal (2–4 h con menos frío y viento dentro de la ventana verde); la ventana completa es secundaria
  const f = franjaDe(w);
  const largo = w.mejor ? w.mejor.fin - w.mejor.ini + 1 : 0;
  // hora de salida desde el punto de partida (tiempo de marcha fijo y aproximado), para llegar al inicio de la franja
  const sal = f ? horaSalidaDestino(destino, tx.hl(f.ini), idioma) : null;
  // día de la salida: el de la hora de inicio de la franja, o el día anterior si la marcha cruza la medianoche
  const diaDep = f && sal ? M.horas[f.ini].dia - (tx.hl(f.ini) - sal.horas < 0 ? 1 : 0) : -1;
  const diaSal = tx.diaTxt(Math.max(0, M.horas.findIndex((x) => x.dia === diaDep)));
  // hora de salida corta («7 a. m.») y si sale de noche: para los hitos y su línea en «Ver detalles»
  const horaSal = sal ? haciaLas(sal.salida, idioma).replace(/^hacia /, "").replace(/^las? /, "") : "";
  const oscuro = !!sal && sal.salida < LUZ_INI;
  // en español, «10 a. m.» no se parte en dos líneas dentro de los hitos (en quechua sí, entre palabras)
  const pegar = (s: string) => (idioma === "es" ? s.replace(/ /g, " ") : s);
  const horaLas = (hl: number) => (idioma === "es" ? aLas(hl, idioma).replace(/^a /, "") : horaAP(hl, idioma));
  const salida = f && sal ? t("v.subir.salida", {
    destino: corto(L.n), ini: horaLas(tx.hl(f.ini)), fin: horaLas(tx.hl(Math.min(M.H - 1, f.fin + 1))),
    desde: sal.desde, dia: diaSal, salida: haciaLas(sal.salida, idioma), h: sal.horas,
  }) + (sal.salida < LUZ_INI ? ` ${t("v.subir.salida.oscuro")}` : "") : "";
  const motivo = t(d.sem === "rojo" ? (d.kmh >= 43 ? "subir.motivo.rojoViento" : "subir.motivo.rojoFrio") : d.sem === "ambar" ? (d.kmh >= 29 ? "subir.motivo.ambarViento" : "subir.motivo.ambarFrio") : "subir.motivo.ok");
  // 0 °C en la celda del destino (el mismo que el perfil). Antes: M.isocero(hora), regresión de toda la grilla.
  const iso0 = isoceroCelda(M.punto(L.f, L.c, hora));
  // la tira se desplaza en celular: la hora elegida siempre a la vista
  const tiraRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = tiraRef.current, a = s?.querySelector<HTMLElement>("i.ah");
    if (!s || !a || s.scrollWidth <= s.clientWidth) return;
    s.scrollTo({ left: a.offsetLeft - s.clientWidth / 2 + a.offsetWidth / 2 });
  }, [hora, destino]);
  const ejes = [0, Math.round(M.H / 2), M.H - 1].map((h) => tx.etiqueta(h));
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  // en quechua: horas del catálogo («tutapa 5 hora»); las cifras, en palabras castellanas
  const es = idioma === "es";
  // mismo día que en pantalla: «mañana a las tres de la madrugada» (nunca «esta madrugada»)
  const cuandoH = (h: number) => (es ? `${tx.diaTxt(h)} a ${horaHablada(tx.hl(h))}` : cuandoSubir(tx, h, idioma));
  const horaH = (h: number) => (es ? horaHablada(tx.hl(h)) : horaAP(tx.hl(h), idioma));
  const tramoH = (q: { ini: number; fin: number }) => {
    const fin = Math.min(M.H - 1, q.fin + 1);
    return tx.dia(q.ini) === tx.dia(fin) ? t("v.subir.voz.tramoMismo", { dia: tx.diaTxt(q.ini), ini: horaH(q.ini), fin: horaH(fin) })
      : t("v.subir.voz.tramoOtro", { ini: es ? cuandoH(q.ini) : tx.etiqueta(q.ini), fin: es ? cuandoH(fin) : tx.etiqueta(fin) });
  };
  const motivoH = t(d.sem === "rojo" ? (d.kmh >= 43 ? "v.subir.voz.rojoViento" : "v.subir.voz.rojoFrio")
    : d.sem === "ambar" ? (d.kmh >= 29 ? "v.subir.voz.ambarViento" : "v.subir.voz.ambarFrio") : "v.subir.voz.ok");
  const hablado = [
    t("v.subir.voz.lugar", { lugar: limpiarParaVoz(corto(L.n)), metros: metrosHablados(L.alt) }),
    f ? t("v.subir.voz.mejor", { tramo: tramoH(f) }) : t("v.subir.voz.noHay"),
    !w.mejor ? t("v.subir.voz.menosDura", { cuando: cuandoH(w.menosDura.h) }) : "",
    t("v.subir.voz.semaforo", { cuando: cuandoH(hora), sem: semPalabra(d.sem, idioma).toLowerCase(), motivo: motivoH }),
    t("v.subir.voz.sensacion", { grados: gradosHablados(d.sens), kmh: kmhHablados(d.kmh) }),
    t("v.subir.voz.limites"),
  ].filter(Boolean).join(" ");
  // «… viento: {negrita}, y de noviembre…»: la parte en negrita va dentro del texto
  const [antes1a, antes1b = ""] = t("subir.antes.1").split("{negrita}");
  return (
    <>
      <Tarjeta respuesta>
        <div className="fila-sel">
          <Buscador etiqueta={t("v.subir.buscar")} nombres={DESTINOS} valor={destino} alElegir={(n) => S.elegirDestino(n)} conUbicacion={false} />
        </div>
        <BotonVolverGeneral />
        <div className="respuesta-contexto"><span><Ico n="altura" />{t("chacra.meta", { alt: miles(L.alt) })}</span><span><Ico n="area" /><Glosado texto={t("v.respuesta.estimacion")} ids={["km3"]} /></span></div>
        <h1 className="resp-t titular-estado" data-estado={w.mejor ? "no" : "aviso"} aria-live="polite" aria-atomic="true" data-guia="titular"><Picto n={w.mejor ? "sol" : "viento"} />{t(w.mejor ? "v.respuesta.mejor" : "v.respuesta.sinVentana")}</h1>
        {f && sal ? (
          /* dos hitos: salida desde el punto de partida → franja con menos frío y viento en el destino */
          <div className="sub-hitos" role="group" aria-label={t("v.subir.hitos.aria")}>
            <div className={`sub-hito${oscuro ? " oscuro" : ""}`}>
              <span className="sub-hito-ico"><Ico n={oscuro ? "luna" : "marcha"} /></span>
              <small>{t("v.subir.hito.salida")}</small>
              <b>{pegar(horaSal)}</b>
              <span className="sub-hito-dia">{t("v.subir.hito.cuando", { dia: diaSal, desde: sal.desde })}</span>
            </div>
            <div className="sub-hitos-via"><span>{t("v.subir.hito.marcha", { h: sal.horas })}</span></div>
            <div className="sub-hito destino">
              <span className="sub-hito-ico"><Icono vista="subir" /></span>
              <small className="sub-hito-rot"><Ico n="pin" />{t("v.subir.hito.destino")}</small>
              <b>{pegar(tx.horaAP(f.ini))}–{pegar(tx.horaAP(Math.min(M.H - 1, f.fin + 1)))}</b>
              <span className="sub-hito-mejor">{t("v.respuesta.mejor")}</span>
              <span className="sub-hito-dia">{tx.diaTxt(f.ini)}</span>
            </div>
          </div>
        ) : f && <p className="respuesta-franja"><Ico n="reloj" />{t("sub.franja.corta", { tramo: tramo(f) })}</p>}
        {w.mejor && <p className="nota cb-aviso"><Ico n="cuidado" /><span>{t("sub.lluvia.alcance")}</span></p>}
        <div className="cifra" data-guia="cifra" data-frio={d.sens <= 0 ? "helada" : d.sens <= 3 ? "cerca" : "ok"}><b>{fmt(d.sens, 0)} °C</b><span className="sub-sens"><Ico n="termometro" /><Glosado texto={t("subir.cifra", { cuando: cuandoSubir(tx, hora, idioma) })} ids={["sensacion"]} /></span><span className="sub-viento"><Ico n="viento" />{t("v.subir.vientoHora", { n: Math.round(d.kmh) })}</span></div>
        <div data-guia="pastilla">
          <span className={"etq " + d.sem} style={{ background: SEMC[d.sem] }}><Ico n={ICONO_SEMAFORO[d.sem]} />{semPalabra(d.sem, idioma)}</span>
        </div>
        <div className="respuesta-accion">
          <button className="btn" onClick={() => {
            const plan = document.getElementById("plan-subir");
            plan?.focus({ preventScroll: true });
            plan?.scrollIntoView({ block: "start" });
          }}><Ico n="marcha" />{t("sub.plan.titulo")}</button>
          <BotonEscuchar texto={hablado} />
        </div>
        <AvisoEjemplo />
        <Detalle titulo={t("v.subir.detalles")}>
          {/* las dos líneas que resume el gráfico de hitos, completas */}
          {f && sal && <p className="respuesta-franja"><Ico n="reloj" />{t("sub.franja.corta", { tramo: tramo(f) })}</p>}
          {f && sal && <p className="respuesta-franja"><Ico n={oscuro ? "luna" : "marcha"} />{t("v.respuesta.salirAprox", { dia: diaSal, hora: horaSal })}</p>}
          {!w.mejor &&<p className="nota">{t("subir.resp.sin", { n: M.H })}</p>}
          <p className="nota">{t("v.subir.alcance", { destino: L.n })}</p>
          {salida && <p className="contexto salida-subir">{salida}</p>}
          {!w.mejor && <p className="contexto">{t("subir.menosDura", { cuando: cuandoSubir(tx, w.menosDura.h, idioma), sens: fmt(w.menosDura.sens, 0) })}</p>}
          {f && w.mejor && (f.ini !== w.mejor.ini || f.fin !== w.mejor.fin) && <p className="nota">{t("sub.franja.completa", { tramo: tramo(w.mejor) })}</p>}
          {w.mejor && largo <= 2 && <p className="contexto">
            {t("subir.corta", { largo: largo === 1 ? t("subir.largo.uno") : t("subir.largo.varios", { n: largo }) })}
            {w.otra ? ` ${t("subir.otra", { tramo: tramo(w.otra).replace(/\.$/, "") })}` : ` ${t("subir.noOtra")}`}
          </p>}
          <dl className="datos-breves">
            <DatoBreve icono="termometro" etiqueta={t("var.temperatura")} valor={fmt(d.T, 0) + " °C"} />
            <DatoBreve icono="viento" etiqueta={t("var.viento")} valor={Math.round(d.kmh) + " km/h"} />
            <DatoBreve icono="altura" etiqueta={t("subir.dato.iso")} valor={miles(iso0) + " m"} />
          </dl>
          <p className="nota">{t("v.subir.det.nota", { lugar: corto(L.n), alt: miles(L.alt), hora: tx.horaAP(hora), sem: semPalabra(d.sem, idioma).toLowerCase(), motivo })} {t("subir.nota.luz", { ini: horaAP(LUZ_INI, idioma), fin: horaAP(LUZ_FIN + 1, idioma) })}</p>
          <h3 className="sub-det">{t("subir.altura.titulo")} · {tx.horaAP(hora)}</h3>
          <PerfilAltura M={M} L={L} h={hora} t={t} />
          <p className="nota">{t("subir.altura.nota", { z: miles(d.z), alt: miles(L.alt) })}</p>
        </Detalle>
      </Tarjeta>
      <Tarjeta icono="reloj" titulo={t("subir.semaforo.titulo", { n: M.H })} extra={<>
        <span className="paso">
          <button aria-label={t("subir.antes.aria")} disabled={hora <= 0} onClick={() => S.ponerHora(hora - 1)}>−</button>
          <b className="paso-h">{tx.etiqueta(hora)}</b>
          <button aria-label={t("subir.despues.aria")} disabled={hora >= M.H - 1} onClick={() => S.ponerHora(hora + 1)}>+</button>
        </span>
        <BotonAhora clase="ahora-reloj" /></>}>
        <div className="tira-desliza" ref={tiraRef}>
        <div className="tira-in" style={{ ["--n" as string]: M.H }}>
        <div className="tira" data-guia="semaforo" style={{ gridTemplateColumns: `repeat(${M.H},1fr)` }}>
          {w.horas.map((q, k) => {
            const noche = !esDeDia(M.horas[q.h].local);
            const tip = `${tx.etiqueta(q.h)} · ${semLeyenda(q.sem, idioma)}${noche ? t("subir.tira.noche") : ""}`;
            // cada marca es un botón enfocable; una a la vez en el orden de tabulación (la de la hora elegida);
            // flechas, Inicio y Fin mueven la hora y el foco; Intro o espacio la eligen
            const enfocable = k === Math.max(0, w.horas.findIndex((x) => x.h === hora));
            const teclado = (e: KeyboardEvent<HTMLElement>) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); S.ponerHora(q.h); return; }
              const nk = e.key === "ArrowRight" ? k + 1 : e.key === "ArrowLeft" ? k - 1 : e.key === "Home" ? 0 : e.key === "End" ? w.horas.length - 1 : -1;
              if (nk < 0 || nk >= w.horas.length) return;
              e.preventDefault();
              S.ponerHora(w.horas[nk].h);
              e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(":scope > i")[nk]?.focus();
            };
            return <i key={q.h} role="button" tabIndex={enfocable ? 0 : -1} aria-pressed={q.h === hora} title={tip} aria-label={tip} className={[q.h === hora ? "ah" : "", noche ? "noche" : "", f && q.h >= f.ini && q.h <= f.fin ? "franja" : "", q.sem].join(" ").trim()} style={{ background: fondoCategoria(SEMC[q.sem], NIVEL_SEM[q.sem]) }} onClick={() => S.ponerHora(q.h)} onKeyDown={teclado}><Ico n={ICONO_SEMAFORO[q.sem]} className="ico-celda" /></i>;
          })}
        </div>
        <div className="eje">{ejes.map((t, i) => <span key={i}>{t}</span>)}</div>
        {f && <p className="tira-franja-ley"><i aria-hidden="true" />{t("v.subir.tira.franja", { tramo: tramo(f) })}</p>}
        </div>
        </div>
        <p className="cb-ley-t"><Ico n="termometro" /><Ico n="viento" />{t("v.subir.tira.ley")}</p>
        <div className="ley-cat cb-ley">{SEMAFOROS.map((s) => <span key={s} data-sem={s}><i style={{ background: fondoCategoria(SEMC[s], NIVEL_SEM[s]) }} /><Ico n={ICONO_SEMAFORO[s]} />{semLeyenda(s, idioma)}</span>)}</div>
        <Detalle>
          <p className="nota">{t("v.subir.nota.rayado")} {t("subir.nota.noche")}</p>
        </Detalle>
      </Tarjeta>
      <SubirPlan />
      <Tarjeta titulo={t("subir.antes.titulo")} icono="cuidado">
        <p className="respuesta-franja" data-guia="antes"><Ico n="cuidado" />{t("v.subir.antes.negrita")}</p>
        <Detalle>
          <p className="nota">
            {antes1a}<b>{t("v.subir.antes.negrita")}</b>{antes1b}
          </p>
          <p className="nota">
            {t("subir.antes.2")}
          </p>
          <p className="nota">
            {t("subir.antes.3")}
          </p>
        </Detalle>
      </Tarjeta>
    </>
  );
}
