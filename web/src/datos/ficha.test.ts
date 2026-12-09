import { describe, expect, it } from "vitest";
import type { PronosticoCrudo } from "./cargar";
import { avisoDistrito, celdasAgricolas, fichaDistrito, mediana, tipoPredominante } from "./ficha";
import type { Campo, MetaPronostico } from "./formato";
import { Modelo, type DistritoCeldas } from "./modelo";

/** Modelo de 4 × 4 celdas sobre el área real (así los pueblos caen en celdas distintas).
    Empieza a las 12 UTC (7 a. m. de Perú); 48 horas = dos noches. */
function modelo(T: (h: number, i: number) => number, Tg: (h: number, i: number) => number, RH: (i: number) => number, dem: number[]): Modelo {
  const F = 4, C = 4, N = F * C, t0 = Date.UTC(2026, 11, 8, 12);
  const horas = Array.from({ length: 48 }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
  const campo = (f: (i: number) => number): Campo => ({ T: Float32Array.from({ length: N }, (_, i) => f(i)), RH: Float32Array.from({ length: N }, (_, i) => RH(i)), U: new Float32Array(N), V: new Float32Array(N) });
  const grilla = { filas: F, cols: C, lats: [-10.3, -9.8, -9.3, -8.8], lons: [-78, -77.667, -77.333, -77], fila0: "sur" as const };
  const meta = { esquema: 1, horas_utc: horas, grilla, gfs_grilla: { ...grilla, fila0: "norte" as const }, ejemplo: false } as unknown as MetaPronostico;
  const p: PronosticoCrudo = { meta, fino: horas.map((_, h) => campo((i) => T(h, i))), gfs: horas.map((_, h) => campo((i) => Tg(h, i))), origen: "prueba" };
  return new Modelo(p, { filas: F, cols: C, dem });
}

describe("ficha del distrito: ayudas", () => {
  it("mediana", () => {
    expect(mediana([])).toBeNull();
    expect(mediana([3, -1, 2])).toBe(2);
    expect(mediana([4, 1, 3, 2])).toBe(2.5);
  });
  it("tipo de helada que predomina", () => {
    expect(tipoPredominante(0, 0)).toBeNull();
    expect(tipoPredominante(3, 1)).toBe("blanca");
    expect(tipoPredominante(1, 3)).toBe("negra");
    expect(tipoPredominante(2, 2)).toBe("ambas");
  });
});

describe("ficha del distrito con límites oficiales", () => {
  // distrito de prueba en la provincia de Recuay (Callejón): celdas 4, 5, 6, 7 y 8; la 7 está sobre 4 300 m
  const dem = Array.from({ length: 16 }, (_, i) => (i === 7 ? 4600 : 3000 + i * 50));
  const celdas = [4, 5, 6, 7, 8];
  const dis: DistritoCeldas[] = [{ ubigeo: "020601", distrito: "Prueba", provincia: "Recuay", celdas, anillo: [] }];
  // noche 1 (h 11–24): celdas 4 y 5 hielan; noche 2 (h 35–48): solo la 4. La mínima de la 4 es a la hora 20.
  const T = (h: number, i: number) => {
    const n1 = h >= 11 && h <= 24, n2 = h >= 35;
    if (i === 4) return n1 ? (h === 20 ? -5 : -1) : n2 ? -2 : 8;
    if (i === 5) return n1 ? -1.5 : 6;
    return 4 + i / 10;
  };
  // GFS: sin helada en ningún lado
  const M = modelo(T, () => 3, (i) => (i === 5 ? 90 : 40), dem);
  M.ponerDistritos(dis);
  const s = M.sectores(0).find((q) => q.n === "Prueba")!;

  it("el distrito entra a la tabla con sus celdas agrícolas", () => {
    expect(s).toBeDefined();
    expect(s.celdas).toBe(4);
    expect(celdasAgricolas(M, s, dis)).toEqual([4, 5, 6, 8]);
  });

  it("calcula los datos de la ficha", () => {
    // pueblos de la lista cuya celda cae dentro del distrito
    const dentro = M.lugares.filter((L) => celdas.includes(L.f * 4 + L.c)).map((L) => L.n);
    const fuera = M.lugares.find((L) => !celdas.includes(L.f * 4 + L.c))!.n;
    const fi = fichaDistrito(M, s, 0, { distritos: dis, pueblos: [...dentro, fuera], gfs: M.sectoresGfs(0), porNoche: (n) => M.sectores(n) });
    expect(fi.n).toBe(4);
    expect(fi.fria).toMatchObject({ T: -5, h: 20, z: 3200 });
    expect(M.horas[fi.fria!.h].local).toBe(3);
    expect(fi.tipica).toBeCloseTo(((-1.5) + 4.6) / 2, 5); // mínimas −5, −1,5, 4,6 y 4,8
    expect(fi.alt).toEqual({ min: 3200, max: 3400 });
    expect(fi.tipo).toEqual({ blanca: 1, negra: 1, predomina: "ambas" });
    expect(fi.gfs).toMatchObject({ helada: 0, hielaGfs: false, hielaFino: true, cambia: true });
    expect(fi.pueblos).toEqual(dentro);
    expect(fi.noches.map((n) => [n.noche, n.helada, n.tmin])).toEqual([[0, 2, -5], [1, 1, -2]]);
  });

  it("aviso corto del distrito", () => {
    const fi = fichaDistrito(M, s, 0, { distritos: dis, pueblos: [] });
    const a = avisoDistrito(fi, M, "esta noche", "Fuente: prueba", "es");
    expect(a.split("\n")[0]).toBe("AVISO DE HELADA · Prueba · esta noche");
    expect(a).toContain("Se espera helada en el 50 % de la zona bajo 4 300 m del distrito (celdas de 3 km; unos 18 km²).");
    expect(a).toContain("Mínima más fría: −5,0 °C hacia las 3 a. m., en un cuadrito a unos 3 200 m.");
    expect(a.endsWith("Fuente: prueba")).toBe(true);
    expect(fi.gfs).toBeNull(); // sin la entrada GFS no hay comparación
    expect(fi.noches).toEqual([]);
    const qu = avisoDistrito(fi, M, "kanan paqas", "—", "qu");
    expect(qu.split("\n")[0]).toBe("QASA WILLAKUY · Prueba · kanan paqas");
  });

  it("sin helada lo dice con prudencia", () => {
    const tibio = modelo(() => 6, () => 6, () => 50, dem);
    tibio.ponerDistritos(dis);
    const q = tibio.sectores(0).find((x) => x.n === "Prueba")!;
    const fi = fichaDistrito(tibio, q, 0, { distritos: dis, pueblos: [] });
    expect(fi.tipo.predomina).toBeNull();
    const a = avisoDistrito(fi, tibio, "esta noche", "—");
    expect(a.split("\n")[0]).toBe("PRONÓSTICO DE HELADA · Prueba · esta noche");
    expect(a).toContain("no se espera helada en la zona agrícola del distrito");
    expect(a).not.toContain("Prioridad");
  });
});

describe("ficha del distrito sin límites (plan B)", () => {
  it("usa las 5 × 5 celdas alrededor de la capital, sin las de alta montaña", () => {
    const dem = Array.from({ length: 16 }, (_, i) => (i % 2 ? 5000 : 3000));
    const M = modelo(() => 5, () => 5, () => 50, dem);
    const s = M.sectores(0)[0];
    expect(s.limites).toBe(false);
    const cs = celdasAgricolas(M, s, null);
    expect(cs.length).toBe(s.celdas);
    expect(cs.every((i) => dem[i] === 3000)).toBe(true);
  });
});
