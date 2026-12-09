/* Coreografía de la página: carga, portada con desplazamiento (tomas de cámara, afinado de
   27 a 3 km, reconfiguración del mapa), vuelo con amanecer hacia las vistas, etiquetas
   proyectadas sobre el relieve y efectos del puntero. React pinta los paneles; aquí vive todo
   lo que cambia en cada cuadro, para no pasar 60 actualizaciones por segundo por React. */
import { modo3d } from "./sin3d";
import { rotulosPlano } from "./motor/plano";
import { DESTINOS, calcChacra, cuadritoMasFrio, horaMasCercana, casoCuadro, horaInicialSubir, horaMadrugada, pueblos, rutaH, ventana, type CasoCuadro } from "./datos/consultas";
import { datosPaso, planViaje, posicionVehiculo, rutasCubiertas, type RutaModelo, type Viaje } from "./datos/plan-viajar";
import { MARCHA_DESTINO } from "./datos/consultas";
import { salidaElegida, trazoConSemaforo } from "./datos/planSubir";
import type { Modelo, PuntoRutaH, Sector } from "./datos/modelo";
import { tienda, VISTAS, type Globo, type Vista, type VistaMapa } from "./estado";
import { aLas, type Idioma } from "./i18n/textos";
import { fnT, horasDe, idiomaActual, nocheDe, ta } from "./i18n/usar";
import { clamp, facil, mix, suave } from "./motor/matematica";
import type { Camara, Motor } from "./motor/motor";
import { sonido as S } from "./sonido";
import { BANDAS, claseTemp } from "./ui/leyendas";
import { fondoCategoria, ICONO_NIVEL_SVG, NIVEL_RIESGO, NIVEL_SEM, palabraTempI, prioridadPalabra, riesgoDetalle, riesgoPalabra, semPalabra } from "./ui/categorias";
import { corto, fmt, miles, textosHora } from "./ui/texto";
import { categoriaCultivo, categoriasCeldas, umbralEnMapa } from "./datos/cultivosMapa";
import { eleccionCultivo } from "./datos/eleccionCultivo";
import { svgCultivo } from "./ui/IconosCultivos";
import { COPO_HTML } from "./ui/IconosGlobo";
const mayus = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

type V3 = [number, number, number];
interface Toma { t: V3; d: number; a: number; p: number; cx: number }
/** pr: etiqueta de la portada que no debe tapar el texto ni a otra etiqueta (w, h: tamaño medido). */
interface Marca { p: V3; el: HTMLElement; n?: string; pr?: boolean; w?: number; h?: number; /** en las vistas: se oculta si choca con una etiqueta más importante */ col?: boolean }
interface ConfigVista { cam: Camara; modo: number; op: number; viento: number }
/** Categoría de un resumen: palabra, color y marca (0 liso, 1 punteado, 2 rayado); claro = color de fondo claro. */
export interface CatResumen { t: string; c: string; nivel: 0 | 1 | 2; claro: boolean }
/** Respuesta corta de cada vista (tarjetas de la portada y paneles de la entrada). */
export interface Resumen { lugar: string; b: string; s: string; cat?: CatResumen; /** «Hoy: …» si el pronóstico trae algo que atender (paneles de la entrada). */ alerta?: string }

export const SEMC = { verde: "#3f9d6b", ambar: "#e3a032", rojo: "#d2483c" } as const;
export const PRIC = { Alta: "#d2483c", Media: "#e3a032", Baja: "#3f9d6b" } as const;
/** Columnas y leyenda de «Mi distrito»: gris si no hiela, blanco si hay pocos datos. */
export const DIS_GRIS = "#9a9890", DIS_POCOS = "#f4f2ec";
export const colorSector = (s: Pick<Sector, "prioridad" | "helada" | "pocos">) => (s.pocos ? DIS_POCOS : s.helada === 0 ? DIS_GRIS : PRIC[s.prioridad]);
const CAPITALES = new Set(["Huaraz", "Carhuaz", "Marcará", "Mancos", "Yungay", "Caraz", "Recuay", "Cátac", "Aija", "Chacas", "Yanama", "Huari", "Chiquián", "Piscobamba"]);
/** Colores del hielo en la vía (los de la leyenda de «Voy a viajar»). */
/** Peligro en rojo, como en «Voy a subir» (mismo color = mismo nivel). */
export const RIESGO_HEX = { bajo: "#40a06b", medio: "#e3a032", alto: "#d2483c" } as const;
export const RIESGOC = { bajo: [0.25, 0.62, 0.42, 0.9], medio: [0.89, 0.63, 0.2, 0.95], alto: [0.82, 0.28, 0.24, 1] } as const;
/** Colores del semáforo para la cinta de la ruta de «Voy a subir» (los de SEMC, en 0–1). */
export const SEMCR = { verde: [0.25, 0.62, 0.42, 0.95], ambar: [0.89, 0.63, 0.2, 0.95], rojo: [0.82, 0.28, 0.24, 1] } as const;
/** Color de las cuatro palabras de la mínima (Helada fuerte, Helada, Cerca de 0 °C, Sin helada): los de la escala
    de temperatura del mapa (BANDAS.temp, la leyenda −8…18) para esos mismos rangos. */
export const colorT = (t: number) => BANDAS.temp.colores[t <= -3 ? 1 : t <= 0 ? 2 : t <= 3 ? 3 : 4];
/** Color de una temperatura en la escala completa de la leyenda (−8…18). */
export const colorTemp = (t: number) => BANDAS.temp.colores[claseTemp(t)];
const hex = (c: string, a: number) => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255, a];
const $ = (id: string) => document.getElementById(id);
const REDUCIDO = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ESCRITORIO = () => innerWidth > 860;
/** Valor de uVer en el sombreador del relieve para cada vista del mapa. */
const VER: Record<VistaMapa, number> = { satelital: 0, mixta: 1, datos: 2 };

/** Paradas del recorrido por el Callejón de Huaylas (norte a sur). */
export const PARADAS = ["Caraz", "Yungay", "Carhuaz", "Huaraz", "Recuay"];
/** Fase del texto de «27 km → 3 km» según el número que se muestra. */
export const faseRes = (km: number) => (km >= 24 ? "27" : km <= 4 ? "3" : "medio");

export class Escena {
  readonly M: Modelo;
  readonly E: Motor;
  /** Ayudas de hora en el idioma elegido (en español, las de ui/texto.ts). */
  get tx(): ReturnType<typeof textosHora> { return horasDe(this.M, idiomaActual()); }
  readonly PUEBLOS: string[];
  private tweens: { t0: number; dur: number; fn: (u: number) => void; fin?: () => void }[] = [];
  private tomas: Toma[] | null = null;
  private marcas: Marca[] = [];
  private anclas: [number, number][] = [];
  private velScroll = 0;
  private ultY = 0;
  private previa: string | null = null;
  private twReconf: Escena["tweens"][number] | null = null;
  /** Caso pasado con helada activo en «Mi chacra» o «Mi distrito»: mientras tanto el mapa muestra ese día. */
  private casoPasado: Modelo | null = null;
  /** Modelo de las noches que pinta el mapa de las vistas (el del caso pasado si está activo). */
  /** Noche que pinta el mapa de las vistas; en «Mi chacra», con el riesgo del cultivo elegido en el mapa (si tiene umbral). */
  private nocheVista() {
    const e = tienda.get(), n = this.MV.nocheCampo(e.noche), u = e.vista === "chacra" ? umbralEnMapa(eleccionCultivo.get()) : undefined;
    return u === undefined ? n : { ...n, cultivo: categoriasCeldas(n.T, n.agricola, u) };
  }
  get MV(): Modelo { const v = tienda.get().vista; return this.casoPasado && (v === "chacra" || v === "distrito") ? this.casoPasado : this.M; }
  /** Activa o quita el caso pasado en el mapa (capa de heladas, columnas y etiquetas). */
  ponerCaso(M: Modelo | null) {
    if (this.casoPasado === M) return;
    this.casoPasado = M;
    this.E.ponerNoche(this.nocheVista());
    this.refrescar();
  }
  private twRes: Escena["tweens"][number] | null = null;
  private volviendo = false;
  /** Último progreso de la noche escrito en --noche-p (portada). */
  private pNocheCss = -1;
  private ptr = { x: -1, y: -1, enLienzo: false };
  private mx = innerWidth / 2;
  private my = innerHeight / 2;
  private arrastre = { activo: false, a: 0, p: 0, x: 0, y: 0, a0: 0, p0: 0, movio: false };
  private rec: (() => void) | null = null;
  private reloj: number | null = null;
  private relojOsc: number | null = null;
  private limpiar: (() => void)[] = [];
  private lento = 0;
  private cargaT0 = performance.now();
  private cargaReal = 0;
  private cargaVista = 0;
  private resCache: { idioma: Idioma; R: Record<string, Resumen> } | null = null;
  /** Resúmenes de las tarjetas y paneles, en el idioma elegido (se recalculan al cambiarlo). */
  get resumen(): Record<string, Resumen> {
    const i = idiomaActual();
    if (this.resCache?.idioma !== i) this.resCache = { idioma: i, R: this.resumenes(i) };
    return this.resCache.R;
  }
  private casos = new Map<number, CasoCuadro | null>();

  /** Caso real del paso «27 km → 3 km» para la hora h (el cuadro con más contraste). */
  caso(h: number): CasoCuadro | null {
    if (!this.casos.has(h)) this.casos.set(h, casoCuadro(this.M, this.PUEBLOS, h, 0));
    return this.casos.get(h) ?? null;
  }

  constructor(M: Modelo, E: Motor) {
    this.M = M; this.E = E; this.PUEBLOS = pueblos(M);
    const hInicial = Math.min(M.H - 1, Math.max(0, M.horas.findIndex((h) => h.local === 5)));
    tienda.set({ hora: hInicial, hOsc: hInicial });
    this.ponerCamposHora(hInicial);
    E.ponerNoche(M.nocheCampo(0));
    E.rev = 0; E.dia = E.diaObj = this.esNoche() ? 0 : 1; E.diaVel = 2.5; E.vientoObj = 1;
    E.ver = E.verObj = VER[tienda.get().mapa];
    // al cambiar de idioma se rehacen las etiquetas del mapa (están fuera de React)
    let idiomaVisto = idiomaActual();
    this.limpiar.push(tienda.suscribir(() => {
      const i = idiomaActual();
      if (i === idiomaVisto) return;
      idiomaVisto = i;
      const e = tienda.get();
      if (e.vista) this.refrescar(); else if (e.seccion) this.marcasPortada(e.seccion);
      // la nota del paso «27 km → 3 km» la escribe pasoPortada: se rehace en el cuadro siguiente
      const fr = $("resFrases"); if (fr) delete fr.dataset.act;
    }));
    // cultivo elegido en «Mi chacra» (barra del mapa o tarjeta): se repinta la capa y la etiqueta del pueblo
    this.limpiar.push(eleccionCultivo.suscribir(() => { if (tienda.get().vista === "chacra") { this.E.ponerNoche(this.nocheVista()); this.refrescar(); } }));
    this.limpiar.push(
      E.cadaCuadro(() => this.pasoTweens()),
      E.cadaCuadro((dt) => this.pasoPortada(dt)),
      E.cadaCuadro((dt) => this.pasoPuntero(dt)),
      E.cadaCuadro(() => { if (this.rec) this.rec(); }),
      E.cadaCuadro((dt) => { const e = tienda.get(); if (e.girar && e.vista && !E.vuelo) E.apuntar({ a: E.camObj.a + dt * 0.12 }); }),
      E.cadaCuadro((dt) => this.calidadAutomatica(dt)),
      E.cadaCuadro(() => { E.verObj = VER[tienda.get().mapa]; if (REDUCIDO) E.ver = E.verObj; }),
      // la portada siempre de noche y las vistas siempre de día
      // la portada empieza de día (franja de arriba) y el sol se esconde con el scroll hasta #s-inicio; las vistas, siempre de día
      E.cadaCuadro(() => {
        const n = this.esNoche(), p = n ? this.progresoNoche() : 0;
        E.diaObj = n ? 1 - p : 1; E.lucesObj = n ? p : 0;
        // la portada sigue al dedo; al volver de una vista se mantiene la transición lenta de siempre
        E.diaVel = n && !this.volviendo && !REDUCIDO ? 8 : 2.5;
        if (REDUCIDO) E.dia = E.diaObj;
        if (n && Math.abs(p - this.pNocheCss) > 0.002) { this.pNocheCss = p; document.documentElement.style.setProperty("--noche-p", p.toFixed(3)); }
      }),
      E.trasDibujar(() => this.pasoMarcas()),
    );
    this.escucharEventos();
    if (new URLSearchParams(location.search).has("ligero") || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) this.ponerLigero();
  }

  destruir() { this.limpiar.forEach((f) => f()); this.limpiarMarcas(); this.E.destruir(); }

  /* ================= tweens ================= */
  private tween(dur: number, fn: (u: number) => void, fin?: () => void) {
    const t = { t0: this.E.t, dur, fn, fin };
    if (dur <= 0.011) { fn(1); fin?.(); return t; }
    this.tweens.push(t);
    return t;
  }
  private quitarTween(t: Escena["tweens"][number] | null) { if (!t) return; const i = this.tweens.indexOf(t); if (i >= 0) this.tweens.splice(i, 1); }
  private pasoTweens() {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i], u = clamp((this.E.t - tw.t0) / tw.dur, 0, 1);
      tw.fn(u);
      if (u >= 1) { this.tweens.splice(i, 1); tw.fin?.(); }
    }
  }

  /* ================= carga ================= */
  progresoReal(p: number) { this.cargaReal = p; }
  /** Avance mostrado: no más rápido que 1,9 s para que la pantalla de carga se lea. */
  pasoCarga(): number {
    const tmin = clamp((performance.now() - this.cargaT0) / 1900, 0, 1), obj = Math.min(this.cargaReal, tmin);
    this.cargaVista += (obj - this.cargaVista) * 0.12;
    if (obj >= 1 && this.cargaVista > 0.995) this.cargaVista = 1;
    return this.cargaVista;
  }

  entrar(conSonido: boolean, vista?: Vista) {
    if (conSonido) { S.poner(true); tienda.set({ sonido: true }); }
    tienda.set({ cargando: false });
    const E = this.E;
    if (vista) { E.rev = 99; this.aplicarToma(this.tomaElige(), true); this.irAVista(vista, true); return; }
    this.aplicarToma(0, true); E.cam.d += 8; E.cam.p += 0.15;
    this.tween(REDUCIDO ? 0.01 : 2.4, (u) => { E.rev = mix(0, 32, facil(u)); }, () => { E.rev = 99; });
    S.toque();
    setTimeout(() => this.revelarVisibles(), 450);
  }

  /* ================= portada ================= */
  private lugarXZ(n: string) { return this.E.lugar(this.M.lugar(n)); }
  /** Índice de la toma de las tarjetas «¿Para qué lo va a usar?» (la última). */
  private tomaElige() { return 3 + PARADAS.length; }
  private definirTomas(): Toma[] {
    const E = this.E, hu = this.lugarXZ("Huascarán"), hz = this.lugarXZ("Huaraz");
    // paso «27 km → 3 km»: la cámara mira el cuadro del caso real (entre sus dos pueblos)
    const k = this.caso(tienda.get().hOsc), a = k ? this.lugarXZ(k.frio.n) : hu, b = k ? this.lugarXZ(k.tibio.n) : hu;
    const T: Toma[] = [
      { t: [mix(hu[0], hz[0], 0.4), 0, mix(hu[2], hz[2], 0.4)], d: 12.5, a: -0.62, p: 0.42, cx: 0.0 },
      { t: [mix(a[0], b[0], 0.5), 0, mix(a[2], b[2], 0.5) + 0.3], d: 7.8, a: -0.38, p: 0.66, cx: 0.32 },
      { t: [0.4, 0, -0.6], d: 15.5, a: -0.18, p: 0.98, cx: 0.34 },
      // recorrido por el Callejón: una toma por pueblo, de norte a sur
      ...PARADAS.map((n): Toma => { const q = this.lugarXZ(n); return { t: [q[0], 0, q[2]], d: 4.6, a: -0.5, p: 0.6, cx: 0.3 }; }),
      { t: [hz[0], 0, hz[2] - 1.6], d: 11.5, a: -0.78, p: 0.44, cx: 0.0 },
    ];
    T.forEach((q) => (q.t[1] = E.yEn(q.t[0], q.t[2]) * 0.6));
    if (!ESCRITORIO()) T.forEach((q, i) => { q.cx = 0; q.d *= 1.25; if (i === 1) q.t[2] += 1.2; else if (i >= 3 && i < 3 + PARADAS.length) q.t[2] += 0.5; }); // en celular, el lugar queda arriba del texto
    return T;
  }
  aplicarToma(s: number, inmediato = false) {
    if (!this.tomas) this.tomas = this.definirTomas();
    const T = this.tomas, i0 = clamp(Math.floor(s), 0, T.length - 1), i1 = Math.min(T.length - 1, i0 + 1), u = suave(s - i0), A = T[i0], B = T[i1];
    this.E.apuntar({ t: [mix(A.t[0], B.t[0], u), mix(A.t[1], B.t[1], u), mix(A.t[2], B.t[2], u)], d: mix(A.d, B.d, u), a: mix(A.a, B.a, u), p: mix(A.p, B.p, u) }, inmediato);
    this.E.corrXObj = mix(A.cx, B.cx, u);
  }
  medir() {
    const vh = innerHeight, r = $("s-res"), ve = $("s-ve"), cj = $("s-callejon"), el = $("s-elige");
    if (!r || !ve || !el) return;
    this.anclas = [[0, 0]];
    // la franja de día (arriba de #s-inicio) queda con la misma toma que #s-inicio: la cámara no se mueve mientras el sol se esconde
    const ini = $("s-inicio");
    if (ini) this.anclas.push([ini.offsetTop, 0]);
    this.anclas.push([r.offsetTop - vh * 0.1, 1], [r.offsetTop + r.offsetHeight - vh * 1.05, 1], [ve.offsetTop, 2]);
    if (cj) {
      // una parada por pueblo: la cámara se queda quieta en la primera mitad del tramo y vuela en la segunda
      const seg = (cj.offsetHeight - vh) / PARADAS.length;
      PARADAS.forEach((_, i) => { const y0 = cj.offsetTop + i * seg; this.anclas.push([y0, 3 + i], [y0 + seg * 0.55, 3 + i]); });
    }
    this.anclas.push([el.offsetTop - vh * 0.05, this.tomaElige()]);
    this.tomas = null;
  }
  private sDeScroll(y: number) {
    const a = this.anclas;
    for (let i = 0; i < a.length - 1; i++) {
      if (y <= a[i + 1][0]) { const u = (y - a[i][0]) / Math.max(1, a[i + 1][0] - a[i][0]); return mix(a[i][1], a[i + 1][1], clamp(u, 0, 1)); }
    }
    return a.length ? a[a.length - 1][1] : 0;
  }
  private pasoPortada(dt: number) {
    const e = tienda.get(), E = this.E;
    if (e.vista || e.cargando || this.volviendo) return;
    if (!this.anclas.length) this.medir();
    const y = scrollY, v = Math.abs(y - this.ultY) / Math.max(dt, 0.001);
    this.ultY = y; this.velScroll += (v - this.velScroll) * 0.1;
    if (this.previa) return;
    const sT = this.sDeScroll(y);
    // con movimiento reducido, la cámara salta de toma en toma (sin vuelo); explorando, la cámara es libre
    if (!e.explorar) this.aplicarToma(REDUCIDO ? Math.round(sT) : sT, REDUCIDO);
    const vh = innerHeight;
    let act = "s-inicio";
    ["s-inicio", "s-res", "s-ve", "s-callejon", "s-elige"].forEach((id) => { const el = $(id); if (el && y + vh * 0.5 >= el.offsetTop) act = id; });
    if (act !== e.seccion) { tienda.set({ seccion: act }); this.alCambiarSeccion(act); }
    // afinado de 27 a 3 km
    const r = $("s-res");
    if (r) {
      const pr = clamp((y - r.offsetTop) / (r.offsetHeight - vh), 0, 1), antes = clamp((y - (r.offsetTop - vh)) / vh, 0, 1);
      if (y < r.offsetTop) { E.res = mix(40, -1.5, suave(antes)); E.malla27Obj = antes > 0.6 ? 0.8 : 0; }
      else if (pr < 1) { E.res = mix(-1.5, 28, suave((pr - 0.12) / 0.7)); E.malla27Obj = pr < 0.8 ? 0.8 * (1 - suave((pr - 0.5) / 0.3)) : 0; }
      else { E.res = 99; E.malla27Obj = 0; }
      const u = suave((pr - 0.12) / 0.7), km = Math.round(mix(27, 3, u)), elKm = $("resKm");
      if (elKm && elKm.textContent !== `${km}`) { elKm.textContent = `${km}`; elKm.parentElement?.classList.toggle("fino", km <= 4); }
      const bar = $("resBar"); if (bar) bar.style.transform = `scaleX(${u})`;
      // cada número con su propio texto: la frase, la nota y las etiquetas cambian con el mapa
      const fase = faseRes(km), fr = $("resFrases");
      if (fr && fr.dataset.act !== fase) {
        fr.dataset.act = fase;
        const nota = $("resNota");
        if (nota) nota.textContent = fase === "27" ? ta("portada.res.nota.gfs") : fase === "3" ? ta("res.nota.afinado", { n: miles(this.M.C * this.M.F) }) : ta("res.nota.afinando");
        this.marcas.forEach((m) => { const b = m.el.querySelector<HTMLElement>("[data-27]"); if (b) b.textContent = (fase === "3" ? b.dataset.f3 : b.dataset[27]) ?? ""; });
      }
    }
    // recorrido por el Callejón: la parada que muestra el texto es la misma que mira la cámara
    const cj = $("s-callejon");
    if (cj) {
      const seg = (cj.offsetHeight - vh) / PARADAS.length, i = clamp(Math.floor((y - cj.offsetTop) / Math.max(1, seg) + 0.225), 0, PARADAS.length - 1);
      if (cj.dataset.act !== `${i}`) { cj.dataset.act = `${i}`; if (tienda.get().seccion === "s-callejon") this.resaltar(PARADAS[i]); }
    }
    // cintas que aceleran e inclinan con la velocidad
    const k = clamp(this.velScroll / 2500, 0, 1);
    document.querySelectorAll<HTMLElement>(".cinta-mov div").forEach((d, i) => {
      const x = Number(d.dataset.x ?? 0) - (40 + k * 600) * dt * (i ? -1 : 1), w = d.offsetWidth / 2 || 1;
      const xx = x < -w ? x + w : x > 0 ? x - w : x;
      d.dataset.x = `${xx}`;
      d.style.transform = `translateX(${xx}px) skewX(${-k * 12 * (i ? -1 : 1)}deg)`;
    });
    S.viento(k, e.modoOsc === 3 ? 0.6 : 0.3);
  }
  private alCambiarSeccion(id: string) {
    S.toque(true);
    // el recorrido por el Callejón muestra las heladas de la noche (lo que dice cada parada)
    const e = tienda.get(), modo = id === "s-res" ? 1 : id === "s-ve" ? e.modoOsc : id === "s-callejon" ? 4 : e.explorar ? 1 : 0;
    this.reconfigurar(modo, this.E.HUA);
    this.E.opObj = id === "s-res" ? 0.45 : 0.78;
    this.E.vientoObj = id === "s-res" ? 0.35 : id === "s-ve" ? (e.modoOsc === 3 ? 1 : 0.45) : id === "s-callejon" ? 0.3 : 1;
    if (e.explorar) return; // explorando, las etiquetas del punto tocado se quedan
    this.marcasPortada(id);
    if (id !== "s-ve") $("lectura")?.classList.remove("si");
  }

  /** Cambia la capa del mapa con una onda que nace en `centro`. */
  reconfigurar(modo: number, centro: readonly number[], dur = 1.5) {
    const E = this.E;
    if (modo === E.modoB && E.fr < 0) return;
    if (this.twReconf) { this.quitarTween(this.twReconf); this.twReconf = null; E.modoA = E.modoB; }
    E.modoA = E.modoB; E.modoB = modo; E.cen = [centro[0], centro[centro.length === 3 ? 2 : 1]];
    if (REDUCIDO) { E.modoA = modo; E.fr = -1; return; }
    this.twReconf = this.tween(dur, (u) => { E.fr = mix(0.01, 30, facil(u)); }, () => { E.fr = -1; E.modoA = modo; this.twReconf = null; });
  }

  ponerModoOsc(m: number) {
    const p = this.E.tocar(this.E.W * 0.62, this.E.H * 0.5);
    tienda.set({ modoOsc: m });
    this.reconfigurar(m, p ? [p[0], p[2]] : this.E.HUA);
    this.E.vientoObj = m === 3 ? 1 : 0.45;
    S.toque(true);
  }
  ponerHoraOsc(h: number) { tienda.set({ hOsc: h }); this.ponerCamposHora(h); }
  alternarReproduccionOsc() {
    if (this.relojOsc) { clearInterval(this.relojOsc); this.relojOsc = null; tienda.set({ reproduciendoOsc: false }); return; }
    tienda.set({ reproduciendoOsc: true });
    this.relojOsc = window.setInterval(() => this.ponerHoraOsc((tienda.get().hOsc + 1) % this.M.H), 380);
  }

  private ponerCamposHora(h: number) {
    this.E.ponerCampos(this.M.campo(h), this.M.grueso(h), this.M.isocero(h));
  }

  /* ---------- lectura bajo el cursor (portada) ---------- */
  private cercano(p: readonly number[], filtro?: (n: string) => boolean) {
    let L = this.M.lugares[0], bd = 1e9;
    for (const x of this.M.lugares) {
      if (filtro && !filtro(x.n)) continue;
      const q = this.E.lugar(x), d = Math.hypot(q[0] - p[0], q[2] - p[2]);
      if (d < bd) { bd = d; L = x; }
    }
    return { L, d: bd };
  }
  private leer() {
    const e = tienda.get(), E = this.E, el = $("lectura");
    if (e.vista || e.cargando) { E.hover = 0; return; }
    const p = this.ptr.enLienzo ? E.tocar(this.ptr.x, this.ptr.y) : null;
    if (!p) { E.hover = 0; el?.classList.remove("si"); return; }
    E.hover = 1; E.cur = [p[0], p[2]];
    if (e.seccion !== "s-ve" || !el) return;
    const cf = E.aCelda(p[0], p[2]), c = Math.round(cf[0]), f = Math.round(cf[1]), M = this.M;
    if (c < 0 || f < 0 || c >= M.C || f >= M.F) el.innerHTML = `<h4>${ta("lectura.fuera.t")}</h4><span>${ta("lectura.fuera.d")}</span>`;
    else {
      const d = M.punto(f, c, e.hOsc), cer = this.cercano(p), m = M.minimaNoche(f, c, 0);
      el.innerHTML = `<h4>${cer.d < 0.5 ? ta("lectura.cerca", { lugar: corto(cer.L.n) }) : ta("lectura.aqui")}</h4>` +
        `<span>${ta("lectura.altura")}</span> ${miles(E.altM(p[0], p[2]))} m<br><span>${ta("lectura.temp")}</span> ${fmt(d.T)} °C<br><span>${ta("lectura.humedad")}</span> ${Math.round(d.RH)} %<br>` +
        `<span>${ta("lectura.viento")}</span> ${Math.round(d.kmh)} km/h<br><span>${ta("lectura.minNoche")}</span> ${fmt(m.T)} °C`;
    }
    // sin salirse de la pantalla (en un celular el dedo suele estar cerca del borde derecho)
    const x = Math.max(4, Math.min(this.ptr.x, innerWidth - el.offsetWidth - 26)), y = Math.max(4, Math.min(this.ptr.y, innerHeight - el.offsetHeight - 22));
    el.style.left = `${x}px`; el.style.top = `${y}px`; el.classList.add("si");
  }

  /* ---------- tarjetas «¿Para qué lo va a usar?» ---------- */
  private resumenes(i: Idioma) {
    const M = this.M, tx = horasDe(M, i), t = fnT(i), R: Record<string, Resumen> = {};
    const L = M.lugar("Recuay"), m = M.minimaNoche(L.f, L.c, 0);
    const nivT: 0 | 1 | 2 = m.T <= -3 ? 2 : m.T <= 0 ? 1 : 0, noche0 = nocheDe(M.noches[0], i, false, t("noche.1")).toLowerCase();
    // pueblo más frío de los que hielan esta noche (mismos cortes que calcChacra)
    const hielan = this.PUEBLOS.map((n) => calcChacra(M, n, 0)).filter((k) => k.cat !== "no").sort((a, b) => a.m.T - b.m.T);
    R.chacra = m.T <= 0
      ? { lugar: "Recuay", b: `${fmt(m.T, 0)}°`, s: t("resumen.chacra.s", { lugar: "Recuay", noche: noche0, hora: tx.horaAP(m.h) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: nivT, claro: false } }
      : { lugar: "Recuay", b: t("ui.res.chacra.nohiela.b"), s: t("ui.res.chacra.nohiela.s", { noche: noche0, lugar: "Recuay", temp: fmt(m.T, 0) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: 0, claro: true } };
    const Noche0 = noche0.charAt(0).toUpperCase() + noche0.slice(1);
    if (hielan.length) R.chacra.alerta = t("ui.res.chacra.alerta", { Noche: Noche0, lugar: corto(hielan[0].L.n) });
    const v = ventana(M, "Laguna 69");
    const semV = v.mejor ? "verde" : v.horas.some((d) => d.sem === "ambar") ? "ambar" : "rojo";
    R.subir = { lugar: "Laguna 69", b: v.mejor ? tx.horaAP(v.mejor.ini) : "—", s: v.mejor ? t("resumen.subir.s", { lugar: "Laguna 69", dia: tx.diaTxt(v.mejor.ini) }) : t("resumen.subir.sin", { n: M.H, lugar: "Laguna 69" }), cat: { t: semPalabra(semV, i), c: SEMC[semV], nivel: NIVEL_SEM[semV], claro: semV === "ambar" } };
    if (!v.mejor) R.subir.alerta = t("ui.res.subir.alerta", { lugar: "Laguna 69" });
    // mismo cálculo que la vista «Voy a viajar» al abrir: ruta del túnel, salida de la madrugada, sentido ida
    const hm = horaMadrugada(M), rutaT = rutasCubiertas(M).find((r) => r.id === "olimpica");
    const tr = (rutaT ? planViaje(rutaT, hm, "ida", datosPaso(M)).tramos : []).filter((p) => p.riesgo === "alto" || p.riesgo === "medio"), n = tr.length;
    const rV = tr.some((p) => p.riesgo === "alto") ? "alto" : n ? "medio" : "bajo";
    // «probable» solo para Peligro y «posible» para Cuidado (como el titular de «Voy a viajar»)
    const nP = tr.filter((p) => p.riesgo === "alto").length, nC = n - nP;
    // la hora de la madrugada con el nombre de esa noche («esta madrugada a las 5 a. m.»), como en «Mi chacra»
    const cuandoV = M.noches[0]?.horas.includes(hm) ? `${noche0} ${aLas(tx.hl(hm), i)}` : tx.cuando(hm);
    const hieloS = nP && nC ? t("v.res.viajar.ambos", { p: nP, c: nC, cuando: cuandoV }) : nC ? t("v.res.viajar.posible", { cuando: cuandoV }) : t("resumen.viajar.s", { cuando: cuandoV });
    R.viajar = { lugar: "Túnel Punta Olímpica", b: t(n === 1 ? "resumen.viajar.b.uno" : "resumen.viajar.b.varios", { n }), s: hieloS, cat: { t: riesgoPalabra(rV, i), c: RIESGO_HEX[rV], nivel: NIVEL_RIESGO[rV], claro: rV === "medio" } };
    if (n) R.viajar.alerta = t("ui.res.viajar.alerta", { Noche: Noche0 });
    const sc = M.sectores(0), al = sc.filter((s) => s.prioridad === "Alta").length;
    const pD = al ? "Alta" : sc.some((s) => s.prioridad === "Media") ? "Media" : "Baja";
    const conHelada = sc.filter((s) => s.helada > 0).length;
    const catD: CatResumen = { t: prioridadPalabra(pD, i), c: PRIC[pD], nivel: pD === "Alta" ? 2 : pD === "Media" ? 1 : 0, claro: pD === "Media" };
    R.distrito = al
      ? { lugar: "Carhuaz", b: `${al}`, s: t(al === 1 ? "resumen.distrito.s.uno" : "resumen.distrito.s.varios", { noche: noche0 }), cat: catD, alerta: t(al === 1 ? "ui.res.distrito.alerta.uno" : "ui.res.distrito.alerta.varios", { Noche: Noche0, n: al }) }
      : conHelada
        ? { lugar: "Carhuaz", b: `${conHelada}`, s: t(conHelada === 1 ? "ui.res.distrito.helada.uno" : "ui.res.distrito.helada.varios", { noche: noche0 }), cat: catD }
        : { lugar: "Carhuaz", b: t("etq.no"), s: t("ui.res.distrito.ninguno", { noche: noche0 }), cat: catD };
    R.como = { lugar: "Huaraz", b: "27→3", s: t("resumen.como.s") };
    return R;
  }
  /** Al pasar por una tarjeta, la cámara va al lugar de su respuesta. */
  previsualizar(v: string | null) {
    if (tienda.get().vista || !matchMedia("(hover:hover)").matches) return;
    this.previa = v;
    if (!v) { this.resaltar(null); return; }
    const L = this.M.lugar(this.resumen[v].lugar), p = this.E.lugar(L);
    this.E.apuntar({ t: [p[0], p[1] * 0.8, p[2]], d: v === "como" ? 14 : 5.2, a: -0.7, p: v === "como" ? 0.9 : 0.42 });
    this.E.corrXObj = 0; this.resaltar(L.n); S.toque();
  }

  /* ================= etiquetas proyectadas ================= */
  limpiarMarcas() { this.marcas.forEach((m) => m.el.remove()); this.marcas = []; }
  private marca(p: V3, html: string, alClic?: () => void): Marca {
    const el = document.createElement("div");
    el.className = "et"; el.innerHTML = html;
    $("anot")?.appendChild(el);
    if (alClic) {
      // etiqueta con acción: botón accesible (clic, Enter o Espacio)
      el.style.pointerEvents = "auto"; el.classList.add("accion"); el.setAttribute("role", "button"); el.tabIndex = 0;
      el.setAttribute("aria-label", (el.textContent ?? "").replace(/\s+/g, " ").trim());
      el.addEventListener("click", (ev) => { ev.stopPropagation(); alClic(); });
      el.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alClic(); } });
    } else el.setAttribute("aria-hidden", "true");
    const m: Marca = { p, el };
    this.marcas.push(m);
    return m;
  }
  private etOsc(n: string, linea: string) {
    return `<div class="et-o"><div class="caja">${corto(n).toUpperCase()}<b>${linea}</b></div><div class="tallo"></div><div class="rombo"></div></div>`;
  }
  private resaltar(n: string | null) {
    const e = tienda.get(), sol = e.seccion === "s-elige" && !e.vista, cj = e.seccion === "s-callejon" && !e.vista;
    this.marcas.forEach((m) => {
      if (!m.n) return;
      m.el.style.opacity = sol ? (m.n === n ? "1" : "0") : !n || m.n === n ? "1" : "0.25";
      // recorrido: la parada actual se agranda con su pronóstico y nunca se esconde tras otra etiqueta
      if (cj) { m.el.classList.toggle("activa", m.n === n); m.pr = m.n !== n; m.w = 0; }
    });
  }
  /** Vista a la que lleva cada etiqueta de «¿Para qué lo va a usar?». */
  private vistaDeLugar(n: string): Vista {
    const v = (["chacra", "subir", "viajar", "distrito"] as const).find((k) => this.resumen[k].lugar === n);
    return v ?? "chacra";
  }
  /** Portada: suelta la cámara (girar, acercar, sin volver sola) o vuelve al recorrido guiado. */
  explorar(on: boolean) {
    if (tienda.get().vista) return;
    tienda.set({ explorar: on });
    if (on) {
      this.limpiarMarcas(); this.E.hover = 0; $("lectura")?.classList.remove("si"); S.toque(true);
      if (this.E.modoB === 0) this.reconfigurar(1, this.E.HUA); // sin capa en este paso: la temperatura de la hora mostrada
      return;
    }
    this.arrastre.a = this.arrastre.p = 0;
    const id = tienda.get().seccion; if (id) this.alCambiarSeccion(id);
  }
  /** Clic en el relieve de la portada: la cámara va al punto y una tarjetita muestra su pronóstico
      (temperatura a la hora mostrada, altura y si hiela esta noche) con un enlace a «Mi chacra». */
  verPunto(p: readonly number[], nombre?: string) {
    const M = this.M, E = this.E, e = tienda.get(), cf = E.aCelda(p[0], p[2]), c = Math.round(cf[0]), f = Math.round(cf[1]);
    if (c < 0 || f < 0 || c >= M.C || f >= M.F) return;
    if (!e.explorar) tienda.set({ explorar: true });
    this.limpiarMarcas();
    const i = idiomaActual(), d = M.punto(f, c, e.hOsc), m = M.minimaNoche(f, c, 0), alt = E.altM(p[0], p[2]);
    const cer = this.cercano(p), pb = this.cercano(p, (n) => this.PUEBLOS.includes(n)).L.n;
    const titulo = nombre ? corto(nombre) : cer.d < 0.5 ? ta("lectura.cerca", { lugar: corto(cer.L.n) }) : ta("lectura.aqui");
    const ver = m.T <= -3 ? "portada.cj.fuerte" : m.T <= 0 ? "portada.cj.helada" : m.T <= 3 ? "portada.cj.cerca" : "portada.cj.no";
    const nivel: 0 | 1 | 2 = m.T <= -3 ? 2 : m.T <= 0 ? 1 : 0;
    const html = `<div class="punto-t" role="dialog" aria-label="${titulo}"><button class="cerrar" type="button" aria-label="${ta("v.punto.cerrar")}">×</button>` +
      `<h4>${titulo}</h4><p><b>${fmt(d.T)} °C</b> ${ta("v.punto.cuando", { cuando: this.tx.cuando(e.hOsc) })} · ${miles(alt)} m</p>` +
      `<p><span class="cj-et"><i style="background:${fondoCategoria(colorT(m.T), nivel)}"></i>${palabraTempI(m.T, i)}</span> ${ta("lectura.minNoche").toLowerCase()} ${fmt(m.T)} °C · ${ta(ver)}</p>` +
      `<button class="ir" type="button">${ta("portada.cj.ver", { pueblo: corto(pb) })} →</button></div>`;
    const mk = this.marca([p[0], p[1] + 0.02, p[2]], html);
    mk.el.removeAttribute("aria-hidden"); mk.el.style.pointerEvents = "auto"; mk.el.classList.add("punto");
    mk.el.querySelector(".cerrar")?.addEventListener("click", (ev) => { ev.stopPropagation(); this.limpiarMarcas(); });
    mk.el.querySelector(".ir")?.addEventListener("click", (ev) => { ev.stopPropagation(); this.abrirChacra(pb); });
    E.volar({ t: [p[0], p[1] * 0.8, p[2]], d: 4.2, p: 0.5 }, REDUCIDO ? 0.01 : 1.4, undefined, 0.4);
    E.corrXObj = 0; S.soplo(1.2);
  }
  /** Abre «Mi chacra» con ese pueblo. */
  abrirChacra(n: string) { tienda.set({ pueblo: n }); this.irA("chacra"); }
  /** Etiqueta chica (solo nombre y altura) para ubicar pueblos y nevados. */
  private etChica(n: string) {
    return `<div class="et-o chica"><div class="caja">${corto(n).toUpperCase()} <small>${miles(this.M.lugar(n).alt)} m</small></div><div class="tallo"></div><div class="rombo"></div></div>`;
  }
  /** Pueblos y nevados con nombre en cada paso de la portada (en orden de importancia). */
  private static GEO: Record<string, string[]> = {
    "s-inicio": ["Caraz", "Yungay", "Carhuaz", "Recuay", "Alpamayo (cumbre)", "Chacas", "Marcará", "Mancos", "Cátac"],
    "s-res": ["Huascarán", "Huaraz", "Caraz", "Yungay", "Carhuaz", "Mancos", "Marcará", "Chacas", "Yanama", "Recuay", "Cátac", "Laguna 69"],
    "s-ve": ["Huascarán", "Huaraz", "Caraz", "Yungay", "Carhuaz", "Recuay", "Chiquián", "Huari", "Chacas", "Cátac", "Piscobamba", "Chavín de Huántar", "Alpamayo (cumbre)", "Aija"],
  };
  private marcasPortada(id: string) {
    this.limpiarMarcas();
    const M = this.M, movil = !ESCRITORIO(), grandes: [string, string][] = [];
    if (id === "s-inicio") grandes.push(["Huascarán", `${miles(M.lugar("Huascarán").alt)} m`], ["Huaraz", ta("marca.huaraz")]);
    if (id === "s-elige") grandes.push(...(["chacra", "subir", "viajar", "distrito"] as const).map((v): [string, string] => [this.resumen[v].lugar, this.resumen[v].b]));
    if (id === "s-callejon") {
      // cada parada con su pronóstico junto al pueblo: mínima de la noche, hora, palabra y color
      const i = idiomaActual(), noche = nocheDe(M.noches[0], i, false, ta("noche.1"));
      PARADAS.forEach((n) => {
        const k = calcChacra(M, n, 0), T = k.m.T, nivel: 0 | 1 | 2 = T <= -3 ? 2 : T <= 0 ? 1 : 0;
        const linea = `<span class="cj-et"><i style="background:${fondoCategoria(colorT(T), nivel)}"></i>${palabraTempI(T, i)} · ${fmt(T)} °C</span><small class="cj-et-mas">${ta("portada.cj.alt", { alt: miles(k.L.alt) })} · ${ta("portada.cj.minima", { noche })} ${fmt(T)} °C ${aLas(this.tx.hl(k.m.h), i)}</small>`;
        const m = this.marca(this.E.lugar(M.lugar(n), 0.02), this.etOsc(n, linea), () => this.abrirChacra(n)); m.n = n; m.pr = true;
      });
    }
    const k = id === "s-res" ? this.caso(tienda.get().hOsc) : null;
    if (k) {
      // los dos pueblos del caso real: con 27 km muestran el mismo valor; con 3 km, cada uno el suyo
      const tres = $("resFrases")?.dataset.act === "3";
      for (const q of [k.frio, k.tibio]) {
        const v27 = `27 km: ${fmt(k.gfs)} °C`, v3 = `3 km: ${fmt(q.T)} °C`;
        const m = this.marca(this.E.lugar(M.lugar(q.n), 0.02), this.etOsc(q.n, `<span data-27="${v27}" data-f3="${v3}">${tres ? v3 : v27}</span>`));
        m.n = q.n; m.pr = true;
      }
    }
    // los pueblos de «Mi chacra» llevan a su chacra; los demás, a la tarjeta del lugar
    const accion = (n: string) => (this.PUEBLOS.includes(n) ? () => this.abrirChacra(n) : () => this.verPunto(this.E.lugar(M.lugar(n)), n));
    grandes.forEach(([n, linea]) => { const m = this.marca(this.E.lugar(M.lugar(n), 0.02), this.etOsc(n, linea), id === "s-elige" ? () => this.irA(this.vistaDeLugar(n)) : accion(n)); m.n = n; m.pr = id !== "s-elige"; });
    const usados = new Set(this.marcas.map((m) => m.n));
    // en celular, pocas etiquetas: solo las más importantes
    (Escena.GEO[id] ?? []).filter((n) => !usados.has(n)).slice(0, movil ? 3 : 99).forEach((n) => {
      const m = this.marca(this.E.lugar(M.lugar(n), 0.02), this.etChica(n), accion(n)); m.pr = true;
    });
    if (id === "s-elige") this.resaltar(null);
    if (id === "s-callejon") this.resaltar(PARADAS[Number($("s-callejon")?.dataset.act ?? 0)]);
  }
  private pasoMarcas() {
    const e = tienda.get(), E = this.E;
    // zonas ocupadas: el texto del paso actual y las etiquetas ya puestas (no se tapan entre sí)
    const plano = rotulosPlano.get(E);
    const ocup: [number, number, number, number][] = [];
    const vistaMovil = !!e.vista && !ESCRITORIO() && E.H > 500;
    if (vistaMovil) {
      document.querySelectorAll("#barra, .ver-mapa, #vistas .ayuda-boton, .barra-cultivos, .caso-mapa, #vistas .panel, #vistas .reloj, .globo-mapa.hoja").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height) ocup.push([r.left, r.top, r.right, r.bottom]);
      });
    }
    if (!e.vista && e.seccion && e.seccion !== "s-elige") {
      const rango = document.createRange();
      document.querySelectorAll<HTMLElement>(`#${e.seccion} [data-obst] > *`).forEach((el) => {
        // lo que ocupa el texto (no el ancho entero del bloque)
        rango.selectNodeContents(el);
        const r = rango.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).opacity !== "0") ocup.push([r.left - 10, r.top - 10, r.right + 10, r.bottom + 10]);
      });
      const barra = $("barra")?.getBoundingClientRect();
      if (barra) ocup.push([barra.left, -1e4, barra.right, barra.bottom + 4]);
    }
    const secundaria = (m: Marca) => {
      const clases = m.el.firstElementChild?.classList;
      return m.pr || m.col || (clases?.contains("chip-m") && !clases.contains("sel"));
    };
    const marcas = plano || vistaMovil
      ? [...this.marcas.filter((m) => !secundaria(m)), ...this.marcas.filter(secundaria)]
      : this.marcas;
    for (const m of marcas) {
      let p = m.p;
      if (E.res < 40) { const g = E.resG(p[0], p[2]); p = [p[0], mix(p[1], E.yGrueso(p[0], p[2]) + 0.02, g), p[2]]; }
      const s = E.proyectar(p), izq = !ESCRITORIO() ? -60 : e.vista ? 575 : -60;
      const lejos = plano && secundaria(m) && E.cam.d > (ESCRITORIO() ? 20 : 14);
      const fuera = lejos || s[2] <= 0 || s[0] < izq || s[0] > E.W + 60 || s[1] < (vistaMovil ? 0 : 70) || s[1] > E.H + 80;
      let tapada = false;
      if (!fuera && (vistaMovil || (plano ? m.el.style.opacity !== "0" : (m.pr && !e.vista) || (m.col && e.vista)))) {
        if (vistaMovil || !m.w) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
        const margen = vistaMovil ? 6 : 4;
        const R: typeof ocup[number] = [s[0] - m.w / 2 - margen, s[1] - (m.h ?? 0) - margen, s[0] + m.w / 2 + margen, s[1] + margen];
        if (
          (vistaMovil && (R[0] < 0 || R[2] > E.W || R[1] < 0 || R[3] > E.H)) ||
          ((vistaMovil || !plano || secundaria(m)) && ocup.some((o) => R[0] < o[2] && R[2] > o[0] && R[1] < o[3] && R[3] > o[1]))
        ) tapada = true;
        else ocup.push(R);
      }
      const oculta = fuera || tapada || E.rev < 30;
      m.el.classList.toggle("oculta", oculta);
      if (plano || m.el.inert || vistaMovil) m.el.inert = (plano || vistaMovil) && (oculta || m.el.style.opacity === "0");
      if (!fuera) m.el.style.transform = `translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`;
    }
    plano?.(ocup);
  }

  /* ================= puntero ================= */
  private escucharEventos() {
    const E = this.E, cv = $("lienzo") as HTMLCanvasElement;
    const on = <K extends keyof WindowEventMap>(t: K, fn: (ev: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(t, fn, o); this.limpiar.push(() => window.removeEventListener(t, fn, o));
    };
    let leerPend = false;
    const alMover = (ev: PointerEvent) => {
      this.mx = ev.clientX; this.my = ev.clientY; this.ptr.x = ev.clientX; this.ptr.y = ev.clientY;
      const t = ev.target as HTMLElement | null;
      // sobre etiquetas con acción o la tarjeta del punto, el puntero normal
      this.ptr.enLienzo = t === cv || t === document.body || (!!t?.closest?.("#anot") && !t.closest(".accion,.punto"));
      document.body.classList.toggle("cursor-propio", this.ptr.enLienzo && !tienda.get().vista && !tienda.get().cargando);
      const cursor = $("cursor");
      if (cursor && !tienda.get().vista && t?.closest) {
        const sob = t.closest("button,a,[data-cursor],.op");
        cursor.classList.toggle("sobre", !!sob || this.ptr.enLienzo);
        const sp = cursor.querySelector("span");
        if (sp) sp.textContent = sob ? sob.getAttribute("data-cursor") ?? "" : this.ptr.enLienzo ? ta(tienda.get().seccion === "s-ve" ? "cursor.leer" : "cursor.explorar") : "";
      }
      if (!leerPend) { leerPend = true; requestAnimationFrame(() => { leerPend = false; this.leer(); }); }
    };
    on("pointermove", alMover, { passive: true });
    // en pantallas táctiles un toque no mueve el puntero: el toque también lee el dato del lugar
    on("pointerdown", (ev) => { if (ev.pointerType !== "mouse") alMover(ev); }, { passive: true });
    const alSalir = () => { this.ptr.enLienzo = false; E.hover = 0; document.body.classList.remove("cursor-propio"); };
    document.addEventListener("pointerleave", alSalir);
    this.limpiar.push(() => document.removeEventListener("pointerleave", alSalir));
    on("scroll", () => { if (!tienda.get().cargando) this.revelarVisibles(); }, { passive: true });
    on("resize", () => { this.medir(); if (tienda.get().vista) E.corrXObj = this.corrVista(); });
    on("keydown", (ev) => {
      const t = ev.target as HTMLElement;
      if (ev.code === "Space" && tienda.get().vista === "como" && !ev.repeat && t.tagName !== "SELECT" && t.tagName !== "BUTTON") { ev.preventDefault(); this.ver27(true); }
    });
    on("keyup", (ev) => { if (ev.code === "Space" && tienda.get().vista === "como") this.ver27(false); });
    // arrastre: en la portada gira un poco y vuelve; en las vistas (y explorando la portada) orbita y se queda
    const A = this.arrastre, dedos = new Map<number, [number, number]>();
    let pinza: { d0: number; cam: number; m0: [number, number]; t0: [number, number, number] } | null = null;
    const libre = () => !!tienda.get().vista || tienda.get().explorar;
    // desplazar el mapa: clic derecho, Mayús/Ctrl + arrastre, dos dedos, o arrastre simple en el modo sin 3D (norte arriba)
    const plano = () => modo3d.get().sin3d;
    let mover2: { x: number; y: number; t0: [number, number, number]; izq: boolean } | null = null;
    const desplazar = (t0: [number, number, number], dx: number, dy: number) => {
      const a = plano() ? 0 : E.camObj.a, k = E.camObj.d * 0.0016, ca = Math.cos(a), sa = Math.sin(a);
      // derecha en pantalla = (cos a, 0, −sin a); hacia adelante = (−sin a, 0, −cos a): el terreno sigue al puntero
      E.apuntar({ t: [t0[0] - (dx * ca + dy * sa) * k, t0[1], t0[2] - (-dx * sa + dy * ca) * k] });
      if (E.vuelo) E.terminarVuelo();
    };
    cv.addEventListener("contextmenu", (ev) => { if (libre()) ev.preventDefault(); });
    const abajo = (ev: PointerEvent) => {
      A.activo = true; A.movio = false; A.x = ev.clientX; A.y = ev.clientY;
      dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()]; pinza = { d0: Math.hypot(p[0] - q[0], p[1] - q[1]), cam: E.camObj.d, m0: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], t0: [...E.camObj.t] as [number, number, number] }; mover2 = null; A.movio = true; return; }
      if (libre() && (ev.button === 2 || ev.button === 1 || ev.shiftKey || ev.ctrlKey || plano())) {
        ev.preventDefault(); mover2 = { x: ev.clientX, y: ev.clientY, t0: [...E.camObj.t] as [number, number, number], izq: ev.button === 0 && !ev.shiftKey && !ev.ctrlKey }; tienda.set({ girar: false });
        try { cv.setPointerCapture(ev.pointerId); } catch { /* puntero ya liberado */ } return;
      }
      if (libre()) { A.a0 = E.camObj.a; A.p0 = E.camObj.p; tienda.set({ girar: false }); } else { A.a0 = A.a; A.p0 = A.p; }
      try { cv.setPointerCapture(ev.pointerId); } catch { /* puntero ya liberado */ }
    };
    const mover = (ev: PointerEvent) => {
      if (dedos.has(ev.pointerId)) dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
      // dos dedos: acercar o alejar
      if (pinza && dedos.size === 2 && libre()) {
        const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        desplazar(pinza.t0, (p[0] + q[0]) / 2 - pinza.m0[0], (p[1] + q[1]) / 2 - pinza.m0[1]);
        this.acercarMapa(pinza.cam * pinza.d0 / Math.max(d, 1)); return;
      }
      if (mover2) { const dx = ev.clientX - mover2.x, dy = ev.clientY - mover2.y; if (Math.abs(dx) + Math.abs(dy) > 4) A.movio = true; desplazar(mover2.t0, dx, dy); return; }
      if (!A.activo) return;
      const dx = ev.clientX - A.x, dy = ev.clientY - A.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) A.movio = true;
      if (libre()) { E.apuntar({ a: A.a0 - dx * 0.005, p: clamp(A.p0 + dy * 0.004, 0.12, 1.35) }); if (E.vuelo) E.terminarVuelo(); }
      else { A.a = A.a0 - dx * 0.003; A.p = clamp(A.p0 + dy * 0.002, -0.2, 0.3); }
    };
    const arriba = (ev: PointerEvent) => {
      dedos.delete(ev.pointerId); if (dedos.size < 2) pinza = null;
      if (mover2) { const izq = mover2.izq; mover2 = null; if (A.movio || !izq) { A.activo = false; return; } }
      if (!A.activo) return;
      A.activo = false;
      if (A.movio) return;
      if (tienda.get().vista) this.tocarMapa(ev.clientX, ev.clientY);
      else { const p = E.tocar(ev.clientX, ev.clientY); if (p) this.verPunto(p); }
    };
    const rueda = (ev: WheelEvent) => { if (!libre()) return; ev.preventDefault(); this.acercarMapa(E.camObj.d * Math.exp(ev.deltaY * 0.0012)); };
    cv.addEventListener("pointerdown", abajo); cv.addEventListener("pointermove", mover); cv.addEventListener("pointerup", arriba); cv.addEventListener("pointercancel", arriba);
    cv.addEventListener("wheel", rueda, { passive: false });
    this.limpiar.push(() => { cv.removeEventListener("pointerdown", abajo); cv.removeEventListener("pointermove", mover); cv.removeEventListener("pointerup", arriba); cv.removeEventListener("pointercancel", arriba); cv.removeEventListener("wheel", rueda); });
  }
  private acercarMapa(distancia: number) {
    const E = this.E, d = clamp(distancia, 1.2, Math.max(22, E.camObj.d));
    if (d < E.camObj.d && tienda.get().vista) tienda.set({ focoMapa: true });
    E.apuntar({ d });
  }
  private pasoPuntero(dt: number) {
    const e = tienda.get(), E = this.E, A = this.arrastre, cursor = $("cursor");
    if (cursor) cursor.style.transform = `translate(${this.mx}px,${this.my}px)`;
    const px = e.vista ? 0 : (this.mx / innerWidth - 0.5) * 0.07, py = e.vista ? 0 : (this.my / innerHeight - 0.5) * 0.035;
    E.parallax[0] += (px + A.a - E.parallax[0]) * (1 - Math.exp(-dt * 3));
    E.parallax[1] += (py + A.p - E.parallax[1]) * (1 - Math.exp(-dt * 3));
    if (!A.activo && !e.vista) { A.a *= Math.exp(-dt * 1.5); A.p *= Math.exp(-dt * 1.5); }
    // peso variable de las letras del título según la cercanía del puntero
    if (!e.vista && !REDUCIDO && scrollY < innerHeight) {
      document.querySelectorAll<HTMLElement>("#titulo .l").forEach((l) => {
        const r = l.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - this.mx, r.top + r.height / 2 - this.my);
        l.style.fontWeight = `${Math.round(200 + 500 * Math.max(0, 1 - d / 220))}`;
      });
    }
  }
  revelarVisibles() {
    document.querySelectorAll<HTMLElement>("[data-split],[data-rev]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0) el.classList.add("visto");
    });
    document.querySelectorAll<HTMLElement>("#portada .ceja").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.95 && r.bottom > 0) el.classList.add("visto");
    });
  }

  /* ================= navegación ================= */
  irA(v: string, desdeHash = false) {
    if (tienda.get().cargando) return;
    if (!desdeHash) history.replaceState(null, "", `#${v}`);
    if (v === "inicio") { if (tienda.get().vista) this.aPortada(true); else scrollTo({ top: 0, behavior: REDUCIDO ? "auto" : "smooth" }); return; }
    if (!(VISTAS as string[]).includes(v)) return;
    this.irAVista(v as Vista);
  }
  irASeccion(id: string) { const el = $(id); if (el) scrollTo({ top: el.offsetTop, behavior: REDUCIDO ? "auto" : "smooth" }); }

  private corrVista() { return ESCRITORIO() ? clamp(560 / innerWidth, 0, 0.45) : 0; }

  /** Noche en el mapa: la portada es siempre de noche; las vistas, siempre de día. */
  private esNoche() { return !tienda.get().vista; }
  /** Progreso de la noche en la portada: 0 arriba (franja de día), 1 cuando #s-inicio llega arriba de la pantalla. */
  private progresoNoche() {
    const ini = $("s-inicio");
    return clamp(scrollY / Math.max(1, ini ? ini.offsetTop : innerHeight), 0, 1);
  }

  irAVista(v: Vista, inmediato = false) {
    const e = tienda.get(), E = this.E, desdePortada = !e.vista;
    if (e.vista === v) return;
    if (e.recorrido) this.pararRecorrido();
    this.previa = null; E.hover = 0; $("lectura")?.classList.remove("si"); this.arrastre.a = this.arrastre.p = 0;
    tienda.set({ vista: v, vistaLista: false, mantener27: false, explorar: false, fria: false, focoMapa: false, globo: null });
    // «Voy a subir» abre en la hora que recomienda (inicio de la mejor ventana o la menos dura);
    // solo al entrar o al cambiar de destino: después la hora queda donde la persona la ponga
    if (v === "subir") tienda.set({ hora: horaInicialSubir(ventana(this.M, e.destino)) });
    // «Voy a viajar» desde la portada abre en la misma salida (madrugada, ida) que anuncia su tarjeta
    if (v === "viajar" && desdePortada) tienda.set({ hora: horaMadrugada(this.M), sentido: "ida" });
    S.toque();
    const cfg = this.mapa(v);
    if (desdePortada) {
      S.modo(false);
      tienda.set({ saliendo: true });
      this.limpiarMarcas(); E.res = 99; E.malla27Obj = 0;
      if (this.relojOsc) this.alternarReproduccionOsc();
      this.ponerCamposHora(tienda.get().hora);
      const dur = inmediato || REDUCIDO ? 0.01 : 3.0, alba = $("alba");
      if (!inmediato) { S.soplo(dur); setTimeout(() => S.amanecer(true), dur * 450); }
      // de la portada (noche) a la vista (día): el vuelo trae el resplandor del alba
      this.tween(dur, (u) => {
        if (alba) alba.style.opacity = (Math.sin(Math.PI * clamp((u - 0.25) / 0.55, 0, 1)) * 0.9).toFixed(3);
      });
      setTimeout(() => tienda.set({ enVista: true }), inmediato ? 0 : dur * 420);
      E.modoA = 0; E.modoB = 0; E.fr = -1;
      this.montarVista(v);
      E.corrXObj = this.corrVista();
      E.volar(cfg.cam, dur, () => this.llegar(v, cfg), inmediato ? 0 : null);
      if (inmediato) { E.terminarVuelo(); E.corrX = E.corrXObj; }
    } else {
      if (v === "subir") this.ponerCamposHora(tienda.get().hora);
      this.montarVista(v);
      E.volar(cfg.cam, REDUCIDO ? 0.01 : 1.9, () => this.llegar(v, cfg));
      S.soplo(1.9);
    }
  }
  private llegar(v: Vista, cfg: ConfigVista) {
    if (tienda.get().vista !== v) return;
    tienda.set({ saliendo: false, vistaLista: true });
    this.reconfigurar(cfg.modo, cfg.cam.t, 1.6);
    this.E.opObj = cfg.op; this.E.vientoObj = cfg.viento;
    const alba = $("alba"); if (alba) alba.style.opacity = "0";
    this.marcasVista(v, true);
    if (v === "viajar" && this.planVial) this.centrar();
  }
  /** Vuelve de una vista a la portada: al final de la portada (tarjetas) o, con `arriba`, al título. */
  aPortada(arriba = false) {
    if (this.volviendo) return;
    this.volviendo = true;
    const E = this.E;
    if (tienda.get().recorrido) this.pararRecorrido();
    if (this.reloj) this.alternarReproduccion();
    tienda.set({ vista: null, vistaLista: false, girar: false, mantener27: false });
    this.limpiarMarcas(); E.columnas([]); E.cinta([]); E.lineas([]); E.malla27Obj = 0;
    E.ponerNoche(this.M.nocheCampo(tienda.get().noche)); // la portada, siempre con el pronóstico de hoy
    S.modo(true); S.soplo(2.6); setTimeout(() => S.amanecer(false), 900);
    const dur = REDUCIDO ? 0.01 : 2.6;
    this.tween(dur, () => undefined);
    setTimeout(() => { tienda.set({ enVista: false, saliendo: true }); this.revelarVisibles(); }, dur * 380);
    this.ponerCamposHora(tienda.get().hOsc);
    requestAnimationFrame(() => {
      this.medir();
      const el = $("s-elige"), y = arriba ? 0 : el?.offsetTop;
      if (y !== undefined) { scrollTo(0, y); this.ultY = y; }
    });
    if (!this.tomas) this.tomas = this.definirTomas();
    const T = this.tomas[arriba ? 0 : this.tomaElige()];
    E.corrXObj = 0;
    E.volar({ t: T.t, d: T.d, a: T.a, p: T.p }, dur, () => {
      this.volviendo = false;
      tienda.set({ saliendo: false, seccion: "" });
      this.reconfigurar(0, E.cam.t); E.vientoObj = 1; E.opObj = 0.78;
      this.revelarVisibles();
    });
  }

  /** El relieve terminó de cargar (las alturas ya son reales). Si la persona entró a una vista
      antes, la cámara y las marcas se calcularon sobre un relieve plano: se rehacen. */
  mapaListo() {
    this.tomas = null;
    const e = tienda.get();
    if (e.cargando || !e.vista) return;
    if (this.E.vuelo) this.E.terminarVuelo(); // termina el vuelo en curso (llama a llegar)
    this.E.apuntar(this.mapa(e.vista).cam, true);
    if (tienda.get().vistaLista) this.refrescar();
  }

  /* ================= vistas: cámara, capa y marcas ================= */
  private vistaCam(n: string, d: number, a: number, p: number): Camara { const q = this.E.lugar(this.M.lugar(n)); return { t: [q[0], q[1], q[2]], d, a, p }; }
  /** Encuadra las posiciones del mapa en el espacio que dejan el panel y las etiquetas. */
  private encuadrar(puntos: readonly V3[], a: number, p: number): Camara {
    const { W, H } = this.E, movil = !ESCRITORIO();
    const t: [number, number, number] = [0, 1, 2].map((i) => {
      const valores = puntos.map((q) => q[i]);
      return (Math.min(...valores) + Math.max(...valores)) / 2;
    }) as [number, number, number];
    const cx = W * (1 + this.corrVista()) / 2;
    const ancho = Math.max(W * 0.08, Math.min(cx - (movil ? 104 : 650), W - cx - 104));
    const arriba = movil ? (H > 500 ? Math.min(156, H * 0.23) : Math.min(128, H * 0.17)) : 110;
    const abajo = movil ? Math.max(arriba + H * 0.13, H > 500 ? H * 0.55 : H * 0.44 - 100) : H - 85;
    const alto = movil ? (abajo - arriba) / 2 : Math.max(H * 0.1, Math.min(H / 2 - arriba, abajo - H / 2));
    const cy = movil ? (arriba + abajo) / 2 : H / 2;
    if (modo3d.get().sin3d) {
      const escala = Math.max(...puntos.map(([x, , z]) => Math.max(Math.abs(x - t[0]) / ancho, Math.abs(z - t[2]) / alto)));
      const d = Math.max(3.6, (escala * H - 2.6) / 1.5);
      t[2] += (H * (movil ? 0.3 : 0.5) - cy) * (1.5 * d + 2.6) / H;
      return { t, d, a, p };
    }
    const sa = Math.sin(a), ca = Math.cos(a), sp = Math.sin(p), cp = Math.cos(p);
    const focal = H / (2 * Math.tan(Math.PI / 9)); // misma apertura vertical de 40° del motor
    const desplazamiento = (H / 2 - cy) / focal;
    const d = Math.max(3.6, ...puntos.map(([x, y, z]) => {
      const dx = x - t[0], dy = y - t[1], dz = z - t[2];
      const profundidad = (dx * sa + dz * ca) * cp + dy * sp;
      const vertical = dy * cp - (dx * sa + dz * ca) * sp;
      return profundidad + focal * Math.max(Math.abs(dx * ca - dz * sa) / ancho, Math.abs(vertical + desplazamiento * profundidad) / alto);
    }));
    t[0] += sa * sp * desplazamiento * d;
    t[1] -= cp * desplazamiento * d;
    t[2] += ca * sp * desplazamiento * d;
    return { t, d, a, p };
  }
  mapa(v: Vista): ConfigVista {
    const e = tienda.get();
    switch (v) {
      case "chacra": return { cam: this.encuadrar(this.PUEBLOS.map((n) => this.lugarXZ(n)), -0.5, 0.56), modo: 4, op: 0.85, viento: 0 };
      case "subir": return { cam: this.encuadrar(DESTINOS.map((n) => this.lugarXZ(n)), -0.42, 0.95), modo: 5, op: 0.6, viento: 0.75 };
      case "viajar": {
        if (this.planVial) return { cam: this.camaraPlanVial(this.planVial.ruta), modo: 0, op: 0.4, viento: 0.25 };
        const puntos = this.puntosRuta(rutaH(this.M, e.hora, e.sentido)).map(({ x, y, z }): V3 => [x, y, z]);
        // sin capa de fondo: el terreno queda neutro y solo la ruta va en color
        return { cam: this.encuadrar(puntos, -1.0, 0.7), modo: 0, op: 0.4, viento: 0.25 };
      }
      case "distrito": {
        const puntos = this.MV.sectores(e.noche).map((s) => this.posSector(s, 0.12 + s.pct * 0.75));
        return { cam: this.encuadrar(puntos.length ? puntos : this.PUEBLOS.map((n) => this.lugarXZ(n)), -0.42, 0.82), modo: 4, op: 0.6, viento: 0 };
      }
      case "como": return { cam: { t: [0.3, 0.2, -0.8], d: 15, a: -0.22, p: 1.05 }, modo: 1, op: 0.75, viento: 0.5 };
    }
  }
  private montarVista(v: Vista) {
    const E = this.E;
    E.cinta([]); E.columnas([]); E.lineas([]); this.hitoSel = null;
    E.ponerNoche(this.nocheVista());
    if (v !== "como") { E.malla27Obj = 0; E.res = 99; } else E.malla27Obj = 0.25;
    this.ponerCamposHora(tienda.get().hora);
  }
  /** Rehace las marcas de la vista actual (tras cambiar lugar, hora o noche). */
  refrescar() { const v = tienda.get().vista; if (v) this.marcasVista(v, false); }
  private marcasVista(v: Vista, cae: boolean) {
    this.limpiarMarcas();
    const e = tienda.get(), M = this.M, E = this.E;
    const pin = (n: string, titulo: string, sub: string, cine: boolean, extra = 0.01) =>
      this.marca(E.lugar(M.lugar(n), extra), `<div class="pin${cine ? " cine" : ""}${cae ? " cae" : ""}"><div class="rot"><small>${sub}</small><b>${titulo}</b></div><div class="haz"></div><div class="suelo"></div></div>`);
    const chip = (n: string, txt: string, color: string, alClic?: () => void) => {
      const m = this.marca(E.lugar(M.lugar(n), 0.01), `<div class="chip-m"><i style="background:${color}"></i>${txt}</div>`, alClic);
      m.n = n;
      return m;
    };
    if (v === "chacra") {
      const k = calcChacra(this.MV, e.pueblo, e.noche);
      const mp = pin(e.pueblo, `${fmt(k.m.T)} °C`, ta("pin.chacra.sub", { lugar: corto(e.pueblo) }), false);
      this.distintivoCultivo(mp, k.m.T);
      this.PUEBLOS.forEach((n) => { if (n === e.pueblo) return; const L = M.lugar(n), m = this.MV.minimaNoche(L.f, L.c, e.noche); chip(n, `${corto(n)} ${fmt(m.T)}° · ${ta(m.T <= 0 ? "etq.helada" : "etq.no")}`, colorT(m.T), () => this.elegirPueblo(n, true)); });
      if (e.fria) this.marcaFria(); else this.marcaCopo();
    } else if (v === "subir") {
      const L = M.lugar(e.destino), d = M.enDestino(L, e.hora);
      pin(e.destino, corto(L.n), ta("pin.subir.sub", { alt: miles(L.alt), sens: fmt(d.sens, 0) }), true, 0.02);
      // sensación térmica (la que decide el semáforo) y el estado, con su color y marca
      DESTINOS.forEach((n) => { if (n === e.destino) return; const q = M.enDestino(M.lugar(n), e.hora); chip(n, `${corto(n)} ${fmt(q.sens, 0)}° · ${semPalabra(q.sem, idiomaActual())}`, fondoCategoria(SEMC[q.sem], NIVEL_SEM[q.sem]), () => this.elegirDestino(n)); });
      this.dibujarRutaSubir();
    } else if (v === "viajar") {
      if (this.planVial) { this.dibujarPlanVial(this.planVial.viaje); return; }
      this.dibujarRuta();
      rutaH(M, e.hora, e.sentido).filter((p) => p.hito).forEach((p) => {
        const n = p.hito!;
        if (n === "Túnel Punta Olímpica") pin(n, `${fmt(p.T, 0)} °C`, ta("pin.tunel.sub"), false, 0.02);
        else if (n === this.hitoSel) this.marca(E.celda(p.f, p.c, 0.03), this.etDato(p, n), () => this.verHito(null));
        else if (M.lugares.some((l) => l.n === n)) chip(n, `${corto(n)} ${fmt(p.T, 0)}° · ${riesgoPalabra(p.riesgo, idiomaActual())}`, fondoCategoria(RIESGO_HEX[p.riesgo], NIVEL_RIESGO[p.riesgo]), () => this.verHito(n));
        else { const m = this.marca(E.celda(p.f, p.c, 0.01), `<div class="chip-m chica"><i style="background:${fondoCategoria(RIESGO_HEX[p.riesgo], NIVEL_RIESGO[p.riesgo])}"></i>${ICONO_NIVEL_SVG[NIVEL_RIESGO[p.riesgo]]}${fmt(p.T, 0)}°</div>`, () => this.verHito(n)); m.n = n; }
      });
    } else if (v === "distrito") {
      const sc = this.MV.sectores(e.noche);
      // columnas: color de la prioridad; gris si no hiela; blanco si hay pocos datos
      E.columnas(sc.map((s: Sector) => { const p = this.posSector(s); return { x: p[0], z: p[2], y0: p[1] - 0.05, alto: 0.06 + s.pct * 0.75, radio: e.sector === s.n ? 0.12 : s.limites && !CAPITALES.has(s.n) ? 0.06 : 0.085, c: hex(colorSector(s), 0.92) }; }));
      // etiquetas por importancia: el elegido, luego las capitales con dato (más helada primero) y al final
      // los demás nombres; si chocan en pantalla, se ocultan las de menor importancia (pasoMarcas)
      const peso = (s: Sector) => (e.sector === s.n ? 0 : CAPITALES.has(s.n) || !s.limites ? 1 : 2);
      sc.slice().sort((a, b) => peso(a) - peso(b) || b.pct - a.pct || a.tmin - b.tmin).forEach((s) => {
        const p = this.posSector(s, 0.12 + s.pct * 0.75), sel = e.sector === s.n;
        // nombre con dato: capitales de la lista y el elegido; los demás, solo el nombre (si se ven los límites)
        if (CAPITALES.has(s.n) || sel || !s.limites) {
          const dato = s.pocos ? ta("v.prioridad.pocos") : `${Math.round(s.pct * 100)} % · ${ta(`prioridad.${s.prioridad}`)}`;
          const m = this.marca(p, `<div class="chip-m${sel ? " sel" : ""}"><i style="background:${colorSector(s)}"></i>${s.n} ${dato}</div>`, () => this.abrirGlobo({ tipo: "distrito", n: s.n, foco: true })); m.n = s.n; m.col = !sel;
        } else if (e.limites) { const m = this.marca(p, `<div class="dis-nom">${s.n}</div>`, () => this.abrirGlobo({ tipo: "distrito", n: s.n, foco: true })); m.n = s.n; m.col = true; }
      });
      this.dibujarLimites();
      if (e.fria) this.marcaFria();
    } else if (v === "como") {
      ["Huascarán", "Huaraz", "Caraz", "Chacas"].forEach((n) => { const L = M.lugar(n), p = M.punto(L.f, L.c, e.hora); chip(n, `${corto(n)} ${fmt(p.T, 0)}°`, colorTemp(p.T)); });
    }
  }

  /** Distintivo del cultivo elegido sobre la etiqueta del pueblo: ilustración y alerta (!) o visto bueno (✓). */
  private distintivoCultivo(m: Marca, minima: number) {
    const el = eleccionCultivo.get(), cat = categoriaCultivo(minima, umbralEnMapa(el));
    if (!cat) return;
    const cultivo = ta(`cmapa.corto.${el.cultivo}`).toLocaleLowerCase("es");
    m.el.querySelector(".rot")?.insertAdjacentHTML("afterbegin", `<span class="pin-cultivo ${cat}" title="${mayus(ta(`cmapa.pin.${cat}`, { cultivo }))}">${svgCultivo(el.cultivo)}<i>${cat === "sin" ? "✓" : "!"}</i></span>`);
  }
  /** Cuadrito agrícola más frío del distrito del pueblo («Mi chacra») o del distrito elegido («Mi distrito»). */
  private cuadritoFrio() {
    const e = tienda.get(), MV = this.MV, dis = MV.distritos ?? this.M.distritos;
    if (e.vista === "chacra") { const L = this.M.lugar(e.pueblo); return cuadritoMasFrio(MV, L.f, L.c, e.noche, dis); }
    if (e.vista === "distrito" && e.sector) {
      const s = MV.sectores(e.noche).find((q) => q.n === e.sector);
      return s ? cuadritoMasFrio(MV, s.f, s.c, e.noche, s.limites ? dis : null, s.limites ? s.ubigeo : undefined) : null;
    }
    return null;
  }
  private marcaFria() {
    const q = this.cuadritoFrio();
    if (!q) return;
    const n = tienda.get().vista === "distrito" ? tienda.get().sector ?? "" : tienda.get().pueblo;
    this.marca(this.E.celda(q.f, q.c, 0.02), `<div class="pin fria"><div class="rot"><small>${ta("pin.fria.sub", { alt: miles(q.z) })}</small><b>${fmt(q.T, 0)} °C</b></div><div class="haz"></div><div class="suelo"></div></div>`, () => this.abrirGlobo({ tipo: "fria", n, foco: true }));
  }
  /** «Mi chacra»: marcador permanente (copo de nieve) en el cuadrito agrícola más frío del distrito del pueblo. */
  private marcaCopo() {
    const q = this.cuadritoFrio();
    if (!q) return;
    const n = tienda.get().pueblo;
    const m = this.marca(this.E.celda(q.f, q.c, 0.02), `<div class="copo-m">${COPO_HTML}<span class="copo-txt">${ta("glb.copo.marca", { temp: fmt(q.T, 0) })}</span></div>`, () => this.abrirGlobo({ tipo: "fria", n, foco: true }));
    m.el.classList.add("copo");
  }

  /* ---------- globos sobre el mapa (los pinta React: ui/GlobosVista.tsx) ---------- */
  /** Abre un globo (cierra el que hubiera: uno a la vez). */
  abrirGlobo(g: Globo) { tienda.set({ globo: g }); S.toque(); }
  cerrarGlobo() { tienda.set({ globo: null }); }
  /** Punto del mapa al que apunta el globo de un pueblo. */
  anclaPueblo(n: string): V3 { return this.E.lugar(this.M.lugar(n), 0.01); }
  /** Punto del mapa de una celda (f, c). */
  anclaCelda(f: number, c: number): V3 { return this.E.celda(f, c, 0.02); }
  /** Punto del mapa del distrito: la etiqueta de su columna (capital o centro de su zona agrícola). */
  anclaSector(n: string): V3 | null {
    const s = this.MV.sectores(tienda.get().noche).find((q) => q.n === n);
    return s ? this.posSector(s, 0.12 + s.pct * 0.75) : null;
  }
  /** Marca (o quita) en el mapa el cuadrito más frío y lleva la cámara hacia él. */
  senalarFria() {
    const on = !tienda.get().fria;
    tienda.set({ fria: on });
    this.refrescar();
    const q = on ? this.cuadritoFrio() : null;
    if (q) { tienda.set({ focoMapa: true }); const w = this.E.celda(q.f, q.c); this.E.volar({ t: [w[0], w[1], w[2]], d: 3.6, a: this.E.camObj.a, p: 0.56 }, REDUCIDO ? 0.01 : 1.3); S.soplo(1.2); }
  }

  /* ---------- acciones de las vistas ---------- */
  ponerHora(h: number) {
    h = clamp(h, 0, this.M.H - 1);
    tienda.set({ hora: h });
    if (tienda.get().vista) { this.ponerCamposHora(h); this.refrescar(); }
  }
  alternarReproduccion() {
    if (this.reloj) { clearInterval(this.reloj); this.reloj = null; tienda.set({ reproduciendo: false }); return; }
    tienda.set({ reproduciendo: true });
    // una hora cada 1,3 s: da tiempo a pausar en la hora justa
    this.reloj = window.setInterval(() => this.ponerHora((tienda.get().hora + 1) % this.M.H), 1300);
  }
  /** Hora del pronóstico más cercana a la hora actual del Perú. */
  get horaAhora() { return horaMasCercana(this.M.meta.horas_utc); }
  irAhora() { if (!this.M.enRango) return; if (this.reloj) this.alternarReproduccion(); this.ponerHora(this.horaAhora); S.toque(); }
  ponerNoche(n: number) {
    tienda.set({ noche: n });
    this.E.ponerNoche(this.nocheVista());
    this.refrescar(); S.toque();
  }
  elegirPueblo(n: string, foco = false) {
    // el globo del pueblo se abre junto a él (con foco si se tocó en el mapa)
    tienda.set({ pueblo: n, fria: false, focoMapa: true, globo: { tipo: "pueblo", n, foco } });
    const cam = this.vistaCam(n, 3.6, -0.5, 0.56);
    this.limpiarMarcas();
    this.E.volar(cam, REDUCIDO ? 0.01 : 1.4, () => this.marcasVista("chacra", true));
    this.reconfigurar(4, cam.t, 1.2); S.soplo(1.4);
  }
  elegirDestino(n: string) {
    const h = horaInicialSubir(ventana(this.M, n));
    tienda.set({ destino: n, hora: h, focoMapa: true });
    this.ponerCamposHora(h);
    const cam = this.vistaCam(n, this.M.lugar(n).alt > 5500 ? 3.0 : 2.6, -0.8, 0.36);
    this.limpiarMarcas();
    this.E.volar(cam, REDUCIDO ? 0.01 : 2.0, () => this.marcasVista("subir", true)); S.soplo(2);
    // otro destino: la hora de salida vuelve a la sugerida para ese destino
    tienda.set({ salidaSubir: null });
  }
  /** Vuelve al selector del panel y a la toma general de la vista. */
  volverTodos() {
    const { vista, sector, globo } = tienda.get();
    if (!vista || vista === "como") return;
    const panel = document.querySelector<HTMLElement>("#vistas .panel"), activo = document.activeElement;
    // Al desaparecer el botón o el globo, deja el foco arriba sin reabrir el buscador.
    if (activo?.closest(".volver-todos, .globo-mapa") || (globo && activo === document.body)) panel?.focus({ preventScroll: true });
    panel?.scrollTo({ top: 0, behavior: REDUCIDO ? "auto" : "smooth" });
    this.hitoSel = null;
    tienda.set({ globo: null, fria: false, focoMapa: false });
    if (vista === "distrito" && sector) this.quitarSector();
    else this.refrescar();
    this.centrar();
  }
  /** «Voy a subir»: hora de salida del planificador (índice del pronóstico); repinta la ruta del mapa. */
  ponerSalidaSubir(h: number | null) { tienda.set({ salidaSubir: h }); if (tienda.get().vista === "subir") this.refrescar(); }
  /** «Voy a subir»: trazo aproximado de la caminata (rutasMontana.ts), coloreado por tramo según el
      semáforo a la hora de paso de ida, con una marca en el punto de partida. Usa la misma cinta que la
      carretera de «Voy a viajar» (3D y plano). Sin trazo o sin tiempo de marcha: no dibuja nada. */
  private dibujarRutaSubir() {
    const e = tienda.get(), M = this.M, E = this.E;
    const w = ventana(M, e.destino), h0 = salidaElegida(M, e.destino, e.salidaSubir, w.mejor ? w.mejor.ini : null);
    const tr = h0 == null ? [] : trazoConSemaforo(M, e.destino, h0);
    if (tr.length < 2) { E.cinta([]); E.lineas([]); return; }
    const base = tr.map((p) => { const g = E.geo(p.lat, p.lon); return { x: g[0], z: g[2], c: SEMCR[p.sem] }; });
    const den: { x: number; y: number; z: number; c: readonly number[] }[] = [];
    for (let i = 0; i < base.length - 1; i++) {
      const a = base[i], b = base[i + 1];
      for (let k = 0; k < 6; k++) { const t = k / 6, x = mix(a.x, b.x, t), z = mix(a.z, b.z, t); den.push({ x, z, y: E.yEn(x, z) + 0.02, c: a.c }); }
    }
    const u = base[base.length - 1];
    den.push({ x: u.x, z: u.z, y: E.yEn(u.x, u.z) + 0.02, c: u.c });
    E.cinta(den, 0.024);
    // línea central oscura (en 3D va encima de la cinta): la ruta se distingue aunque el relieve tenga
    // el mismo color del semáforo. En el mapa plano queda debajo de la cinta, que ya trae borde oscuro.
    E.lineas([{ pts: base.map((p) => [p.x, p.z] as [number, number]), c: [0.11, 0.12, 0.14, 0.9], ancho: 0.006 }]);
    const m = MARCHA_DESTINO[e.destino];
    if (m) this.marca(E.geo(tr[0].lat, tr[0].lon, 0.01), `<div class="chip-m chica"><i style="background:#1d1f24"></i>${ta("sub.pin.inicio", { desde: m.desde[idiomaActual()] })}</div>`);
  }
  ponerSentido(s: "ida" | "vuelta") { tienda.set({ sentido: s }); this.refrescar(); S.toque(); }
  irSector(n: string) {
    const s = this.MV.sectores(tienda.get().noche).find((q) => q.n === n);
    tienda.set({ sector: n, fria: false, focoMapa: true });
    this.refrescar();
    if (!s) return;
    const q = this.posSector(s);
    this.E.volar({ t: [q[0], q[1], q[2]], d: 4.5, a: -0.5, p: 0.6 }, 1.5); S.soplo(1.5);
  }
  /** Cierra la ficha del distrito elegido (vuelve a la lista; el mapa deja de resaltarlo). */
  quitarSector() {
    if (!tienda.get().sector) return;
    tienda.set({ sector: null, fria: false });
    this.refrescar();
  }
  /** Lugar de la marca de un distrito: su capital si es un lugar conocido; si no, el centro de su zona agrícola. */
  private posSector(s: Sector, extra = 0): V3 {
    const L = this.M.lugares.find((l) => l.n === s.n);
    return L ? this.E.lugar(L, extra) : this.E.celda(s.f, s.c, extra);
  }
  /** Límites oficiales de los distritos sobre el relieve (blancos; el elegido, celeste y más grueso). */
  private dibujarLimites() {
    const e = tienda.get(), M = this.M, E = this.E;
    if (e.vista !== "distrito" || !e.limites || !M.distritos) { E.lineas([]); return; }
    const elegido = this.MV.sectores(e.noche).find((s) => s.n === e.sector)?.ubigeo;
    const fuera = (p: [number, number]) => p[0] < -1.5 || p[1] < -1.5 || p[0] > M.C + 0.5 || p[1] > M.F + 0.5;
    const lista: { pts: [number, number][]; c: readonly number[]; ancho: number }[] = [];
    for (const d of M.distritos) {
      const sel = d.ubigeo === elegido;
      // se corta donde el anillo sale del mapa
      let tramo: [number, number][] = [];
      const cerrar = () => { if (tramo.length > 1) lista.push({ pts: tramo, c: sel ? [0.25, 0.85, 1, 1] : [1, 1, 1, 0.8], ancho: sel ? 0.016 : 0.006 }); tramo = []; };
      for (const p of d.anillo) { if (fuera(p)) { cerrar(); continue; } const w = E.deCelda(p[0], p[1]); tramo.push([w[0], w[1]]); }
      cerrar();
    }
    // el elegido al final, para que quede encima
    lista.sort((a, b) => a.ancho - b.ancho);
    E.lineas(lista);
  }
  alternarLimites() { tienda.set({ limites: !tienda.get().limites }); this.refrescar(); }
  /** «Voy a viajar»: centra la cámara en un hito y muestra su dato completo (o lo cierra con null). */
  hitoSel: string | null = null;
  verHito(n: string | null) {
    this.hitoSel = n;
    const e = tienda.get();
    if (!n) { this.refrescar(); return; }
    const p = rutaH(this.M, e.hora, e.sentido).find((q) => q.hito === n);
    if (!p) return;
    tienda.set({ focoMapa: true });
    const w = this.E.celda(p.f, p.c);
    this.limpiarMarcas(); this.dibujarRuta();
    this.E.volar({ t: [w[0], w[1], w[2]], d: 2.4, a: this.E.camObj.a, p: 0.5 }, REDUCIDO ? 0.01 : 1.3, () => this.refrescar(), 0.2);
  }
  /** Etiqueta con el dato de un punto de la ruta: «Shilla · 3 036 m / 1 °C / Cuidado: hielo posible». */
  private etDato(p: PuntoRutaH, n: string) {
    const i = idiomaActual(), c = fondoCategoria(RIESGO_HEX[p.riesgo], NIVEL_RIESGO[p.riesgo]);
    return `<div class="pin rec"><div class="rot"><small>${corto(n)} · ${miles(p.z)} m</small><b>${fmt(p.T, 0)} °C</b><span class="rec-est" style="background:${c};color:${p.riesgo === "medio" ? "#1d1f24" : "#fff"}">${riesgoPalabra(p.riesgo, i)}: ${riesgoDetalle(p.riesgo, i)}</span></div><div class="haz" style="height:34px"></div><div class="suelo"></div></div>`;
  }
  /** Vuelve la cámara a la toma de la vista. Si ya está ahí, no hace nada; si está cerca, se acomoda
      sin vuelo; si no, vuela suave y sin salto (el arco solo crece con la distancia). */
  centrar() {
    const v = tienda.get().vista, E = this.E;
    if (!v) return;
    if (tienda.get().recorrido) this.pararRecorrido();
    tienda.set({ girar: false });
    const obj = this.mapa(v).cam, c = E.vuelo ? E.camObj : E.cam;
    let da = obj.a - c.a;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const dt = Math.hypot(obj.t[0] - c.t[0], obj.t[1] - c.t[1], obj.t[2] - c.t[2]), dd = Math.abs(obj.d - c.d) / obj.d, dp = Math.abs(obj.p - c.p);
    const dif = dt + dd * 2 + Math.abs(da) + dp;
    if (dif < 0.04) return; // ya está centrado
    if (dif < 0.6 || REDUCIDO) { E.apuntar(obj, REDUCIDO); return; } // movimiento corto: se acomoda con la suavidad de la cámara
    E.volar(obj, clamp(0.8 + dif * 0.25, 0.9, 1.6), undefined, Math.min(1.2, dt * 0.2));
  }
  alternarGiro() { tienda.set({ girar: !tienda.get().girar }); }
  alternarSonido() { const on = !S.on; S.poner(on); tienda.set({ sonido: on }); if (on) S.toque(true); }
  toque() { S.toque(true); }

  private planVial: { ruta: RutaModelo; viaje: Viaje } | null = null;
  private vehiculoVial: Marca | null = null;
  private avanceVial = 0;

  ponerPlanVial(ruta: RutaModelo, viaje: Viaje) {
    const anterior = this.planVial;
    const cambioRuta = anterior?.ruta.id !== ruta.id;
    this.planVial = { ruta, viaje };
    this.avanceVial = 0;
    const { vista, vistaLista } = tienda.get();
    if (vista !== "viajar" || !vistaLista) return;
    this.refrescar();
    if (cambioRuta) {
      if (anterior) tienda.set({ focoMapa: true });
      this.E.volar(this.camaraPlanVial(ruta), REDUCIDO ? 0.01 : 0.9);
    }
  }

  limpiarPlanVial() {
    this.planVial = null;
    this.vehiculoVial = null;
  }

  private camaraPlanVial(ruta: RutaModelo): Camara {
    const puntos = ruta.aristas.flatMap(({ a, b }) => [this.E.celda(a.f, a.c), this.E.celda(b.f, b.c)]);
    return this.encuadrar(puntos, -0.4, 0.85);
  }

  moverVehiculoVial(horas: number) {
    this.avanceVial = horas;
    if (!this.planVial || !this.vehiculoVial || tienda.get().vista !== "viajar") return;
    const p = posicionVehiculo(this.planVial.viaje, horas), w = this.E.celda(p.f, p.c);
    this.vehiculoVial.p = [w[0], w[1] + 0.08, w[2]];
  }

  private dibujarPlanVial(viaje: Viaje) {
    const E = this.E;
    const segmento = (a: Viaje["pasos"][number], u: number) => {
      const [x, y, z] = E.celda(mix(a.a.f, a.b.f, u), mix(a.a.c, a.b.c, u));
      const c = a.riesgo === "sinDatos" ? [0.56, 0.58, 0.59, 1] : RIESGOC[a.riesgo];
      return { x, y: y + 0.03, z, c };
    };
    E.cinta(viaje.pasos.flatMap((a) => [0, 0.25, 0.5, 0.75, 0.999].map((u) => segmento(a, u))), 0.035);
    const svg = '<div class="vehiculo-vial"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l2-5h10l2 5M4 17v2m16-2v2M4 17h16v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM7.5 14h1m7 0h1"/></svg></div>';
    viaje.pasos.forEach((a, i) => {
      const hito = a.a.nombre ?? (i === 0 ? ta("via.plan.borde") : null);
      if (hito) this.marcaHitoVial(a.a, hito);
    });
    const fin = viaje.pasos[viaje.pasos.length - 1].b;
    this.marcaHitoVial(fin, fin.nombre ?? ta("via.plan.borde"));
    this.vehiculoVial = this.marca([0, 0, 0], svg);
    this.moverVehiculoVial(this.avanceVial);
  }

  private marcaHitoVial(p: { f: number; c: number }, nombre: string) {
    const w = this.E.celda(p.f, p.c, 0.06);
    const m = this.marca(w, '<div class="chip-m chica"></div>');
    m.el.firstElementChild!.textContent = nombre;
    m.col = true;
  }

  private puntosRuta(r: PuntoRutaH[]) {
    const E = this.E;
    return r.map((p) => { const w = E.celda(p.ff, p.cc), y = Math.max(w[1], E.yDeM(p.z)) + 0.025; return { x: w[0], y, z: w[2], c: RIESGOC[p.riesgo], p }; });
  }
  private dibujarRuta() {
    const e = tienda.get(), E = this.E;
    if (e.vista !== "viajar") { E.cinta([]); return; }
    const base = this.puntosRuta(rutaH(this.M, e.hora, e.sentido)), den: { x: number; y: number; z: number; c: readonly number[] }[] = [];
    for (let i = 0; i < base.length - 1; i++) {
      const a = base[i], b = base[i + 1];
      for (let k = 0; k < 4; k++) {
        const t = k / 4, x = mix(a.x, b.x, t), z = mix(a.z, b.z, t);
        den.push({ x, z, y: Math.max(E.yEn(x, z), mix(a.y, b.y, t) - 0.025) + 0.022, c: t < 0.5 ? a.c : b.c });
      }
    }
    den.push(base[base.length - 1]);
    E.cinta(den, 0.028);
  }
  /** Recorrido inmersivo por la carretera, con la cámara detrás del vehículo: unos 15 s de camino y
      una pausa de 2 s en el túnel. Una etiqueta avanza con la cámara (lugar, altura, temperatura y
      estado). Con movimiento reducido, la cámara salta de hito en hito sin vuelo. */
  recorrer() {
    const e = tienda.get(), E = this.E, r = rutaH(this.M, e.hora, e.sentido), pts = this.puntosRuta(r), largo = [0];
    for (let i = 1; i < pts.length; i++) largo.push(largo[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    const tot = largo[largo.length - 1], iT = Math.max(0, r.findIndex((p) => p.hito === "Túnel Punta Olímpica")), sT = largo[iT];
    const VIAJE = 15, PAUSA = 2, t1 = VIAJE * (sT / tot), dur = VIAJE + PAUSA, t0 = E.t, i = idiomaActual();
    tienda.set({ recorrido: true }); S.soplo(dur);
    this.limpiarMarcas();
    const mv = this.marca([pts[0].x, pts[0].y, pts[0].z], `<div class="pin cae rec"><div class="rot"><small data-vl>—</small><b data-vt>—</b><span class="rec-est" data-ve></span></div><div class="haz" style="height:40px"></div><div class="suelo"></div></div>`);
    const vl = mv.el.querySelector<HTMLElement>("[data-vl]"), vt = mv.el.querySelector<HTMLElement>("[data-vt]"), ve = mv.el.querySelector<HTMLElement>("[data-ve]");
    let ult = -1;
    const etiqueta = (k: number) => {
      if (k === ult) return;
      ult = k;
      const p = r[k], tunel = k === iT;
      // nombre del hito si el punto es uno; si no, el tramo (de A a B)
      const lugar = tunel ? ta("pin.tunel.sub").split(" · ")[0] + " Punta Olímpica" : p.hito ?? p.tramo.replace(" → ", " – ");
      if (vl) vl.textContent = `${lugar} · ${miles(p.z)} m`;
      if (vt) vt.textContent = `${fmt(p.T, 0)} °C`;
      if (ve) { ve.textContent = `${riesgoPalabra(p.riesgo, i)}: ${riesgoDetalle(p.riesgo, i)}`; ve.style.background = fondoCategoria(RIESGO_HEX[p.riesgo], NIVEL_RIESGO[p.riesgo]); ve.style.color = p.riesgo === "medio" ? "#1d1f24" : "#fff"; }
    };
    const ponerEn = (s: number) => {
      let k = 1;
      while (k < largo.length - 1 && largo[k] < s) k++;
      const a = pts[k - 1], b = pts[k], u = (s - largo[k - 1]) / Math.max(1e-6, largo[k] - largo[k - 1]);
      const x = mix(a.x, b.x, u), z = mix(a.z, b.z, u), y = mix(a.y, b.y, u), rumbo = Math.atan2(b.x - a.x, b.z - a.z);
      mv.p = [x, y, z];
      etiqueta(Math.abs(s - sT) < 1e-4 ? iT : u < 0.5 ? k - 1 : k);
      return { x, y, z, rumbo };
    };
    if (REDUCIDO) {
      // de hito en hito, cada 2,5 s, sin vuelo
      const hitos = r.map((p, k) => (p.hito ? k : -1)).filter((k) => k >= 0);
      this.rec = () => {
        const n = Math.min(hitos.length - 1, Math.floor((E.t - t0) / 2.5)), q = ponerEn(largo[hitos[n]]);
        E.apuntar({ t: [q.x, q.y, q.z], d: 2.2, a: q.rumbo + Math.PI + 0.35, p: 0.5 }, true);
        if (E.t - t0 >= hitos.length * 2.5) this.pararRecorrido();
      };
      return;
    }
    this.rec = () => {
      const tt = E.t - t0;
      // tramo hasta el túnel, pausa y tramo hasta el final (cada uno con arranque y frenado suaves)
      const s = tt < t1 ? facil(tt / Math.max(t1, 0.01)) * sT : tt < t1 + PAUSA ? sT : sT + facil(clamp((tt - t1 - PAUSA) / Math.max(VIAJE - t1, 0.01), 0, 1)) * (tot - sT);
      const q = ponerEn(s);
      E.apuntar({ t: [q.x, q.y, q.z], d: 1.25, a: q.rumbo + Math.PI + 0.35, p: 0.34 });
      if (tt >= dur) this.pararRecorrido();
    };
  }
  pararRecorrido() {
    this.rec = null;
    tienda.set({ recorrido: false });
    if (tienda.get().vista === "viajar") { const c = this.mapa("viajar"); this.E.volar(c.cam, 1.6, () => this.marcasVista("viajar", false)); }
  }
  /** «Cómo funciona»: mantener presionado muestra los 27 km; al soltar se afina. */
  ver27(on: boolean) {
    const E = this.E;
    if (on) {
      if (tienda.get().mantener27) return;
      tienda.set({ mantener27: true });
      this.quitarTween(this.twRes); this.twRes = null;
      E.res = -2; E.malla27Obj = 1; S.toque();
    } else {
      if (!tienda.get().mantener27) return;
      tienda.set({ mantener27: false });
      E.malla27Obj = 0.25;
      this.twRes = this.tween(REDUCIDO ? 0.01 : 1.8, (u) => { E.res = mix(-1, 30, facil(u)); }, () => { E.res = 99; this.twRes = null; });
      S.soplo(1.6);
    }
  }
  /** «Voy a subir»: un toque a menos de 40 px en pantalla de un destino lo elige. */
  private tocarSubir(x: number, y: number): boolean {
    let cerca: string | null = null, bd = 40;
    for (const n of DESTINOS) {
      const q = this.E.proyectar(this.lugarXZ(n));
      if (q[2] <= 0) continue; // detrás de la cámara
      const d = Math.hypot(q[0] - x, q[1] - y);
      if (d < bd) { bd = d; cerca = n; }
    }
    if (!cerca) return false;
    this.elegirDestino(cerca);
    return true;
  }
  private tocarMapa(x: number, y: number) {
    const { vista: v, vistaLista } = tienda.get();
    if (!vistaLista) return;
    if (v === "subir" && this.tocarSubir(x, y)) return;
    const p = v === "chacra" || v === "distrito" ? this.E.tocar(x, y) : null;
    if (p && v === "chacra") {
      const c = this.cercano(p, (n) => this.PUEBLOS.includes(n));
      if (c.d < 0.6) {
        if (c.L.n === tienda.get().pueblo) this.abrirGlobo({ tipo: "pueblo", n: c.L.n, foco: true }); else this.elegirPueblo(c.L.n, true);
        return;
      }
    }
    if (p && v === "distrito") {
      const M = this.MV, sc = M.sectores(tienda.get().noche), cf = this.E.aCelda(p[0], p[2]), i = Math.round(cf[1]) * M.C + Math.round(cf[0]);
      // con límites: el distrito que contiene el punto; sin ellos, la capital más cercana
      const d = M.distritos?.find((q) => q.celdas.includes(i)), s = d && sc.find((q) => q.ubigeo === d.ubigeo);
      // tocar un distrito abre su globo; «Ver ficha completa» lo elige en el panel (irSector)
      if (s) { this.abrirGlobo({ tipo: "distrito", n: s.n, foco: true }); return; }
      const nombres = sc.map((q) => q.n), c = this.cercano(p, (n) => nombres.includes(n));
      if (c.d < 0.6) { this.abrirGlobo({ tipo: "distrito", n: c.L.n, foco: true }); return; }
    }
    // Las etiquetas informativas dejan pasar el puntero al lienzo.
    const etiqueta = this.marcas.some(({ el }) => {
      if (el.classList.contains("oculta")) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
    });
    if (!etiqueta) this.volverTodos();
  }

  copiar(txt: string, mensaje: string) {
    const fin = () => { tienda.set({ aviso: mensaje }); setTimeout(() => tienda.set({ aviso: null }), 2000); };
    const respaldo = () => {
      const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch { /* sin portapapeles */ }
      t.remove();
    };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(txt).then(fin, () => { respaldo(); fin(); });
    else { respaldo(); fin(); }
  }

  /* ---------- calidad automática (solo cuenta con la pestaña visible) ---------- */
  private ponerLigero() { tienda.set({ ligero: true }); this.E.calidad = 0; this.E.nPart = 1600; this.E.ajustar(); }
  private calidadAutomatica(dt: number) {
    if (tienda.get().ligero || !this.E.listo || document.hidden) return;
    if (this.E.fps < 32) this.lento += dt; else this.lento = Math.max(0, this.lento - dt);
    if (this.lento > 4) this.ponerLigero();
  }
}
