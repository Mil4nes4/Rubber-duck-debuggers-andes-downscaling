import { useEffect, useMemo, useState } from "react";
import { selloPronostico } from "../datos/consultas";
import type { Modelo } from "../datos/modelo";
import { useEstado, type Vista } from "../estado";
import { useT } from "../i18n/usar";
import { ir } from "../navegacion";
import { resumenesDe } from "../resumenes";
import { Icono, nombreVista } from "./Iconos";
import { fechaHoraPeruI } from "./texto";

/** Tareas del bloque (las cuatro con respuesta del día; «Cómo funciona» no la tiene). */
const TAREAS: Vista[] = ["chacra", "subir", "viajar", "distrito"];
/** Si la página entra antes de esto (ms desde que se abrió), el bloque no llega a mostrarse. */
const ESPERA = 2000;

/** «Texto primero»: con poca señal, el pronóstico (pronostico.json + binario) llega mucho antes que el
    relieve y las imágenes. En cuanto está el Modelo, la pantalla de carga muestra la respuesta corta
    de cada tarea (los mismos resúmenes de la portada, resumenes.ts) con un botón «Abrir»; el mapa
    sigue cargando detrás. Al tocar «Abrir», la dirección pasa a #chacra… y la carga entra a esa
    vista en cuanto la escena existe (Carga.tsx). La categoría va en palabras, no solo en color. */
export function TextoPrimero({ M }: { M: Modelo | null }) {
  const { t, idioma } = useT();
  const guardado = useEstado((e) => e.pronosticoGuardado);
  const [tarde, setTarde] = useState(() => performance.now() >= ESPERA);
  const [abriendo, setAbriendo] = useState<Vista | null>(null);
  useEffect(() => {
    if (tarde) return;
    const id = setTimeout(() => setTarde(true), Math.max(0, ESPERA - performance.now()));
    return () => clearTimeout(id);
  }, [tarde]);
  const R = useMemo(() => (M ? resumenesDe(M, idioma) : null), [M, idioma]);
  if (!M || !R || !tarde) return null;
  return (
    <section className="texto-primero" aria-labelledby="tp-t">
      <h2 id="tp-t">{t("carga.texto.titulo")}</h2>
      <p className="tp-bajada">{t("carga.texto.mapa")}</p>
      <p className="tp-sello">
        {selloPronostico(M, idioma)}
        {guardado && <><br /><b>{t("offline.sello", { fecha: fechaHoraPeruI(M.meta.generado_utc, idioma) })}</b></>}
      </p>
      <ul className="tp-lista">
        {TAREAS.map((v) => {
          const r = R[v], N = nombreVista(v, idioma);
          if (!r) return null;
          return (
            <li key={v} className="tp-item">
              <div className="tp-texto">
                <p className="tp-cab"><Icono vista={v} /><b>{N.t}</b></p>
                <p className="tp-dato">
                  <b>{r.b}</b>
                  {r.cat && <span className="tp-cat"><i aria-hidden="true" style={{ background: r.cat.c }} />{r.cat.t}</span>}
                </p>
                <p className="tp-s">{r.s}</p>
              </div>
              <button type="button" className="tp-abrir" aria-label={t("carga.texto.abrir.aria", { vista: N.t })}
                onClick={() => { setAbriendo(v); ir(v); }}>
                {t("carga.texto.abrir")} <span aria-hidden="true">→</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="tp-abriendo" role="status">{abriendo ? t("carga.texto.abriendo", { vista: nombreVista(abriendo, idioma).t }) : ""}</p>
    </section>
  );
}
