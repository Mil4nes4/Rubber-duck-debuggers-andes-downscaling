import { describe, expect, it } from "vitest";
import {
  categoriaCultivo, categoriasCeldas, codigoCelda, CODIGO_CAT, ELECCION_INICIAL, leerEleccionGuardada, MARGEN_CERCA, umbralEnMapa, umbralMapa,
} from "./cultivosMapa";

describe("cultivos sobre el mapa: categoría por celda", () => {
  it("riesgo al llegar al umbral o bajar de él (igualdad incluida)", () => {
    expect(categoriaCultivo(-1, -1)).toBe("riesgo");
    expect(categoriaCultivo(-3.2, -1)).toBe("riesgo");
  });

  it("cerca dentro de 2 °C sobre el umbral; sin riesgo más arriba", () => {
    expect(MARGEN_CERCA).toBe(2);
    expect(categoriaCultivo(-0.99, -1)).toBe("cerca");
    expect(categoriaCultivo(1, -1)).toBe("cerca");
    expect(categoriaCultivo(1.01, -1)).toBe("sin");
    expect(categoriaCultivo(3.5, 2)).toBe("cerca");
    expect(categoriaCultivo(4.5, 2)).toBe("sin");
  });

  it("sin umbral o sin mínima no hay categoría", () => {
    expect(categoriaCultivo(-5, undefined)).toBeNull();
    expect(categoriaCultivo(NaN, -1)).toBeNull();
  });

  it("fuera de la zona agrícola (dem ≥ 4 300 m) la celda queda sin color", () => {
    expect(codigoCelda(-10, false, -1)).toBe(CODIGO_CAT.fuera);
    expect(codigoCelda(-10, true, -1)).toBe(CODIGO_CAT.riesgo);
    expect(codigoCelda(0, true, -1)).toBe(CODIGO_CAT.cerca);
    expect(codigoCelda(5, true, -1)).toBe(CODIGO_CAT.sin);
    expect(codigoCelda(NaN, true, -1)).toBe(CODIGO_CAT.fuera);
  });

  it("codifica todas las celdas en el orden de la noche", () => {
    const T = new Float32Array([-2, 0, 4, -9]), agricola = new Uint8Array([1, 1, 1, 0]);
    expect(Array.from(categoriasCeldas(T, agricola, -1))).toEqual([3, 2, 1, 0]);
  });
});

describe("umbral que usa el mapa", () => {
  it("con «Cualquier etapa» el más sensible; con etapa, el de la etapa (de datos/cultivos.ts)", () => {
    expect(umbralMapa("papa")).toBe(-1);
    expect(umbralMapa("papa", "germinacion")).toBe(-2);
    expect(umbralMapa("maiz")).toBe(2);
    expect(umbralMapa("haba")).toBe(-3.9);
    expect(umbralMapa("tarwi")).toBe(-6);
  });

  it("olluco, oca y madurez no tienen umbral verificado (mapa normal)", () => {
    expect(umbralMapa("olluco")).toBeUndefined();
    expect(umbralMapa("oca")).toBeUndefined();
    expect(umbralMapa("trigo", "madurez")).toBeUndefined();
    expect(umbralMapa("haba", "floracion")).toBeUndefined();
  });

  it("«Ninguno» deja el mapa normal", () => {
    expect(umbralEnMapa({ cultivo: "papa", etapa: "desconocida", mapa: false })).toBeUndefined();
    expect(umbralEnMapa({ cultivo: "papa", etapa: "desconocida", mapa: true })).toBe(-1);
  });
});

describe("elección guardada", () => {
  it("lee la elección y conserva la etapa válida", () => {
    expect(leerEleccionGuardada('{"cultivo":"quinua","etapa":"floracion","mapa":true}')).toEqual({ cultivo: "quinua", etapa: "floracion", mapa: true });
  });

  it("los datos de antes (sin «mapa») no encienden el mapa", () => {
    expect(leerEleccionGuardada('{"cultivo":"papa","etapa":"tuberculos"}')).toEqual({ cultivo: "papa", etapa: "tuberculos", mapa: false });
  });

  it("dato inválido o etapa de otro cultivo vuelve a valores seguros", () => {
    expect(leerEleccionGuardada("no es json")).toEqual(ELECCION_INICIAL);
    expect(leerEleccionGuardada(null)).toEqual(ELECCION_INICIAL);
    expect(leerEleccionGuardada('{"cultivo":"yuca"}')).toEqual(ELECCION_INICIAL);
    expect(leerEleccionGuardada('{"cultivo":"maiz","etapa":"tuberculos","mapa":true}')).toEqual({ cultivo: "maiz", etapa: "desconocida", mapa: true });
  });
});
