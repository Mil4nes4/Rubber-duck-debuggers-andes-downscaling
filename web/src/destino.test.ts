import { describe, expect, it } from "vitest";
import { destinoDeHash, leerIdioma, pantallaDe, VISTAS_HASH } from "./destino";
import { VISTAS } from "./estado";

describe("pantalla inicial según el hash y el idioma guardado", () => {
  it("sin hash: idioma la primera vez, paneles si ya eligió idioma", () => {
    expect(destinoDeHash("", null)).toBe("idioma");
    expect(destinoDeHash("#", null)).toBe("idioma");
    expect(destinoDeHash("", "es")).toBe("elegir");
    expect(destinoDeHash("", "qu")).toBe("elegir");
  });

  it("los enlaces directos entran a su vista sin pasar por idioma ni paneles", () => {
    for (const v of VISTAS) {
      expect(destinoDeHash(`#${v}`, null)).toBe(v);
      expect(pantallaDe(destinoDeHash(`#${v}`, null))).toBe("pagina");
    }
    expect(destinoDeHash("#inicio", null)).toBe("inicio");
    expect(pantallaDe("inicio")).toBe("pagina");
  });

  it("los hash propios de la entrada se respetan aunque haya idioma guardado", () => {
    expect(destinoDeHash("#idioma", "es")).toBe("idioma");
    expect(destinoDeHash("#elegir", "es")).toBe("elegir");
    // la primera vez (sin idioma guardado), un enlace a #elegir pasa antes por la pantalla de idioma
    expect(destinoDeHash("#elegir", null)).toBe("idioma");
    expect(pantallaDe("idioma")).toBe("idioma");
    expect(pantallaDe("elegir")).toBe("paneles");
  });

  it("un hash desconocido se trata como si no hubiera hash", () => {
    expect(destinoDeHash("#otra-cosa", null)).toBe("idioma");
    expect(destinoDeHash("#otra-cosa", "qu")).toBe("elegir");
  });

  it("?rapido sin hash va directo a la portada 3D, pero respeta un hash de vista", () => {
    expect(destinoDeHash("", null, true)).toBe("inicio");
    expect(destinoDeHash("#subir", null, true)).toBe("subir");
    expect(destinoDeHash("#elegir", "es", true)).toBe("elegir");
  });

  it("acepta el hash con o sin «#»", () => {
    expect(destinoDeHash("subir", null)).toBe("subir");
  });

  it("solo reconoce es y qu como idioma guardado", () => {
    expect(leerIdioma("es")).toBe("es");
    expect(leerIdioma("qu")).toBe("qu");
    expect(leerIdioma("en")).toBeNull();
    expect(leerIdioma("")).toBeNull();
    expect(leerIdioma(null)).toBeNull();
    expect(leerIdioma(undefined)).toBeNull();
  });

  it("la lista de vistas con hash coincide con la de estado.ts", () => {
    expect([...VISTAS_HASH]).toEqual(VISTAS);
  });
});
