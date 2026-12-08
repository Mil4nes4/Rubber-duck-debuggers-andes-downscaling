import { describe, expect, it } from "vitest";
import type { Modelo } from "../datos/modelo";
import { horaAPde, textosHora } from "../ui/texto";
import { aLas, diaNombre, haciaLas, horaAP, marcadores, nocheNombre, T, t, textosHoraIdioma, type Clave } from "./textos";

const claves = Object.keys(T) as Clave[];

describe("catálogo de textos", () => {
  it("todas las claves tienen es y qu no vacíos, certeza válida y fuente", () => {
    for (const k of claves) {
      const e = T[k];
      expect(e.es.length, k).toBeGreaterThan(0);
      expect(e.qu.trim().length, k).toBeGreaterThan(0);
      expect(["alta", "media", "baja"], k).toContain(e.certeza);
      expect(e.fuente.length, k).toBeGreaterThan(0);
    }
  });

  it("los marcadores {x} de es y qu coinciden", () => {
    for (const k of claves) expect(marcadores(T[k].qu), k).toEqual(marcadores(T[k].es));
  });

  it("t() sustituye los marcadores y deja los que faltan", () => {
    expect(t("chacra.titulo.hiela", "es", { noche: "Esta noche", lugar: "Recuay" })).toBe("Esta noche hiela en Recuay");
    expect(t("chacra.titulo.hiela", "qu", { noche: "Kanan paqas", lugar: "Recuay" })).toBe("Kanan paqas Recuaychaw qasanqa");
    expect(t("chacra.meta", "qu", { alt: "3 422" })).toBe("Chakraa · 3 422 m");
    expect(t("chacra.meta", "es")).toBe("Mi chacra · {alt} m");
    expect(t("vista.chacra.t", "qu")).toBe("Chakraa");
  });

});

describe("horas y días", () => {
  it("en español reproduce exactamente horaAPde de ui/texto.ts", () => {
    for (let h = 0; h < 24; h++) expect(horaAP(h, "es")).toBe(horaAPde(h));
  });

  it("en quechua usa el momento del día", () => {
    expect(horaAP(5, "qu")).toBe("tutapa 5 hora");
    expect(horaAP(15, "qu")).toBe("chisi 3 hora");
    expect(horaAP(21, "qu")).toBe("paqas 9 hora");
    expect(aLas(5, "qu")).toBe("tutapa 5 horachaw");
    expect(haciaLas(5, "es")).toBe("hacia las 5 a. m.");
  });

  it("días y noches", () => {
    expect([0, 1, 2, 5].map((d) => diaNombre(d, "es"))).toEqual(["hoy", "mañana", "pasado mañana", "en 5 días"]);
    expect([0, 1, 2, 5].map((d) => diaNombre(d, "qu"))).toEqual(["kanan", "waray", "waraatin", "5 hunaq qipanchaw"]);
    expect(nocheNombre(0, "qu")).toBe("Kanan tutapalla");
    expect(nocheNombre(0, "qu", true)).toBe("Tutapalla");
    expect(nocheNombre(1, "qu")).toBe("Kanan paqas");
    expect(nocheNombre(2, "qu")).toBe("Waray paqas");
    expect(nocheNombre(3, "qu", true)).toBe("Waraatin");
    expect(nocheNombre(4, "qu")).toBe("3 hunaq qipanchaw paqas");
    expect(nocheNombre(-1, "qu")).toBe("—");
    expect(nocheNombre(0, "es", true)).toBe("Madrugada");
  });

  it("textosHoraIdioma en español coincide con textosHora del modelo", () => {
    // eje de 48 h que empieza a las 3 p. m. (para probar «esta madrugada»)
    const horas = Array.from({ length: 48 }, (_, i) => ({ local: (15 + i) % 24, dia: Math.floor((15 + i) / 24) }));
    const viejo = textosHora({ H: horas.length, horas } as unknown as Modelo);
    const nuevo = textosHoraIdioma(horas, "es");
    for (let h = 0; h < horas.length; h++) {
      expect(nuevo.horaAP(h)).toBe(viejo.horaAP(h));
      expect(nuevo.diaTxt(h)).toBe(viejo.diaTxt(h));
      expect(nuevo.cuando(h)).toBe(viejo.cuando(h));
      expect(nuevo.etiqueta(h)).toBe(viejo.etiqueta(h));
    }
    const qu = textosHoraIdioma(horas, "qu");
    expect(qu.cuando(0)).toBe("kanan chisi 3 horachaw");
    expect(qu.cuando(14)).toBe("Waray tutapa 5 horachaw");
    expect(qu.cuando(27)).toBe("waray paqas 6 horachaw");
    expect(qu.etiqueta(9)).toBe("waray chawpi paqas");
    expect(t("subir.tramo.otroDia", "qu", {
      diaIni: qu.diaTxt(8),
      ini: qu.horaAP(8),
      diaFin: qu.diaTxt(10),
      fin: qu.horaAP(10),
    })).toBe("kanan paqas 11 hora–waray paqas 1 hora");
  });
});
