import { casoDistrito, comunicadoDistrito, masFrios, textoMasFrios } from "../../datos/consultas";
import { useEstado, tienda, type Orden } from "../../estado";
import { useEscena } from "../contexto";
import { gradosHablados, horaHablada, numeroEnPalabras, porcientoHablado } from "../hablar";
import { fmt } from "../texto";
import { CasoHelada, useModeloVista } from "./CasoHelada";
import { AvisoEjemplo, ChipsNoche, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** «A, B y C». */
const listaY = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

const COLUMNAS: [Orden | null, string][] = [["n", "Distrito"], ["pct", "Hiela"], ["tmin", "Mín."], ["area", "km²"], [null, "Prioridad"]];

export function Distrito() {
  const S = useEscena(), { M, noches, caso } = useModeloVista();
  const noche = useEstado((e) => e.noche), orden = useEstado((e) => e.orden), sector = useEstado((e) => e.sector);
  const sc = M.sectores(noche), al = sc.filter((s) => s.prioridad === "Alta"), situacion = casoDistrito(sc);
  const ord = sc.slice().sort((a, b) => orden === "tmin" ? a.tmin - b.tmin : orden === "n" ? a.n.localeCompare(b.n, "es") : orden === "area" ? b.area - a.area : b.pct - a.pct);
  const top = sc[0], nombreNoche = (noches[noche]?.etiqueta ?? "esta noche").toLowerCase();
  const frios = masFrios(sc), txtFrios = textoMasFrios(frios);
  const pie = `Pronóstico afinado a 3 km${M.ejemplo ? " · datos de ejemplo" : caso ? ` · ejemplo del ${caso}, no es el pronóstico de hoy` : ""}`;
  const com = comunicadoDistrito(sc, nombreNoche, pie);
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  const Noche = nombreNoche.charAt(0).toUpperCase() + nombreNoche.slice(1);
  const hablado = [
    caso ? `Ejemplo del ${caso}. No es el pronóstico de hoy.` : "",
    situacion === "ninguno"
      ? `${Noche} no se espera helada en la zona agrícola de ningún distrito.`
      : al.length
        ? `${Noche} hay ${numeroEnPalabras(al.length, true)} ${al.length === 1 ? "distrito" : "distritos"} con prioridad alta por helada: ${listaY(al.map((s) => s.n))}.`
        : `${Noche} ningún distrito tiene prioridad alta por helada.`,
    situacion === "ninguno"
      ? (frios.length ? `${frios.length === 1 ? "El más frío es" : "Los más fríos son"} ${listaY(frios.map((s) => s.n))}, con una mínima de ${gradosHablados(frios[0].tmin)}.` : "")
      : top ? `En ${top.n} helaría el ${porcientoHablado(top.pct * 100)} de la zona agrícola, con una mínima de ${gradosHablados(top.tmin)}.` : "",
    situacion === "alta" ? `Se recomienda avisar a los productores antes de ${horaHablada(18)}.`
      : situacion === "parcial" ? `Se recomienda avisar a los productores de esas zonas antes de ${horaHablada(18)}.` : "",
  ].filter(Boolean).join(" ");
  const titular = situacion === "ninguno" ? "Ningún distrito con helada"
    : al.length ? `${al.length} ${al.length === 1 ? "distrito" : "distritos"} con prioridad alta` : "Sin distritos en prioridad alta";
  return (
    <>
      <Tarjeta>
        <div className="fila-sel"><ChipsNoche noches={noches} /></div>
        <p className="meta">Mi distrito · {sc.length} distritos</p>
        <h1 className="resp-t" data-guia="titular">{titular} <em>{nombreNoche}</em>{situacion === "ninguno" ? "." : ""}</h1>
        {situacion === "ninguno"
          ? txtFrios && <p className="contexto" data-guia="cifra"><b>{txtFrios}</b> Mínima en la zona agrícola de cada distrito, según el pronóstico.</p>
          : top && <div className="cifra" data-guia="cifra"><b>{Math.round(top.pct * 100)} %</b><span>de la zona agrícola de {top.n} helaría (mín. {fmt(top.tmin)} °C)</span></div>}
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
        <CasoHelada />
      </Tarjeta>
      <Tarjeta titulo="Distritos" extra="clic para ir">
        <table data-guia="tabla">
          <thead>
            <tr>{COLUMNAS.map(([o, t]) => (
              <th key={t} className={o && orden === o ? "ord" : ""} aria-sort={o && orden === o ? "descending" : undefined} onClick={() => o && tienda.set({ orden: o })}>{t}</th>
            ))}</tr>
          </thead>
          <tbody>
            {ord.map((s) => (
              <tr key={s.n} className={sector === s.n ? "sel" : ""} onClick={() => S.irSector(s.n)}>
                <td>{s.n}</td>
                <td className="num"><span className="minibarra" style={{ width: Math.round(s.pct * 38) }} />{Math.round(s.pct * 100)} %</td>
                <td className="num">{fmt(s.tmin, 0)}°</td>
                <td className="num">{s.area}</td>
                <td className={`p-${s.prioridad}`}>{s.prioridad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Tarjeta>
      <Tarjeta titulo="Comunicado listo">
        <div className="aviso">{com}</div>
        <button className="btn" data-guia="copiar" onClick={() => S.copiar(com, "Comunicado copiado.")}>Copiar comunicado</button>
      </Tarjeta>
    </>
  );
}
