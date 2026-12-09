/* Pruebas de lo agregado con la revisión del compañero: hora «Ahora», leyendas
   por clases y frases nuevas del catálogo. */
import { describe, expect, it } from "vitest";
import { horaMasCercana } from "./datos/consultas";
import { ahoraEnRango, desfaseDias, nocheConFecha } from "./datos/modelo";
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
    expect(t("barra.sonido", "es")).toBe("Sonidos de fondo");
    // se entra sin sonido; el aviso de la pantalla de idioma remite al botón de la barra
    expect(t("v.ent.sonidoDespues", "es")).toContain("botón de sonido de la barra");
  });
  it("perfil de la ruta sin tramos con hielo", () => {
    expect(t("v.viajar.perfil.sinHielo", "es")).toBe("Sin tramos con hielo a esta hora.");
    expect(t("v.viajar.perfil.notaSin", "es", { orden: "Carhuaz → Chacas" })).toBe("Carhuaz → Chacas. La temperatura se corrige a la altura de la vía.");
  });
  it("zona analizada de los distritos", () => {
    expect(t("v.distrito.zona", "es")).toContain("Zona agrícola estimada: celdas por debajo de 4 300 m dentro del distrito");
    expect(t("v.distrito.verTodos", "es", { n: 56 })).toBe("Ver los 56 distritos");
    expect(t("v.limites.fuente", "es")).toContain("ODC-By 1.0");
  });
});

describe("pronóstico de otro día (arreglos 08/12)", () => {
  // horas UTC del 6 de diciembre de 2026, 1 a. m. de Perú en adelante
  const horas = Array.from({ length: 48 }, (_, i) => { const d = new Date(Date.UTC(2026, 11, 6, 6 + i)); return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`; });
  it("desfase en días y hora actual dentro o fuera del pronóstico", () => {
    expect(desfaseDias(horas, Date.UTC(2026, 11, 6, 15))).toBe(0);
    expect(desfaseDias(horas, Date.UTC(2026, 11, 8, 15))).toBe(2);
    expect(ahoraEnRango(horas, Date.UTC(2026, 11, 7, 3))).toBe(true);
    expect(ahoraEnRango(horas, Date.UTC(2026, 11, 9, 3))).toBe(false);
  });
  it("las noches de un pronóstico viejo se nombran con su fecha", () => {
    const n = nocheConFecha(horas, -1);
    expect(n.es.etiqueta).toBe("La noche del 5 al 6 de diciembre");
    expect(n.es.corta).toBe("5–6 dic.");
    expect(n.qu.corta).toBe("5–6/12");
  });
});
