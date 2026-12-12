import { describe, expect, it } from "vitest";
import { decodificar } from "./cargar";
import type { MetaPronostico } from "./formato";
import {
  calcularNoches, diaLocalDe, horaLocalDe, isoceroRegresion, normalizar, prioridad, riesgoHielo, sectoresConLimites, semaforo, sensacion, tipoHelada,
  type DistritoCeldas,
} from "./modelo";

const horas = (desdeUtc: string, n: number) => {
  const t0 = Date.UTC(+desdeUtc.slice(0, 4), +desdeUtc.slice(4, 6) - 1, +desdeUtc.slice(6, 8), +desdeUtc.slice(8, 10));
  return Array.from({ length: n }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
};

describe("hora de Perú", () => {
  it("resta 5 horas y cambia de día", () => {
    expect(horaLocalDe("2026120603")).toBe(22);
    expect(diaLocalDe("2026120603")).toBe(diaLocalDe("2026120523"));
    expect(diaLocalDe("2026120605")).toBe(diaLocalDe("2026120603") + 1);
  });
});

describe("noches", () => {
  it("desde las 6 p. m. hay dos noches completas en 48 h", () => {
    const n = calcularNoches(horas("2026120623", 48)); // 6 p. m. local
    expect(n.map((x) => x.etiqueta)).toEqual(["Esta noche", "Mañana en la noche"]);
    expect(n[0].horas.length).toBe(11); // 21:00 a 07:00 (sin el salto de las 00 UTC)
  });
  it("de madrugada cuenta la noche en curso", () => {
    const n = calcularNoches(horas("2026120608", 48)); // 3 a. m. local
    expect(n[0].etiqueta).toBe("Esta madrugada");
    expect(n[1].etiqueta).toBe("Esta noche");
  });
  it("la noche no incluye las 6-8 p. m. (reinicio del WRF a las 00 UTC)", () => {
    const hs = horas("2026120623", 48);
    const n = calcularNoches(hs);
    expect(n[0].horas.map((i) => horaLocalDe(hs[i]))).not.toContain(19);
    expect(horaLocalDe(hs[n[0].horas[0]])).toBe(21);
  });
  it("descarta noches sin las horas de la mínima", () => {
    const n = calcularNoches(horas("2026120623", 9)); // solo hasta las 2 a. m.
    expect(n).toHaveLength(0);
  });
});

describe("reglas", () => {
  it("sensación térmica solo con frío y viento", () => {
    expect(sensacion(15, 30)).toBe(15);
    expect(sensacion(-5, 2)).toBe(-5);
    expect(sensacion(-5, 30)).toBeLessThan(-10);
  });
  it("semáforo", () => {
    expect(semaforo(0, 10)).toBe("verde");
    expect(semaforo(-6, 10)).toBe("ambar");
    expect(semaforo(0, 45)).toBe("rojo");
  });
  it("helada blanca y negra", () => {
    expect(tipoHelada(1, 90)).toBeNull();
    expect(tipoHelada(-1, 90)).toBe("blanca");
    expect(tipoHelada(-1, 40)).toBe("negra");
  });
  it("hielo en la vía y prioridad", () => {
    expect(riesgoHielo(-2, 70)).toBe("alto");
    expect(riesgoHielo(1, 60)).toBe("medio");
    expect(riesgoHielo(5, 90)).toBe("bajo");
    expect(prioridad(0.8, -4)).toBe("Alta");
    expect(prioridad(0.4, 0)).toBe("Media");
    expect(prioridad(0.1, 1)).toBe("Baja");
  });
});

describe("isoterma de 0 °C", () => {
  it("recupera la altura de una recta conocida", () => {
    const dem = Array.from({ length: 200 }, (_, i) => 2500 + i * 15);
    const T = dem.map((z) => 10 - 6.5 * (z - 3000) / 1000); // 0 °C a ~4 538 m
    expect(isoceroRegresion(T, dem)).toBeCloseTo(3000 + 10 / 6.5 * 1000, 0);
  });
});

describe("binario del pronóstico", () => {
  it("decodifica fino y GFS en el orden del esquema", () => {
    const H = 2, F = 2, C = 3, GF = 1, GC = 2;
    const meta = {
      esquema: 1, escala: 0.01, horas_utc: ["2026120600", "2026120601"],
      grilla: { filas: F, cols: C, lats: [], lons: [], fila0: "sur" },
      gfs_grilla: { filas: GF, cols: GC, lats: [], lons: [], fila0: "norte" },
      binario: { archivo: "x", tipo: "int16le", bloques: [], bytes: 0 },
    } as unknown as MetaPronostico;
    const n = H * 4 * (F * C + GF * GC), dv = new DataView(new ArrayBuffer(n * 2));
    for (let i = 0; i < n; i++) dv.setInt16(i * 2, i - 50, true);
    const { fino, gfs } = decodificar(meta, dv.buffer);
    expect(fino[0].RH[0]).toBeCloseTo(-0.5);
    expect(fino[0].T[0]).toBeCloseTo((6 - 50) * 0.01); // segundo bloque de 6 valores
    expect(fino[1].RH[0]).toBeCloseTo((24 - 50) * 0.01);
    expect(gfs[0].RH[1]).toBeCloseTo((48 + 1 - 50) * 0.01);
    expect(() => decodificar(meta, new ArrayBuffer(4))).toThrow();
  });
});

describe("prioridad con límites oficiales", () => {
  // nombres como en distritos_celdas.json (Huaraz en mayúsculas, como el archivo oficial, para probar el cruce)
  // grilla de 3 x 4 (C = 4): Huaraz (capital de la lista) y Jangas (provincia Huaraz, sin capital en la lista)
  const C = 4;
  const dem = [3000, 3000, 3000, 5000, 3000, 3000, 3000, 5000, 3000, 3000, 3000, 3000];
  const lugares = [{ n: "Huaraz", f: 0, c: 0, alt: 3052 }];
  const T = [-5, -4, -6, -20, -4, -5, 2, -20, 5, 5, 5, 5];
  const dis: DistritoCeldas[] = [
    { ubigeo: "020101", distrito: "HUARAZ", provincia: "HUARAZ", celdas: [0, 1, 2, 3, 4, 5, 7], anillo: [] },
    { ubigeo: "020106", distrito: "Jangas", provincia: "Huaraz", celdas: [6], anillo: [] },
    { ubigeo: "020102", distrito: "Cochabamba", provincia: "Huaraz", celdas: [8, 9, 10, 11], anillo: [] },
    { ubigeo: "021001", distrito: "HUARI", provincia: "HUARI", celdas: [], anillo: [] }, // sin celdas y fuera del Callejón: no entra
    { ubigeo: "020201", distrito: "AIJA", provincia: "AIJA", celdas: [], anillo: [] },
  ];
  const sc = sectoresConLimites(dis, C, dem, (i) => T[i], lugares);
  it("usa solo las celdas agrícolas dentro del distrito y los mismos umbrales", () => {
    const hz = sc.find((s) => s.n === "Huaraz")!;
    expect(hz.celdas).toBe(5); // las celdas 3 y 7 están sobre 4 300 m
    expect(hz.pct).toBe(1);
    expect(hz.tmin).toBe(-6);
    expect(hz.prioridad).toBe("Alta");
    expect(hz.limites).toBe(true);
    expect([hz.f, hz.c]).toEqual([0, 0]); // la marca va en la capital
  });
  it("incluye distritos del Callejón sin capital en la lista y marca los de pocos datos", () => {
    const co = sc.find((s) => s.n === "Cochabamba")!;
    expect(co.prioridad).toBe("Baja");
    expect(co.helada).toBe(0);
    const ja = sc.find((s) => s.n === "Jangas")!;
    expect(ja.pocos).toBe(true);
    expect(sc[sc.length - 1].n).toBe("Jangas"); // los de pocos datos van al final
    expect(sc.some((s) => s.n === "Huari" || s.n === "Aija")).toBe(false);
  });
  it("normaliza nombres sin tildes", () => {
    expect(normalizar("Marcará")).toBe("MARCARA");
    expect(normalizar("Cátac")).toBe(normalizar("CATAC"));
  });
});
