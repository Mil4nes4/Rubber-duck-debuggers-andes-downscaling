import { Ico, type NombreIcono } from "../Iconos";
/* «Voy a subir»: tarjetas de comparar destinos, planificador de ida y vuelta, qué llevar, avisar a
   alguien y altura. La lógica vive en datos/planSubir.ts (funciones puras con pruebas). */
import { useEffect, useMemo, useState } from "react";
import { MARCHA_DESTINO, selloPronostico, ventana, type Ventana } from "../../datos/consultas";
import type { Modelo } from "../../datos/modelo";
import {
  compararDestinos, cuandoSubir, diasConLuz, franjaCorta, franjaDe, mensajeAviso, opcionesSalida, pideAclimatacion, planIdaVuelta, queLlevar,
  salidaElegida, salidaPorDefecto, type Cosa, type Plan, type PuntoPlan,
} from "../../datos/planSubir";
import { SEMC } from "../../escena";
import { useEstado } from "../../estado";
import { horaAP, type Idioma } from "../../i18n/textos";
import { useT, type FnT } from "../../i18n/usar";
import { fondoCategoria, NIVEL_SEM, semPalabra } from "../categorias";
import { useEscena } from "../contexto";
import { corto, fmt, horaMinAPde, las, miles } from "../texto";
import { BotonesAviso, DatoBreve, Detalle, esMovil, ICONO_SEMAFORO, Tarjeta } from "./comunes";
import { IcoSub, type IconoSubir } from "./IconosSubir";
import "./SubirPlan.css";

const SENAMHI = "https://www.senamhi.gob.pe/";

/** Hora local con minutos: «6:30 a. m.» / «tutapa 6:30 hora». */
export function horaMin(local: number, minuto: number, idioma: Idioma): string {
  if (idioma === "es") return horaMinAPde(local, minuto);
  const h = horaAP(local, idioma);
  if (!minuto) return h;
  const mm = String(minuto).padStart(2, "0");
  // «chawpi hunaq» (12 m.) no trae número: se agrega la hora con minutos
  return /\d/.test(h) ? h.replace(/\d+/, (x) => `${x}:${mm}`) : `${h} (${local}:${mm})`;
}
/** Duración: «3 h», «2 h 15 min», «30 min». */
export const duracion = (min: number) => (min < 60 ? `${min} min` : min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min / 60} h`);

/** Aviso fijo: la página no pronostica lluvia ni tormentas, con enlace al SENAMHI. */
export function AvisoLluvia() {
  const { t } = useT();
  return (
    <p className="sub-lluvia">
      <IcoSub n="lluvia" />
      <span>{t("sub.lluvia.texto")} <a href={SENAMHI} target="_blank" rel="noopener noreferrer">{t("sub.lluvia.enlace")}</a></span>
    </p>
  );
}

/* ---------------- ¿Qué destino conviene? ---------------- */

export function CompararDestinos() {
  const S = useEscena(), M = S.M, tx = S.tx, { t, idioma } = useT();
  const destino = useEstado((e) => e.destino), hora = useEstado((e) => e.hora);
  const dias = useMemo(() => diasConLuz(M), [M]);
  const [dia, setDia] = useState<number | null>(null);
  const [movil] = useState(esMovil); // en celular, la lista de 7 destinos arranca plegada
  const diaAct = dia != null && dias.includes(dia) ? dia : dias.includes(M.horas[hora]?.dia) ? M.horas[hora].dia : dias[0];
  const lista = useMemo(() => (diaAct == null ? [] : compararDestinos(M, diaAct)), [M, diaAct]);
  // franja corta de cada destino dentro de su ventana verde del día; la ventana completa queda como dato secundario
  const franjas = useMemo(() => lista.map((r) => (r.ventana ? franjaCorta(ventana(M, r.destino).horas, r.ventana.ini, r.ventana.fin) : null)), [M, lista]);
  if (diaAct == null || !lista.length) return null;
  const primeraDe = (d: number) => M.horas.findIndex((x) => x.dia === d);
  const nombreDia = (d: number) => { const s = tx.diaTxt(primeraDe(d)); return s.charAt(0).toUpperCase() + s.slice(1); };
  const fin = (h: number) => tx.horaAP(Math.min(M.H - 1, h + 1));
  return (
    <Tarjeta titulo={t("sub.comp.titulo")} icono="comparar" extra={dias.length > 1 ? undefined : nombreDia(diaAct)}>
      {dias.length > 1 && (
        <div className="chips" role="group" aria-label={t("sub.comp.dia.aria")}>
          {dias.map((d) => <button key={d} className={d === diaAct ? "on" : ""} aria-pressed={d === diaAct} onClick={() => setDia(d)}>{nombreDia(d)}</button>)}
        </div>
      )}
      <p className="nota">{t("sub.comp.nota")}</p>
      <Detalle abierto={!movil}>
      <ol className="sub-comp" aria-label={t("sub.comp.titulo")}>
        {lista.map((r, i) => {
          const sel = r.destino === destino, sem = semPalabra(r.sem, idioma), fr = franjas[i];
          return (
            <li key={r.destino}>
              <button className={`sub-dest${sel ? " sel" : ""}`} aria-pressed={sel} aria-label={t("sub.comp.aria", { destino: corto(r.destino), sem })}
                onClick={() => { if (!sel) S.elegirDestino(r.destino); S.ponerHora(r.hRef); }}>
                <span className="sub-dest-n"><b>{i + 1}.</b> {corto(r.destino)}</span>
                <span className="meta">{miles(r.alt)} m{sel ? ` · ${t("sub.comp.elegido")}` : ""}</span>
                <span className={`etq ${r.sem}`} style={{ background: fondoCategoria(SEMC[r.sem], NIVEL_SEM[r.sem]) }}><Ico n={ICONO_SEMAFORO[r.sem]} />{sem}</span>
                <span className="sub-dest-v">{r.ventana && fr
                  ? <>{t("sub.comp.franja", { ini: tx.horaAP(fr.ini), fin: fin(fr.fin) })} <small>· {t("sub.comp.ventanaTodo", { ini: tx.horaAP(r.ventana.ini), fin: fin(r.ventana.fin) })}</small></>
                  : t("sub.comp.sinVentana", { hora: tx.horaAP(r.hRef) })}</span>
                <span className="sub-dest-d">
                  <span><small>{t("sub.comp.min")}</small><b>{fmt(r.Tmin, 0)}°</b></span>
                  <span><small>{t("sub.comp.viento")}</small><b>{Math.round(r.kmhMax)}</b><small> km/h</small></span>
                  <span><small>{t("sub.comp.sens")}</small><b>{fmt(r.sensMin, 0)}°</b></span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="nota">{t("sub.comp.datosNota")}</p>
      </Detalle>
    </Tarjeta>
  );
}

/* ---------------- Planificador ---------------- */

/** Plan del destino elegido con la salida guardada o la sugerida (null si no hay caminata conocida). */
export function usePlan(): { plan: Plan | null; w: Ventana; sugerida: number | null } {
  const S = useEscena(), M = S.M;
  const destino = useEstado((e) => e.destino), guardada = useEstado((e) => e.salidaSubir);
  return useMemo(() => {
    const w = ventana(M, destino), f = franjaDe(w), ini = f ? f.ini : null;
    const h0 = salidaElegida(M, destino, guardada, ini);
    return { w, sugerida: salidaPorDefecto(M, destino, ini), plan: h0 == null ? null : planIdaVuelta(M, destino, h0) };
  }, [M, destino, guardada]);
}

const ICONO_PUNTO: Record<PuntoPlan["clave"], IconoSubir> = { inicio: "salida", mitad: "mitad", destino: "destino", regreso: "regreso" };

export function Planificador({ plan, sugerida }: { plan: Plan | null; sugerida: number | null }) {
  const S = useEscena(), M = S.M, tx = S.tx, { t, idioma } = useT();
  const destino = useEstado((e) => e.destino), L = M.lugar(destino), m = MARCHA_DESTINO[destino];
  if (!m) {
    const motivo = t(/cumbre/.test(L.t) ? "sub.plan.motivo.cumbre" : "sub.plan.motivo.carro");
    return (
      <Tarjeta titulo={t("sub.plan.titulo")} icono="marcha">
        <p className="contexto">{t("sub.plan.sinMarcha", { destino: corto(L.n), motivo })}</p>
        <AvisoLluvia />
      </Tarjeta>
    );
  }
  const desde = m.desde[idioma];
  if (!plan) return <Tarjeta titulo={t("sub.plan.titulo")} icono="marcha"><p className="contexto">{t("sub.plan.sinSalida")}</p><AvisoLluvia /></Tarjeta>;
  const ops = opcionesSalida(M), a = plan.alertas;
  const alertas: { n: IconoSubir; txt: string; fuerte?: boolean }[] = [];
  if (a.vientoMuyFuerte) alertas.push({ n: "viento", txt: t("sub.alerta.vientoFuerte"), fuerte: true });
  else if (a.viento) alertas.push({ n: "viento", txt: t("sub.alerta.viento") });
  if (a.frio) alertas.push({ n: "frio", txt: t("sub.alerta.frio") });
  if (a.salidaOscura) alertas.push({ n: "noche", txt: t("sub.alerta.oscuro") });
  if (a.regresoNoche) alertas.push({ n: "noche", txt: t("sub.alerta.noche") });
  if (a.fueraPronostico) alertas.push({ n: "alerta", txt: t("sub.alerta.fuera") });
  const nombre = (p: PuntoPlan) => t(`sub.punto.${p.clave}`, { desde, destino: corto(L.n) });
  return (
    <Tarjeta titulo={t("sub.plan.titulo")} icono="marcha">
      <label className="sub-salida">
        <span className="meta"><IcoSub n="salida" />{t("sub.plan.salida", { desde })}</span>
        <select value={plan.salida} onChange={(e) => S.ponerSalidaSubir(+e.target.value)}>
          {ops.map((h) => <option key={h} value={h}>{tx.etiqueta(h)}{h === sugerida ? ` · ${t("sub.plan.sugerida")}` : ""}</option>)}
        </select>
      </label>
      <dl className="datos-breves">
        <DatoBreve icono="marcha" etiqueta={t("v.respuesta.tiempos")} valor={duracion(plan.tiempos.subida + plan.tiempos.bajada)} />
      </dl>
      <ol className="sub-linea">
        {plan.puntos.map((p) => (
          <li key={p.clave} className={p.cond ? p.cond.sem : "sd"}>
            <span className="sub-linea-ico"><IcoSub n={ICONO_PUNTO[p.clave]} /></span>
            <div>
              <div className="sub-linea-t"><b>{horaMin(p.local, p.minuto, idioma)}</b> <span>{nombre(p)}</span> <span className="meta">~{miles(p.alt)} m</span></div>
              {p.cond
                ? <div className="sub-linea-d">
                    <span className={`etq ${p.cond.sem}`} style={{ background: fondoCategoria(SEMC[p.cond.sem], NIVEL_SEM[p.cond.sem]) }}><Ico n={ICONO_SEMAFORO[p.cond.sem]} />{semPalabra(p.cond.sem, idioma)}</span>
                    {" "}{t("sub.punto.datos", { T: fmt(p.cond.T, 0), kmh: Math.round(p.cond.kmh), sens: fmt(p.cond.sens, 0) })}
                  </div>
                : <div className="sub-linea-d meta">{t("sub.punto.fuera")}</div>}
            </div>
          </li>
        ))}
      </ol>
      <ul className="sub-alertas" aria-live="polite">
        {alertas.length
          ? alertas.map((x, i) => <li key={i} className={x.fuerte ? "fuerte" : ""}><IcoSub n={x.n} />{x.txt}</li>)
          : <li className="ok"><IcoSub n="ok" />{t("sub.alerta.ok")}</li>}
      </ul>
      <Detalle>
        <p className="nota">{t("sub.plan.tiempos", { subida: duracion(plan.tiempos.subida), estancia: duracion(plan.tiempos.estancia), bajada: duracion(plan.tiempos.bajada) })}</p>
        <p className="nota">{t("sub.plan.mapa", { desde, destino: corto(L.n) })} {t("sub.plan.nota")}</p>
      </Detalle>
      <AvisoLluvia />
    </Tarjeta>
  );
}

/* ---------------- Qué llevar ---------------- */

const ICONO_EQUIPO: Record<Cosa, NombreIcono> = {
  agua: "gota", protector: "bien", capaLluvia: "gota", guantes: "guantes",
  gorro: "copo", casaca: "sensacion", linterna: "linterna", cortavientos: "viento",
};

const CLAVE_LLEVAR = "cordillera3km.llevar";
function leerMarcadas(): Partial<Record<Cosa, boolean>> {
  try { const v = JSON.parse(localStorage.getItem(CLAVE_LLEVAR) ?? "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}

export function QueLlevar({ plan, w }: { plan: Plan | null; w: Ventana }) {
  const { t } = useT();
  const [marcadas, setMarcadas] = useState<Partial<Record<Cosa, boolean>>>(leerMarcadas);
  const [movil] = useState(esMovil); // en celular, la lista de equipo arranca plegada
  useEffect(() => { try { localStorage.setItem(CLAVE_LLEVAR, JSON.stringify(marcadas)); } catch { /* sin almacenamiento */ } }, [marcadas]);
  // con plan: sus puntos; sin plan: la mejor ventana del destino (o la hora menos dura)
  const enVentana = w.mejor ? w.horas.filter((x) => x.h >= w.mejor!.ini && x.h <= w.mejor!.fin) : [w.menosDura];
  const base = plan
    ? { sensMin: plan.sensMin, kmhMax: plan.kmhMax, oscuro: plan.alertas.salidaOscura || plan.alertas.regresoNoche }
    : { sensMin: Math.min(...enVentana.map((x) => x.sens)), kmhMax: Math.max(...enVentana.map((x) => x.kmh)), oscuro: false };
  const lista = queLlevar(base);
  return (
    <Tarjeta titulo={t("sub.llevar.titulo")} icono="mochila">
      <Detalle abierto={!movil}>
      <ul className="sub-llevar">
        {lista.map(({ cosa, porque }) => (
          <li key={cosa}>
            <label>
              <input type="checkbox" checked={!!marcadas[cosa]} onChange={(e) => setMarcadas((m) => ({ ...m, [cosa]: e.target.checked }))} />
              <span><Ico n={ICONO_EQUIPO[cosa]} /> {t(`sub.llevar.${cosa}`)}</span>
              <small className={`por ${porque}`}>{t(`sub.llevar.por.${porque}`)}</small>
            </label>
          </li>
        ))}
      </ul>
      <button className="btn claro" onClick={() => setMarcadas({})} disabled={!Object.values(marcadas).some(Boolean)}>{t("sub.llevar.limpiar")}</button>
      <p className="nota">{t("sub.llevar.nota")}</p>
      </Detalle>
    </Tarjeta>
  );
}

/* ---------------- Avísele a alguien ---------------- */

/** Texto del aviso para el plan o, sin plan, para la mejor ventana del destino. */
export function textoAviso(M: Modelo, tx: ReturnType<typeof useEscena>["tx"], t: FnT, idioma: Idioma, destino: string, plan: Plan | null, w: Ventana, enlace: string): string {
  const L = M.lugar(destino), m = MARCHA_DESTINO[destino];
  const pd = plan?.puntos.find((p) => p.clave === "destino"), pr = plan?.puntos.find((p) => p.clave === "regreso");
  const f = franjaDe(w);
  const ref = pd?.cond ? { ...pd.cond } : M.enDestino(L, f ? f.ini : w.menosDura.h);
  const cond = t("sub.aviso.cond", { destino: corto(L.n), T: fmt(ref.T, 0), sens: fmt(ref.sens, 0), kmh: Math.round(ref.kmh), sem: semPalabra(ref.sem, idioma).toLowerCase() });
  // el regreso lleva el mismo día que el resto de «Voy a subir» (puede ser otro día si la vuelta pasa de medianoche)
  const reg = pr ? `${tx.diaTxt(pr.h)}${idioma === "es" ? `, ${las(pr.local)}` : ""} ${horaMin(pr.local, pr.minuto, idioma)}` : null;
  return mensajeAviso({
    destino: corto(L.n), desde: m ? m.desde[idioma] : null, salida: plan ? cuandoSubir(tx, plan.salida, idioma) : null, regreso: reg,
    condiciones: cond, sello: selloPronostico(M, idioma), enlace,
  }, idioma);
}

export function AviseleAlguien({ plan, w }: { plan: Plan | null; w: Ventana }) {
  const S = useEscena(), { t, idioma } = useT(), destino = useEstado((e) => e.destino);
  let enlace = "";
  try { enlace = `${location.origin}${location.pathname}#subir`; } catch { /* fuera del navegador */ }
  const texto = textoAviso(S.M, S.tx, t, idioma, destino, plan, w, enlace);
  return (
    <Tarjeta titulo={t("sub.aviso.titulo")} icono="mensaje">
      <BotonesAviso texto={texto} copiar={t("sub.aviso.copiar")} copiado={t("sub.aviso.copiado")} guia={false} />
      <Detalle titulo={t("v.detalle.previa")} icono="mensaje">
        <p className="nota" style={{ marginTop: 0 }}>{t("sub.aviso.nota")}</p>
        <div className="sub-msg" aria-label={t("sub.aviso.previa")}>{texto}</div>
      </Detalle>
    </Tarjeta>
  );
}

/* ---------------- Altura y aclimatación ---------------- */

export function AlturaAclimatacion() {
  const S = useEscena(), { t } = useT(), destino = useEstado((e) => e.destino), L = S.M.lugar(destino);
  if (!pideAclimatacion(L.alt)) return null;
  return (
    <Tarjeta titulo={t("sub.altura.titulo")} icono="altura">
      <p className="sub-info">{t("sub.altura.info")}</p>
      <ul className="sub-altura">
        <li>{t("sub.altura.1", { destino: corto(L.n), alt: miles(L.alt) })}</li>
        <li>{t("sub.altura.2")}</li>
        <li><b>{t("sub.altura.3")}</b></li>
        <li>{t("sub.altura.4")}</li>
      </ul>
    </Tarjeta>
  );
}

/** Todas las tarjetas nuevas, en orden. */
export function SubirPlan() {
  const { plan, w, sugerida } = usePlan();
  return (<>
    <CompararDestinos />
    <div id="plan-subir" tabIndex={-1}><Planificador plan={plan} sugerida={sugerida} /></div>
    <QueLlevar plan={plan} w={w} />
    <AviseleAlguien plan={plan} w={w} />
    <AlturaAclimatacion />
  </>);
}
