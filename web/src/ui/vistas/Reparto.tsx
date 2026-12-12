import { Ico, type NombreIcono } from "../Iconos";

/** Barra apilada con su leyenda: cuántos casos hay en cada grupo (color + ícono + número + palabra). */
export interface Grupo { n: number; color: string; icono: NombreIcono; txt: string; claro?: boolean }

export function Reparto({ grupos, titulo }: { grupos: Grupo[]; titulo: string }) {
  const total = grupos.reduce((a, g) => a + g.n, 0);
  if (!total) return null;
  const visibles = grupos.filter((g) => g.n > 0);
  return (
    <figure className="reparto" aria-label={`${titulo}: ${visibles.map((g) => `${g.n} ${g.txt}`).join(", ")}`}>
      <div className="reparto-barra" aria-hidden="true">
        {visibles.map((g) => (
          <span key={g.txt} style={{ flexGrow: g.n, background: g.color, color: g.claro ? "#1d1f24" : "#fff" }} title={`${g.n} ${g.txt}`}>
            {g.n / total >= 0.12 && <b>{g.n}</b>}
          </span>
        ))}
      </div>
      <figcaption className="reparto-ley" aria-hidden="true">
        {visibles.map((g) => <span key={g.txt}><i style={{ background: g.color, color: g.claro ? "#1d1f24" : "#fff" }}><Ico n={g.icono} /></i><b>{g.n}</b> {g.txt}</span>)}
      </figcaption>
    </figure>
  );
}
