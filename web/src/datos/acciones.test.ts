import { describe, expect, it } from "vitest";
import type { PronosticoCrudo } from "./cargar";
import {
  accionesChacra, celdaMasFria, cuadritoMasFrio, distritosAvisar, enlaceWhatsApp, horaLimiteChacra, mensajeRadio, primeraHoraBajo,
  recomendacionHorario, type HoraRuta,
} from "./consultas";
import type { Campo, MetaPronostico } from "./formato";
import { Modelo, type Sector } from "./modelo";

/** Modelo de F x C celdas; T(h, i) por hora y celda. Empieza a las 12 UTC (7 a. m. de Perú). */
function modelo(F: number, C: number, n: number, T: (h: number, i: number) => number, dem: number[]): Modelo {
  const t0 = Date.UTC(2026, 11, 8, 12);
  const horas = Array.from({ length: n }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
  const N = F * C;
  const campo = (h: number): Campo => ({ T: Float32Array.from({ length: N }, (_, i) => T(h, i)), RH: new Float32Array(N).fill(50), U: new Float32Array(N), V: new Float32Array(N) });
  const grilla = { filas: F, cols: C, lats: Array.from({ length: F }, (_, k) => -10.3 + k * 0.03), lons: Array.from({ length: C }, (_, k) => -78 + k * 0.03), fila0: "sur" as const };
  const meta = { esquema: 1, horas_utc: horas, grilla, gfs_grilla: { ...grilla, fila0: "norte" as const }, ejemplo: false } as unknown as MetaPronostico;
  const p: PronosticoCrudo = { meta, fino: horas.map((_, h) => campo(h)), gfs: horas.map((_, h) => campo(h)), origen: "prueba" };
  return new Modelo(p, { filas: F, cols: C, dem });
}

describe("Mi chacra: hora límite para proteger", () => {
  it("primera hora en que baja de 2 °C (estricto)", () => {
    expect(primeraHoraBajo([10, 11, 12, 13], [5, 2, 1.9, -1])).toBe(12);
    expect(primeraHoraBajo([10, 11], [5, 2])).toBeNull();
  });
  it("con el pronóstico: noche de 6 p. m. a 7 a. m., primera hora bajo 2 °C en la celda del pueblo", () => {
    // h = 0 es 7 a. m.; la noche empieza en h = 11 (6 p. m.). A las 2 a. m. (h = 19) baja a 1 °C.
    const M = modelo(2, 2, 48, (h) => (h >= 19 && h <= 23 ? 1 - (h - 19) : 6), [3000, 3000, 3000, 3000]);
    const L = M.lugares[0], h = horaLimiteChacra(M, L, 0);
    expect(h).toBe(19);
    expect(M.horas[h!].local).toBe(2);
  });
  it("sin horas bajo 2 °C no hay hora límite", () => {
    const M = modelo(2, 2, 48, () => 5, [3000, 3000, 3000, 3000]);
    expect(horaLimiteChacra(M, M.lugares[0], 0)).toBeNull();
  });
});

describe("Mi chacra: acciones según la helada", () => {
  it("sin helada ni cerca de 0 °C no inventa acciones", () => {
    expect(accionesChacra(6, null, false)).toEqual({ proteger: false, acciones: [], negra: false });
  });
  it("cerca de 0 °C: cubrir y regar", () => {
    const a = accionesChacra(1.5, null, true);
    expect(a.proteger).toBe(true);
    expect(a.acciones).toEqual(["acc.cubra", "acc.riegue"]);
    expect(accionesChacra(2.5, null, false).acciones[0]).toBe("acc.cubra.anochecer");
  });
  it("helada: 3 acciones; fuerte agrega cosechar; negra lo marca", () => {
    expect(accionesChacra(-1, "blanca", true).acciones).toEqual(["acc.riegue", "acc.cubra", "acc.animales"]);
    const f = accionesChacra(-4, "negra", true);
    expect(f.acciones).toHaveLength(4);
    expect(f.acciones).toContain("acc.coseche");
    expect(f.negra).toBe(true);
    expect(accionesChacra(-4, "blanca", true).negra).toBe(false);
  });
});

describe("Enviar por WhatsApp", () => {
  it("solo lleva el texto del aviso, codificado", () => {
    const u = enlaceWhatsApp("AVISO · Recuay\n−2 °C & 50 %");
    expect(u.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(u.slice("https://wa.me/?text=".length))).toBe("AVISO · Recuay\n−2 °C & 50 %");
    expect(u).not.toMatch(/\s/);
    expect(u.split("?")[1].split("&")).toHaveLength(1);
  });
});

describe("el cuadrito más frío del distrito", () => {
  it("solo cuenta celdas agrícolas (bajo 4 300 m)", () => {
    const dem = [3000, 4500, 3500, 3900], T = [1, -9, -2, -2];
    expect(celdaMasFria([0, 1, 2, 3], dem, (i) => T[i])).toEqual({ i: 2, T: -2, z: 3500 });
    expect(celdaMasFria([1], dem, (i) => T[i])).toBeNull();
  });
  it("usa el distrito que contiene al pueblo; sin límites, 5 x 5 celdas alrededor", () => {
    // 6 x 6 celdas; la celda 14 (f 2, c 2) es la más fría y agrícola; la 7 es más fría pero alta
    const dem = Array.from({ length: 36 }, (_, i) => (i === 7 ? 4800 : 3200 + i * 10));
    const M = modelo(6, 6, 48, (_, i) => (i === 7 ? -10 : i === 14 ? -3 : 4), dem);
    const sinLim = cuadritoMasFrio(M, 0, 0, 0, null);
    expect(sinLim).toMatchObject({ f: 2, c: 2, distrito: null, esLaDelLugar: false });
    expect(sinLim!.T).toBeCloseTo(-3);
    const dis = [{ ubigeo: "1", distrito: "Uno", provincia: "P", celdas: [0, 1, 6, 7], anillo: [] }, { ubigeo: "2", distrito: "Dos", provincia: "P", celdas: [14, 15], anillo: [] }];
    const q = cuadritoMasFrio(M, 0, 0, 0, dis as never);
    expect(q).toMatchObject({ distrito: "Uno", n: 3 });
    expect(q!.T).toBeCloseTo(4);
    expect(cuadritoMasFrio(M, 0, 0, 0, dis as never, "2")).toMatchObject({ f: 2, c: 2, distrito: "Dos" });
  });
});

/** Horas desde las 7 a. m.; `niveles` por hora. */
const horasRuta = (niveles: (0 | 1 | 2)[], tramo = "Curvas de Ulta → Túnel Punta Olímpica"): HoraRuta[] =>
  niveles.map((nivel, h) => ({ h, local: (7 + h) % 24, nivel, tramo: nivel ? tramo : null }));

describe("Voy a viajar: recomendación de horario", () => {
  it("sin riesgo en todo el periodo", () => {
    const r = recomendacionHorario(horasRuta(Array(24).fill(0)));
    expect(r.caso).toBe("sinRiesgo");
    expect(r.evitar).toBeNull();
  });
  it("hielo probable toda la noche: mejor de día, evitar la noche, con el tramo", () => {
    // 7 a. m.–6 p. m. libre (h 0–11), 7 p. m.–7 a. m. hielo probable (h 12–24), luego libre
    const niv = Array.from({ length: 36 }, (_, h) => (h >= 12 && h <= 24 ? 2 : 0)) as (0 | 1 | 2)[];
    const r = recomendacionHorario(horasRuta(niv));
    expect(r.caso).toBe("normal");
    expect(r.evitar).toEqual({ ini: 12, fin: 24 });
    expect(r.nivelEvitar).toBe(2);
    expect(r.lugar).toBe("Curvas de Ulta → Túnel Punta Olímpica");
    // de día (6 a. m.–4 p. m.): h 0–9 el primer día (10 h) y h 25–33 el segundo (9 h): gana el más largo
    expect(r.mejor).toEqual({ ini: 0, fin: 9 });
    expect(r.mejorCuidado).toBe(false);
    expect(r.otraVez).toBe(false);
  });
  it("hielo probable todo el periodo: caso «todo»", () => {
    const r = recomendacionHorario(horasRuta(Array(24).fill(2)));
    expect(r.caso).toBe("todo");
    expect(r.mejor).toBeNull();
  });
  it("sin horas libres: el mejor tramo es con hielo posible", () => {
    const niv = Array.from({ length: 24 }, (_, h) => (h < 8 ? 1 : 2)) as (0 | 1 | 2)[];
    const r = recomendacionHorario(horasRuta(niv));
    expect(r.mejorCuidado).toBe(true);
    expect(r.mejor).toEqual({ ini: 0, fin: 7 });
  });
  it("si solo hay hielo posible, se evita ese tramo y se avisa si vuelve", () => {
    const niv = Array.from({ length: 48 }, (_, h) => ((h >= 14 && h <= 20) || (h >= 38 && h <= 44) ? 1 : 0)) as (0 | 1 | 2)[];
    const r = recomendacionHorario(horasRuta(niv));
    expect(r.nivelEvitar).toBe(1);
    expect(r.evitar).toEqual({ ini: 14, fin: 20 });
    expect(r.otraVez).toBe(true);
  });
});

const sector = (n: string, pct: number, tmin: number, prioridad: Sector["prioridad"], pocos = false): Sector =>
  ({ n, f: 0, c: 0, alt: 3000, celdas: 20, helada: Math.round(pct * 20), pct, tmin, prioridad, area: 0, pocos });

describe("Mi distrito: mensaje para la radio", () => {
  const sc = [sector("Aija", 0.4, -3.2, "Media"), sector("Cátac", 0.85, -5, "Alta"), sector("Huaraz", 0.1, -0.5, "Baja"), sector("Pira", 1, -8, "Alta", true), sector("Caraz", 0, 3, "Baja"), sector("Recuay", 0.9, -4.1, "Alta")];
  it("avisar primero: por prioridad, sin los de pocos datos ni los sin helada", () => {
    expect(distritosAvisar(sc).map((s) => s.n)).toEqual(["Recuay", "Cátac", "Aija"]);
  });
  it("texto breve con noche, distritos y %, mínima, recomendación y sello", () => {
    const m = mensajeRadio(sc, "esta noche", "Pronóstico afinado a 3 km\nPronóstico del 8 dic.");
    expect(m).toBe([
      "AVISO DE HELADA · esta noche",
      "Avisar primero en: Recuay (90 % de la zona bajo 4 300 m (celdas de 3 km) con helada), Cátac (85 % de la zona bajo 4 300 m (celdas de 3 km) con helada), Aija (40 % de la zona bajo 4 300 m (celdas de 3 km) con helada).",
      "Mínima esperada: −5 °C en Cátac.",
      "Recomendación: avise antes de las 6 p. m. a la agencia agraria y a la defensa civil; que los productores rieguen en la tarde, cubran almácigos y abriguen a los animales.",
      "Pronóstico afinado a 3 km\nPronóstico del 8 dic.",
    ].join("\n"));
  });
  it("sin helada: lo dice y no pide avisar", () => {
    const m = mensajeRadio([sector("Caraz", 0, 3, "Baja"), sector("Huaraz", 0, 1.4, "Baja")], "esta noche", "pie", "es");
    expect(m).toContain("no se espera helada");
    expect(m).toContain("Mínima esperada: 1 °C en Huaraz.");
    expect(m).toContain("no hace falta aviso");
    expect(mensajeRadio(sc, "kanan paqas", "pie", "qu")).toContain("QASA WILLAKUY");
  });
});
