import { calcChacra } from "../../datos/consultas";
import { colorT } from "../../escena";
import { useEstado } from "../../estado";
import { useEscena } from "../contexto";
import { fmt, miles } from "../texto";
import { AvisoEjemplo, ChipsNoche, Tarjeta, tipMover, tipSalir } from "./comunes";

export function Chacra() {
  const S = useEscena(), M = S.M, tx = S.tx;
  const pueblo = useEstado((e) => e.pueblo), noche = useEstado((e) => e.noche);
  const k = calcChacra(M, pueblo, noche), L = k.L, m = k.m;
  const nombreNoche = M.noches[noche]?.etiqueta ?? "Esta noche";
  const titulo = `${nombreNoche} ${k.cat === "no" ? "no hiela" : "hiela"} en ${L.n}`;
  const tipoTxt = k.tipo === "negra" ? "negra (aire seco, sin escarcha visible)" : k.tipo === "blanca" ? "blanca (con escarcha)" : "";
  const otraNombre = M.noches[1 - Math.min(1, noche)]?.etiqueta;
  const masFria = !k.otra ? "" : m.T <= k.otra.T ? `La noche más fría de las próximas ${M.H} h.` : `${otraNombre} será más fría: ${fmt(k.otra.T)} °C.`;
  const horas = M.noches[noche]?.horas ?? [];
  const temps = horas.map((h) => M.punto(L.f, L.c, h).T);
  // escala de las barras: siempre incluye el 0 °C y se adapta a noches cálidas o muy frías
  const arriba = Math.min(-4, Math.min(...temps, 0) - 1), abajo = Math.max(8, Math.max(...temps, 0) + 1);
  const altoDe = (t: number) => Math.max(0.05, Math.min(1, (abajo - t) / (abajo - arriba)));
  const consejo = k.cat === "no"
    ? <p className="consejo">No se espera helada. La mínima sería de {fmt(m.T)} °C hacia las {tx.horaAP(m.h)}.</p>
    : (
      <ul className="consejo">
        {k.tipo === "negra"
          ? <li><b>Ojo:</b> con aire seco hiela sin escarcha visible; el daño se nota recién al día siguiente.</li>
          : <li>Al amanecer habrá escarcha visible sobre las hojas.</li>}
        <li>Riegue en la tarde: el suelo húmedo guarda más calor.</li>
        <li>Cubra almácigos y hortalizas tiernas con paja o plástico antes de las 9 p. m.</li>
        <li>Abrigue a los animales tiernos.</li>
      </ul>
    );
  const detalle = k.cat === "fuerte" ? ` (helada fuerte${k.tipo ? `, ${k.tipo}` : ""})` : k.cat === "helada" ? ` (helada${k.tipo ? ` ${k.tipo}` : ""})` : " (sin helada)";
  const aviso = `AVISO DE HELADA · ${L.n}\n${nombreNoche}: mínima de ${fmt(m.T, 0)} °C hacia las ${tx.horaAP(m.h)}${detalle}.\n` +
    `${k.cat === "no" ? "No hace falta proteger los cultivos." : "Riegue en la tarde y cubra almácigos antes de las 9 p. m."}\n` +
    `Pronóstico afinado a 3 km${M.ejemplo ? " · datos de ejemplo" : ""}`;

  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <select aria-label="Pueblo" value={pueblo} onChange={(e) => S.elegirPueblo(e.target.value)}>
            {S.PUEBLOS.map((n) => <option key={n}>{n}</option>)}
          </select>
          <ChipsNoche />
        </div>
        <p className="meta">Mi chacra · {miles(L.alt)} m</p>
        <h1 className="resp-t">{titulo}</h1>
        <div className="cifra"><b>{fmt(m.T)}°</b><span>mínima hacia las {tx.horaAP(m.h)}</span></div>
        <div style={{ marginTop: 12 }}>
          <span className={`etq ${k.cat === "fuerte" ? "fuerte" : k.cat === "helada" ? "helada" : "no"}`}><i />{k.cat === "fuerte" ? "Helada fuerte" : k.cat === "helada" ? "Helada" : "Sin helada"}</span>
          {tipoTxt && <span className="meta" style={{ marginLeft: 8, textTransform: "none", letterSpacing: 0 }}>{tipoTxt}</span>}
        </div>
        {masFria && <p className="contexto">{masFria}</p>}
        <AvisoEjemplo />
      </Tarjeta>
      <Tarjeta titulo="Hora por hora" extra={horas.length ? `${tx.horaAP(horas[0])} → ${tx.horaAP(horas[horas.length - 1])}` : ""}>
        <div className="barras" onPointerMove={tipMover} onPointerLeave={tipSalir}>
          <div className="cero" style={{ bottom: `${(altoDe(0) * 100).toFixed(0)}%` }}><span>0 °C</span></div>
          {horas.map((h) => {
            const p = M.punto(L.f, L.c, h), alto = altoDe(p.T);
            return <i key={h} data-tip={`${tx.horaAP(h)} · ${fmt(p.T)} °C`} style={{ height: `${(alto * 100).toFixed(0)}%`, background: colorT(p.T), outline: h === m.h ? "2px solid #1d1f24" : undefined, outlineOffset: 1 }} />;
          })}
        </div>
        <div className="eje"><span>{horas.length ? tx.horaAP(horas[0]) : ""}</span><span>12 a. m.</span><span>{horas.length ? tx.horaAP(horas[horas.length - 1]) : ""}</span></div>
        <p className="nota">La barra es más alta cuanto más frío hace.</p>
      </Tarjeta>
      <Tarjeta titulo="Qué hacer">{consejo}</Tarjeta>
      <Tarjeta titulo="Aviso para el grupo">
        <div className="aviso">{aviso}</div>
        <button className="btn" onClick={() => S.copiar(aviso, "Aviso copiado. Péguelo en WhatsApp.")}>Copiar para WhatsApp</button>
      </Tarjeta>
    </>
  );
}
