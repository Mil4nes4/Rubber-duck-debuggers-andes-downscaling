/* Capa de ambiente: hace sentir el pronóstico sin agregar texto.
   - Escarcha en los bordes cuando la respuesta de la vista es helada (Mi chacra, Mi distrito) o hielo
     probable (Voy a viajar); más extensa si la alerta es fuerte.
   - Líneas de viento sobre el mapa en Voy a subir cuando el viento de la hora llega a 29 km/h (más líneas desde 45 km/h).
   - Vibración corta, una sola vez por vista y por visita, al abrir una vista con alerta fuerte.
   Solo lee las mismas funciones que las vistas (no cambia cálculos). Se pinta debajo del panel y de los
   controles (va primero dentro de #vistas), sin recibir toques (pointer-events: none) y oculta para
   lectores de pantalla. Estilos en estilos/ambiente.css (movimiento reducido, modo ligero y 2D). */
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { calcChacra, casoDistrito, ventana } from "../datos/consultas";
import { useEstado, type Vista } from "../estado";
import { useEscena } from "./contexto";
import { useModeloVista } from "./vistas/CasoHelada";

/** 0 = nada, 1 = suave (helada, ámbar), 2 = fuerte (helada fuerte, rojo). */
type Nivel = 0 | 1 | 2;
interface Senal { vista: Vista | null; escarcha: Nivel; viento: Nivel; fuerte: boolean; factorEscarcha?: number }
type Poner = (s: Senal) => void;
const NADA: Senal = { vista: null, escarcha: 0, viento: 0, fuerte: false };

/* ---------- preferencia de movimiento reducido, en vivo ---------- */
const CONSULTA = "(prefers-reduced-motion: reduce)";
const mq = () => (typeof matchMedia === "undefined" ? null : matchMedia(CONSULTA));
function suscribirReducido(o: () => void) {
  const m = mq();
  m?.addEventListener?.("change", o);
  return () => m?.removeEventListener?.("change", o);
}
const leerReducido = () => !!mq()?.matches;
const useReducido = () => useSyncExternalStore(suscribirReducido, leerReducido, () => false);

/* ---------- sensores: uno por vista, leen la respuesta y la avisan a la capa ---------- */
/** Avisa la señal cuando cambia; al desmontarse (cambio de vista) la limpia. */
function useAvisar(poner: Poner, s: Senal, listo = true) {
  useEffect(() => { if (listo) poner(s); }, [poner, listo, s.vista, s.escarcha, s.viento, s.fuerte, s.factorEscarcha]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => poner(NADA), [poner]);
}

function SensorChacra({ poner }: { poner: Poner }) {
  const { M, caso } = useModeloVista();
  const pueblo = useEstado((e) => e.pueblo), noche = useEstado((e) => e.noche);
  const hora = useEstado((e) => e.hora);
  let cat: "fuerte" | "helada" | "no" = "no";
  let factorEscarcha = 1;
  try {
    const chacra = calcChacra(M, pueblo, noche);
    cat = chacra.cat;
    const local = M.horas[hora]?.local;
    // El reloj sigue mostrando el pronóstico base durante el caso histórico.
    if (!caso && cat !== "no" && local >= 6 && local < 18 && M.punto(chacra.L.f, chacra.L.c, hora).T > 0) {
      factorEscarcha = Math.max(0, (12 - local) / 10);
    }
  } catch { /* pueblo aún sin datos: sin ambiente */ }
  useAvisar(poner, { vista: "chacra", escarcha: cat === "fuerte" ? 2 : cat === "helada" ? 1 : 0, viento: 0, fuerte: cat === "fuerte", factorEscarcha });
  return null;
}

function SensorDistrito({ poner }: { poner: Poner }) {
  const { M } = useModeloVista();
  const noche = useEstado((e) => e.noche);
  let caso: "alta" | "parcial" | "ninguno" = "ninguno";
  try { caso = casoDistrito(M.sectores(noche)); } catch { /* sin distritos: sin ambiente */ }
  useAvisar(poner, { vista: "distrito", escarcha: caso === "alta" ? 2 : caso === "parcial" ? 1 : 0, viento: 0, fuerte: caso === "alta" });
  return null;
}

function SensorSubir({ poner }: { poner: Poner }) {
  const S = useEscena();
  const destino = useEstado((e) => e.destino), hora = useEstado((e) => e.hora);
  // solo cuando hay viento de verdad (desde 29 km/h): si la alerta es por frío, no se dibuja viento
  let viento: Nivel = 0;
  try { const d = S.M.enDestino(ventana(S.M, destino).L, hora); viento = d.kmh >= 45 ? 2 : d.kmh >= 29 ? 1 : 0; } catch { /* sin destino: sin ambiente */ }
  useAvisar(poner, { vista: "subir", escarcha: 0, viento, fuerte: false });
  return null;
}

/** Voy a viajar guarda la ruta elegida en su propio estado: se lee el riesgo que ya pinta la tarjeta
    de respuesta (atributo data-riesgo de la salida elegida), sin repetir el cálculo. */
function SensorViajar({ poner }: { poner: Poner }) {
  // undefined = aún sin leer (no se avisa: la vibración se decide con la primera lectura real)
  const [riesgo, setRiesgo] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const panel = document.querySelector("#vistas .panel");
    if (!panel) return;
    const leer = () => setRiesgo(panel.querySelector(".via-plan h1[data-riesgo]")?.getAttribute("data-riesgo") ?? null);
    leer();
    const ob = new MutationObserver(leer);
    ob.observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-riesgo"] });
    return () => ob.disconnect();
  }, []);
  const alto = riesgo === "alto";
  useAvisar(poner, { vista: "viajar", escarcha: alto ? 1 : 0, viento: 0, fuerte: alto }, riesgo !== undefined);
  return null;
}

const SENSORES: Partial<Record<Vista, (p: { poner: Poner }) => null>> = {
  chacra: SensorChacra, distrito: SensorDistrito, subir: SensorSubir, viajar: SensorViajar,
};

/* ---------- cristales de escarcha (SVG estático, generado una vez) ---------- */
/** Copo de seis brazos con dos pares de ramas por brazo. */
function copo(cx: number, cy: number, r: number, giro: number): string {
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = giro + (k * Math.PI) / 3, ux = Math.cos(a), uy = Math.sin(a);
    d += `M${cx.toFixed(1)} ${cy.toFixed(1)}l${(ux * r).toFixed(1)} ${(uy * r).toFixed(1)}`;
    for (const [p, l] of [[0.45, 0.32], [0.72, 0.22]] as const) {
      const bx = cx + ux * r * p, by = cy + uy * r * p;
      for (const s of [-1, 1]) {
        const b = a + (s * Math.PI) / 3;
        d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(b) * r * l).toFixed(1)} ${(Math.sin(b) * r * l).toFixed(1)}`;
      }
    }
  }
  return d;
}

/** Plumas de escarcha que nacen de la esquina (0,0), con barbas alternas. Pseudoaleatorio fijo. */
function plumas(): string {
  let d = "", sem = 7;
  const azar = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 9; k++) {
    const a = (k / 8) * (Math.PI / 2) * 0.9 + 0.08 + (azar() - 0.5) * 0.12, largo = 70 + azar() * 110;
    const ux = Math.cos(a), uy = Math.sin(a);
    d += `M0 0l${(ux * largo).toFixed(1)} ${(uy * largo).toFixed(1)}`;
    for (let p = 14; p < largo - 8; p += 11 + azar() * 6) {
      const bx = ux * p, by = uy * p, l = (largo - p) * 0.28 + 4, s = p % 2 < 1 ? 1 : -1;
      const b = a + s * 0.85;
      d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(b) * l).toFixed(1)} ${(Math.sin(b) * l).toFixed(1)}`;
    }
  }
  return d;
}

const PLUMAS = plumas();
const COPOS = [copo(150, 46, 20, 0.2), copo(58, 128, 15, 0.5), copo(112, 104, 9, 0.1), copo(196, 22, 8, 0.4), copo(24, 196, 9, 0.3)].join("");

/** Volteo de cada esquina dentro del SVG (así el CSS puede escalar desde la esquina sin chocar con el volteo). */
const VOLTEO = { ai: undefined, ad: "translate(240 0) scale(-1 1)", bi: "translate(0 240) scale(1 -1)", bd: "translate(240 240) scale(-1 -1)" } as const;

function Esquina({ clase }: { clase: keyof typeof VOLTEO }) {
  return (
    <svg className={`amb-esq ${clase}`} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <g transform={VOLTEO[clase]}>
        <path d={PLUMAS} className="amb-plumas" />
        <path d={COPOS} className="amb-copos" />
      </g>
    </svg>
  );
}

/* ---------- vibración: una sola vez por vista y por visita ---------- */
const vibradas = new Set<Vista>();
function vibrar(vista: Vista) {
  if (vibradas.has(vista)) return;
  vibradas.add(vista);
  try { if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(70); } catch { /* sin vibración */ }
}

const LINEAS = Array.from({ length: 9 }, (_, i) => i);

/** Capa de ambiente: se monta una vez dentro de #vistas, antes del panel. */
export function Ambiente() {
  const vista = useEstado((e) => e.vista);
  const reducido = useReducido();
  const [senal, setSenal] = useState<Senal>(NADA);
  // la vibración se decide con la primera señal tras abrir la vista (no al cambiar hora o lugar dentro de ella)
  const evaluada = useRef<Vista | null>(null);
  useEffect(() => {
    if (!vista || senal.vista !== vista || evaluada.current === vista) return;
    evaluada.current = vista;
    if (senal.fuerte && !reducido) vibrar(vista);
  }, [vista, senal, reducido]);

  const Sensor = vista ? SENSORES[vista] : undefined;
  // la señal de otra vista no se muestra mientras llega la de la vista nueva
  const s = senal.vista === vista ? senal : NADA;
  return (
    <div className="ambiente" aria-hidden="true" data-escarcha={s.escarcha} data-viento={s.viento} data-reducido={reducido ? "1" : undefined}>
      {Sensor && <Sensor key={vista} poner={setSenal} />}
      <div className="amb-escarcha" style={s.factorEscarcha === undefined ? undefined : { "--amb-factor-escarcha": s.factorEscarcha } as CSSProperties}>
        <Esquina clase="ai" /><Esquina clase="ad" /><Esquina clase="bi" /><Esquina clase="bd" />
      </div>
      {s.viento > 0 && !reducido && (
        <div className="amb-viento">{LINEAS.map((i) => <i key={i} style={{ ["--k" as string]: i }} />)}</div>
      )}
    </div>
  );
}
