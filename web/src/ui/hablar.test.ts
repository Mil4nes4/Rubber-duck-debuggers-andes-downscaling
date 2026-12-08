import { describe, expect, it } from "vitest";
import { cuandoHablado, gradosHablados, horaHablada, kmhHablados, limpiarParaVoz, metrosHablados, numeroEnPalabras, porcientoHablado } from "./hablar";
import { fechaHoraPeru, horaMinAPde, las } from "./texto";

describe("números en palabras", () => {
  it("dice los números como se hablan", () => {
    expect(numeroEnPalabras(0)).toBe("cero");
    expect(numeroEnPalabras(16)).toBe("dieciséis");
    expect(numeroEnPalabras(21)).toBe("veintiuno");
    expect(numeroEnPalabras(21, true)).toBe("veintiún");
    expect(numeroEnPalabras(43)).toBe("cuarenta y tres");
    expect(numeroEnPalabras(100)).toBe("cien");
    expect(numeroEnPalabras(101)).toBe("ciento uno");
    expect(numeroEnPalabras(1000)).toBe("mil");
    expect(numeroEnPalabras(4735)).toBe("cuatro mil setecientos treinta y cinco");
    expect(numeroEnPalabras(6768)).toBe("seis mil setecientos sesenta y ocho");
    expect(numeroEnPalabras(21000)).toBe("veintiún mil");
    expect(numeroEnPalabras(-3)).toBe("menos tres");
  });
  it("grados, viento, metros y porcentaje sin símbolos", () => {
    expect(gradosHablados(-3.2)).toBe("menos tres grados");
    expect(gradosHablados(-0.4)).toBe("cero grados");
    expect(gradosHablados(1)).toBe("un grado");
    expect(gradosHablados(-1.2)).toBe("menos un grado");
    expect(gradosHablados(21)).toBe("veintiún grados");
    expect(kmhHablados(43.4)).toBe("cuarenta y tres kilómetros por hora");
    expect(metrosHablados(4735)).toBe("cuatro mil setecientos treinta y cinco metros");
    expect(porcientoHablado(80.4)).toBe("ochenta por ciento");
  });
});

describe("horas habladas", () => {
  it("usa la parte del día", () => {
    expect(horaHablada(3)).toBe("las tres de la madrugada");
    expect(horaHablada(5)).toBe("las cinco de la mañana");
    expect(horaHablada(6)).toBe("las seis de la mañana");
    expect(horaHablada(13)).toBe("la una de la tarde");
    expect(horaHablada(12)).toBe("las doce del mediodía");
    expect(horaHablada(0)).toBe("las doce de la noche");
    expect(horaHablada(21)).toBe("las nueve de la noche");
  });
  it("dice el día", () => {
    expect(cuandoHablado(0, 9, 8)).toBe("hoy a las nueve de la mañana");
    expect(cuandoHablado(1, 14, 8)).toBe("mañana a las dos de la tarde");
    expect(cuandoHablado(1, 4, 20)).toBe("esta madrugada, a las cuatro");
  });
  it("quita flechas y puntos medios", () => {
    expect(limpiarParaVoz("Shilla → Túnel · 4 735 m")).toBe("Shilla a Túnel. 4 735 m");
  });
});

describe("horas escritas", () => {
  it("formato a. m./p. m. con minutos y artículo", () => {
    expect(horaMinAPde(14, 30)).toBe("2:30 p. m.");
    expect(horaMinAPde(0, 5)).toBe("12:05 a. m.");
    expect(horaMinAPde(9, 0)).toBe("9 a. m.");
    expect(las(13)).toBe("la");
    expect(las(5)).toBe("las");
  });
  it("fecha y hora de Perú", () => {
    expect(fechaHoraPeru("2026-12-08T19:30:00Z")).toBe("8 dic., 2:30 p. m.");
    expect(fechaHoraPeru("2026-12-08T03:00:00Z", true)).toBe("7 de diciembre de 2026, 10 p. m.");
  });
});
