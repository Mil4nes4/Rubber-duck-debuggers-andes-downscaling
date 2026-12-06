import { useEstado } from "../../estado";
import { useEscena } from "../contexto";
import { Tarjeta } from "./comunes";

export function Como() {
  const S = useEscena(), M = S.M, meta = M.meta;
  const on = useEstado((e) => e.mantener27);
  const g = meta.gfs_grilla;
  return (
    <>
      <Tarjeta>
        <p className="meta">Cómo funciona</p>
        <h1 className="resp-t">Del cuadro de 27 km a la quebrada de 3 km</h1>
        <p className="contexto">El pronóstico global (GFS) ve la Cordillera Blanca en una cuadrícula gruesa: un valle y un nevado comparten el mismo número. El modelo aprendió de simulaciones de alta resolución (WRF) cómo cambia el tiempo con el relieve y lo reparte en celdas de 3 km.</p>
        <button className={`btn mantener${on ? " on" : ""}`}
          onPointerDown={(e) => { e.preventDefault(); S.ver27(true); }} onPointerUp={() => S.ver27(false)} onPointerLeave={() => S.ver27(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) S.ver27(true); }} onKeyUp={(e) => { if (e.key === "Enter") S.ver27(false); }}>
          {on ? "Viendo 27 km · suelte para afinar" : "Mantenga presionado para ver 27 km"}
        </button>
        <p className="nota">También con la barra espaciadora. Los cuadros son los puntos reales del GFS de cada hora; al soltar, el relieve se afina desde el Huascarán.</p>
      </Tarjeta>
      <Tarjeta titulo="Tres pasos">
        <div className="pasos3">
          <div><b>1</b><div><h4>Entra el pronóstico global</h4><p>GFS de Open-Meteo: {g.filas} × {g.cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora.</p></div></div>
          <div><b>2</b><div><h4>Se afina con el relieve</h4><p>Una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda.</p></div></div>
          <div><b>3</b><div><h4>Sale el mapa de 3 km</h4><p>{meta.grilla.filas} × {meta.grilla.cols} celdas ({meta.grilla.filas * meta.grilla.cols}) con temperatura, humedad y viento U/V para las próximas {M.H} h, en hora de Perú.</p></div></div>
        </div>
      </Tarjeta>
      <Tarjeta titulo="Este pronóstico">
        <ul className="consejo">
          <li>Modelo: {meta.modelo.descripcion ?? meta.modelo.nombre ?? "—"}.</li>
          <li>Entrada: {meta.origen_gfs}.</li>
          <li>Generado: {new Date(meta.generado_utc).toLocaleString("es-PE", { timeZone: "America/Lima" })} (hora de Perú).</li>
          {meta.avisos.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </Tarjeta>
      <Tarjeta titulo="Límites">
        <ul className="consejo">
          <li>Es un apoyo para decidir; no reemplaza los avisos oficiales del SENAMHI.</li>
          <li>Una celda de 3 km promedia la ladera: en cumbres y fondos de quebrada se corrige por altura, como estimación.</li>
          <li>El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo.</li>
          {M.ejemplo && <li>En esta versión los números son datos de ejemplo.</li>}
        </ul>
        <p className="nota">Relieve: AWS Terrain Tiles (SRTM y otros). Imagen: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020. Pronóstico global: Open-Meteo (CC BY 4.0).</p>
      </Tarjeta>
    </>
  );
}
