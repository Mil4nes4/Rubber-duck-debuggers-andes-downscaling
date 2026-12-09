import { describe, expect, it } from "vitest";
import { decidir, equipoDebil } from "./sin3d";

describe("modo sin 3D", () => {
  it("reconoce equipos y conexiones limitados", () => {
    expect(equipoDebil({ hardwareConcurrency: 8, deviceMemory: 8, connection: { effectiveType: "4g" } })).toBe(false);
    expect(equipoDebil({ hardwareConcurrency: 2 })).toBe(true);
    expect(equipoDebil({ hardwareConcurrency: 8, deviceMemory: 2 })).toBe(true);
    expect(equipoDebil({ connection: { saveData: true } })).toBe(true);
    expect(equipoDebil({ hardwareConcurrency: 12, deviceMemory: 16, connection: { effectiveType: "3g" } })).toBe(false);
    expect(equipoDebil({ hardwareConcurrency: 4, deviceMemory: 8, connection: { effectiveType: "3g" } })).toBe(true);
    expect(equipoDebil({ connection: { effectiveType: "slow-2g" } })).toBe(true);
    expect(equipoDebil(undefined)).toBe(false);
  });
  it("?sin3d manda sobre la preferencia y el equipo", () => {
    expect(decidir("?sin3d", "no", { hardwareConcurrency: 8 })).toEqual({ sin3d: true, motivo: "url" });
    expect(decidir("?sin3d=0", "si", { hardwareConcurrency: 1 })).toEqual({ sin3d: false, motivo: null });
  });
  it("la elección guardada manda sobre la detección", () => {
    expect(decidir("", "si", { hardwareConcurrency: 8 })).toEqual({ sin3d: true, motivo: "manual" });
    expect(decidir("", "no", { hardwareConcurrency: 1 })).toEqual({ sin3d: false, motivo: null });
    expect(decidir("", null, { hardwareConcurrency: 1 })).toEqual({ sin3d: true, motivo: "debil" });
    expect(decidir("", null, { hardwareConcurrency: 8 })).toEqual({ sin3d: false, motivo: null });
  });
});
