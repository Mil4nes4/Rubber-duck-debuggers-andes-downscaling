import { mejorSalida, rutaH, tramosRiesgo } from "../../datos/consultas";
import type { PuntoRutaH } from "../../datos/modelo";
import { useEstado } from "../../estado";
import { useEscena } from "../contexto";
import { fmt, miles } from "../texto";
import { AvisoEjemplo, Tarjeta } from "./comunes";

const MONO = "Cascadia Mono,Consolas,monospace";

function PerfilRuta({ r }: { r: PuntoRutaH[] }) {
  const W = 400, H = 150, kmMax = r[r.length - 1].km, zMin = 2400, zMax = 5000;
  const X = (km: number) => 8 + (km / kmMax) * (W - 16), Y = (z: number) => H - 20 - ((z - zMin) / (zMax - zMin)) * (H - 36);
  const area = `M${X(0)},${H - 20}${r.map((p) => ` L${X(p.km).toFixed(1)},${Y(p.z).toFixed(1)}`).join("")} L${X(kmMax)},${H - 20}Z`;
  return (
    <svg className="perfil" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Perfil de altura de la ruta con los tramos de hielo probable">
      <path d={area} fill="#e9e4d8" />
      {r.slice(0, -1).map((a, i) => {
        const b = r[i + 1];
        if (a.riesgo === "bajo") return null;
        return <path key={i} d={`M${X(a.km)},${H - 20} L${X(a.km)},${Y(a.z)} L${X(b.km)},${Y(b.z)} L${X(b.km)},${H - 20}Z`} fill={a.riesgo === "alto" ? "rgba(91,45,138,.55)" : "rgba(227,160,50,.5)"} />;
      })}
      <polyline fill="none" stroke="#1d1f24" strokeWidth={1.6} points={r.map((p) => `${X(p.km).toFixed(1)},${Y(p.z).toFixed(1)}`).join(" ")} />
      {r.filter((p) => p.hito && /Carhuaz|Túnel|Chacas/.test(p.hito)).map((p) => (
        <g key={p.hito}>
          <circle cx={X(p.km)} cy={Y(p.z)} r={3.5} fill="#1d1f24" />
          <text x={Math.max(30, Math.min(W - 40, X(p.km)))} y={Y(p.z) - 8} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1d1f24">{/Túnel/.test(p.hito!) ? "Túnel 4 735 m" : p.hito}</text>
        </g>
      ))}
      <text x={8} y={H - 5} fontSize={9.5} fill="#6d6a62" fontFamily={MONO}>0 km</text>
      <text x={W - 8} y={H - 5} textAnchor="end" fontSize={9.5} fill="#6d6a62" fontFamily={MONO}>{Math.round(kmMax)} km</text>
    </svg>
  );
}

export function Viajar() {
  const S = useEscena(), M = S.M, tx = S.tx;
  const hora = useEstado((e) => e.hora), sentido = useEstado((e) => e.sentido), recorrido = useEstado((e) => e.recorrido);
  const r = rutaH(M, hora, sentido), tr = tramosRiesgo(r), tunel = r.find((p) => p.hito === "Túnel Punta Olímpica")!;
  const titulo = tr.length ? `Hielo probable en ${tr.length} ${tr.length === 1 ? "tramo" : "tramos"}` : "Ruta sin hielo probable";
  const salida = mejorSalida(M, hora, sentido);
  const orden = sentido === "ida" ? "Carhuaz → Shilla → túnel → Chacas" : "Chacas → túnel → Shilla → Carhuaz";
  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <div className="chips" role="group" aria-label="Sentido">
            <button className={sentido === "ida" ? "on" : ""} aria-pressed={sentido === "ida"} onClick={() => S.ponerSentido("ida")}>Ida a Chacas</button>
            <button className={sentido === "vuelta" ? "on" : ""} aria-pressed={sentido === "vuelta"} onClick={() => S.ponerSentido("vuelta")}>Vuelta a Carhuaz</button>
          </div>
        </div>
        <p className="meta">Voy a viajar · salida {tx.cuando(hora)}</p>
        <h1 className="resp-t">{titulo}</h1>
        <div className="cifra"><b>{fmt(tunel.T, 0)}°</b><span>en el túnel Punta Olímpica (4 735 m)</span></div>
        {tr.length
          ? <p className="contexto">
              {tr.slice(0, 3).map((p) => <span key={p.tramo} className={`etq ${p.riesgo === "alto" ? "fuerte" : "ambar"}`} style={{ margin: "2px 4px 2px 0" }}><i />{p.tramo.replace(" → ", " – ")}</span>)}
              {tr.length > 3 && <span className="meta" style={{ textTransform: "none", letterSpacing: 0 }}>y {tr.length - 3} más (ver el perfil)</span>}
            </p>
          : <p className="contexto">Temperatura sobre el punto de hielo en toda la ruta a esa hora.</p>}
        {salida != null && <p className="contexto"><b>Si puede, salga {tx.cuando(salida)}: ya no habría hielo probable alto.</b></p>}
        <button className="btn" onClick={() => (recorrido ? S.pararRecorrido() : S.recorrer())}>{recorrido ? "Detener el recorrido" : "Recorrer la ruta en 3D"}</button>
        <AvisoEjemplo />
      </Tarjeta>
      <Tarjeta titulo="Perfil de la ruta" extra={`${Math.round(r[r.length - 1].km)} km`}>
        <PerfilRuta r={r} />
        <p className="nota">{orden}. Sombreado: tramos con hielo probable. La temperatura se corrige a la altura de la vía.</p>
      </Tarjeta>
      <Tarjeta>
        <details>
          <summary>Tramo por tramo</summary>
          {r.filter((p) => p.hito).map((p) => (
            <div className="tramo" key={p.hito}>
              <span>{p.hito} · {miles(p.z)} m</span>
              <b style={{ color: p.riesgo === "alto" ? "#5b2d8a" : p.riesgo === "medio" ? "#a86d0c" : "#2f6b45" }}>{fmt(p.T, 0)} °C · {p.riesgo}</b>
            </div>
          ))}
        </details>
      </Tarjeta>
    </>
  );
}
