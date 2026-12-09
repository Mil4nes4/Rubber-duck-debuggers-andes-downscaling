import { describe, expect, it } from "vitest";
import { TEXTOS_SUBIR } from "../i18n/textos-subir";
import type { Entrada } from "../i18n/textos";
import type { PronosticoCrudo } from "./cargar";
import type { Campo, MetaPronostico } from "./formato";
import { LUGARES } from "./lugares";
import { Modelo, semaforo } from "./modelo";
import {
  compararDestinos, condicionEn, cuandoSubir, diasConLuz, franjaCorta, franjaDe, fraccionesTrazo, mensajeAviso, opcionesSalida,
  pideAclimatacion, planIdaVuelta, puntoEnTrazo, queLlevar, salidaElegida, salidaPorDefecto, SENS_AMBAR, SENS_ROJO, tiemposMarcha,
  trazoConSemaforo, VIENTO_AMBAR, VIENTO_ROJO,
} from "./planSubir";
import { RUTAS_MONTANA } from "./rutasMontana";

/** Modelo de 2 x 2 celdas a 3 000 m con temperatura T(h) y viento U(h) (m/s) en todas las celdas.
    Empieza a las 05 UTC = 12 a. m. hora de Perú. */
function modelo(n: number, T: (h: number) => number, U: (h: number) => number = () => 0): Modelo {
  const t0 = Date.UTC(2026, 11, 8, 5);
  const horas = Array.from({ length: n }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
  const campo = (t: number, u: number): Campo => ({ T: new Float32Array(4).fill(t), RH: new Float32Array(4).fill(50), U: new Float32Array(4).fill(u), V: new Float32Array(4) });
  const grilla = { filas: 2, cols: 2, lats: [-10.3, -8.8], lons: [-78, -77], fila0: "sur" as const };
  const meta = { esquema: 1, horas_utc: horas, grilla, gfs_grilla: { ...grilla, fila0: "norte" as const }, ejemplo: false } as unknown as MetaPronostico;
  const p: PronosticoCrudo = { meta, fino: horas.map((_, h) => campo(T(h), U(h))), gfs: horas.map((_, h) => campo(T(h), U(h))), origen: "prueba" };
  return new Modelo(p, { filas: 2, cols: 2, dem: [3000, 3000, 3000, 3000] });
}

describe("umbrales y tiempos", () => {
  it("los umbrales son los del semáforo de modelo.ts", () => {
    expect(semaforo(SENS_AMBAR + 0.1, VIENTO_AMBAR - 0.1)).toBe("verde");
    expect(semaforo(SENS_AMBAR - 0.1, 0)).toBe("ambar");
    expect(semaforo(0, VIENTO_AMBAR)).toBe("ambar");
    expect(semaforo(SENS_ROJO - 0.1, 0)).toBe("rojo");
    expect(semaforo(0, VIENTO_ROJO)).toBe("rojo");
  });
  it("bajada = 2/3 de la subida redondeada a 15 min; sin caminata conocida, null", () => {
    expect(tiemposMarcha("Laguna 69")).toEqual({ subida: 180, bajada: 120, estancia: 30 });
    expect(tiemposMarcha("Refugio Ishinca")).toEqual({ subida: 300, bajada: 210, estancia: 30 });
    expect(tiemposMarcha("Glaciar Pastoruri")).toEqual({ subida: 60, bajada: 45, estancia: 30 });
    expect(tiemposMarcha("Huascarán")).toBeNull();
    expect(tiemposMarcha("Lagunas de Llanganuco")).toBeNull();
  });
});

describe("planificador de ida y vuelta", () => {
  const M = modelo(48, () => 10);
  it("cuatro puntos con hora, altura y corrección por altura", () => {
    const p = planIdaVuelta(M, "Laguna 69", 6)!; // salida 6 a. m.
    expect(p.puntos.map((x) => x.clave)).toEqual(["inicio", "mitad", "destino", "regreso"]);
    expect(p.puntos.map((x) => x.min)).toEqual([0, 90, 180, 330]);
    expect(p.puntos.map((x) => [x.local, x.minuto])).toEqual([[6, 0], [7, 30], [9, 0], [11, 30]]);
    expect(p.puntos.map((x) => x.alt)).toEqual([3900, 4263, 4625, 3900]);
    // 10 °C a 3 000 m; en el destino (4 625 m) 6,5 °C menos por cada 1 000 m
    expect(p.puntos[2].cond!.T).toBeCloseTo(10 - 6.5 * 1.625, 5);
    expect(p.puntos[0].cond!.T).toBeCloseTo(10 - 6.5 * 0.9, 5);
    expect(p.alertas).toEqual({ salidaOscura: false, regresoNoche: false, frio: false, viento: false, vientoMuyFuerte: false, fueraPronostico: false });
  });
  it("el destino usa exactamente enDestino (mismo dato que el resto de la vista)", () => {
    const p = planIdaVuelta(M, "Laguna 69", 6)!, d = M.enDestino(M.lugar("Laguna 69"), p.puntos[2].h);
    expect(p.puntos[2].cond!.sens).toBe(d.sens);
  });
  it("alertas: salida de noche, regreso de noche, fuera del pronóstico", () => {
    expect(planIdaVuelta(M, "Laguna 69", 3)!.alertas.salidaOscura).toBe(true);
    const tarde = planIdaVuelta(M, "Refugio Ishinca", 12)!; // 12 m. + 9 h = 9 p. m.
    expect(tarde.alertas.regresoNoche).toBe(true);
    expect(tarde.puntos[3].local).toBe(21);
    const fin = planIdaVuelta(M, "Laguna 69", 46)!;
    expect(fin.alertas.fueraPronostico).toBe(true);
    expect(fin.puntos[3].cond).toBeNull();
  });
  it("alertas de frío y viento con los umbrales del semáforo", () => {
    const frio = planIdaVuelta(modelo(24, () => -2, () => 5), "Laguna 69", 6)!;
    expect(frio.alertas.frio).toBe(true);
    expect(frio.sensMin!).toBeLessThan(SENS_AMBAR);
    const viento = planIdaVuelta(modelo(24, () => 10, () => 8), "Laguna 69", 6)!; // 28,8 km/h en la celda, más en altura
    expect(viento.alertas.viento).toBe(true);
    expect(viento.alertas.vientoMuyFuerte).toBe(false);
    expect(planIdaVuelta(modelo(24, () => 10, () => 12), "Laguna 69", 6)!.alertas.vientoMuyFuerte).toBe(true);
  });
  it("subida de 1 h: sin punto de mitad; destino sin caminata: sin plan", () => {
    expect(planIdaVuelta(M, "Glaciar Pastoruri", 8)!.puntos.map((x) => x.clave)).toEqual(["inicio", "destino", "regreso"]);
    expect(planIdaVuelta(M, "Huascarán", 6)).toBeNull();
    expect(planIdaVuelta(M, "Laguna 69", 99)).toBeNull();
  });
  it("condicionEn con la altura de la celda no corrige", () => {
    expect(condicionEn(M, -9.5, -77.5, 3000, 0).T).toBeCloseTo(10, 5);
  });
});

describe("hora de salida", () => {
  const M = modelo(48, () => 10);
  it("opciones de 3 a. m. a 12 m. en cada día", () => {
    expect(opcionesSalida(M)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]);
  });
  it("sugerida: llegar al inicio de la mejor ventana; si no, 6 a. m.", () => {
    expect(salidaPorDefecto(M, "Laguna 69", 10)).toBe(7);
    expect(salidaPorDefecto(M, "Laguna 69", null)).toBe(6);
    expect(salidaPorDefecto(M, "Laguna 69", 6)).toBe(3); // saldría a las 3 a. m., que está en el selector
  });
  it("la guardada vale solo si está entre las opciones", () => {
    expect(salidaElegida(M, "Laguna 69", 8, 10)).toBe(8);
    expect(salidaElegida(M, "Laguna 69", 20, 10)).toBe(7);
    expect(salidaElegida(M, "Laguna 69", null, null)).toBe(6);
  });
});

describe("trazo de la ruta", () => {
  const M = modelo(48, () => 10);
  it("cada ruta termina cerca del destino de lugares.ts (menos de 1 km)", () => {
    for (const [n, r] of Object.entries(RUTAS_MONTANA)) {
      const L = LUGARES.find((l) => l.n === n)!, u = r!.trazo[r!.trazo.length - 1];
      const km = Math.hypot(u[0] - L.lat, (u[1] - L.lon) * Math.cos((L.lat * Math.PI) / 180)) * 111.2;
      expect(km, n).toBeLessThan(1);
      expect(r!.altInicio, n).toBeLessThan(L.alt);
    }
  });
  it("fracciones de 0 a 1 y punto interpolado", () => {
    const tr = RUTAS_MONTANA["Laguna 69"]!.trazo, fs = fraccionesTrazo(tr);
    expect(fs[0]).toBe(0);
    expect(fs[fs.length - 1]).toBeCloseTo(1, 9);
    expect(fs.every((f, i) => i === 0 || f >= fs[i - 1])).toBe(true);
    expect(puntoEnTrazo(tr, 0)).toEqual(tr[0]);
    expect(puntoEnTrazo(tr, 1)).toEqual(tr[tr.length - 1]);
  });
  it("hora de paso de ida y semáforo por vértice", () => {
    const tr = trazoConSemaforo(M, "Laguna 69", 6);
    expect(tr.length).toBe(RUTAS_MONTANA["Laguna 69"]!.trazo.length);
    expect(tr[0].h).toBe(6);
    expect(tr[tr.length - 1].h).toBe(9);
    expect(tr.every((p) => p.sem === "verde")).toBe(true);
    expect(trazoConSemaforo(M, "Huascarán", 6)).toEqual([]);
    expect(trazoConSemaforo(M, "Laguna 69", 47).every((p) => p.h <= 47)).toBe(true);
  });
});

describe("¿qué destino conviene?", () => {
  it("días con luz y orden de mejor a peor", () => {
    const M = modelo(48, () => 10);
    expect(diasConLuz(M)).toEqual([0, 1]);
    const r = compararDestinos(M, 0);
    expect(r.length).toBe(7);
    // todo verde y misma ventana: primero el menos frío (el más bajo), al final la cumbre más alta
    expect(r[0].destino).toBe("Lagunas de Llanganuco");
    expect(r[r.length - 1].destino).toBe("Huascarán");
    expect(r[0].ventana).toEqual({ ini: 6, fin: 16 });
  });
  it("sin ventana verde: el estado menos malo y su hora", () => {
    // mucho viento todo el día: todo en rojo
    const M = modelo(24, () => 5, () => 15);
    const r = compararDestinos(M, 0);
    expect(r.every((x) => x.ventana === null && x.sem === "rojo")).toBe(true);
  });
});

describe("qué llevar y avisos", () => {
  it("lista según frío, viento y oscuridad; siempre agua, protector y capa", () => {
    const base = queLlevar({ sensMin: 5, kmhMax: 10, oscuro: false }).map((x) => x.cosa);
    expect(base).toEqual(["agua", "protector", "capaLluvia"]);
    const todo = queLlevar({ sensMin: -3, kmhMax: 30, oscuro: true }).map((x) => x.cosa);
    expect(todo).toEqual(["guantes", "gorro", "casaca", "cortavientos", "linterna", "agua", "protector", "capaLluvia"]);
  });
  it("aviso de altura desde 4 000 m", () => {
    expect(pideAclimatacion(4625)).toBe(true);
    expect(pideAclimatacion(3850)).toBe(false);
  });
  it("mensaje para avisar a alguien", () => {
    const m = mensajeAviso({ destino: "Laguna 69", desde: "Cebollapampa", salida: "hoy a las 6 a. m.", regreso: "las 11:30 a. m.", condiciones: "en Laguna 69 1 °C", sello: "Pronóstico del 8 dic.", enlace: "https://ejemplo/#subir" });
    expect(m.split("\n")).toEqual([
      "Voy a subir a Laguna 69. Salgo de Cebollapampa hoy a las 6 a. m.",
      "Pienso volver a Cebollapampa hacia las 11:30 a. m. (aprox.).",
      "Condiciones esperadas: en Laguna 69 1 °C.",
      "(El pronóstico no incluye lluvia ni tormentas.)",
      "Pronóstico del 8 dic.",
      "https://ejemplo/#subir",
    ]);
    expect(mensajeAviso({ destino: "Huascarán", desde: null, salida: null, regreso: null, condiciones: "x", sello: "s", enlace: "" }).split("\n")[0]).toBe("Voy a subir a Huascarán.");
  });
});

describe("textos nuevos de «Voy a subir»", () => {
  it("marcados como traducción sin revisar, certeza baja, sin palabras españolas típicas en quechua", () => {
    const ESP = /(^|[\s(¿¡«"·:,;])(el|la|los|las|del|que|para|con|por|una|es|se|su|sus|pero|también|está|hay|cuando|donde|muy|no|en|al)(?=[\s,.;:!?)»"]|$)/i;
    for (const [k, e] of Object.entries(TEXTOS_SUBIR) as [string, Entrada][]) {
      expect(e.fuente, k).toBe("traducción nueva, sin revisar");
      expect(e.certeza, k).toBe("baja");
      if (e.qu !== e.es) expect(e.qu.replace(/\{\w+\}/g, ""), k).not.toMatch(ESP);
    }
  });
});

describe("franja principal y día único de «Voy a subir»", () => {
  it("la franja de 2 a 4 horas con más sensación (menos frío) y, a igual sensación, la más corta y temprana", () => {
    // 6–8 h: frío; 9–11 h: templado; 12 en adelante: frío otra vez
    const horas = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((h) => ({ h, sens: h < 9 ? -4 : h < 12 ? 1 : -2, kmh: 10 }));
    expect(franjaCorta(horas, 6, 16)).toEqual({ ini: 9, fin: 10, sensMin: 1, kmhMax: 10 });
    expect(franjaDe({ horas, mejor: { ini: 6, fin: 16 } })).toEqual({ ini: 9, fin: 10, sensMin: 1, kmhMax: 10 });
  });
  it("con una sola hora la franja es esa hora; sin ventana, no hay franja", () => {
    expect(franjaCorta([{ h: 6, sens: 1, kmh: 5 }], 6, 6)).toEqual({ ini: 6, fin: 6, sensMin: 1, kmhMax: 5 });
    expect(franjaDe({ horas: [], mejor: null })).toBeNull();
  });
  it("el día se nombra igual que en el resto de la vista y nunca como «esta madrugada»", () => {
    const tx = { diaTxt: (h: number) => (h === 0 ? "hoy" : "mañana"), hl: (h: number) => (h === 0 ? 15 : 3) };
    expect(cuandoSubir(tx, 1, "es")).toBe("mañana a las 3 a. m.");
    expect(cuandoSubir(tx, 1, "es")).not.toMatch(/madrugada/);
  });
});
