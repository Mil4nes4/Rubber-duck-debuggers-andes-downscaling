/* Respuesta corta de cada tarea (Mi chacra, Voy a subir, Voy a viajar, Mi distrito, Cómo funciona):
   la usan las tarjetas de la portada, los paneles de la entrada y el bloque de texto de la pantalla
   de carga. Solo necesita el Modelo (los datos del pronóstico), no el mapa: así la respuesta del día
   se puede leer antes de que termine de cargar el relieve. Funciones puras, sin DOM. */
import { calcChacra, horaMadrugada, pueblos, ventana } from "./datos/consultas";
import type { Modelo } from "./datos/modelo";
import { datosPaso, planViaje, rutasCubiertas } from "./datos/plan-viajar";
import { aLas, type Idioma } from "./i18n/textos";
import { fnT, horasDe, nocheDe } from "./i18n/usar";
import { NIVEL_RIESGO, NIVEL_SEM, palabraTempI, prioridadPalabra, riesgoPalabra, semPalabra } from "./ui/categorias";
import { BANDAS } from "./ui/leyendas";
import { corto, fmt } from "./ui/texto";

/** Categoría de un resumen: palabra, color y marca (0 liso, 1 punteado, 2 rayado); claro = color de fondo claro. */
export interface CatResumen { t: string; c: string; nivel: 0 | 1 | 2; claro: boolean }
/** Respuesta corta de cada vista (tarjetas de la portada y paneles de la entrada). */
export interface Resumen { lugar: string; b: string; s: string; cat?: CatResumen; /** «Hoy: …» si el pronóstico trae algo que atender (paneles de la entrada). */ alerta?: string }

export const SEMC = { verde: "#3f9d6b", ambar: "#e3a032", rojo: "#d2483c" } as const;
export const PRIC = { Alta: "#d2483c", Media: "#e3a032", Baja: "#3f9d6b" } as const;
/** Peligro en rojo, como en «Voy a subir» (mismo color = mismo nivel). */
export const RIESGO_HEX = { bajo: "#40a06b", medio: "#e3a032", alto: "#d2483c" } as const;
/** Color de las cuatro palabras de la mínima (Helada fuerte, Helada, Cerca de 0 °C, Sin helada): los de la escala
    de temperatura del mapa (BANDAS.temp, la leyenda −8…18) para esos mismos rangos. */
export const colorT = (t: number) => BANDAS.temp.colores[t <= -3 ? 1 : t <= 0 ? 2 : t <= 3 ? 3 : 4];

/** Calcula los resúmenes del día en el idioma i. PUEBLOS: los pueblos de pueblos(M). */
export function calcularResumenes(M: Modelo, PUEBLOS: string[], i: Idioma): Record<string, Resumen> {
  const tx = horasDe(M, i), t = fnT(i), R: Record<string, Resumen> = {};
  const L = M.lugar("Recuay"), m = M.minimaNoche(L.f, L.c, 0);
  const nivT: 0 | 1 | 2 = m.T <= -3 ? 2 : m.T <= 0 ? 1 : 0, noche0 = nocheDe(M.noches[0], i, false, t("noche.1")).toLowerCase();
  // pueblo más frío de los que hielan esta noche (mismos cortes que calcChacra)
  const hielan = PUEBLOS.map((n) => calcChacra(M, n, 0)).filter((k) => k.cat !== "no").sort((a, b) => a.m.T - b.m.T);
  R.chacra = m.T <= 0
    ? { lugar: "Recuay", b: `${fmt(m.T, 0)}°`, s: t("resumen.chacra.s", { lugar: "Recuay", noche: noche0, hora: tx.horaAP(m.h) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: nivT, claro: false } }
    : { lugar: "Recuay", b: t("ui.res.chacra.nohiela.b"), s: t("ui.res.chacra.nohiela.s", { noche: noche0, lugar: "Recuay", temp: fmt(m.T, 0) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: 0, claro: true } };
  const Noche0 = noche0.charAt(0).toUpperCase() + noche0.slice(1);
  if (hielan.length) R.chacra.alerta = t("ui.res.chacra.alerta", { Noche: Noche0, lugar: corto(hielan[0].L.n) });
  const v = ventana(M, "Laguna 69");
  const semV = v.mejor ? "verde" : v.horas.some((d) => d.sem === "ambar") ? "ambar" : "rojo";
  R.subir = { lugar: "Laguna 69", b: v.mejor ? tx.horaAP(v.mejor.ini) : "—", s: v.mejor ? t("resumen.subir.s", { lugar: "Laguna 69", dia: tx.diaTxt(v.mejor.ini) }) : t("resumen.subir.sin", { n: M.H, lugar: "Laguna 69" }), cat: { t: semPalabra(semV, i), c: SEMC[semV], nivel: NIVEL_SEM[semV], claro: semV === "ambar" } };
  if (!v.mejor) R.subir.alerta = t("ui.res.subir.alerta", { lugar: "Laguna 69" });
  // mismo cálculo que la vista «Voy a viajar» al abrir: ruta del túnel, salida de la madrugada, sentido ida
  const hm = horaMadrugada(M), rutaT = rutasCubiertas(M).find((r) => r.id === "olimpica");
  const tr = (rutaT ? planViaje(rutaT, hm, "ida", datosPaso(M)).tramos : []).filter((p) => p.riesgo === "alto" || p.riesgo === "medio"), n = tr.length;
  const rV = tr.some((p) => p.riesgo === "alto") ? "alto" : n ? "medio" : "bajo";
  // «probable» solo para Peligro y «posible» para Cuidado (como el titular de «Voy a viajar»)
  const nP = tr.filter((p) => p.riesgo === "alto").length, nC = n - nP;
  // la hora de la madrugada con el nombre de esa noche («esta madrugada a las 5 a. m.»), como en «Mi chacra»
  const cuandoV = M.noches[0]?.horas.includes(hm) ? `${noche0} ${aLas(tx.hl(hm), i)}` : tx.cuando(hm);
  const hieloS = nP && nC ? t("v.res.viajar.ambos", { p: nP, c: nC, cuando: cuandoV }) : nC ? t("v.res.viajar.posible", { cuando: cuandoV }) : nP ? t("resumen.viajar.s", { cuando: cuandoV }) : t("v.res.viajar.sin", { cuando: cuandoV });
  R.viajar = { lugar: "Túnel Punta Olímpica", b: n === 0 ? t("v.res.viajar.b.cero") : t(n === 1 ? "resumen.viajar.b.uno" : "resumen.viajar.b.varios", { n }), s: hieloS, cat: { t: riesgoPalabra(rV, i), c: RIESGO_HEX[rV], nivel: NIVEL_RIESGO[rV], claro: rV === "medio" } };
  if (n) R.viajar.alerta = t("ui.res.viajar.alerta", { Noche: Noche0 });
  const sc = M.sectores(0), al = sc.filter((s) => s.prioridad === "Alta").length;
  const pD = al ? "Alta" : sc.some((s) => s.prioridad === "Media") ? "Media" : "Baja";
  const conHelada = sc.filter((s) => s.helada > 0).length;
  const catD: CatResumen = { t: prioridadPalabra(pD, i), c: PRIC[pD], nivel: pD === "Alta" ? 2 : pD === "Media" ? 1 : 0, claro: pD === "Media" };
  R.distrito = al
    ? { lugar: "Carhuaz", b: `${al}`, s: t(al === 1 ? "resumen.distrito.s.uno" : "resumen.distrito.s.varios", { noche: noche0 }), cat: catD, alerta: t(al === 1 ? "ui.res.distrito.alerta.uno" : "ui.res.distrito.alerta.varios", { Noche: Noche0, n: al }) }
    : conHelada
      ? { lugar: "Carhuaz", b: `${conHelada}`, s: t(conHelada === 1 ? "ui.res.distrito.helada.uno" : "ui.res.distrito.helada.varios", { noche: noche0 }), cat: catD }
      : { lugar: "Carhuaz", b: t("etq.no"), s: t("ui.res.distrito.ninguno", { noche: noche0 }), cat: catD };
  R.como = { lugar: "Huaraz", b: "27→3", s: t("resumen.como.s") };
  return R;
}

/* Un cálculo por Modelo e idioma: la pantalla de carga y la escena comparten el mismo resultado. */
const memo = new WeakMap<Modelo, { PUEBLOS: string[]; R: Partial<Record<Idioma, Record<string, Resumen>>> }>();

/** Resúmenes del día del Modelo M en el idioma i (calculados una sola vez por Modelo e idioma). */
export function resumenesDe(M: Modelo, i: Idioma): Record<string, Resumen> {
  let e = memo.get(M);
  if (!e) { e = { PUEBLOS: pueblos(M), R: {} }; memo.set(M, e); }
  return (e.R[i] ??= calcularResumenes(M, e.PUEBLOS, i));
}
