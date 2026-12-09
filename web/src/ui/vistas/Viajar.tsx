import { Ico } from "../Iconos";
import { useMemo } from "react";
import { fraseHielo, mejorSalida, recomendacionHorario, riesgoPorHora, rutaH, tramosRiesgo, type Rango } from "../../datos/consultas";
import type { PuntoRutaH } from "../../datos/modelo";
import { useEstado } from "../../estado";
import { useT, type FnT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { RAYADO, riesgoDetalle, riesgoLeyenda, riesgoPalabra } from "../categorias";
import { cuandoHablado, gradosHablados, horaHablada, limpiarParaVoz, numeroEnPalabras } from "../hablar";
import { fmt, miles } from "../texto";
import { RIESGO_HEX } from "../../escena";
import { AvisoEjemplo, BotonAhora, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

const MONO = "Cascadia Mono,Consolas,monospace";

function PerfilRuta({ r, t }: { r: PuntoRutaH[]; t: FnT }) {
  const W = 400, H = 150, kmMax = r[r.length - 1].km, zMin = 2400, zMax = 5000;
  const X = (km: number) => 8 + (km / kmMax) * (W - 16), Y = (z: number) => H - 20 - ((z - zMin) / (zMax - zMin)) * (H - 36);
  const area = `M${X(0)},${H - 20}${r.map((p) => ` L${X(p.km).toFixed(1)},${Y(p.z).toFixed(1)}`).join("")} L${X(kmMax)},${H - 20}Z`;
  return (
    <svg className="perfil" data-guia="perfil" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("viajar.perfil.aria")}>
      <defs>
        <pattern id="rayas-hielo" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2.4" height="6" fill="rgba(255,255,255,.6)" />
        </pattern>
      </defs>
      <path d={area} fill="#e9e4d8" />
      {r.slice(0, -1).map((a, i) => {
        const b = r[i + 1];
        if (a.riesgo === "bajo") return null;
        const d = `M${X(a.km)},${H - 20} L${X(a.km)},${Y(a.z)} L${X(b.km)},${Y(b.z)} L${X(b.km)},${H - 20}Z`;
        return <g key={i}>
          <path d={d} fill={a.riesgo === "alto" ? "rgba(140,51,191,.72)" : "rgba(227,160,50,.72)"} />
          {a.riesgo === "alto" && <path d={d} fill="url(#rayas-hielo)" />}
        </g>;
      })}
      {/* línea de la vía coloreada por tramo (mismos colores que la cinta del mapa) */}
      {r.slice(0, -1).map((a, i) => a.riesgo !== "bajo" && <line key={`l${i}`} x1={X(a.km)} y1={Y(a.z)} x2={X(r[i + 1].km)} y2={Y(r[i + 1].z)} stroke={RIESGO_HEX[a.riesgo]} strokeWidth={5} strokeLinecap="round" />)}
      <polyline fill="none" stroke="#1d1f24" strokeWidth={1.6} points={r.map((p) => `${X(p.km).toFixed(1)},${Y(p.z).toFixed(1)}`).join(" ")} />
      {r.filter((p) => p.hito && /Carhuaz|Túnel|Chacas/.test(p.hito)).map((p) => (
        <g key={p.hito}>
          <circle cx={X(p.km)} cy={Y(p.z)} r={3.5} fill="#1d1f24" />
          <text x={Math.max(36, Math.min(W - 52, X(p.km)))} y={Y(p.z) - 9} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d1f24">{/Túnel/.test(p.hito!) ? t("viajar.perfil.tunel") : p.hito}</text>
        </g>
      ))}
      <text x={8} y={H - 5} fontSize={12.5} fill="#6d6a62" fontFamily={MONO}>0 km</text>
      <text x={W - 8} y={H - 5} textAnchor="end" fontSize={12.5} fill="#6d6a62" fontFamily={MONO}>{Math.round(kmMax)} km</text>
    </svg>
  );
}

export function Viajar() {
  const S = useEscena(), M = S.M, tx = S.tx, { t, idioma } = useT(), es = idioma === "es";
  const hora = useEstado((e) => e.hora), sentido = useEstado((e) => e.sentido), recorrido = useEstado((e) => e.recorrido);
  const r = rutaH(M, hora, sentido), tr = tramosRiesgo(r), tunel = r.find((p) => p.hito === "Túnel Punta Olímpica")!;
  const nPeligro = tr.filter((p) => p.riesgo === "alto").length, nCuidado = tr.length - nPeligro;
  // «probable» solo para Peligro; si solo hay Cuidado, «posible» (fraseHielo en datos/consultas.ts)
  const titulo = fraseHielo(nPeligro, nCuidado, String, idioma);
  const salida = mejorSalida(M, hora, sentido);
  // en la hora sugerida puede seguir habiendo «Cuidado»: se dice, no se oculta
  const residual = salida != null ? tramosRiesgo(rutaH(M, salida, sentido)).length : 0;
  const tramoH = (s: string) => (es ? limpiarParaVoz(s) : `${s.replace(/\s*→\s*/, "pita ")}man`);
  const orden = t(sentido === "ida" ? "viajar.orden.ida" : "viajar.orden.vuelta");
  // recomendación directa de horario para todo el pronóstico (desde la hora actual si está dentro)
  const desde = M.enRango ? S.horaAhora : 0;
  const reco = useMemo(() => recomendacionHorario(riesgoPorHora(M, desde)), [M, desde]);
  /** «hoy de 10 a. m. a 4 p. m.»: la hora final es el cierre de la última hora del tramo. */
  const rango = (q: Rango, hablar = false) => {
    const fin = Math.min(M.H - 1, q.fin + 1);
    const hh = (h: number) => (hablar && es ? horaHablada(tx.hl(h)) : tx.horaAP(h));
    return tx.dia(q.ini) === tx.dia(fin) ? t("subir.tramo.mismoDia", { dia: tx.diaTxt(q.ini), ini: hh(q.ini), fin: hh(fin) })
      : t("subir.tramo.otroDia", { diaIni: tx.diaTxt(q.ini), ini: hh(q.ini), diaFin: tx.diaTxt(fin), fin: hh(fin) });
  };
  const lugarReco = (reco.lugar ?? "").replace(" → ", " – ");
  const textoReco = (hablar: boolean) => {
    const lugar = hablar ? (es ? limpiarParaVoz(lugarReco) : tramoH(reco.lugar ?? "")) : lugarReco;
    if (reco.caso === "sinRiesgo") return t("acc.via.sinRiesgo");
    if (reco.caso === "todo") return t("acc.via.todo", { lugar });
    const p = { mejor: reco.mejor ? rango(reco.mejor, hablar) : "", evitar: reco.evitar ? rango(reco.evitar, hablar) : "", lugar };
    const base = reco.mejorCuidado ? t("acc.via.cuidado", p) : t(reco.nivelEvitar === 2 ? "acc.via.normal" : "acc.via.normal.posible", p);
    return reco.otraVez ? `${base} ${t("acc.via.otraVez")}` : base;
  };
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  // (en quechua: horas del catálogo, cifras en palabras castellanas, tramos «Carhuazpita Shillaman»)
  const cuandoH = (h: number) => (es ? cuandoHablado(tx.dia(h), tx.hl(h), tx.hl(0)) : tx.cuando(h));
  const peligro = tr.filter((p) => p.riesgo === "alto").map((p) => tramoH(p.tramo));
  const cuidado = tr.filter((p) => p.riesgo === "medio").map((p) => tramoH(p.tramo));
  const hablado = [
    t(sentido === "ida" ? "v.viajar.voz.ida" : "v.viajar.voz.vuelta"),
    tr.length
      ? t("v.viajar.voz.hielo", { cuando: cuandoH(hora), frase: fraseHielo(nPeligro, nCuidado, (n) => numeroEnPalabras(n, true), idioma).toLowerCase() })
      : t("v.viajar.voz.sinHielo", { cuando: cuandoH(hora) }),
    t("v.viajar.voz.tunel", { grados: gradosHablados(tunel.T) }),
    peligro.length ? t("v.viajar.voz.peligro", { lista: peligro.join("; ") }) : "",
    cuidado.length ? t("v.viajar.voz.cuidado", { lista: cuidado.join("; ") }) : "",
    salida != null ? t("viajar.salida", { cuando: cuandoH(salida) })
      : tr.length ? t("v.viajar.voz.despacio") : "",
    textoReco(true),
  ].filter(Boolean).join(" ");
  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <div className="chips" role="group" aria-label={t("viajar.sentido.aria")} data-guia="sentido">
            <button className={sentido === "ida" ? "on" : ""} aria-pressed={sentido === "ida"} onClick={() => S.ponerSentido("ida")}>{t("viajar.ida")}</button>
            <button className={sentido === "vuelta" ? "on" : ""} aria-pressed={sentido === "vuelta"} onClick={() => S.ponerSentido("vuelta")}>{t("viajar.vuelta")}</button>
          </div>
        </div>
        {/* hora de salida dentro de la tarjeta: en celular el reloj de abajo no se muestra */}
        <div className="salida" role="group" aria-label={t("v.viajar.salida.t")} data-guia="salida">
          <span className="meta">{t("v.viajar.salida.t")}</span>
          <span className="paso">
            <button aria-label={t("v.viajar.salida.antes")} disabled={hora <= 0} onClick={() => S.ponerHora(hora - 1)}>−</button>
            <b aria-live="polite">{tx.etiqueta(hora)}</b>
            <button aria-label={t("v.viajar.salida.despues")} disabled={hora >= M.H - 1} onClick={() => S.ponerHora(hora + 1)}>+</button>
          </span>
          <BotonAhora clase="ahora-reloj" />
          {salida != null && <button className="btn claro" onClick={() => S.ponerHora(salida)}>{t("v.viajar.salida.btn", { cuando: tx.cuando(salida) })}</button>}
          <span className="nota" style={{ margin: 0 }}>{t("v.viajar.salida.nota")}</span>
        </div>
        <p className="meta">{t("vista.viajar.t")}</p>
        <h1 className="resp-t" aria-live="polite" aria-atomic="true" data-guia="titular">{titulo}</h1>
        <div className="cifra" data-guia="cifra"><b>{fmt(tunel.T, 0)}°</b><span>{t("viajar.cifra")}</span></div>
        {tr.length
          ? <p className="contexto">
              {tr.slice(0, 3).map((p) => <span key={p.tramo} className={`etq ${p.riesgo === "alto" ? "fuerte" : "ambar"}`} style={{ margin: "2px 4px 2px 0" }}><i />{riesgoPalabra(p.riesgo, idioma)} · {p.tramo.replace(" → ", " – ")}</span>)}
              {tr.length > 3 && <span className="meta" style={{ textTransform: "none", letterSpacing: 0 }}>{t("viajar.mas", { n: tr.length - 3 })}</span>}
            </p>
          : <p className="contexto">{t("viajar.sinHielo")}</p>}
        {salida != null && <p className="contexto"><b>{t("viajar.salida", { cuando: tx.cuando(salida) })}</b>{residual > 0 && <> {t("v.viajar.salida.residual", { n: residual, cuidado: riesgoPalabra("medio", idioma) })}</>}</p>}
        <div className="reco-via" data-guia="reco">
          <span className="meta con-ico"><Ico n="reloj" />{t("acc.via.titulo")}</span>
          <p><b>{textoReco(false)}</b></p>
          {reco.mejor && reco.caso === "normal" && (hora < reco.mejor.ini || hora > reco.mejor.fin) && <button className="btn claro" onClick={() => S.ponerHora(reco.mejor!.ini)}><Ico n="reloj" />{t("acc.via.ver")}</button>}
        </div>
        <BotonEscuchar texto={hablado} />{" "}
        <button className="btn" data-guia="recorrer" onClick={() => (recorrido ? S.pararRecorrido() : S.recorrer())}>{recorrido ? t("viajar.btn.detener") : t("viajar.btn.recorrer")}</button>
        <AvisoEjemplo />
      </Tarjeta>
      <Tarjeta titulo={t("viajar.perfil.titulo")} extra={`${Math.round(r[r.length - 1].km)} km`}>
        <PerfilRuta r={r} t={t} />
        {/* leyenda solo si hay tramos sombreados, y solo con los colores que aparecen */}
        {tr.length
          ? <>
              <div className="ley-cat">
                {nCuidado > 0 && <span><i style={{ background: "rgba(227,160,50,.72)" }} />{riesgoLeyenda("medio", idioma)}</span>}
                {nPeligro > 0 && <span><i style={{ background: `${RAYADO},rgba(210,72,60,.9)` }} />{t("v.viajar.ley.violeta")}</span>}
              </div>
              <p className="nota">{t("viajar.perfil.nota", { orden })}</p>
            </>
          : <p className="nota"><b>{t("v.viajar.perfil.sinHielo")}</b> {t("v.viajar.perfil.notaSin", { orden })}</p>}
      </Tarjeta>
      <Tarjeta>
        <details>
          <summary>{t("viajar.tramoXtramo")}</summary>
          {r.filter((p) => p.hito).map((p) => (
            <div className="tramo" key={p.hito}>
              <span>{t("viajar.tramo.lugar", { hito: p.hito!, alt: miles(p.z) })}</span>
              <b style={{ color: p.riesgo === "alto" ? "#a3302a" : p.riesgo === "medio" ? "#7f5200" : "#2f6b45" }}>{fmt(p.T, 0)} °C · {riesgoPalabra(p.riesgo, idioma)} ({riesgoDetalle(p.riesgo, idioma)})</b>
            </div>
          ))}
        </details>
      </Tarjeta>
    </>
  );
}
