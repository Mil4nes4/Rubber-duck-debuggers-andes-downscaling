import { describe, expect, it } from "vitest";
import { colocarGlobo, colocarHoja, esHoja, type Zona } from "./globoPosicion";

const Z: Zona = { x0: 580, y0: 70, x1: 1400, y1: 880 };

describe("colocarGlobo", () => {
  it("va arriba del punto, centrado, con la flecha en el centro", () => {
    const c = colocarGlobo(1000, 500, 260, 150, Z);
    expect(c.lado).toBe("arriba");
    expect(c.x).toBe(870);
    expect(c.y).toBe(500 - 14 - 150);
    expect(c.flechaX).toBe(130);
    expect(c.flecha).toBe(true);
    expect(c.dentro).toBe(true);
  });

  it("si no cabe arriba, va abajo", () => {
    const c = colocarGlobo(1000, 120, 260, 150, Z);
    expect(c.lado).toBe("abajo");
    expect(c.y).toBe(134);
    expect(c.flecha).toBe(true);
  });

  it("sin espacio arriba ni abajo, el lado con más espacio, recortado a la zona", () => {
    const z: Zona = { x0: 0, y0: 0, x1: 800, y1: 200 };
    const c = colocarGlobo(400, 150, 260, 190, z);
    expect(c.lado).toBe("arriba");
    expect(c.y).toBeGreaterThanOrEqual(0);
    expect(c.y + 190).toBeLessThanOrEqual(200);
    expect(c.flecha).toBe(false); // la tarjeta tapa el punto: no se dibuja la flecha
  });

  it("abajo apunta al pie del pin (ayAbajo) para no tapar su etiqueta", () => {
    const c = colocarGlobo(1000, 150, 260, 150, Z, 14, 18, 260);
    expect(c.lado).toBe("abajo");
    expect(c.y).toBe(274);
    expect(c.flecha).toBe(true);
  });

  it("cerca del borde derecho se corre y la flecha sigue apuntando al punto", () => {
    const c = colocarGlobo(1380, 500, 260, 150, Z);
    expect(c.x).toBe(1400 - 260);
    expect(c.x + c.flechaX).toBeCloseTo(1380);
    expect(c.flecha).toBe(true);
  });

  it("no tapa el panel: si el punto queda detrás del panel, la tarjeta queda en la zona libre y sin flecha", () => {
    const c = colocarGlobo(300, 500, 260, 150, Z);
    expect(c.x).toBe(580);
    expect(c.dentro).toBe(false);
    expect(c.flecha).toBe(false);
  });

  it("zona más angosta que la tarjeta: al borde izquierdo de la zona", () => {
    const c = colocarGlobo(100, 500, 260, 150, { x0: 10, y0: 0, x1: 200, y1: 900 });
    expect(c.x).toBe(10);
  });
});

describe("colocarHoja", () => {
  it("se apoya encima del panel sin taparlo", () => {
    const h = colocarHoja(844, 400, 64);
    expect(844 - h.bottom).toBeLessThanOrEqual(400 - 8 + 0.01);
    expect(h.maxAlto).toBe(844 - h.bottom - 64 - 8);
  });
  it("sin panel, al pie de la pantalla", () => {
    expect(colocarHoja(844, null, 64).bottom).toBe(20);
  });
  it("alto mínimo aunque el panel suba mucho", () => {
    expect(colocarHoja(500, 100, 64).maxAlto).toBe(96);
  });
  it("modo hoja en pantallas angostas", () => {
    expect(esHoja(390)).toBe(true);
    expect(esHoja(1280)).toBe(false);
  });
});
