import { describe, expect, it } from "vitest";
import { dentroDeZona, distanciaKm, filtrarLugares, lugarMasCercano, normalizar, zonaDe } from "./buscar";
import { LUGARES } from "./lugares";

describe("búsqueda por nombre", () => {
  it("normaliza tildes, mayúsculas y signos", () => {
    expect(normalizar("  Cátac ")).toBe("catac");
    expect(normalizar("CHIQUIÁN")).toBe("chiquian");
    expect(normalizar("Alpamayo (cumbre)")).toBe("alpamayo cumbre");
  });
  it("filtra sin distinguir tildes y pone primero lo que empieza igual", () => {
    const nombres = ["Huaraz", "Huari", "Carhuaz", "Cátac", "Chavín de Huántar"];
    expect(filtrarLugares(nombres, "catac")).toEqual(["Cátac"]);
    expect(filtrarLugares(nombres, "HUA")).toEqual(["Huaraz", "Huari", "Chavín de Huántar", "Carhuaz"]);
    expect(filtrarLugares(nombres, "xyz")).toEqual([]);
    expect(filtrarLugares(nombres, "")).toEqual(nombres);
  });
});

describe("lugar más cercano", () => {
  const zona = { latMin: -10.2, latMax: -8.8, lonMin: -77.9, lonMax: -77.1 };
  it("calcula distancias razonables", () => {
    // Huaraz–Carhuaz: unos 29 km en línea recta
    const km = distanciaKm(-9.533333, -77.533333, -9.281389, -77.646389);
    expect(km).toBeGreaterThan(27);
    expect(km).toBeLessThan(31);
    expect(distanciaKm(-9, -77, -9, -77)).toBe(0);
  });
  it("elige el lugar más cercano dentro de la zona", () => {
    const r = lugarMasCercano(LUGARES, -9.53, -77.53, zona);
    expect(r?.L.n).toBe("Huaraz");
    expect(r!.km).toBeLessThan(1);
  });
  it("devuelve null fuera de la zona (por ejemplo, Lima)", () => {
    expect(lugarMasCercano(LUGARES, -12.05, -77.04, zona)).toBeNull();
    expect(dentroDeZona(zona, -12.05, -77.04)).toBe(false);
  });
  it("arma la zona desde la grilla", () => {
    expect(zonaDe([-10, -9, -8.9], [-77.2, -77.8])).toEqual({ latMin: -10, latMax: -8.9, lonMin: -77.8, lonMax: -77.2 });
  });
});

describe("búsqueda por cómo suena", () => {
  const L = ["Huaraz", "Yungay", "Carhuaz", "Cátac", "Recuay", "Chacas"];
  it("encuentra con errores comunes de escritura", () => {
    expect(filtrarLugares(L, "huaras")).toEqual(["Huaraz"]);
    expect(filtrarLugares(L, "llungai")).toEqual(["Yungay"]);
    expect(filtrarLugares(L, "katak")).toEqual(["Cátac"]);
  });
  it("si hay coincidencia exacta no agrega parecidos", () => {
    expect(filtrarLugares(L, "hua")).toEqual(["Huaraz", "Carhuaz"]);
  });
});
