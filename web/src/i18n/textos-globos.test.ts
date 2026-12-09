import { describe, expect, it } from "vitest";
import { marcadores, PARTES, t, type Entrada } from "./textos";
import { TEXTOS_GLOBOS } from "./textos-globos";

describe("textos de los globos del mapa", () => {
  const E = TEXTOS_GLOBOS as Record<string, Entrada>;
  it("están registrados en el catálogo", () => {
    expect(PARTES.TEXTOS_GLOBOS).toBe(TEXTOS_GLOBOS);
    expect(t("glb.dis.ficha", "es")).toBe("Ver ficha completa");
  });
  it("son traducción nueva sin revisar, con los mismos marcadores", () => {
    for (const [k, e] of Object.entries(E)) {
      expect(e.fuente, k).toBe("traducción nueva, sin revisar");
      expect(marcadores(e.qu), k).toEqual(marcadores(e.es));
    }
  });
  it("el quechua no trae palabras españolas típicas ni voseo en el español", () => {
    const ESP = /(^|[\s(¿¡«"·:,;])(el|la|los|las|del|que|para|con|por|una|es|se|su|sus|pero|también|está|hay|cuando|donde|muy|no|en|al)(?=[\s,.;:!?)»"]|$)/i;
    const VOS = /\b(vos|tenés|mirá|tocá|podés|querés)\b/i;
    for (const [k, e] of Object.entries(E)) {
      expect(e.qu.replace(/\{\w+\}/g, ""), k).not.toMatch(ESP);
      expect(e.es, k).not.toMatch(VOS);
    }
  });
  it("frases con sus datos", () => {
    expect(t("glb.fria.dif.pueblo", "es", { dif: 3 })).toBe("3 °C más frío que su pueblo");
    expect(t("glb.dis.pct", "qu", { pct: 40 })).toBe("Chakrankunapa 40 %-nin qasawan");
  });
});
