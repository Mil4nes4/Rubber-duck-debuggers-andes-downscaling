import { useEstado, tienda, type Orden } from "../../estado";
import { useEscena } from "../contexto";
import { gradosHablados, horaHablada, numeroEnPalabras, porcientoHablado } from "../hablar";
import { fmt } from "../texto";
import { AvisoEjemplo, ChipsNoche, Tarjeta } from "./comunes";
import { BotonEscuchar } from "./Escuchar";

/** «A, B y C». */
const listaY = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

const COLUMNAS: [Orden | null, string][] = [["n", "Distrito"], ["pct", "Hiela"], ["tmin", "Mín."], ["area", "km²"], [null, "Prioridad"]];

export function Distrito() {
  const S = useEscena(), M = S.M;
  const noche = useEstado((e) => e.noche), orden = useEstado((e) => e.orden), sector = useEstado((e) => e.sector);
  const sc = M.sectores(noche), al = sc.filter((s) => s.prioridad === "Alta");
  const ord = sc.slice().sort((a, b) => orden === "tmin" ? a.tmin - b.tmin : orden === "n" ? a.n.localeCompare(b.n, "es") : orden === "area" ? b.area - a.area : b.pct - a.pct);
  const top = sc[0], nombreNoche = (M.noches[noche]?.etiqueta ?? "esta noche").toLowerCase();
  const com = `COMUNICADO · Helada ${nombreNoche}\nPrioridad alta: ${al.length ? al.map((s) => `${s.n} (${Math.round(s.pct * 100)} % de la zona agrícola, mín. ${fmt(s.tmin, 0)} °C)`).join("; ") : "ninguno"}.\n` +
    `Se recomienda avisar a los productores antes de las 6 p. m.\nPronóstico afinado a 3 km${M.ejemplo ? " · datos de ejemplo" : ""}`;
  // mensaje para oírse: titular, dato clave y consejo principal, sin símbolos
  const Noche = nombreNoche.charAt(0).toUpperCase() + nombreNoche.slice(1);
  const hablado = [
    al.length
      ? `${Noche} hay ${numeroEnPalabras(al.length, true)} ${al.length === 1 ? "distrito" : "distritos"} con prioridad alta por helada: ${listaY(al.map((s) => s.n))}.`
      : `${Noche} ningún distrito tiene prioridad alta por helada.`,
    top ? `En ${top.n} helaría el ${porcientoHablado(top.pct * 100)} de la zona agrícola, con una mínima de ${gradosHablados(top.tmin)}.` : "",
    al.length ? `Se recomienda avisar a los productores antes de ${horaHablada(18)}.` : "",
  ].filter(Boolean).join(" ");
  return (
    <>
      <Tarjeta>
        <div className="fila-sel"><ChipsNoche /></div>
        <p className="meta">Mi distrito · {sc.length} distritos</p>
        <h1 className="resp-t" data-guia="titular">{al.length ? `${al.length} ${al.length === 1 ? "distrito" : "distritos"} con prioridad alta` : "Sin distritos en prioridad alta"} <em>{nombreNoche}</em></h1>
        {top && <div className="cifra" data-guia="cifra"><b>{Math.round(top.pct * 100)} %</b><span>de la zona agrícola de {top.n} helaría (mín. {fmt(top.tmin, 0)} °C)</span></div>}
        <BotonEscuchar texto={hablado} />
        <AvisoEjemplo />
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
