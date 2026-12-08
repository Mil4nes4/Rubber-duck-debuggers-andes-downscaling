import { describe, expect, it } from "vitest";
import { filtrarGlosario, GLOSARIO, habladoTermino } from "./glosario";
import { PREGUNTAS } from "./preguntas";

const SIMBOLOS = /[0-9°→⟲◎▶%−]|km\/h|\b[ap]\. m\./;
const nombres = (q: string) => filtrarGlosario(GLOSARIO, q).map((t) => t.id);

describe("glosario", () => {
  it("con la búsqueda vacía muestra todo", () => {
    expect(filtrarGlosario(GLOSARIO, "").length).toBe(GLOSARIO.length);
    expect(filtrarGlosario(GLOSARIO, "   ").length).toBe(GLOSARIO.length);
  });
  it("busca sin tildes ni mayúsculas", () => {
    expect(nombres("sensacion termica")[0]).toBe("sensacion");
    expect(nombres("SENSACIÓN")[0]).toBe("sensacion");
    expect(nombres("minima")[0]).toBe("minima");
    expect(nombres("satelital")[0]).toBe("vista-mapa");
  });
  it("encuentra por otros nombres y pone primero los que coinciden en el nombre", () => {
    expect(nombres("escarcha")[0]).toBe("helada-blanca");
    const h = nombres("helada");
    expect(h.slice(0, 3)).toEqual(["helada", "helada-fuerte", "helada-blanca"]);
    expect(h).toContain("humedad"); // la menciona en la explicación, va después
    expect(h.indexOf("humedad")).toBeGreaterThan(h.indexOf("helada-negra"));
  });
  it("sin coincidencias devuelve una lista vacía", () => {
    expect(nombres("xyzzy")).toEqual([]);
  });
  it("ids únicos y textos completos", () => {
    expect(new Set(GLOSARIO.map((t) => t.id)).size).toBe(GLOSARIO.length);
    for (const t of GLOSARIO) expect(t.explicacion.length, t.id).toBeGreaterThan(20);
  });
  it("lo que lee la voz no tiene cifras ni símbolos", () => {
    for (const t of GLOSARIO) expect(habladoTermino(t), t.id).not.toMatch(SIMBOLOS);
  });
});

describe("preguntas frecuentes", () => {
  it("ids únicos y cada respuesta con texto", () => {
    expect(new Set(PREGUNTAS.map((p) => p.id)).size).toBe(PREGUNTAS.length);
    for (const p of PREGUNTAS) expect(p.respuesta.length, p.id).toBeGreaterThan(0);
  });
  it("lo que lee la voz no tiene cifras ni símbolos", () => {
    for (const p of PREGUNTAS) expect(p.hablado ?? [p.pregunta, ...p.respuesta].join(" "), p.id).not.toMatch(SIMBOLOS);
  });
  it("responde lo que la página no hace: lluvia y SENAMHI", () => {
    const texto = (id: string) => PREGUNTAS.find((p) => p.id === id)!.respuesta.join(" ");
    expect(texto("lluvia")).toMatch(/^No\./);
    expect(texto("senamhi")).toMatch(/^No\./);
  });
});
