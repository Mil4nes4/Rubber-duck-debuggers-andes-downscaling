import { describe, expect, it } from "vitest";
import {
  claveGuia, colocarGlobo, comunesVistos, contarMostrables, guiaVista, habladoDe, marcarComunVisto, marcarGuiaVista,
  pasosDeGuia, recortar, rellenar, siguienteMostrable, unirCajas, type Almacen,
} from "./logica";
import { T } from "../../i18n/textos";
import { claveCampo, esVistaGuia, pasoEn, PASOS, PASOS_BREVES, TEXTOS_GUIA, textosGuiaEn, VISTAS_GUIA, type PasoGuia } from "./pasos";

/** localStorage de mentira. */
function almacen(): Almacen & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => { datos.set(k, v); } };
}

const paso = (id: string, extra: Partial<PasoGuia> = {}): PasoGuia => ({ id, objetivo: [`#${id}`], titulo: id, texto: id, ...extra });

describe("guía vista (localStorage)", () => {
  it("la primera vez no está vista; al marcarla queda guardada por vista", () => {
    const a = almacen();
    expect(guiaVista("chacra", a)).toBe(false);
    marcarGuiaVista("chacra", a);
    expect(guiaVista("chacra", a)).toBe(true);
    expect(guiaVista("subir", a)).toBe(false);
    expect(a.datos.get(claveGuia("chacra"))).toBe("1");
  });
  it("sin almacenamiento, o si falla, no se rompe", () => {
    expect(guiaVista("chacra", null)).toBe(false);
    expect(() => marcarGuiaVista("chacra", null)).not.toThrow();
    const roto: Almacen = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); } };
    expect(guiaVista("chacra", roto)).toBe(false);
    expect(() => marcarGuiaVista("chacra", roto)).not.toThrow();
    expect(comunesVistos(roto).size).toBe(0);
    expect(() => marcarComunVisto("x", roto)).not.toThrow();
  });
  it("recuerda los pasos comunes ya vistos y tolera datos dañados", () => {
    const a = almacen();
    marcarComunVisto("comun.mapa", a);
    marcarComunVisto("comun.mapa", a);
    marcarComunVisto("comun.leyenda", a);
    expect([...comunesVistos(a)].sort()).toEqual(["comun.leyenda", "comun.mapa"]);
    a.setItem("cordillera3km.guia.comunes", "{no es json");
    expect(comunesVistos(a).size).toBe(0);
  });
});

describe("pasos que se muestran", () => {
  const lista = [paso("a"), paso("b"), paso("c", { comun: true }), paso("d", { comun: true })];
  it("la guía automática quita los comunes ya vistos; la de «Ayuda» los deja todos", () => {
    expect(pasosDeGuia(lista, false, new Set(["c"])).map((p) => p.id)).toEqual(["a", "b", "d"]);
    expect(pasosDeGuia(lista, true, new Set(["c"])).map((p) => p.id)).toEqual(["a", "b", "c", "d"]);
  });
  it("salta los pasos cuyo elemento no existe o no se ve, hacia adelante y hacia atrás", () => {
    const visibles = new Set(["a", "d"]), ve = (p: PasoGuia) => visibles.has(p.id);
    expect(siguienteMostrable(lista, 0, 1, ve)).toBe(0);
    expect(siguienteMostrable(lista, 1, 1, ve)).toBe(3);
    expect(siguienteMostrable(lista, 2, -1, ve)).toBe(0);
    expect(siguienteMostrable(lista, 4, 1, ve)).toBe(-1);
    expect(siguienteMostrable(lista, -1, -1, ve)).toBe(-1);
  });
  it("si no se ve nada, no hay paso que mostrar", () => {
    expect(siguienteMostrable(lista, 0, 1, () => false)).toBe(-1);
  });
  it("los pasos que van al centro no se saltan aunque falte el elemento", () => {
    const l = [paso("a"), paso("m", { centrarSiFalta: true })];
    expect(siguienteMostrable(l, 1, 1, () => false)).toBe(1);
  });
  it("cuenta «Paso n de total» solo con los que se muestran", () => {
    const ve = (p: PasoGuia) => p.id !== "b";
    expect(contarMostrables(lista, 0, ve)).toEqual({ n: 1, total: 3 });
    expect(contarMostrables(lista, 2, ve)).toEqual({ n: 2, total: 3 });
    expect(contarMostrables(lista, 3, ve)).toEqual({ n: 3, total: 3 });
  });
  it("rellena la plantilla del contador", () => {
    expect(rellenar("Paso {n} de {total}", { n: 2, total: 5 })).toBe("Paso 2 de 5");
    expect(rellenar("Paso {n} de {x}", { n: 2 })).toBe("Paso 2 de {x}");
  });
});

describe("posición del globo", () => {
  const pantalla = { w: 390, h: 844 }, globo = { w: 360, h: 200 };
  it("va debajo del elemento si cabe, sin salirse por los lados", () => {
    const r = colocarGlobo({ x: 300, y: 100, w: 80, h: 40 }, globo, pantalla);
    expect(r.lado).toBe("abajo");
    expect(r.y).toBe(152);
    expect(r.x).toBeGreaterThanOrEqual(12);
    expect(r.x + globo.w).toBeLessThanOrEqual(pantalla.w - 12);
  });
  it("va encima si abajo no cabe", () => {
    const r = colocarGlobo({ x: 20, y: 700, w: 200, h: 60 }, globo, pantalla);
    expect(r.lado).toBe("arriba");
    expect(r.y).toBe(700 - 12 - 200);
  });
  it("con un elemento muy alto, va dentro y en pantalla", () => {
    const r = colocarGlobo({ x: 0, y: 40, w: 390, h: 780 }, globo, pantalla);
    expect(r.lado).toBe("dentro");
    expect(r.y).toBeGreaterThanOrEqual(12);
    expect(r.y + globo.h).toBeLessThanOrEqual(pantalla.h - 12);
  });
  it("sin elemento, al centro", () => {
    const r = colocarGlobo(null, globo, { w: 1200, h: 800 });
    expect(r).toEqual({ x: 420, y: 300, lado: "centro" });
  });
  it("une varias cajas y recorta a la pantalla", () => {
    expect(unirCajas([{ x: 10, y: 10, w: 10, h: 10 }, { x: 30, y: 5, w: 5, h: 30 }])).toEqual({ x: 10, y: 5, w: 25, h: 30 });
    expect(unirCajas([])).toBeNull();
    expect(recortar({ x: -10, y: 800, w: 100, h: 100 }, 390, 844)).toEqual({ x: 0, y: 800, w: 90, h: 44 });
  });
});

describe("contenido de la guía", () => {
  it("cada vista tiene entre 3 y 6 pasos propios, con ids únicos", () => {
    const ids = new Set<string>();
    for (const v of VISTAS_GUIA) {
      const propios = PASOS[v].filter((p) => !p.comun);
      expect(propios.length).toBeGreaterThanOrEqual(3);
      expect(propios.length).toBeLessThanOrEqual(6);
      for (const p of propios) { expect(ids.has(p.id)).toBe(false); ids.add(p.id); }
    }
  });
  it("la guía automática tiene como máximo 4 pasos por vista, todos de la guía completa", () => {
    for (const v of VISTAS_GUIA) {
      expect(PASOS_BREVES[v].length, v).toBeGreaterThan(0);
      expect(PASOS_BREVES[v].length, v).toBeLessThanOrEqual(4);
      for (const p of PASOS_BREVES[v]) expect(PASOS[v], p.id).toContain(p);
    }
  });
  it("lo que lee la voz no tiene cifras ni símbolos", () => {
    for (const v of VISTAS_GUIA) {
      for (const p of PASOS[v]) for (const c of [false, true]) {
        expect(habladoDe(p, c), p.id).not.toMatch(/[0-9°→⟲◎▶%]|km\/h|\b[ap]\. m\./);
      }
    }
  });
  it("reconoce las vistas con guía", () => {
    expect(esVistaGuia("chacra")).toBe(true);
    expect(esVistaGuia("como")).toBe(false);
    expect(esVistaGuia(null)).toBe(false);
  });
});

describe("guía en quechua", () => {
  const todos = VISTAS_GUIA.flatMap((v) => PASOS[v]);
  const campos = ["titulo", "texto", "hablado", "textoCentro", "habladoCentro"] as const;
  it("en español los pasos y rótulos son los mismos objetos", () => {
    for (const p of todos) expect(pasoEn(p, "es")).toBe(p);
    expect(textosGuiaEn("es")).toBe(TEXTOS_GUIA);
  });
  it("el español del catálogo es idéntico al de pasos.ts", () => {
    for (const p of todos) for (const c of campos) {
      const k = claveCampo(p.id, c);
      if (p[c] !== undefined && k) expect(T[k].es, `${p.id}.${c}`).toBe(p[c]);
    }
  });
  it("todo título y texto tiene quechua; toda clave guia.* es de un campo real", () => {
    for (const p of todos) for (const c of ["titulo", "texto", "textoCentro"] as const) {
      if (p[c] !== undefined) expect(claveCampo(p.id, c), `${p.id}.${c}`).not.toBeNull();
    }
    const reales = new Set(todos.flatMap((p) => campos.filter((c) => p[c] !== undefined).map((c) => `guia.${p.id}.${c}`)));
    for (const k of Object.keys(T).filter((k) => k.startsWith("guia.") && !k.startsWith("guia.btn."))) expect(reales.has(k), k).toBe(true);
  });
  it("en quechua lo que lee la voz no tiene símbolos", () => {
    for (const p of todos) for (const c of [false, true]) {
      const q = pasoEn(p, "qu");
      expect(q.titulo.length, p.id).toBeGreaterThan(0);
      expect(habladoDe(q, c), p.id).not.toMatch(/[°→⟲◎▶%]|km\/h/);
    }
  });
  it("rótulos y contador en quechua", () => {
    const q = textosGuiaEn("qu");
    expect(rellenar(q.contador, { n: 2, total: 5 })).toBe("5 pasopita 2");
    expect(q.siguiente).not.toBe(TEXTOS_GUIA.siguiente);
  });
});
