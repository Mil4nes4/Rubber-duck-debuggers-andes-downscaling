import { describe, expect, it } from "vitest";
import { anclaAl, anclaAlTocar, anclaMasCercana, anclaPaso, type Posiciones } from "./hojaAnclas";

// celular de ejemplo: alta 60 px, media 500 px, baja 700 px (y del borde de arriba)
const POS: Posiciones = { alta: 60, media: 500, baja: 700 };

describe("hoja del panel: anclajes", () => {
  it("el anclaje más cercano sin velocidad", () => {
    expect(anclaMasCercana(100, POS)).toBe("alta");
    expect(anclaMasCercana(540, POS)).toBe("media");
    expect(anclaMasCercana(690, POS)).toBe("baja");
    expect(anclaAl(590, 0, POS)).toBe("media");
    expect(anclaAl(610, 0.1, POS)).toBe("baja");
  });

  it("un movimiento rápido hacia arriba pasa al siguiente punto de arriba", () => {
    // venía de media (cerca de 500) y sube rápido: alta, aunque esté más cerca de media
    expect(anclaAl(480, -1, POS)).toBe("alta");
    // justo debajo de media, subiendo rápido: el punto siguiente arriba es media
    expect(anclaAl(520, -1, POS)).toBe("media");
    // ya en alta: no sale del extremo
    expect(anclaAl(70, -2, POS)).toBe("alta");
  });

  it("un movimiento rápido hacia abajo pasa al siguiente punto de abajo", () => {
    // justo encima de media, bajando rápido: media (el siguiente punto más allá de y)
    expect(anclaAl(480, 1, POS)).toBe("media");
    // justo debajo de media, bajando rápido: baja
    expect(anclaAl(520, 1, POS)).toBe("baja");
    // ya en baja: se queda
    expect(anclaAl(695, 2, POS)).toBe("baja");
  });

  it("el paso por teclado y el toque recorren los puntos sin salirse", () => {
    expect(anclaPaso("baja", -1)).toBe("media");
    expect(anclaPaso("alta", -1)).toBe("alta");
    expect(anclaPaso("media", 1)).toBe("baja");
    expect(anclaPaso("baja", 1)).toBe("baja");
    expect(anclaAlTocar("baja")).toBe("media");
    expect(anclaAlTocar("media")).toBe("alta");
    expect(anclaAlTocar("alta")).toBe("baja");
  });
});
