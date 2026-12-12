import { CERCA_CERO } from "../../datos/consultas";
import { colorT } from "../../resumenes";
import { useT } from "../../i18n/usar";
import { fmt } from "../texto";

/** Escala horizontal de la mínima: zonas de color con su palabra, marcador de la mínima y, si hay, el límite del cultivo. */
const MIN = -8, MAX = 10;
const pos = (v: number): string => `${((Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN)) * 100}%`;

export function Termometro({ T, umbral, cultivo }: { T: number; umbral?: number; cultivo?: string }) {
  const { t } = useT();
  const zonas = [
    { de: MIN, a: -3, c: colorT(-4), txt: t("leyenda.pal.fuerte") },
    { de: -3, a: 0, c: colorT(-1), txt: t("etq.helada") },
    { de: 0, a: CERCA_CERO, c: colorT(2), txt: t("leyenda.chacra.cerca0") },
    { de: CERCA_CERO, a: MAX, c: colorT(6), txt: t("etq.no") },
  ];
  return (
    <figure className="termo" aria-label={`${t("v.termo.aria", { t: fmt(T, 1) })}${umbral !== undefined && cultivo ? ` · ${cultivo} ${fmt(umbral, 1)} °C` : ""}`}>
      <div className="termo-barra">
        {zonas.map((z) => <span key={z.txt} className="termo-zona" style={{ left: pos(z.de), width: `calc(${pos(z.a)} - ${pos(z.de)})`, background: z.c }} />)}
        <span className="termo-cero" style={{ left: pos(0) }}>0°</span>
        {umbral !== undefined && <span className="termo-umbral" style={{ left: pos(umbral) }} title={cultivo}><i>{cultivo ? `${cultivo} ${fmt(umbral, Number.isInteger(umbral) ? 0 : 1)}°` : `${fmt(umbral, 0)}°`}</i></span>}
        <span className="termo-marca" style={{ left: pos(T) }}><b>{fmt(T, 0)}°</b></span>
      </div>
      <figcaption className="termo-pie" aria-hidden="true">
        {zonas.map((z) => <span key={z.txt} className={T > z.de && T <= z.a ? "on" : ""}><i style={{ background: z.c }} />{z.txt}</span>)}
      </figcaption>
    </figure>
  );
}
