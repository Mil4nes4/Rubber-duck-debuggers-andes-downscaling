import { describe, expect, it } from "vitest";
import { riesgoCultivo } from "./cultivos";

describe("riesgo de helada por cultivo", () => {
  it("incluye la igualdad y usa la mínima sin redondear", () => {
    expect(riesgoCultivo(-1, "papa", "floracion")).toMatchObject({ umbral: -1, riesgo: true });
    expect(riesgoCultivo(-0.99, "papa", "floracion").riesgo).toBe(false);
  });

  it("usa el umbral más sensible si se desconoce la etapa", () => {
    expect(riesgoCultivo(-1.5, "papa")).toMatchObject({ umbral: -1, riesgo: true });
    expect(riesgoCultivo(-1.5, "papa", "germinacion")).toMatchObject({ umbral: -2, riesgo: false });
    expect(riesgoCultivo(1.5, "maiz")).toMatchObject({ umbral: 2, riesgo: true });
  });

  it("informa cuando falta la mínima o un umbral respaldado", () => {
    expect(riesgoCultivo(NaN, "papa").riesgo).toBeNull();
    expect(riesgoCultivo(-5, "olluco").riesgo).toBeNull();
    expect(riesgoCultivo(-5, "haba", "floracion").riesgo).toBeNull();
    expect(riesgoCultivo(-5, "trigo", "madurez").riesgo).toBeNull();
  });
});
