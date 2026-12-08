import { DESTINOS, LUZ_FIN, LUZ_INI, esDeDia, ventana } from "../../datos/consultas";
import { LAPSO, type Lugar, type Modelo } from "../../datos/modelo";
import { SEMC } from "../../escena";
import { useEstado } from "../../estado";
import { useEscena } from "../contexto";
import { fondoCategoria, NIVEL_SEM, SEM_LEYENDA, SEM_PALABRA } from "../categorias";
import { cuandoHablado, gradosHablados, horaHablada, kmhHablados, limpiarParaVoz, metrosHablados } from "../hablar";
import { corto, fmt, horaAPde, miles } from "../texto";
import { Buscador } from "./Buscador";
import { AvisoEjemplo, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

const SEMAFOROS = ["verde", "ambar", "rojo"] as const;

const MONO = "Cascadia Mono,Consolas,monospace";

/** Temperatura con la altura en el destino: recta con el gradiente estándar desde la celda. */
function PerfilAltura({ M, L, h }: { M: Modelo; L: Lugar; h: number }) {
  const p = M.punto(L.f, L.c, h), z0 = 2400, z1 = Math.max(L.alt + 300, 5000), W = 400, H = 150;
  const T = (z: number) => p.T - (LAPSO * (z - p.z)) / 1000;
  const t0 = T(z1) - 2, t1 = T(z0) + 2;
  const X = (t: number) => 30 + ((t - t0) / (t1 - t0)) * (W - 40), Y = (z: number) => H - 18 - ((z - z0) / (z1 - z0)) * (H - 30);
  const iso = p.z + (p.T / LAPSO) * 1000;
  return (
    <svg className="perfil" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Temperatura con la altura hasta ${corto(L.n)}`}>
      <line x1={X(0)} y1={8} x2={X(0)} y2={H - 18} stroke="#9b958a" strokeDasharray="3 3" />
      <text x={X(0) + 4} y={16} fontSize={10} fill="#6d6a62" fontFamily={MONO}>0 °C</text>
      <line x1={X(T(z0))} y1={Y(z0)} x2={X(T(z1))} y2={Y(z1)} stroke="#1d1f24" strokeWidth={2} />
      {iso > z0 && iso < z1 && <>
        <line x1={30} y1={Y(iso)} x2={W - 10} y2={Y(iso)} stroke="#3d74d4" strokeDasharray="2 3" />
        <text x={32} y={Y(iso) - 4} fontSize={10} fill="#3d74d4" fontFamily={MONO}>0 °C a {miles(iso)} m</text>
      </>}
      <circle cx={X(T(L.alt))} cy={Y(L.alt)} r={5} fill="#1d1f24" />
      <text x={X(T(L.alt)) + 9} y={Y(L.alt) + 4} fontSize={11} fontWeight={700} fill="#1d1f24">{corto(L.n)} · {fmt(T(L.alt), 0)} °C</text>
      {[3000, 4000, 5000, 6000].filter((z) => z > z0 && z < z1).map((z) => <text key={z} x={0} y={Y(z) + 3} fontSize={9.5} fill="#6d6a62" fontFamily={MONO}>{z / 1000}k</text>)}
    </svg>
  );
}

export function Subir() {
  const S = useEscena(), M = S.M, tx = S.tx;
  const destino = useEstado((e) => e.destino), hora = useEstado((e) => e.hora);
  const w = ventana(M, destino), L = w.L, d = M.enDestino(L, hora);
  /** Tramo como texto: «hoy de 9 a. m. a 1 p. m.» (la hora final es el cierre de la última hora verde). */
  const tramo = (t: { ini: number; fin: number }) => {
    const fin = Math.min(M.H - 1, t.fin + 1);
    return tx.dia(t.ini) === tx.dia(fin) ? `${tx.diaTxt(t.ini)} de ${tx.horaAP(t.ini)} a ${tx.horaAP(fin)}`
      : `de ${tx.diaTxt(t.ini)} ${tx.horaAP(t.ini)} a ${tx.diaTxt(fin)} ${tx.horaAP(fin)}`;
  };
  const resp = w.mejor ? `Mejor ventana de día: ${tramo(w.mejor)}` : `Sin ventana verde de día en ${M.H} h`;
  const largo = w.mejor ? w.mejor.fin - w.mejor.ini + 1 : 0;
  const motivo = d.sem === "rojo" ? (d.kmh >= 43 ? "viento desde 43 km/h" : "sensación bajo −10 °C") : d.sem === "ambar" ? (d.kmh >= 29 ? "viento desde 29 km/h" : "sensación bajo −5 °C") : "frío y viento manejables";
  const ejes = [0, Math.round(M.H / 2), M.H - 1].map((h) => tx.etiqueta(h));
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  const cuandoH = (h: number) => cuandoHablado(tx.dia(h), tx.hl(h), tx.hl(0));
  const tramoH = (t: { ini: number; fin: number }) => {
    const fin = Math.min(M.H - 1, t.fin + 1);
    return tx.dia(t.ini) === tx.dia(fin) ? `${tx.diaTxt(t.ini)}, de ${horaHablada(tx.hl(t.ini))} a ${horaHablada(tx.hl(fin))}`
      : `desde ${cuandoH(t.ini)} hasta ${cuandoH(fin)}`;
  };
  const motivoH = d.sem === "rojo" ? (d.kmh >= 43 ? "por viento fuerte" : "por frío muy intenso")
    : d.sem === "ambar" ? (d.kmh >= 29 ? "por viento" : "por frío intenso") : "el frío y el viento son manejables";
  const hablado = [
    `${limpiarParaVoz(corto(L.n))}, a ${metrosHablados(L.alt)} de altura.`,
    w.mejor ? `La mejor hora para subir es ${tramoH(w.mejor)}.` : "No hay una ventana buena de día en todo el pronóstico.",
    !w.mejor ? `La hora menos dura sería ${cuandoH(w.menosDura.h)}.` : "",
    `Para ${cuandoH(hora)}, el semáforo dice ${SEM_PALABRA[d.sem].toLowerCase()}, ${motivoH}.`,
    `Sensación térmica de ${gradosHablados(d.sens)}, con viento de ${kmhHablados(d.kmh)}.`,
    "Este pronóstico no predice lluvia, nieve ni tormentas. No reemplaza los avisos del SENAMHI ni a un guía de montaña.",
  ].filter(Boolean).join(" ");
  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <Buscador etiqueta="Buscar destino" nombres={DESTINOS} valor={destino} alElegir={(n) => S.elegirDestino(n)} />
        </div>
        <p className="meta">Voy a subir · {miles(L.alt)} m</p>
        <h1 className="resp-t" data-guia="titular">{resp}</h1>
        {!w.mejor && <p className="contexto">La hora menos dura sería {tx.cuando(w.menosDura.h)} (sensación de {fmt(w.menosDura.sens, 0)} °C).</p>}
        {w.mejor && largo <= 2 && <p className="contexto">
          Ventana corta: solo {largo === 1 ? "1 hora" : `${largo} horas seguidas`} en verde.
          {w.otra ? ` La siguiente ventana de día es ${tramo(w.otra).replace(/\.$/, "")}.` : " No hay otra ventana verde de día en el pronóstico."}
        </p>}
        <div className="cifra" style={{ marginTop: 8 }} data-guia="cifra"><b>{fmt(d.sens, 0)}°</b><span>sensación térmica {tx.cuando(hora)}</span></div>
        <div style={{ marginTop: 12 }} data-guia="pastilla">
          <span className={`etq ${d.sem}`}><i />{SEM_PALABRA[d.sem]}</span>
          <span className="meta" style={{ marginLeft: 8, textTransform: "none", letterSpacing: 0 }}>{motivo}</span>
        </div>
        <div className="datos">
          <div><span className="meta">Temperatura</span><b>{fmt(d.T, 0)} °C</b></div>
          <div><span className="meta">Viento</span><b>{Math.round(d.kmh)} km/h</b></div>
          <div><span className="meta">0 °C a</span><b>{miles(M.isocero(hora))} m</b></div>
        </div>
        <p className="nota">Solo se consideran las horas de luz ({horaAPde(LUZ_INI)} a {horaAPde(LUZ_FIN + 1)}).</p>
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
      </Tarjeta>
      <Tarjeta titulo={`Semáforo de ${M.H} h`} extra={
        <span className="paso">
          <button aria-label="Una hora antes" onClick={() => S.ponerHora(hora - 1)}>−</button>
          <button aria-label="Una hora después" onClick={() => S.ponerHora(hora + 1)}>+</button>
        </span>}>
        <div className="tira" data-guia="semaforo" style={{ gridTemplateColumns: `repeat(${M.H},1fr)` }}>
          {w.horas.map((q) => {
            const noche = !esDeDia(M.horas[q.h].local);
            const tip = `${tx.etiqueta(q.h)} · ${SEM_LEYENDA[q.sem]}${noche ? " · noche" : ""}`;
            return <i key={q.h} title={tip} aria-label={tip} className={[q.h === hora ? "ah" : "", noche ? "noche" : ""].join(" ").trim()} style={{ background: fondoCategoria(SEMC[q.sem], NIVEL_SEM[q.sem]) }} onClick={() => S.ponerHora(q.h)} />;
          })}
        </div>
        <div className="eje">{ejes.map((t, i) => <span key={i}>{t}</span>)}</div>
        <div className="ley-cat">{SEMAFOROS.map((s) => <span key={s}><i style={{ background: fondoCategoria(SEMC[s], NIVEL_SEM[s]) }} />{SEM_LEYENDA[s]}</span>)}</div>
        <p className="nota">Rojo va rayado y ámbar punteado, para distinguirlos sin ver el color. Las horas de noche se muestran atenuadas: no cuentan para la ventana.</p>
      </Tarjeta>
      <Tarjeta titulo="Temperatura con la altura" extra={tx.horaAP(hora)}>
        <PerfilAltura M={M} L={L} h={hora} />
        <p className="nota">La celda de 3 km promedia la ladera ({miles(d.z)} m); el destino está a {miles(L.alt)} m. Se corrige con 6,5 °C menos por cada 1 000 m y el viento crece con la altura: es una estimación.</p>
      </Tarjeta>
      <Tarjeta titulo="Antes de salir">
        <p className="nota" data-guia="antes">
          Estimación del modelo a partir del pronóstico global GFS; no es una medición. El modelo solo calcula temperatura, humedad y viento: <b>no predice lluvia, nieve, nubosidad ni tormentas</b>, y de noviembre a abril es temporada de lluvias en la cordillera.
        </p>
        <p className="nota">
          Es un apoyo para decidir, no reemplaza los avisos oficiales (SENAMHI), a un guía de montaña ni las normas del Parque Nacional Huascarán.
        </p>
        <p className="nota">
          Los umbrales del semáforo (sensación bajo −5 °C o viento desde 29 km/h para ámbar; bajo −10 °C o desde 43 km/h para rojo) son criterios del equipo para esta demostración, no un estándar oficial.
        </p>
      </Tarjeta>
    </>
  );
}
