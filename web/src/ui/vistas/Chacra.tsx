import { calcChacra, CERCA_CERO, sinHeladaEnTodas, textosNoHiela } from "../../datos/consultas";
import { colorT } from "../../escena";
import { useEstado } from "../../estado";
import { useEscena } from "../contexto";
import { palabraTemp } from "../categorias";
import { gradosHablados, horaHablada } from "../hablar";
import { fmt, las, miles } from "../texto";
import { Buscador } from "./Buscador";
import { CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, ChipsNoche, Tarjeta, tipMover, tipSalir } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** Cortes de color de las barras (los de colorT), con su palabra. */
const ESCALA_NOCHE: [number, string][] = [[-4, "Violeta"], [-1, "Azul"], [2, "Celeste"], [6, "Beige"]];

export function Chacra() {
  const S = useEscena(), { M, tx, noches, caso } = useModeloVista();
  const pueblo = useEstado((e) => e.pueblo), noche = useEstado((e) => e.noche);
  const k = calcChacra(M, pueblo, noche), L = k.L, m = k.m;
  const nombreNoche = noches[noche]?.etiqueta ?? "Esta noche";
  const otraNombre = noches[1 - Math.min(1, noche)]?.etiqueta ?? "La otra noche";
  const horaMin = `${las(tx.hl(m.h))} ${tx.horaAP(m.h)}`;
  // sin helada: titular, dato y consejo útiles (y si tampoco hiela la otra noche, decirlo)
  const nh = k.cat !== "no" ? null : textosNoHiela({
    lugar: L.n, noche: nombreNoche, T: m.T, hora: horaMin, ningunaNoche: sinHeladaEnTodas(M, L), H: M.H,
    otra: k.otra ? { noche: otraNombre, T: k.otra.T } : null,
  });
  const titulo = nh ? nh.titulo : `${nombreNoche} hiela en ${L.n}`;
  const tipoTxt = k.tipo === "negra" ? "negra (aire seco, sin escarcha visible)" : k.tipo === "blanca" ? "blanca (con escarcha)" : "";
  const otraHiela = !!k.otra && k.otra.T <= 0;
  const masFria = !k.otra || (nh && otraHiela) ? "" : m.T <= k.otra.T ? `La noche más fría de las próximas ${M.H} h.` : `${otraNombre} será más fría: ${fmt(k.otra.T)} °C.`;
  const pie = M.ejemplo ? " · datos de ejemplo" : caso ? ` · ejemplo del ${caso}, no es el pronóstico de hoy` : "";
  const horas = M.noches[noche]?.horas ?? [];
  const temps = horas.map((h) => M.punto(L.f, L.c, h).T);
  // escala de las barras: siempre incluye el 0 °C y se adapta a noches cálidas o muy frías
  const arriba = Math.min(-4, Math.min(...temps, 0) - 1), abajo = Math.max(8, Math.max(...temps, 0) + 1);
  const altoDe = (t: number) => Math.max(0.05, Math.min(1, (abajo - t) / (abajo - arriba)));
  const consejo = nh
    ? <><p className="consejo">{nh.dato}</p><p className="consejo"><b>{nh.consejo}</b></p></>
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
  const detalle = k.cat === "fuerte" ? ` (helada fuerte${k.tipo ? `, ${k.tipo}` : ""})` : ` (helada${k.tipo ? ` ${k.tipo}` : ""})`;
  const aviso = nh
    ? `PRONÓSTICO DE HELADA · ${L.n}\n${nombreNoche}: no se espera helada. ${nh.dato}\n${nh.consejo}\n` +
      `${nh.resumen ? `${nh.resumen}\n` : ""}Pronóstico afinado a 3 km${pie}`
    : `AVISO DE HELADA · ${L.n}\n${nombreNoche}: mínima de ${fmt(m.T, 0)} °C hacia ${horaMin}${detalle}.\n` +
      `Riegue en la tarde y cubra almácigos antes de las 9 p. m.\nPronóstico afinado a 3 km${pie}`;
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  const hablado = [
    caso ? `Ejemplo del ${caso}. No es el pronóstico de hoy.` : "",
    `${titulo}.`,
    `La temperatura más baja será de ${gradosHablados(m.T)}, hacia ${horaHablada(tx.hl(m.h))}.`,
    k.cat === "fuerte" ? "Es una helada fuerte." : "",
    k.tipo === "negra" ? "Ojo: es helada negra, con aire seco. No se ve escarcha, pero el daño se nota al día siguiente." : "",
    k.tipo === "blanca" ? "Al amanecer habrá escarcha sobre las hojas." : "",
    !nh ? "Riegue en la tarde y cubra los almácigos antes de las nueve de la noche."
      : m.T <= CERCA_CERO ? "Estará cerca de cero grados. Vigile los almácigos." : nh.consejo,
    nh && otraHiela ? `Ojo: ${otraNombre.toLowerCase()} sí se espera helada.` : nh?.resumen ?? "",
  ].filter(Boolean).join(" ");

  return (
    <>
      <Tarjeta>
        <div className="fila-sel">
          <Buscador etiqueta="Buscar su pueblo" nombres={S.PUEBLOS} valor={pueblo} alElegir={(n) => S.elegirPueblo(n)} />
          <ChipsNoche noches={noches} />
        </div>
        <p className="meta">Mi chacra · {miles(L.alt)} m</p>
        <h1 className="resp-t" data-guia="titular">{titulo}</h1>
        <div className="cifra" data-guia="cifra"><b>{fmt(m.T)}°</b><span>mínima hacia {las(tx.hl(m.h))} {tx.horaAP(m.h)}</span></div>
        <div style={{ marginTop: 12 }} data-guia="pastilla">
          <span className={`etq ${k.cat === "fuerte" ? "fuerte" : k.cat === "helada" ? "helada" : "no"}`}><i />{k.cat === "fuerte" ? "Helada fuerte" : k.cat === "helada" ? "Helada" : "Sin helada"}</span>
          {tipoTxt && <span className="meta" style={{ marginLeft: 8, textTransform: "none", letterSpacing: 0 }}>{tipoTxt}</span>}
        </div>
        {nh?.resumen && <p className="contexto"><b>{nh.resumen}</b></p>}
        {masFria && <p className="contexto">{masFria}</p>}
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <CasoHelada boton={false} />
      </Tarjeta>
      <Tarjeta titulo="Hora por hora" extra={horas.length ? `${tx.horaAP(horas[0])} → ${tx.horaAP(horas[horas.length - 1])}` : ""}>
        <div className="barras" data-guia="barras" onPointerMove={tipMover} onPointerLeave={tipSalir}>
          <div className="cero" style={{ bottom: `${(altoDe(0) * 100).toFixed(0)}%` }}><span>0 °C</span></div>
          {horas.map((h) => {
            const p = M.punto(L.f, L.c, h), alto = altoDe(p.T);
            return <i key={h} data-tip={`${tx.horaAP(h)} · ${fmt(p.T)} °C · ${palabraTemp(p.T)}`} style={{ height: `${(alto * 100).toFixed(0)}%`, background: colorT(p.T), outline: h === m.h ? "2px solid #1d1f24" : undefined, outlineOffset: 1 }} />;
          })}
        </div>
        <div className="eje"><span>{horas.length ? tx.horaAP(horas[0]) : ""}</span><span>12 a. m.</span><span>{horas.length ? tx.horaAP(horas[horas.length - 1]) : ""}</span></div>
        <div className="ley-cat">{ESCALA_NOCHE.map(([t, color]) => <span key={color}><i style={{ background: colorT(t) }} />{color} · {palabraTemp(t)}</span>)}</div>
        <p className="nota">La barra es más alta cuanto más frío hace.</p>
      </Tarjeta>
      <Tarjeta titulo="Qué hacer">{consejo}</Tarjeta>
      <Tarjeta titulo="Aviso para el grupo">
        <div className="aviso">{aviso}</div>
        <button className="btn" data-guia="copiar" onClick={() => S.copiar(aviso, "Aviso copiado. Péguelo en WhatsApp.")}>Copiar para WhatsApp</button>
      </Tarjeta>
    </>
  );
}
