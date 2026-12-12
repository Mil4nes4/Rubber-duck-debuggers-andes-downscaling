// @ts-ignore: las pruebas corren en Node (sin @types/node en el proyecto)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodificar, type PronosticoCrudo } from "./cargar";
import { aplicarEscenario, escenarioDeUrl } from "./escenario";
import type { Celdas, MetaPronostico } from "./formato";
import { Modelo, type DistritoCeldas } from "./modelo";
import { calcChacra, riesgoPorHora, selloPronostico, ventana } from "./consultas";

function leer(): { p: PronosticoCrudo; c: Celdas; d: DistritoCeldas[] } {
  const meta = JSON.parse(readFileSync("public/datos/pronostico.json", "utf8")) as MetaPronostico;
  const b = readFileSync(`public/datos/${meta.binario.archivo}`);
  const p = { meta, ...decodificar(meta, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), origen: "datos" };
  const c = JSON.parse(readFileSync("public/terreno/celdas.json", "utf8")) as Celdas;
  const d = (JSON.parse(readFileSync("public/terreno/distritos_celdas.json", "utf8")) as { distritos: DistritoCeldas[] }).distritos;
  return { p, c, d };
}

describe("escenario de demostración", () => {
  it("solo se activa con ?escenario=helada", () => {
    expect(escenarioDeUrl("")).toBeNull();
    expect(escenarioDeUrl("?x=1")).toBeNull();
    expect(escenarioDeUrl("?escenario=helada")).toBe("helada");
  });

  it("marca los datos como simulados, no toca el original y produce helada esta noche", () => {
    const { p, c, d } = leer();
    const t0 = p.fino[0].T[0];
    const e = aplicarEscenario(p, c.dem);
    expect(p.fino[0].T[0]).toBe(t0);
    expect(e.meta.escenario).toBe("helada");
    expect(e.meta.ejemplo).toBe(true);
    const M = new Modelo(e, c);
    M.ponerDistritos(d);
    for (const pueblo of ["Yungay", "Carhuaz", "Recuay"]) expect(calcChacra(M, pueblo, 0).m.T).toBeLessThan(0);
    const cuenta = { Alta: 0, Media: 0, Baja: 0 };
    M.sectores(0).forEach((s) => cuenta[s.prioridad]++);
    expect(cuenta.Alta).toBeGreaterThan(0);
    expect(cuenta.Media).toBeGreaterThan(0);
    expect(riesgoPorHora(M).some((x) => x.local >= 2 && x.local <= 6 && x.nivel === 2)).toBe(true);
    expect(ventana(M, "Laguna 69").mejor).not.toBeNull();
    expect(selloPronostico(M)).toContain("demostración");
  });
});
