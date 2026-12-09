import { describe, expect, it } from "vitest";
import { urlBinario, type PronosticoCrudo } from "./datos/cargar";
import { pueblos } from "./datos/consultas";
import type { Campo, MetaPronostico } from "./datos/formato";
import { Modelo } from "./datos/modelo";
import { calcularResumenes, resumenesDe } from "./resumenes";

/** Modelo mínimo de 2 x 2 celdas con la misma temperatura en todas las celdas y horas (como en consultas.test.ts). */
function modeloPlano(T: number): Modelo {
  const t0 = Date.UTC(2026, 11, 6, 23); // 6 p. m. en el Perú
  const horas = Array.from({ length: 48 }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
  const campo = (): Campo => ({ T: new Float32Array(4).fill(T), RH: new Float32Array(4).fill(50), U: new Float32Array(4), V: new Float32Array(4) });
  const grilla = { filas: 2, cols: 2, lats: [-10.3, -8.8], lons: [-78, -77], fila0: "sur" as const };
  const meta = { esquema: 1, horas_utc: horas, grilla, gfs_grilla: { ...grilla, fila0: "norte" as const }, ejemplo: false, generado_utc: "2026-12-06T22:00:00Z" } as unknown as MetaPronostico;
  const p: PronosticoCrudo = { meta, fino: horas.map(campo), gfs: horas.map(campo), origen: "prueba" };
  return new Modelo(p, { filas: 2, cols: 2, dem: [3000, 3000, 3000, 3000] }, t0);
}

describe("resúmenes del día (sin mapa)", () => {
  it("calcula las cinco respuestas cortas solo con el Modelo", () => {
    const M = modeloPlano(-5), R = calcularResumenes(M, pueblos(M), "es");
    expect(Object.keys(R).sort()).toEqual(["chacra", "como", "distrito", "subir", "viajar"]);
    for (const v of ["chacra", "subir", "viajar", "distrito"]) {
      expect(R[v].b, v).not.toBe("");
      expect(R[v].s, v).not.toBe("");
      expect(R[v].cat?.t, v).toBeTruthy(); // la categoría también va en palabras (no solo en color)
    }
    expect(R.chacra.b).toBe("\u22125°"); // signo menos tipográfico (fmt)
    expect(R.chacra.cat?.t).toBe("Helada fuerte");
  });
  it("sin helada lo dice en palabras", () => {
    const M = modeloPlano(8), R = calcularResumenes(M, pueblos(M), "es");
    expect(R.chacra.cat?.t).toBe("Sin helada");
    expect(R.chacra.alerta).toBeUndefined();
  });
  it("se calcula una vez por Modelo e idioma", () => {
    const M = modeloPlano(-1);
    expect(resumenesDe(M, "es")).toBe(resumenesDe(M, "es"));
    expect(resumenesDe(M, "qu")).not.toBe(resumenesDe(M, "es"));
    expect(resumenesDe(M, "es")).toEqual(calcularResumenes(M, pueblos(M), "es"));
  });
});

describe("binario por versión", () => {
  it("lleva la fecha de generación en la dirección (el service worker lo guarda por versión)", () => {
    const meta = { generado_utc: "2026-12-06T07:00:37Z", binario: { archivo: "pronostico.bin", tipo: "int16le", bloques: [], bytes: 0 } } as Pick<MetaPronostico, "binario" | "generado_utc">;
    expect(urlBinario("datos", meta)).toBe("datos/pronostico.bin?v=2026-12-06T07%3A00%3A37Z");
  });
});
