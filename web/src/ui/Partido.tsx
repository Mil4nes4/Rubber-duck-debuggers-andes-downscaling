import { Fragment, type ReactNode } from "react";

/** Texto partido en letras (para el título cinético). `resalte` va en <em>. */
export function Partido({ texto, resalte }: { texto: string; resalte?: string }) {
  let k = 0;
  const palabras = (s: string): ReactNode[] =>
    s.split(" ").map((p, i, arr) => (
      <Fragment key={`${s}-${i}`}>
        {p && (
          <span style={{ whiteSpace: "nowrap" }}>
            {[...p].map((ch) => <span className="l" key={k} style={{ transitionDelay: `${(k++) * 0.028}s` }}>{ch}</span>)}
          </span>
        )}
        {i < arr.length - 1 ? " " : null}
      </Fragment>
    ));
  // los lectores de pantalla leen la frase entera; las letras sueltas son decorativas
  return <>
    <span className="sr-solo">{resalte ? `${texto} ${resalte}` : texto}</span>
    <span aria-hidden="true">{palabras(texto)}{resalte && <> <em>{palabras(resalte)}</em></>}</span>
  </>;
}
