import { describe, expect, it } from "vitest";
import type { PronosticoCrudo } from "./cargar";
import {
  MARCHA_DESTINO, distritosConHeladaGfs, fechaCasoPasado, horaSalidaDestino, selloPronostico,
  casoCuadro, casoDistrito, comparacionGfs, comunicadoDistrito, fechaLargaDeUtc, fraseHielo, horaInicialSubir, isoceroCelda, masFrios, modeloProvisional,
  nochesConFecha, periodoPronostico, sinHeladaEnTodas, textoMasFrios, textosNoHiela, ventana,
} from "./consultas";
import type { Campo, MetaPronostico } from "./formato";
import { fechaNoche, Modelo, type DistritoCeldas, type Sector } from "./modelo";

const sector = (n: string, tmin: number, helada = 0, celdas = 25): Sector => {
  const pct = helada / celdas;
  return { n, f: 0, c: 0, alt: 3000, celdas, helada, pct, tmin, prioridad: pct >= 0.7 && tmin <= -3.5 ? "Alta" : pct >= 0.3 || tmin <= -3 ? "Media" : "Baja", area: helada * 9 };
};

/** Modelo mínimo de 2 x 2 celdas con la temperatura `T(h)` en todas las celdas. */
function modeloPlano(desdeUtc: string, n: number, T: (h: number) => number, Tg: (h: number) => number = T, dem = [3000, 3000, 3000, 3000]): Modelo {
  const t0 = Date.UTC(+desdeUtc.slice(0, 4), +desdeUtc.slice(4, 6) - 1, +desdeUtc.slice(6, 8), +desdeUtc.slice(8, 10));
  const horas = Array.from({ length: n }, (_, k) => {
    const d = new Date(t0 + k * 3600e3);
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCHours()).padStart(2, "0")}`;
  });
  const campo = (t: number): Campo => ({ T: new Float32Array(4).fill(t), RH: new Float32Array(4).fill(50), U: new Float32Array(4), V: new Float32Array(4) });
  const grilla = { filas: 2, cols: 2, lats: [-10.3, -8.8], lons: [-78, -77], fila0: "sur" as const };
  const meta = { esquema: 1, horas_utc: horas, grilla, gfs_grilla: { ...grilla, fila0: "norte" as const }, ejemplo: false } as unknown as MetaPronostico;
  const p: PronosticoCrudo = { meta, fino: horas.map((_, h) => campo(T(h))), gfs: horas.map((_, h) => campo(Tg(h))), origen: "prueba" };
  return new Modelo(p, { filas: 2, cols: 2, dem });
}

describe("«no hiela» en Mi chacra", () => {
  const base = { lugar: "Recuay", noche: "Esta noche", hora: "las 5 a. m.", H: 48 };
  it("titular, dato y consejo cuando hace frío pero no hiela", () => {
    const t = textosNoHiela({ ...base, T: 6.94, ningunaNoche: false });
    expect(t.titulo).toBe("Esta noche: no se espera helada en la zona de Recuay");
    expect(t.dato).toBe("La mínima será de 7 °C hacia las 5 a. m.");
    expect(t.consejo).toContain("hondonada o en una ladera fría");
    expect(t.consejo).not.toContain("No hace falta proteger");
    expect(t.resumen).toBeNull();
  });
  it("cerca de 0 °C pide vigilar los almácigos", () => {
    expect(textosNoHiela({ ...base, T: 2.4, ningunaNoche: false }).consejo).toBe("Estará cerca de 0 °C: vigile los almácigos.");
    expect(textosNoHiela({ ...base, T: 2.4, ningunaNoche: false }).titulo).toBe("Esta noche: posible helada en la zona de Recuay");
  });
  it("si no hiela en ninguna noche lo dice con prudencia", () => {
    const t = textosNoHiela({ ...base, T: 5, ningunaNoche: true });
    expect(t.resumen).toBe("Según el pronóstico, en los próximos dos días no se espera helada en Recuay.");
    expect(textosNoHiela({ ...base, T: 5, ningunaNoche: true, H: 24 }).resumen).toContain("las próximas 24 horas");
  });
  it("avisa si la otra noche sí hiela", () => {
    const t = textosNoHiela({ ...base, T: 1, ningunaNoche: false, otra: { noche: "Mañana en la noche", T: -1.26 } });
    expect(t.resumen).toBe("Ojo: mañana en la noche sí se espera helada en Recuay (−1 °C).");
  });
  it("periodo del pronóstico", () => {
    expect(periodoPronostico(48)).toBe("los próximos dos días");
    expect(periodoPronostico(30)).toBe("las próximas 30 horas");
  });
});

describe("pronóstico mundial (27 km) frente al afinado (3 km)", () => {
  it("el afinado cambia la decisión: GFS −1 °C hiela, 3 km +2 °C no", () => {
    const M = modeloPlano("2026120817", 48, (h) => (h === 12 ? 2 : 6), (h) => (h === 12 ? -1.2 : 5));
    const k = comparacionGfs(M, M.lugares[0], 0);
    expect(k.gfs).toBeCloseTo(-1.2);
    expect(k.fino).toBeCloseTo(2);
    expect(k.hielaGfs).toBe(true);
    expect(k.hielaFino).toBe(false);
    expect(k.cambia).toBe(true);
    expect(k.dif).toBe(3); // 2 − (−1), con las cifras redondeadas que se muestran
  });
  it("ambos coinciden y la mínima se toma en la misma noche", () => {
    const M = modeloPlano("2026120817", 48, (h) => (h === 12 ? -3 : 4), (h) => (h === 12 ? -0.4 : h === 40 ? -9 : 4));
    const k = comparacionGfs(M, M.lugares[0], 0);
    expect(k.gfs).toBeCloseTo(-0.4); // el −9 de la segunda noche no cuenta
    expect(k.cambia).toBe(false);
    expect(k.dif).toBe(-3);
  });
  it("altura media del cuadro de 27 km", () => {
    const M = modeloPlano("2026120817", 48, () => 4, () => 4, [3000, 4000, 3000, 4000]);
    expect(comparacionGfs(M, M.lugares[0], 0).altCuadro).toBeGreaterThan(2999);
  });
});

describe("noches sin helada en el modelo", () => {
  it("detecta si ninguna noche llega a 0 °C", () => {
    const tibio = modeloPlano("2026120817", 48, () => 4);
    expect(tibio.noches).toHaveLength(2);
    expect(sinHeladaEnTodas(tibio, tibio.lugares[0])).toBe(true);
    const frio = modeloPlano("2026120817", 48, (h) => (h === 40 ? -0.5 : 4)); // madrugada de la segunda noche
    expect(sinHeladaEnTodas(frio, frio.lugares[0])).toBe(false);
  });
  it("nombra las noches de un caso pasado con su fecha", () => {
    const M = modeloPlano("2025071117", 48, () => 3); // 12 m. del 11 de julio en Perú
    // la noche del 11 termina en la madrugada del 12: las dos fechas, en todas las etiquetas
    expect(nochesConFecha(M).map((n) => n.etiqueta)).toEqual(["La noche del 11 al 12 de julio", "La noche del 12 al 13 de julio"]);
    expect(nochesConFecha(M)[0].corta).toBe("11–12 jul.");
    expect(nochesConFecha(M)).toEqual(M.noches.map((n) => n.fecha!.es)); // mismos nombres que el modelo
  });
  it("fecha del caso en hora de Perú", () => {
    expect(fechaLargaDeUtc("2025071117")).toBe("11 de julio de 2025");
    expect(fechaLargaDeUtc("2026010103")).toBe("31 de diciembre de 2025");
  });
});

describe("Mi distrito sin helada", () => {
  const sc = [sector("Caraz", 4.2), sector("Cátac", 1.2), sector("Recuay", 1.4), sector("Huari", 2.6)];
  it("elige los dos más fríos", () => {
    expect(masFrios(sc).map((s) => s.n)).toEqual(["Cátac", "Recuay"]);
    expect(masFrios(sc, 3).map((s) => s.n)).toEqual(["Cátac", "Recuay", "Huari"]);
    // a igual mínima, primero el que tiene más helada
    expect(masFrios([sector("A", -1, 2), sector("B", -1, 5)], 1)[0].n).toBe("B");
  });
  it("texto de los más fríos", () => {
    expect(textoMasFrios(masFrios(sc))).toBe("Los más fríos: Cátac y Recuay, cerca de 1 °C.");
    expect(textoMasFrios([sector("Cátac", 0.6), sector("Huari", 2.6)])).toBe("Los más fríos: Cátac (1 °C) y Huari (3 °C).");
    expect(textoMasFrios([sector("Cátac", 0.6)])).toBe("El más frío: Cátac, cerca de 1 °C.");
    expect(textoMasFrios([])).toBe("");
  });
  it("clasifica la noche", () => {
    expect(casoDistrito(sc)).toBe("ninguno");
    expect(casoDistrito([...sc, sector("Huari", -0.4, 7)])).toBe("parcial");
    expect(casoDistrito([sector("Chiquián", -4, 20)])).toBe("alta");
  });
  it("comunicado coherente sin helada", () => {
    const c = comunicadoDistrito(sc, "esta noche", "Pronóstico afinado a 3 km");
    expect(c).toContain("COMUNICADO · Pronóstico de helada esta noche");
    expect(c).toContain("Según el pronóstico, esta noche no se espera helada en la zona agrícola de ningún distrito.");
    expect(c).toContain("Los más fríos: Cátac y Recuay, cerca de 1 °C.");
    expect(c).not.toContain("Se recomienda avisar");
    expect(c.endsWith("Pronóstico afinado a 3 km")).toBe(true);
  });
  it("comunicado con helada parcial y con prioridad alta", () => {
    const p = comunicadoDistrito([sector("Huari", -0.4, 7), ...sc], "esta noche", "pie");
    expect(p).toContain("Prioridad alta: ninguno.");
    expect(p).toContain("Helada en parte de la zona agrícola: Huari (28 % de la zona bajo 4 300 m con helada, en celdas de 3 km; mín. −0,4 °C).");
    expect(p).toContain("Se recomienda avisar a los productores de esas zonas antes de las 6 p. m.");
    const a = comunicadoDistrito([sector("Chiquián", -4, 20)], "esta noche", "pie");
    expect(a).toContain("Prioridad alta: Chiquián (80 % de la zona bajo 4 300 m con helada, en celdas de 3 km; mín. −4,0 °C).");
    expect(a).toContain("Se recomienda avisar a los productores antes de las 6 p. m.");
  });
});

describe("textos en quechua", () => {
  const sc = [sector("Caraz", 4.2), sector("Cátac", 1.2), sector("Recuay", 1.4)];
  const espanol = /\b(el|la|los|las|del|que|para|con|por|una|es|se|su|no|en|al|mínima|helada|noche|ninguno)\b/i;
  it("«no hiela» sale del catálogo, sin español", () => {
    const t = textosNoHiela({ lugar: "Recuay", noche: "Kanan paqas", hora: "tutapa 5 hora", H: 48, T: 6.94, ningunaNoche: true, idioma: "qu" });
    expect(t.titulo).toBe("Kanan paqas: Recuay muyuriyninchaw manam qasanqatsu");
    expect(t.dato).toBe("Mas chiri kaqqa 7 °C kanqa, yaqa tutapa 5 horachaw.");
    expect(t.resumen).toBe("Pronósticopa nishqanmanqa, shamuq ishkay hunaqchaw Recuaychaw manam qasanqatsu.");
    for (const s of [t.titulo, t.dato, t.consejo, t.resumen!]) expect(s).not.toMatch(espanol);
  });
  it("comunicado y fechas en quechua", () => {
    const c = comunicadoDistrito([sector("Huari", -0.4, 7), ...sc], "kanan paqas", "pie", "qu");
    expect(c).toContain("WILLAKUY · kanan paqas qasa");
    expect(c).toContain("paqas 6 hora manaraq chaaptin");
    expect(comunicadoDistrito(sc, "kanan paqas", "pie", "qu")).toContain("Mas chiri kaqkuna: Cátac y Recuay, yaqa 1 °C.");
    expect(fechaLargaDeUtc("2025071117", "qu")).toBe("11/7/2025");
    const M = modeloPlano("2025071117", 48, () => 3);
    expect(nochesConFecha(M, "qu").map((n) => n.etiqueta)).toEqual(["11–12/7 paqas", "12–13/7 paqas"]);
  });
});

describe("caso real del afinado (portada)", () => {
  it("toma el valor del cuadro grueso y los de los pueblos del mismo cuadro, sin inventar", () => {
    const M = modeloPlano("2026120800", 48, (h) => 5 - h * 0.1);
    const k = casoCuadro(M, ["Recuay", "Cátac", "Huaraz"], 6);
    expect(k).not.toBeNull();
    expect(k!.cuando).toBe("hora");
    expect(k!.gfs).toBeCloseTo(4.4, 4);
    expect(k!.frio.T).toBeCloseTo(4.4, 4);
    expect(k!.frio.n).not.toBe(k!.tibio.n);
  });
  it("sin dos pueblos en un mismo cuadro no hay caso", () => {
    expect(casoCuadro(modeloPlano("2026120800", 48, () => 1), ["Recuay"], 0)).toBeNull();
  });
});

describe("arreglos de las vistas (08/12)", () => {
  it("0 °C en la celda del destino con 6,5 °C por cada 1 000 m", () => {
    expect(isoceroCelda({ T: 6.5, z: 3000 })).toBeCloseTo(4000, 6);
    expect(isoceroCelda({ T: -3.25, z: 5000 })).toBeCloseTo(4500, 6);
  });
  it("hielo probable solo para Peligro y posible para Cuidado", () => {
    expect(fraseHielo(2, 0)).toBe("Hielo probable en 2 tramos");
    expect(fraseHielo(0, 2)).toBe("Hielo posible en 2 tramos");
    expect(fraseHielo(0, 1)).toBe("Hielo posible en 1 tramo");
    expect(fraseHielo(1, 1)).toBe("Hielo probable en 1 tramo y posible en otro");
    expect(fraseHielo(1, 3)).toBe("Hielo probable en 1 tramo y posible en otros 3");
    expect(fraseHielo(0, 0)).toBe("Ruta sin hielo probable");
    expect(fraseHielo(2, 0, (n) => (n === 2 ? "dos" : String(n)))).toBe("Hielo probable en dos tramos");
    expect(fraseHielo(0, 2, String, "qu")).toBe("2 tramochaw chullunku kanman");
    expect(fraseHielo(1, 3, String, "qu")).toBe("1 tramochaw chullunku kanmanchi, wakin 3 tramochawpis kanman");
  });
  it("Voy a subir abre en el inicio de la mejor ventana o en la hora menos dura", () => {
    const menosDura = { h: 7, T: 0, kmh: 0, sens: 0, sem: "rojo" as const, z: 0 };
    expect(horaInicialSubir({ mejor: { ini: 29, fin: 33 }, menosDura })).toBe(29);
    expect(horaInicialSubir({ mejor: null, menosDura })).toBe(7);
  });
  it("con un modelo real, la hora inicial cae en una hora verde de día", () => {
    // 6 p. m. de Perú en adelante; frío de noche y templado de día en todas las celdas
    const M = modeloPlano("2026120623", 48, (h) => (h % 24 >= 12 && h % 24 <= 20 ? 8 : -12));
    const w = ventana(M, "Laguna 69"), h = horaInicialSubir(w);
    expect(w.mejor).not.toBeNull();
    expect(w.horas[h].sem).toBe("verde");
  });
  it("rótulo de modelo provisional", () => {
    expect(modeloProvisional({ ejemplo: false, modelo: { archivo: "modelo_provisional.pt" } })).toBe(true);
    expect(modeloProvisional({ ejemplo: false, modelo: { archivo: "modelo_final.pt" } })).toBe(false);
    expect(modeloProvisional({ ejemplo: false, modelo: { archivo: "modelo_udv_e45.pt" } })).toBe(false);
    expect(modeloProvisional({ ejemplo: true, modelo: { nombre: "datos de ejemplo" } })).toBe(false);
    expect(modeloProvisional({ ejemplo: false, modelo: { nombre: "peso_mayjun" } })).toBe(true);
  });
});

describe("caso pasado: fechas, sello y textos (arreglos 08/12)", () => {
  const horas = (desde: string) => modeloPlano(desde, 48, () => 3).meta.horas_utc;
  it("fecha de la noche con el día en que termina, también entre meses y años", () => {
    const h = horas("2025071117");
    expect(fechaNoche(h, 0, "es")).toBe("11 al 12 de julio");
    expect(fechaNoche(h, 0, "es", "larga", true)).toBe("11 al 12 de julio de 2025");
    expect(fechaNoche(h, 0, "qu", "larga", true)).toBe("11–12/7/2025");
    const fin = horas("2025123117"); // 12 m. del 31 de diciembre en Perú
    expect(fechaNoche(fin, 0, "es", "larga", true)).toBe("31 de diciembre al 1 de enero de 2026");
    expect(fechaNoche(fin, 0, "es", "corta")).toBe("31 dic.–1 ene.");
    expect(fechaNoche(fin, 0, "qu")).toBe("31/12–1/1");
  });
  it("fecha del caso: su primera noche", () => {
    expect(fechaCasoPasado(horas("2025071117"))).toBe("11 al 12 de julio de 2025");
    expect(fechaCasoPasado(horas("2025071117"), "qu")).toBe("11–12/7/2025");
  });
  it("el sello de un caso pasado dice la noche del caso, no la fecha en que se generó", () => {
    const M = modeloPlano("2025071117", 48, () => 3);
    Object.assign(M.meta, { generado_utc: "2026-12-08T23:14:44Z", modelo: { archivo: "modelo_provisional.pt" }, pasado: { desde_utc: "2025071117", fuente: "x", nota: "y" } });
    expect(selloPronostico(M)).toBe("Caso pasado: noche del 11 al 12 de julio de 2025 · modelo provisional");
    expect(selloPronostico(M)).not.toMatch(/Pronóstico del|dic\./);
    expect(selloPronostico(M, "qu")).toBe("Ñawpa hunaq: 11–12/7/2025 paqas · modelo provisional");
  });
  it("sin «los próximos dos días» en un caso pasado", () => {
    const base = { lugar: "Huari", noche: "La noche del 11 al 12 de julio", T: 0.5, hora: "las 5 a. m.", ningunaNoche: true, H: 48 };
    expect(textosNoHiela(base).resumen).toContain("los próximos dos días");
    const t = textosNoHiela({ ...base, pasado: true });
    expect(t.resumen).toBe("En ese pronóstico, ninguna de las noches llegó a 0 °C en Huari.");
    expect(textosNoHiela({ ...base, pasado: true, idioma: "qu" }).resumen).not.toContain("shamuq");
  });
});

describe("Mi distrito: pronóstico mundial frente al afinado (caso pasado)", () => {
  it("sin límites (plan B): todos los distritos hielan con el GFS y ninguno con el afinado", () => {
    // afinado: 2 °C toda la noche; GFS: −1 °C de madrugada
    const M = modeloPlano("2025071117", 48, () => 2, (h) => (h === 14 ? -1 : 4));
    const k = distritosConHeladaGfs(M, 0)!;
    expect(k.fino).toBe(0);
    expect(k.gfs).toBe(M.sectores(0).length);
    expect(k.gfs).toBeGreaterThan(0);
  });
  it("con límites: cuenta por celdas agrícolas y deja fuera las de más de 4 300 m y los de pocos datos", () => {
    const d = (distrito: string, celdas: number[]): DistritoCeldas => ({ ubigeo: distrito, distrito, provincia: "Huaraz", celdas, anillo: [] });
    // celdas 0–2 a 3 000 m (agrícolas) y la 3 a 4 500 m; GFS −2 °C de madrugada en todas
    const armar = (finoCelda0: number) => {
      const M = modeloPlano("2025071117", 48, () => 3, (h) => (h === 14 ? -2 : 4), [3000, 3000, 3000, 4500]);
      const fino = (M as unknown as { fino: { T: Float32Array }[] }).fino;
      fino[14].T[3] = -6; // fuera de la zona agrícola: no cuenta
      fino[14].T[0] = finoCelda0;
      // «Huaraz»: 3 celdas agrícolas; «Independencia»: 2 (pocos datos, no cuenta aunque hiele con el GFS)
      M.ponerDistritos([d("Huaraz", [0, 1, 2, 3]), d("Independencia", [0, 1])]);
      return M;
    };
    const M1 = armar(3);
    expect(M1.sectores(0).find((s) => s.n === "Independencia")!.pocos).toBe(true);
    expect(distritosConHeladaGfs(M1, 0)).toEqual({ gfs: 1, fino: 0 });
    expect(distritosConHeladaGfs(armar(-1), 0)).toEqual({ gfs: 1, fino: 1 });
  });
  it("la mínima del GFS sale de las mismas horas de la noche elegida", () => {
    // GFS −5 °C solo en la madrugada de la segunda noche
    const M = modeloPlano("2025071117", 48, () => 3, (h) => (h === 38 ? -5 : 4));
    expect(distritosConHeladaGfs(M, 0)!.gfs).toBe(0);
    expect(distritosConHeladaGfs(M, 1)!.gfs).toBeGreaterThan(0);
  });
});

describe("Voy a subir: hora de salida desde el punto de partida", () => {
  it("resta el tiempo de marcha a la hora de llegada", () => {
    expect(horaSalidaDestino("Laguna 69", 10)).toEqual({ desde: "Cebollapampa", horas: 3, salida: 7 });
    expect(horaSalidaDestino("Refugio Ishinca", 9)?.salida).toBe(4);
    expect(horaSalidaDestino("Glaciar Pastoruri", 10, "qu")?.desde).toBe("glaciarpa estacionamienton");
    expect(horaSalidaDestino("Laguna 69", 1)?.salida).toBe(22); // cruza la medianoche
  });
  it("sin tiempo conocido (cumbres de varios días, sitios con carro), sin hora de salida", () => {
    expect(horaSalidaDestino("Huascarán", 10)).toBeNull();
    expect(horaSalidaDestino("Lagunas de Llanganuco", 10)).toBeNull();
    for (const [n, m] of Object.entries(MARCHA_DESTINO)) {
      expect(Number.isInteger(m!.horas), n).toBe(true);
      expect(m!.horas, n).toBeGreaterThan(0);
    }
  });
});
