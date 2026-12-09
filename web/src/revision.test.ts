/* Pruebas de lo agregado con la revisión del compañero: hora «Ahora», tema día/noche, leyendas
   por clases y frases nuevas del catálogo. */
import { describe, expect, it } from "vitest";
import { horaMasCercana } from "./datos/consultas";
import { esNocheEnPeru, leerTema, nocheDeTema } from "./estado";
import { t } from "./i18n/textos";
import { BANDAS, claseTemp, gradienteBandas } from "./ui/leyendas";

describe("hora más cercana a ahora", () => {
  const horas = ["2026120812", "2026120813", "2026120814"];
  it("elige la hora del pronóstico más próxima", () => {
    expect(horaMasCercana(horas, Date.UTC(2026, 11, 8, 13, 20))).toBe(1);
    expect(horaMasCercana(horas, Date.UTC(2026, 11, 8, 13, 40))).toBe(2);
  });
  it("fuera del pronóstico, el extremo", () => {
    expect(horaMasCercana(horas, Date.UTC(2026, 11, 1))).toBe(0);
    expect(horaMasCercana(horas, Date.UTC(2027, 0, 1))).toBe(2);
  });
});

describe("tema día y noche", () => {
  it("usa la hora del Perú (UTC−5): de día de 6 a. m. a 6 p. m.", () => {
    expect(esNocheEnPeru(new Date(Date.UTC(2026, 11, 8, 10)))).toBe(true); // 5 a. m. en Lima
    expect(esNocheEnPeru(new Date(Date.UTC(2026, 11, 8, 11)))).toBe(false); // 6 a. m.
    expect(esNocheEnPeru(new Date(Date.UTC(2026, 11, 8, 22, 59)))).toBe(false); // 5:59 p. m.
    expect(esNocheEnPeru(new Date(Date.UTC(2026, 11, 8, 23)))).toBe(true); // 6 p. m.
  });
  it("Día y Noche fijan el aspecto; cualquier otro valor guardado es «Hora actual»", () => {
    expect(nocheDeTema("dia")).toBe(false);
    expect(nocheDeTema("noche")).toBe(true);
    expect(leerTema("noche")).toBe("noche");
    expect(leerTema(null)).toBe("hora");
    expect(leerTema("otra")).toBe("hora");
  });
});

describe("leyendas por clases", () => {
  it("las clases de temperatura usan los cortes de las palabras (−3, 0, 3)", () => {
    expect(claseTemp(-12)).toBe(0);
    expect(claseTemp(-3)).toBe(1);
    expect(claseTemp(-0.5)).toBe(2);
    expect(claseTemp(0)).toBe(2);
    expect(claseTemp(2.9)).toBe(3);
    expect(claseTemp(25)).toBe(BANDAS.temp.colores.length - 1);
    expect(BANDAS.temp.cortes.length).toBe(BANDAS.temp.colores.length - 1);
  });
  it("la barra tiene bordes duros entre colores", () => {
    expect(gradienteBandas(["#000000", "#ffffff"])).toBe("linear-gradient(90deg,#000000 0.00% 50.00%,#ffffff 50.00% 100.00%)");
  });
});

describe("frases nuevas", () => {
  it("el sonido se presenta como sonidos de fondo, en español y quechua", () => {
    expect(t("carga.btn.sonido", "es")).toBe("Entrar con sonidos de fondo");
    expect(t("carga.btn.silencio", "es")).toBe("Entrar sin sonidos de fondo");
    expect(t("barra.sonido", "es")).toBe("Sonidos de fondo");
    expect(t("carga.btn.sonido", "qu")).toBe("Qipa sonidokunawan yaykuy");
  });
  it("perfil de la ruta sin tramos con hielo", () => {
    expect(t("v.viajar.perfil.sinHielo", "es")).toBe("Sin tramos con hielo a esta hora.");
    expect(t("v.viajar.perfil.notaSin", "es", { orden: "Carhuaz → Chacas" })).toBe("Carhuaz → Chacas. La temperatura se corrige a la altura de la vía.");
  });
  it("zona analizada de los distritos", () => {
    expect(t("v.distrito.zona", "es")).toContain("zona agrícola del distrito");
    expect(t("v.distrito.verTodos", "es", { n: 56 })).toBe("Ver los 56 distritos");
    expect(t("v.limites.fuente", "es")).toContain("ODC-By 1.0");
  });
});
