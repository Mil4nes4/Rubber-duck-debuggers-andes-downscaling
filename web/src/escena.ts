/* Coreografía de la página: carga, portada con desplazamiento (tomas de cámara, afinado de
   27 a 3 km, reconfiguración del mapa), vuelo con amanecer hacia las vistas, etiquetas
   proyectadas sobre el relieve y efectos del puntero. React pinta los paneles; aquí vive todo
   lo que cambia en cada cuadro, para no pasar 60 actualizaciones por segundo por React. */
import { DESTINOS, calcChacra, casoCuadro, horaInicialSubir, horaMadrugada, pueblos, rutaH, tramosRiesgo, ventana, type CasoCuadro } from "./datos/consultas";
import type { Modelo, PuntoRutaH, Sector } from "./datos/modelo";
import { tienda, VISTAS, type Vista, type VistaMapa } from "./estado";
import type { Idioma } from "./i18n/textos";
import { fnT, horasDe, idiomaActual, nocheDe, ta } from "./i18n/usar";
import { clamp, facil, mix, suave } from "./motor/matematica";
import type { Camara, Motor } from "./motor/motor";
import { sonido as S } from "./sonido";
import { NIVEL_RIESGO, NIVEL_SEM, palabraTempI, prioridadPalabra, riesgoPalabra, semPalabra } from "./ui/categorias";
import { corto, fmt, miles, textosHora } from "./ui/texto";

type V3 = [number, number, number];
interface Toma { t: V3; d: number; a: number; p: number; cx: number }
/** pr: etiqueta de la portada que no debe tapar el texto ni a otra etiqueta (w, h: tamaño medido). */
interface Marca { p: V3; el: HTMLElement; n?: string; pr?: boolean; w?: number; h?: number }
interface ConfigVista { cam: Camara; modo: number; op: number; viento: number }
/** Categoría de un resumen: palabra, color y marca (0 liso, 1 punteado, 2 rayado); claro = color de fondo claro. */
export interface CatResumen { t: string; c: string; nivel: 0 | 1 | 2; claro: boolean }
/** Respuesta corta de cada vista (tarjetas de la portada y paneles de la entrada). */
export interface Resumen { lugar: string; b: string; s: string; cat?: CatResumen; /** «Hoy: …» si el pronóstico trae algo que atender (paneles de la entrada). */ alerta?: string }

export const SEMC = { verde: "#3f9d6b", ambar: "#e3a032", rojo: "#d2483c" } as const;
export const PRIC = { Alta: "#d2483c", Media: "#e3a032", Baja: "#3f9d6b" } as const;
/** Colores del hielo en la vía (los de la leyenda de «Voy a viajar»). */
export const RIESGO_HEX = { bajo: "#40a06b", medio: "#e3a032", alto: "#8c33bf" } as const;
export const RIESGOC = { bajo: [0.25, 0.62, 0.42, 0.9], medio: [0.89, 0.63, 0.2, 0.95], alto: [0.55, 0.2, 0.75, 1] } as const;
export const colorT = (t: number) => (t <= -3 ? "#5b2d8a" : t <= 0 ? "#3d74d4" : t <= 3 ? "#8fb7ea" : "#d9cfb8");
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
  private twRes: Escena["tweens"][number] | null = null;
  private volviendo = false;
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
    E.rev = 0; E.dia = 0; E.diaObj = 0; E.diaVel = 30; E.vientoObj = 1;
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
    this.limpiar.push(
      E.cadaCuadro(() => this.pasoTweens()),
      E.cadaCuadro((dt) => this.pasoPortada(dt)),
      E.cadaCuadro((dt) => this.pasoPuntero(dt)),
      E.cadaCuadro(() => { if (this.rec) this.rec(); }),
      E.cadaCuadro((dt) => { const e = tienda.get(); if (e.girar && e.vista && !E.vuelo) E.apuntar({ a: E.camObj.a + dt * 0.12 }); }),
      E.cadaCuadro((dt) => this.calidadAutomatica(dt)),
      E.cadaCuadro(() => { E.verObj = VER[tienda.get().mapa]; if (REDUCIDO) E.ver = E.verObj; }),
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
    if (vista) { E.rev = 99; E.dia = 1; E.diaObj = 1; this.aplicarToma(this.tomaElige(), true); this.irAVista(vista, true); return; }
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
    this.anclas = [[0, 0], [r.offsetTop - vh * 0.1, 1], [r.offsetTop + r.offsetHeight - vh * 1.05, 1], [ve.offsetTop, 2]];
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
    // con movimiento reducido, la cámara salta de toma en toma (sin vuelo)
    this.aplicarToma(REDUCIDO ? Math.round(sT) : sT, REDUCIDO);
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
    const e = tienda.get(), modo = id === "s-res" ? 1 : id === "s-ve" ? e.modoOsc : 0;
    this.reconfigurar(modo, this.E.HUA);
    this.E.opObj = id === "s-res" ? 0.45 : 0.78;
    this.E.vientoObj = id === "s-res" ? 0.35 : id === "s-ve" ? (e.modoOsc === 3 ? 1 : 0.45) : id === "s-callejon" ? 0.3 : 1;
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
    el.style.left = `${this.ptr.x}px`; el.style.top = `${this.ptr.y}px`; el.classList.add("si");
  }

  /* ---------- tarjetas «¿Para qué lo va a usar?» ---------- */
  private resumenes(i: Idioma) {
    const M = this.M, tx = horasDe(M, i), t = fnT(i), R: Record<string, Resumen> = {};
    const L = M.lugar("Recuay"), m = M.minimaNoche(L.f, L.c, 0);
    const nivT: 0 | 1 | 2 = m.T <= -3 ? 2 : m.T <= 0 ? 1 : 0, noche0 = nocheDe(M.noches[0], i, false, t("noche.1")).toLowerCase();
    // pueblo más frío de los que hielan esta noche (mismos cortes que calcChacra)
    const hielan = this.PUEBLOS.map((n) => calcChacra(M, n, 0)).filter((k) => k.cat !== "no").sort((a, b) => a.m.T - b.m.T);
    R.chacra = m.T <= 0
      ? { lugar: "Recuay", b: `${fmt(m.T)}°`, s: t("resumen.chacra.s", { lugar: "Recuay", noche: noche0, hora: tx.horaAP(m.h) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: nivT, claro: false } }
      : { lugar: "Recuay", b: t("ui.res.chacra.nohiela.b"), s: t("ui.res.chacra.nohiela.s", { noche: noche0, lugar: "Recuay", temp: fmt(m.T) }), cat: { t: palabraTempI(m.T, i), c: colorT(m.T), nivel: 0, claro: true } };
    if (hielan.length) R.chacra.alerta = t("ui.res.chacra.alerta", { lugar: corto(hielan[0].L.n) });
    const v = ventana(M, "Laguna 69");
    const semV = v.mejor ? "verde" : v.horas.some((d) => d.sem === "ambar") ? "ambar" : "rojo";
    R.subir = { lugar: "Laguna 69", b: v.mejor ? tx.horaAP(v.mejor.ini) : "—", s: v.mejor ? t("resumen.subir.s", { lugar: "Laguna 69", dia: tx.diaTxt(v.mejor.ini) }) : t("resumen.subir.sin", { n: M.H, lugar: "Laguna 69" }), cat: { t: semPalabra(semV, i), c: SEMC[semV], nivel: NIVEL_SEM[semV], claro: semV === "ambar" } };
    if (!v.mejor) R.subir.alerta = t("ui.res.subir.alerta", { lugar: "Laguna 69" });
    const hm = horaMadrugada(M), tr = tramosRiesgo(rutaH(M, hm, "ida")), n = tr.length;
    const rV = tr.some((p) => p.riesgo === "alto") ? "alto" : n ? "medio" : "bajo";
    // «probable» solo para Peligro y «posible» para Cuidado (como el titular de «Voy a viajar»)
    const nP = tr.filter((p) => p.riesgo === "alto").length, nC = n - nP;
    const hieloS = nP && nC ? t("v.res.viajar.ambos", { p: nP, c: nC, cuando: tx.cuando(hm) }) : nC ? t("v.res.viajar.posible", { cuando: tx.cuando(hm) }) : t("resumen.viajar.s", { cuando: tx.cuando(hm) });
    R.viajar = { lugar: "Túnel Punta Olímpica", b: t(n === 1 ? "resumen.viajar.b.uno" : "resumen.viajar.b.varios", { n }), s: hieloS, cat: { t: riesgoPalabra(rV, i), c: RIESGO_HEX[rV], nivel: NIVEL_RIESGO[rV], claro: rV === "medio" } };
    if (n) R.viajar.alerta = t("ui.res.viajar.alerta");
    const sc = M.sectores(0), al = sc.filter((s) => s.prioridad === "Alta").length;
    const pD = al ? "Alta" : sc.some((s) => s.prioridad === "Media") ? "Media" : "Baja";
    const conHelada = sc.filter((s) => s.helada > 0).length;
    const catD: CatResumen = { t: prioridadPalabra(pD, i), c: PRIC[pD], nivel: pD === "Alta" ? 2 : pD === "Media" ? 1 : 0, claro: pD === "Media" };
    R.distrito = al
      ? { lugar: "Carhuaz", b: `${al}`, s: t(al === 1 ? "resumen.distrito.s.uno" : "resumen.distrito.s.varios"), cat: catD, alerta: t(al === 1 ? "ui.res.distrito.alerta.uno" : "ui.res.distrito.alerta.varios", { n: al }) }
      : conHelada
        ? { lugar: "Carhuaz", b: `${conHelada}`, s: t(conHelada === 1 ? "ui.res.distrito.helada.uno" : "ui.res.distrito.helada.varios"), cat: catD }
        : { lugar: "Carhuaz", b: t("etq.no"), s: t("ui.res.distrito.ninguno"), cat: catD };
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
    if (alClic) { el.style.pointerEvents = "auto"; el.addEventListener("click", (ev) => { ev.stopPropagation(); alClic(); }); }
    const m: Marca = { p, el };
    this.marcas.push(m);
    return m;
  }
  private etOsc(n: string, linea: string) {
    return `<div class="et-o"><div class="caja">${corto(n).toUpperCase()}<b>${linea}</b></div><div class="tallo"></div><div class="rombo"></div></div>`;
  }
  private resaltar(n: string | null) {
    const e = tienda.get(), sol = e.seccion === "s-elige" && !e.vista;
    this.marcas.forEach((m) => { if (m.n) m.el.style.opacity = sol ? (m.n === n ? "1" : "0") : !n || m.n === n ? "1" : "0.25"; });
  }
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
    if (id === "s-callejon") grandes.push(...PARADAS.map((n): [string, string] => { const k = calcChacra(M, n, 0); return [n, `${palabraTempI(k.m.T, idiomaActual())} · ${fmt(k.m.T)} °C`]; }));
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
    grandes.forEach(([n, linea]) => { const m = this.marca(this.E.lugar(M.lugar(n), 0.02), this.etOsc(n, linea)); m.n = n; m.pr = id !== "s-elige"; });
    const usados = new Set(this.marcas.map((m) => m.n));
    // en celular, pocas etiquetas: solo las más importantes
    (Escena.GEO[id] ?? []).filter((n) => !usados.has(n)).slice(0, movil ? 3 : 99).forEach((n) => {
      const m = this.marca(this.E.lugar(M.lugar(n), 0.02), this.etChica(n)); m.pr = true;
    });
    if (id === "s-elige") this.resaltar(null);
    if (id === "s-callejon") this.resaltar(PARADAS[Number($("s-callejon")?.dataset.act ?? 0)]);
  }
  private pasoMarcas() {
    const e = tienda.get(), E = this.E;
    // zonas ocupadas: el texto del paso actual y las etiquetas ya puestas (no se tapan entre sí)
    const ocup: number[][] = [];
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
    for (const m of this.marcas) {
      let p = m.p;
      if (E.res < 40) { const g = E.resG(p[0], p[2]); p = [p[0], mix(p[1], E.yGrueso(p[0], p[2]) + 0.02, g), p[2]]; }
      const s = E.proyectar(p), izq = !ESCRITORIO() ? -60 : e.vista ? 575 : -60;
      const fuera = s[2] <= 0 || s[0] < izq || s[0] > E.W + 60 || s[1] < 70 || s[1] > E.H + 80;
      let tapada = false;
      if (!fuera && m.pr && !e.vista) {
        if (!m.w) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
        const R = [s[0] - m.w / 2 - 4, s[1] - (m.h ?? 0) - 4, s[0] + m.w / 2 + 4, s[1] + 4];
        if (ocup.some((o) => R[0] < o[2] && R[2] > o[0] && R[1] < o[3] && R[3] > o[1])) tapada = true; else ocup.push(R);
      }
      m.el.classList.toggle("oculta", fuera || tapada || E.rev < 30);
      if (!fuera) m.el.style.transform = `translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`;
    }
  }

  /* ================= puntero ================= */
  private escucharEventos() {
    const E = this.E, cv = $("lienzo") as HTMLCanvasElement;
    const on = <K extends keyof WindowEventMap>(t: K, fn: (ev: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(t, fn, o); this.limpiar.push(() => window.removeEventListener(t, fn, o));
    };
    let leerPend = false;
    on("pointermove", (ev) => {
      this.mx = ev.clientX; this.my = ev.clientY; this.ptr.x = ev.clientX; this.ptr.y = ev.clientY;
      const t = ev.target as HTMLElement | null;
      this.ptr.enLienzo = t === cv || t === document.body || !!t?.closest?.("#anot");
      const cursor = $("cursor");
      if (cursor && !tienda.get().vista && t?.closest) {
        const sob = t.closest("button,a,[data-cursor],.op");
        cursor.classList.toggle("sobre", !!sob || this.ptr.enLienzo);
        const sp = cursor.querySelector("span");
        if (sp) sp.textContent = sob ? sob.getAttribute("data-cursor") ?? "" : this.ptr.enLienzo ? ta(tienda.get().seccion === "s-ve" ? "cursor.leer" : "cursor.explorar") : "";
      }
      if (!leerPend) { leerPend = true; requestAnimationFrame(() => { leerPend = false; this.leer(); }); }
    }, { passive: true });
    const alSalir = () => { this.ptr.enLienzo = false; E.hover = 0; };
    document.addEventListener("pointerleave", alSalir);
    this.limpiar.push(() => document.removeEventListener("pointerleave", alSalir));
    on("scroll", () => { if (!tienda.get().cargando) this.revelarVisibles(); }, { passive: true });
    on("resize", () => { this.medir(); if (tienda.get().vista) E.corrXObj = this.corrVista(); });
    on("keydown", (ev) => {
      const t = ev.target as HTMLElement;
      if (ev.code === "Space" && tienda.get().vista === "como" && !ev.repeat && t.tagName !== "SELECT" && t.tagName !== "BUTTON") { ev.preventDefault(); this.ver27(true); }
    });
    on("keyup", (ev) => { if (ev.code === "Space" && tienda.get().vista === "como") this.ver27(false); });
    // arrastre: en la portada gira un poco y vuelve; en las vistas orbita y se queda
    const A = this.arrastre;
    const abajo = (ev: PointerEvent) => {
      A.activo = true; A.movio = false; A.x = ev.clientX; A.y = ev.clientY;
      if (tienda.get().vista) { A.a0 = E.camObj.a; A.p0 = E.camObj.p; tienda.set({ girar: false }); } else { A.a0 = A.a; A.p0 = A.p; }
      cv.setPointerCapture(ev.pointerId);
    };
    const mover = (ev: PointerEvent) => {
      if (!A.activo) return;
      const dx = ev.clientX - A.x, dy = ev.clientY - A.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) A.movio = true;
      if (tienda.get().vista) { E.apuntar({ a: A.a0 - dx * 0.005, p: clamp(A.p0 + dy * 0.004, 0.12, 1.35) }); if (E.vuelo) E.terminarVuelo(); }
      else { A.a = A.a0 - dx * 0.003; A.p = clamp(A.p0 + dy * 0.002, -0.2, 0.3); }
    };
    const arriba = (ev: PointerEvent) => { A.activo = false; if (!A.movio && tienda.get().vista) this.tocarMapa(ev.clientX, ev.clientY); };
    const rueda = (ev: WheelEvent) => { if (!tienda.get().vista) return; ev.preventDefault(); E.apuntar({ d: clamp(E.camObj.d * Math.exp(ev.deltaY * 0.0012), 1.2, 22) }); };
    cv.addEventListener("pointerdown", abajo); cv.addEventListener("pointermove", mover); cv.addEventListener("pointerup", arriba);
    cv.addEventListener("wheel", rueda, { passive: false });
    this.limpiar.push(() => { cv.removeEventListener("pointerdown", abajo); cv.removeEventListener("pointermove", mover); cv.removeEventListener("pointerup", arriba); cv.removeEventListener("wheel", rueda); });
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

  irAVista(v: Vista, inmediato = false) {
    const e = tienda.get(), E = this.E, desdePortada = !e.vista;
    if (e.vista === v) return;
    if (e.recorrido) this.pararRecorrido();
    this.previa = null; E.hover = 0; $("lectura")?.classList.remove("si"); this.arrastre.a = this.arrastre.p = 0;
    tienda.set({ vista: v, vistaLista: false, mantener27: false });
    // «Voy a subir» abre en la hora que recomienda (inicio de la mejor ventana o la menos dura);
    // solo al entrar o al cambiar de destino: después la hora queda donde la persona la ponga
    if (v === "subir") tienda.set({ hora: horaInicialSubir(ventana(this.M, e.destino)) });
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
      this.tween(dur, (u) => {
        E.diaObj = suave(u * 1.05); E.dia = E.diaObj; E.lucesObj = 1 - u;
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
  }
  /** Vuelve de una vista a la portada: al final de la portada (tarjetas) o, con `arriba`, al título. */
  aPortada(arriba = false) {
    if (this.volviendo) return;
    this.volviendo = true;
    const E = this.E;
    if (tienda.get().recorrido) this.pararRecorrido();
    if (this.reloj) this.alternarReproduccion();
    tienda.set({ vista: null, vistaLista: false, girar: false, mantener27: false });
    this.limpiarMarcas(); E.columnas([]); E.cinta([]); E.malla27Obj = 0;
    S.modo(true); S.soplo(2.6); setTimeout(() => S.amanecer(false), 900);
    const dur = REDUCIDO ? 0.01 : 2.6;
    this.tween(dur, (u) => { E.diaObj = 1 - suave(u * 1.05); E.dia = E.diaObj; E.lucesObj = u; });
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
  mapa(v: Vista): ConfigVista {
    const e = tienda.get(), M = this.M;
    switch (v) {
      case "chacra": return { cam: this.vistaCam(e.pueblo, 3.6, -0.5, 0.56), modo: 4, op: 0.85, viento: 0 };
      case "subir": { const L = M.lugar(e.destino); return { cam: this.vistaCam(e.destino, L.alt > 5500 ? 3.0 : 2.6, -0.8, 0.36), modo: 5, op: 0.6, viento: 0.75 }; }
      case "viajar": {
        const A = this.lugarXZ("Shilla"), B = this.lugarXZ("Túnel Punta Olímpica");
        return { cam: { t: [mix(A[0], B[0], 0.55), mix(A[1], B[1], 0.55), mix(A[2], B[2], 0.55)], d: 5.4, a: -1.0, p: 0.7 }, modo: 1, op: 0.4, viento: 0.4 };
      }
      case "distrito": { const q = this.lugarXZ("Carhuaz"); return { cam: { t: [q[0] + 0.6, q[1], q[2] + 0.9], d: 10.5, a: -0.42, p: 0.82 }, modo: 4, op: 0.6, viento: 0 }; }
      case "como": return { cam: { t: [0.3, 0.2, -0.8], d: 15, a: -0.22, p: 1.05 }, modo: 1, op: 0.75, viento: 0.5 };
    }
  }
  private montarVista(v: Vista) {
    const E = this.E;
    E.cinta([]); E.columnas([]);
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
      const k = calcChacra(M, e.pueblo, e.noche);
      pin(e.pueblo, `${fmt(k.m.T)} °C`, ta("pin.chacra.sub", { lugar: corto(e.pueblo) }), false);
      this.PUEBLOS.forEach((n) => { if (n === e.pueblo) return; const L = M.lugar(n), m = M.minimaNoche(L.f, L.c, e.noche); chip(n, `${corto(n)} ${fmt(m.T, 0)}°`, colorT(m.T), () => this.elegirPueblo(n)); });
    } else if (v === "subir") {
      const L = M.lugar(e.destino), d = M.enDestino(L, e.hora);
      pin(e.destino, corto(L.n), ta("pin.subir.sub", { alt: miles(L.alt), sens: fmt(d.sens, 0) }), true, 0.02);
      DESTINOS.forEach((n) => { if (n === e.destino) return; const q = M.enDestino(M.lugar(n), e.hora); chip(n, `${corto(n)} · ${semPalabra(q.sem, idiomaActual())}`, SEMC[q.sem], () => this.elegirDestino(n)); });
    } else if (v === "viajar") {
      this.dibujarRuta();
      rutaH(M, e.hora, e.sentido).filter((p) => p.hito).forEach((p) => {
        const n = p.hito!;
        if (n === "Túnel Punta Olímpica") pin(n, `${fmt(p.T, 0)} °C`, ta("pin.tunel.sub"), false, 0.02);
        else if (M.lugares.some((l) => l.n === n)) chip(n, `${corto(n)} ${fmt(p.T, 0)}° · ${riesgoPalabra(p.riesgo, idiomaActual())}`, p.riesgo === "alto" ? "#8c33bf" : p.riesgo === "medio" ? "#e3a032" : "#40a06b");
      });
    } else if (v === "distrito") {
      const sc = M.sectores(e.noche);
      E.columnas(sc.map((s: Sector) => { const p = E.lugar(M.lugar(s.n)); return { x: p[0], z: p[2], y0: p[1] - 0.05, alto: 0.06 + s.pct * 0.75, radio: e.sector === s.n ? 0.12 : 0.085, c: hex(PRIC[s.prioridad], 0.92) }; }));
      sc.forEach((s) => { const m = this.marca(E.lugar(M.lugar(s.n), 0.12 + s.pct * 0.75), `<div class="chip-m"><i style="background:${PRIC[s.prioridad]}"></i>${s.n} ${Math.round(s.pct * 100)} % · ${ta(`prioridad.${s.prioridad}`)}</div>`, () => this.irSector(s.n)); m.n = s.n; });
    } else if (v === "como") {
      ["Huascarán", "Huaraz", "Caraz", "Chacas"].forEach((n) => { const L = M.lugar(n), p = M.punto(L.f, L.c, e.hora); chip(n, `${corto(n)} ${fmt(p.T, 0)}°`, colorT(p.T)); });
    }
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
    this.reloj = window.setInterval(() => this.ponerHora((tienda.get().hora + 1) % this.M.H), 650);
  }
  ponerNoche(n: number) {
    tienda.set({ noche: n });
    this.E.ponerNoche(this.M.nocheCampo(n));
    this.refrescar(); S.toque();
  }
  elegirPueblo(n: string) {
    tienda.set({ pueblo: n });
    const c = this.mapa("chacra");
    this.limpiarMarcas();
    this.E.volar(c.cam, 1.4, () => this.marcasVista("chacra", true));
    this.reconfigurar(4, c.cam.t, 1.2); S.soplo(1.4);
  }
  elegirDestino(n: string) {
    const h = horaInicialSubir(ventana(this.M, n));
    tienda.set({ destino: n, hora: h });
    this.ponerCamposHora(h);
    const c = this.mapa("subir");
    this.limpiarMarcas();
    this.E.volar(c.cam, 2.0, () => this.marcasVista("subir", true)); S.soplo(2);
  }
  ponerSentido(s: "ida" | "vuelta") { tienda.set({ sentido: s }); this.refrescar(); S.toque(); }
  irSector(n: string) {
    tienda.set({ sector: n });
    this.refrescar();
    this.E.volar(this.vistaCam(n, 4.5, -0.5, 0.6), 1.5); S.soplo(1.5);
  }
  centrar() { const v = tienda.get().vista; if (!v) return; tienda.set({ girar: false }); this.E.volar(this.mapa(v).cam, 1.2); }
  alternarGiro() { tienda.set({ girar: !tienda.get().girar }); }
  alternarSonido() { const on = !S.on; S.poner(on); tienda.set({ sonido: on }); if (on) S.toque(true); }
  toque() { S.toque(true); }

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
  /** Recorrido inmersivo por la carretera, con la cámara detrás del vehículo. */
  recorrer() {
    const e = tienda.get(), E = this.E, pts = this.puntosRuta(rutaH(this.M, e.hora, e.sentido)), largo = [0];
    for (let i = 1; i < pts.length; i++) largo.push(largo[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    const tot = largo[largo.length - 1], dur = REDUCIDO ? 2 : 11, t0 = E.t;
    tienda.set({ recorrido: true }); S.soplo(dur);
    const mv = this.marca([pts[0].x, pts[0].y, pts[0].z], `<div class="pin cae"><div class="rot"><small>${ta("pin.ruta")}</small><b data-vt>—</b></div><div class="haz" style="height:40px"></div><div class="suelo"></div></div>`);
    const vt = mv.el.querySelector<HTMLElement>("[data-vt]");
    this.rec = () => {
      const u = clamp((E.t - t0) / dur, 0, 1), s = facil(u) * tot;
      let i = 1;
      while (i < largo.length - 1 && largo[i] < s) i++;
      const a = pts[i - 1], b = pts[i], k = (s - largo[i - 1]) / Math.max(1e-6, largo[i] - largo[i - 1]);
      const x = mix(a.x, b.x, k), z = mix(a.z, b.z, k), y = mix(a.y, b.y, k), rumbo = Math.atan2(b.x - a.x, b.z - a.z);
      mv.p = [x, y, z];
      if (vt) vt.textContent = `${fmt(mix(a.p.T, b.p.T, k), 0)} °C`;
      E.apuntar({ t: [x, y, z], d: 1.25, a: rumbo + Math.PI + 0.35, p: 0.34 });
      if (u >= 1) this.pararRecorrido();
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
  private tocarMapa(x: number, y: number) {
    const p = this.E.tocar(x, y), v = tienda.get().vista;
    if (!p) return;
    if (v === "chacra") { const c = this.cercano(p, (n) => this.PUEBLOS.includes(n)); if (c.d < 0.6) this.elegirPueblo(c.L.n); }
    else if (v === "subir") { const d = this.cercano(p, (n) => DESTINOS.includes(n)); if (d.d < 0.6) this.elegirDestino(d.L.n); }
    else if (v === "distrito") { const nombres = this.M.sectores(0).map((q) => q.n), s = this.cercano(p, (n) => nombres.includes(n)); if (s.d < 0.6) this.irSector(s.L.n); }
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
