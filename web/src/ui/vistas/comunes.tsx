import type { PointerEvent as RPointerEvent, ReactNode } from "react";
import { enlaceWhatsApp, modeloProvisional, selloPronostico } from "../../datos/consultas";
import { fechaDiaLocal } from "../../datos/modelo";
import { tienda, useEstado } from "../../estado";
import { nocheDe, useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { Ico, type NombreIcono } from "../Iconos";
import { Glosado } from "../Termino";
import { fechaHoraPeruI } from "../texto";
import { useModeloVista } from "./CasoHelada";
import { compartirImagen, datosDeTarjeta } from "./imagenAviso";

export function BotonVolverGeneral() {
  const S = useEscena(), { t } = useT();
  const vista = useEstado((e) => e.vista);
  const visible = useEstado((e) => e.focoMapa || !!e.globo || e.fria || e.recorrido || (e.vista === "distrito" && !!e.sector));
  if (!visible || !vista || vista === "como") return null;
  const clave = vista === "subir" ? "sub.volver.todos" : `${vista}.volver.todos` as const;
  return <button type="button" className="btn claro volver-todos" title={t("movil.todo.title")} onClick={() => S.volverTodos()}><Ico n="encuadre" />{t(clave)}</button>;
}

/** Celular (≤ 860 px) según la ventana al montar: decide qué queda plegado al entrar en la vista. */
export const esMovil = () => typeof matchMedia !== "undefined" && matchMedia("(max-width: 860px)").matches;

/** Botones para elegir la noche (si el pronóstico cubre más de una). `noches` cambia los nombres (caso pasado). */
export function ChipsNoche({ noches }: { noches?: { etiqueta: string; corta: string; clave?: number }[] } = {}) {
  const S = useEscena(), noche = useEstado((e) => e.noche), lista = noches ?? S.M.noches, { t, idioma } = useT();
  if (lista.length < 2) return <span className="meta" data-guia="noche">{nocheDe(lista[0], idioma)}</span>;
  return (
    <div className="chips" role="group" aria-label={t("comunes.noche.aria")} data-guia="noche">
      {lista.map((n, i) => (
        <button key={i} className={noche === i ? "on" : ""} aria-pressed={noche === i} onClick={() => S.ponerNoche(i)}>{nocheDe(n, idioma, true)}</button>
      ))}
    </div>
  );
}

/** «Ahora»: vuelve a la hora del pronóstico más cercana a la hora actual (solo si no está en ella).
    Si la hora actual queda fuera del pronóstico, no salta al extremo: en su lugar, «Pronóstico del 6 de diciembre». */
export function BotonAhora({ clase = "btn claro ahora" }: { clase?: string }) {
  const S = useEscena(), hora = useEstado((e) => e.hora), { t, idioma } = useT();
  if (!S.M.enRango) {
    const fecha = fechaDiaLocal(S.M.meta.horas_utc, 0, idioma, true);
    return <button className={`${clase} desfasado`} disabled title={t("v.reloj.desfasado.title")}>{t("v.reloj.desfasado", { fecha })}</button>;
  }
  if (hora === S.horaAhora) return null;
  return <button className={clase} title={t("v.reloj.ahora.title")} onClick={() => S.irAhora()}>{t("v.reloj.ahora")}</button>;
}

/** Muestra un globo con el texto de `data-tip` del elemento bajo el puntero. */
export function tipMover(e: RPointerEvent<HTMLElement>) {
  const tip = document.getElementById("tip"), el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
  if (!tip) return;
  if (!el) { tip.style.display = "none"; return; }
  tip.textContent = el.dataset.tip ?? "";
  tip.style.display = "block"; tip.style.left = `${e.clientX}px`; tip.style.top = `${e.clientY}px`;
}
export function tipSalir() { const tip = document.getElementById("tip"); if (tip) tip.style.display = "none"; }

/** Bloque plegado. `abierto` solo fija el estado inicial (la persona puede plegarlo o abrirlo después). */
export function Detalle({ children, titulo, icono = "lista", abierto }: { children: ReactNode; titulo?: string; icono?: NombreIcono; abierto?: boolean }) {
  const { t } = useT();
  return <details className="detalles detalle-vista" open={abierto}>
    <summary><span><Ico n={icono} />{titulo ?? t("v.detalle.mas")}</span></summary>
    {children}
  </details>;
}

export function DatoBreve({ icono, etiqueta, valor }: { icono: NombreIcono; etiqueta: string; valor: ReactNode }) {
  return <div className="dato-breve">
    <dt><Ico n={icono} />{etiqueta}</dt>
    <dd>{valor}</dd>
  </div>;
}

export const ICONO_SEMAFORO = { verde: "bien", ambar: "cuidado", rojo: "peligro" } as const;

export function Tarjeta({ children, titulo, extra, icono, respuesta }: { children: ReactNode; titulo?: ReactNode; extra?: ReactNode; icono?: NombreIcono; respuesta?: boolean }) {
  return (
    <div className={respuesta ? "tarjeta tarjeta-respuesta" : "tarjeta"}>
      {titulo && <h2><span className={icono ? "tit-ico" : undefined}>{icono && <Ico n={icono} />}{titulo}</span>{extra && <span>{extra}</span>}</h2>}
      {children}
    </div>
  );
}

export function AvisoEjemplo() {
  const S = useEscena(), { t, idioma } = useT(), vista = useEstado((e) => e.vista), mv = useModeloVista();
  const guardado = useEstado((e) => e.pronosticoGuardado);
  // «Mi chacra» y «Mi distrito» con el caso pasado activo: solo el sello del caso («Caso pasado: noche
  // del 11 al 12 de julio de 2025 · modelo …»), sin la fecha de hoy ni el rótulo de datos de ejemplo
  if (mv.caso && (vista === "chacra" || vista === "distrito")) return <p className="nota sello-pron">{selloPronostico(mv.M, idioma)}</p>;
  // fecha, vigencia y versión del modelo, siempre a la vista en la primera tarjeta
  // sin señal: los datos salieron de lo guardado en el celular (public/sw.js); se avisa junto al sello
  const sello = <>
    <p className="nota sello-pron"><Glosado texto={selloPronostico(S.M, idioma)} ids={["pronostico"]} /></p>
    {guardado && <p className="sello-offline" role="status">{t("offline.sello", { fecha: fechaHoraPeruI(S.M.meta.generado_utc, idioma) })}</p>}
  </>;
  if (!S.M.ejemplo) {
    // en celular la barra no muestra el sello: fecha compacta (y rótulo del modelo) dentro de la tarjeta
    return (<>
      {sello}
      <p className="nota sello-tarjeta">
        {t("barra.sello.real", { fecha: fechaHoraPeruI(S.M.meta.generado_utc, idioma) })}
        {modeloProvisional(S.M.meta) && <> · <RotuloProvisional /></>}
      </p>
    </>);
  }
  return <>{sello}<p className="nota aviso-ej">{t("comunes.ejemplo")}</p></>;
}

/** Rótulo pequeño cuando el pronóstico sale del modelo provisional (no de modelo_final.pt). */
export function RotuloProvisional() {
  const { t } = useT();
  return <span className="prov" title={t("como.provisional.prueba")}>{t("v.prov.rotulo")}</span>;
}

/** Tarjeta resaltada al llegar desde un globo o desde la barra de cultivos, y su temporizador. */
let tarjetaResaltada: HTMLElement | null = null;
let temporizadorResalte: ReturnType<typeof setTimeout> | undefined;
const DURACION_RESALTE = 1600;

/** Resalta la tarjeta un momento; si se pide de nuevo, reinicia la animación. */
export function resaltarTarjeta(tarjeta: HTMLElement) {
  if (temporizadorResalte !== undefined) clearTimeout(temporizadorResalte);
  tarjetaResaltada?.classList.remove("resaltado");
  tarjeta.classList.remove("resaltado");
  void tarjeta.offsetWidth; // reflow: el navegador ve la clase quitada antes de volver a ponerla
  tarjeta.classList.add("resaltado");
  tarjetaResaltada = tarjeta;
  temporizadorResalte = setTimeout(() => {
    tarjeta.classList.remove("resaltado");
    tarjetaResaltada = null;
    temporizadorResalte = undefined;
  }, DURACION_RESALTE);
}

/** Botones de un aviso copiable: «Copiar» y «Enviar por WhatsApp» (abre wa.me con el texto del aviso,
    sin número ni otros datos: la persona elige a quién mandarlo). */
export function BotonesAviso({ texto, copiar, copiado, guia = true }: { texto: string; copiar: string; copiado: string; guia?: boolean }) {
  const S = useEscena(), { t } = useT();
  return (
    <div className="botones-aviso">
      <button className="btn" data-guia={guia ? "copiar" : undefined} onClick={() => S.copiar(texto, copiado)}><Ico n="copiar" />{copiar}</button>
      <a className="btn claro wa" href={enlaceWhatsApp(texto)} target="_blank" rel="noopener noreferrer" title={t("acc.wa.title")}><Ico n="mensaje" />{t("acc.wa.btn")}</a>
      <button className="btn claro imagen" type="button" title={t("v.imagen.title")} onClick={async () => {
        const d = datosDeTarjeta(t("v.imagen.pie"), "Tamya Willay · Cordillera a 3 km");
        if (!d) return;
        const r = await compartirImagen(d, texto.split("\n")[0], "pronostico-tamya-willay.png");
        if (r === "descargada") { tienda.set({ aviso: t("v.imagen.descargada") }); setTimeout(() => tienda.set({ aviso: null }), 2500); }
      }}><svg viewBox="0 0 24 24" aria-hidden="true" className="ico"><rect x="3" y="4" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="9" cy="10" r="2" fill="currentColor" /><path d="m4 18 5-5 3 3 3-4 5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>{t("v.imagen.btn")}</button>
    </div>
  );
}
