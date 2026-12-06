import { useEffect } from "react";
import { useEstado, type Vista } from "../estado";
import { useEscena } from "./contexto";
import { Icono, NOMBRES } from "./Iconos";
import { Partido } from "./Partido";

const LEYENDAS: Record<number, { t: string; g: string; ext: string[] }> = {
  1: { t: "TEMPERATURA · °C", g: "linear-gradient(90deg,#3d1a7a,#296bdb,#8cdcf5,#faed9e,#fa8c38,#d12933)", ext: ["−14", "4", "22"] },
  2: { t: "HUMEDAD RELATIVA · %", g: "linear-gradient(90deg,#f2cc85,#1a6bcc)", ext: ["15", "100"] },
  3: { t: "VIENTO · km/h · las líneas siguen U/V", g: "linear-gradient(90deg,#4cd9bf,#fa619e)", ext: ["0", "54"] },
  4: { t: "HELADA EN LA PRÓXIMA NOCHE · zona agrícola", g: "linear-gradient(90deg,#8cb8f0,#f2f8ff 50%,#6b3399 50%,#3d1260)", ext: ["blanca (escarcha)", "negra (aire seco)"] },
};

export function LeyendaVariable({ modo, clase }: { modo: number; clase: string }) {
  const L = LEYENDAS[modo] ?? LEYENDAS[1];
  return (
    <div className={clase}>
      <div className={clase === "leyenda-osc" ? "" : "meta"}>{L.t}</div>
      <div className="barra" style={{ background: L.g }} />
      <div className="ext">{L.ext.map((x) => <span key={x}>{x}</span>)}</div>
    </div>
  );
}

const OPCIONES: Vista[] = ["chacra", "subir", "viajar", "distrito", "como"];

/** Portada oscura con desplazamiento: presentación, afinado de 27 a 3 km, variables y opciones. */
export function Portada() {
  const S = useEscena(), M = S.M;
  const modo = useEstado((e) => e.modoOsc), hOsc = useEstado((e) => e.hOsc), rep = useEstado((e) => e.reproduciendoOsc);
  useEffect(() => { S.medir(); }, [S]);
  const etq = S.tx.etiqueta(hOsc).toUpperCase();
  const fuente = M.ejemplo ? "Pronóstico: datos de ejemplo." : `Pronóstico: GFS de Open-Meteo afinado con el modelo del equipo (${M.meta.modelo.descripcion ?? "ensamble"}).`;

  return (
    <main id="portada">
      <section className="sec" id="s-inicio">
        <div className="hero">
          <p className="ceja">Cordillera Blanca · Callejón de Huaylas · Áncash</p>
          <h1 id="titulo" data-split><Partido texto="La cordillera," resalte="a 3 km." /></h1>
          <p className="bajada" data-rev>El pronóstico global llega en cuadros de 27 km. Nuestro modelo lo afina a 3 km, quebrada por quebrada, para saber si hiela en su chacra, si hay viento en la cumbre o hielo en la carretera.</p>
          <div className="hero-acc" data-rev>
            <button className="btn-corte" data-magnet onClick={() => S.irASeccion("s-elige")}><span data-scr>¿Para qué lo va a usar?</span></button>
            <button className="btn-corte fant" data-magnet onClick={() => S.irASeccion("s-res")}><span data-scr>Ver cómo se afina</span></button>
          </div>
        </div>
        <div className="baja" aria-hidden="true"><span>Baje</span><i /></div>
      </section>

      <div className="cinta-mov" aria-hidden="true"><div>{"GFS 27 km → 3 km · Temperatura · Humedad · Viento U/V · 48 horas · Hora de Perú · Heladas · Montaña · Carretera · Distritos · ".repeat(2)}</div></div>

      <section className="sec alta" id="s-res">
        <div className="pegado">
          <div className="res-txt">
            <p className="ceja">01 · Del cuadro grueso al relieve</p>
            <div className="cifra-res"><b id="resKm">27</b><span>km</span></div>
            <p className="res-frase" data-rev>Así ve la cordillera un pronóstico global: bloques de 27 km donde un valle y un nevado comparten el mismo número. Los bloques son los puntos reales del GFS que entran al modelo. Siga bajando y mire cómo se afina desde el Huascarán.</p>
            <div className="res-barra"><i id="resBar" /></div>
            <p className="res-nota" id="resNota">Pronóstico global (GFS) · cada cuadro ≈ 85 celdas finas</p>
          </div>
        </div>
      </section>

      <section className="sec" id="s-ve">
        <div className="ve">
          <p className="ceja">02 · Lo que ve el modelo</p>
          <h2 className="t2" data-split><Partido texto="Cada hora, cuatro mapas." /></h2>
          <p className="bajada" data-rev>Pase el cursor por el relieve para leer cualquier punto. Cambie de variable y mire cómo se reconfigura el mapa.</p>
          <div className="vars" role="group" aria-label="Variable del mapa">
            {[["Temperatura", 1], ["Humedad", 2], ["Viento", 3], ["Heladas", 4]].map(([t, m]) => (
              <button key={m} className={`btn-corte chico${modo === m ? " on" : ""}`} aria-pressed={modo === m} data-magnet onClick={() => S.ponerModoOsc(m as number)}><span data-scr>{t}</span></button>
            ))}
          </div>
          <LeyendaVariable modo={modo} clase="leyenda-osc" />
          <div className="reloj-osc">
            <button className="play" aria-label={rep ? "Pausar" : `Reproducir las ${M.H} horas`} onClick={() => S.alternarReproduccionOsc()}>{rep ? "❚❚" : "▶"}</button>
            <input type="range" min={0} max={M.H - 1} value={hOsc} aria-label="Hora del pronóstico" aria-valuetext={etq} onChange={(e) => S.ponerHoraOsc(+e.target.value)} />
            <b>{etq}</b>
          </div>
        </div>
        <div className="lectura" id="lectura" aria-live="polite" />
      </section>

      <div className="cinta-mov inv" aria-hidden="true"><div>{"Mi chacra · Voy a subir · Voy a viajar · Mi distrito · Cómo funciona · Una cordillera, cinco preguntas · ".repeat(2)}</div></div>

      <section className="sec" id="s-elige">
        <div className="elige">
          <p className="ceja">03 · Una cordillera, cinco preguntas</p>
          <h2 className="t2 grande" data-split><Partido texto="¿Para qué lo va a usar?" /></h2>
          <ul className="opciones">
            {OPCIONES.map((v, i) => {
              const r = S.resumen[v];
              return (
                <li key={v}>
                  <button className={`op${i === 0 ? " principal" : ""}`} data-tilt data-cursor="Abrir" onClick={() => S.irA(v)}
                    onPointerEnter={() => S.previsualizar(v)} onPointerLeave={() => S.previsualizar(null)}>
                    <div className="cab"><Icono vista={v} /><span className="ir">→</span></div>
                    <h3>{NOMBRES[v].t}</h3>
                    <p>{NOMBRES[v].desc}</p>
                    <div className="dato"><b>{r.b}</b><span>{r.s}</span></div>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="creditos">Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. {fuente}</p>
        </div>
      </section>
    </main>
  );
}
