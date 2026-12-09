import { useEffect } from "react";
import { useEstado, VISTAS } from "../estado";
import { useT } from "../i18n/usar";
import { useSin3d } from "../sin3d";
import { fondoCategoria } from "./categorias";
import { useEscena } from "./contexto";
import { Icono, nombreVista } from "./Iconos";
import { Interruptor3d } from "./Interruptor3d";
import { AvisoLiviana } from "./AvisoLiviana";
import { LeyendaVariable } from "./Portada";

/** Portada del modo sin 3D: título, frase, el mapa plano detrás (heladas de la próxima noche) y los
    accesos a las vistas con la respuesta corta de cada una (los mismos resúmenes de la portada 3D). */
export function PortadaSimple() {
  const S = useEscena(), { t, idioma } = useT(), { motivo } = useSin3d();
  const seccion = useEstado((e) => e.seccion), cargando = useEstado((e) => e.cargando);
  // el mapa de fondo muestra las heladas de la próxima noche (la escena pone la capa vacía al entrar)
  useEffect(() => { if (!cargando && seccion === "s-inicio") S.reconfigurar(4, S.E.HUA, 0.01); }, [S, seccion, cargando]);
  const motivoTxt = motivo === "webgl" ? t("sin3d.motivo.webgl") : motivo === "debil" ? t("sin3d.motivo.debil") : motivo === "lento" ? t("sin3d.motivo.lento") : t("sin3d.motivo.manual");
  return (
    <main id="portada-simple">
      <section id="s-inicio" className="ps-hero">
        <div className="ps-caja" data-obst>
          <p className="ps-ceja">{t("portada.ceja")}</p>
          <h1>{t("sin3d.portada.titulo")}</h1>
          <p className="ps-frase">{t("sin3d.portada.frase")}</p>
          <p className="ps-motivo">{motivoTxt} <Interruptor3d clase="chico" /></p>
          <AvisoLiviana motivo={motivo} />
        </div>
      </section>
      <div className="ps-mapa" aria-hidden="true" />
      <section className="ps-elige" aria-labelledby="ps-elige-t">
        <div className="ps-leyenda">
          <p>{t("sin3d.portada.mapa")}</p>
          <LeyendaVariable modo={4} clase="leyenda-osc" />
        </div>
        <h2 id="ps-elige-t">{t("portada.btn.elige")}</h2>
        <ul className="ps-opciones">
          {VISTAS.map((v) => {
            const r = S.resumen[v], N = nombreVista(v, idioma);
            return (
              <li key={v}>
                <button type="button" className="ps-op" onClick={() => S.irA(v)}>
                  <span className="ps-op-cab"><Icono vista={v} /><b>{N.t}</b><span className="ir" aria-hidden="true">→</span></span>
                  <span className="ps-op-desc">{N.desc}</span>
                  {r && (
                    <span className="ps-op-dato">
                      <b>{r.b}</b> <span>{r.s}</span>
                      {r.cat && <span className="ps-pill" style={{ background: fondoCategoria(r.cat.c, r.cat.nivel), color: r.cat.claro ? "var(--tinta)" : "#fff" }}>{r.cat.t}</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
