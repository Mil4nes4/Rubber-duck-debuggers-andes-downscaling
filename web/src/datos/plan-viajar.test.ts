import { describe, expect, it } from "vitest";
import grilla from "../../public/terreno/celdas.json";
import { explicarTramo, mejorPlan, opcionesRegreso, planRegreso, planViaje, posicionVehiculo, rutaCubierta, salidasPorHora, tramosConHielo } from "./plan-viajar";
import { RUTAS } from "./rutas";

const M = { ...grilla, F: grilla.filas, C: grilla.cols };
const ruta = rutaCubierta(RUTAS[0], M)!;

describe("cobertura de rutas y planificación", () => {
  it("conserva seis rutas, recorta hacia Casma y mantiene los puntos dentro de la grilla", () => {
    const rutas = RUTAS.map((def) => rutaCubierta(def, M)!);
    expect(rutas.filter((r) => r.parcial).map((r) => r.id)).toEqual(["casma"]);
    for (const r of rutas) {
      expect(r.alto.nombre).toBeTruthy();
      for (const p of r.aristas.flatMap((a) => [a.a, a.b])) {
        expect(p.f).toBeGreaterThanOrEqual(0);
        expect(p.f).toBeLessThanOrEqual(M.F - 1);
        expect(p.c).toBeGreaterThanOrEqual(0);
        expect(p.c).toBeLessThanOrEqual(M.C - 1);
      }
    }
    expect(rutas[4].aristas.at(-1)?.b.c).toBeCloseTo(0);
    expect(rutas[4].km).toBeGreaterThan(100);
  });

  it("estima el paso por el túnel según la velocidad del tramo en cada sentido", () => {
    const frio = () => ({ T: -2, RH: 85 });
    const ida = planViaje(ruta, 6, "ida", frio), vuelta = planViaje(ruta, 6, "vuelta", frio);
    expect(ida.alto).toBeCloseTo(6 + 10 / 50 + 39 / 20);
    expect(vuelta.alto).toBeCloseTo(6 + 28 / 20);
    expect(ida.llegada).toBeCloseTo(6 + 10 / 50 + 67 / 20);
    expect(vuelta.llegada).toBeCloseTo(ida.llegada);
    expect(posicionVehiculo(ida, ida.alto - ida.salida).z).toBeCloseTo(4735);
    expect(vuelta.tramos.map((p) => p.grupo)).toEqual([2, 1, 0]);
  });

  it("usa la hora de paso, conserva la regla aplicada y cuenta tramos distintos", () => {
    const muestra = (p: { z: number }, h: number) => ({ T: p.z > 4500 && h < 9 ? -2 : 4, RH: 85 });
    const salidas = salidasPorHora(ruta, 48, "ida", muestra);
    expect(salidas).toHaveLength(48);
    expect(salidas[6].riesgo).toBe("alto");
    expect(salidas[9].riesgo).toBe("bajo");
    const explicacion = explicarTramo(salidas[6].tramos[1]);
    expect(explicacion).toMatchObject({ clave: "alto", T: -2, RH: 85 });
    expect(explicacion!.hora).toBeGreaterThan(6);
    expect(tramosConHielo(salidas)).toBe(2);
    expect(mejorPlan(salidas, 6)?.salida).toBe(8);
  });

  it("no recomienda llegadas fuera del pronóstico y conserva el riesgo alto conocido", () => {
    const salidas = salidasPorHora(ruta, 48, "ida", (_, h) => h > 47 ? null : { T: 5, RH: 90 });
    expect(salidas[47]).toMatchObject({ riesgo: "sinDatos", incompleto: true });
    expect(mejorPlan(salidas, 46)).toBeUndefined();
    const helado = planViaje(ruta, 47, "ida", (_, h) => h > 47 ? null : { T: -3, RH: 85 });
    expect(helado).toMatchObject({ riesgo: "alto", incompleto: true });
  });

  it("ofrece el regreso después de la llegada en el mismo día y compara los riesgos", () => {
    const ida = planViaje(ruta, 6, "ida", () => ({ T: 5, RH: 85 }));
    const opciones = opcionesRegreso(ida, 48, 4);
    expect(opciones[0]).toBe(10);
    expect(opciones.at(-1)).toBe(19);
    const vuelta = planViaje(ruta, 12, "vuelta", () => ({ T: 0, RH: 85 }));
    expect(planRegreso(ida, vuelta).masRiesgoso).toBe(true);
    expect(opcionesRegreso({ ...ida, llegada: 20 }, 48, 4)).toEqual([]);
  });
});
