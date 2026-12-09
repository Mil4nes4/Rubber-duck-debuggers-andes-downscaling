/* Motor plano (modo sin 3D): la misma interfaz que el motor WebGL (motor.ts) dibujada con canvas 2D,
   vista desde arriba con el norte hacia arriba. Así escena.ts y las vistas funcionan sin cambios:
   la cámara solo aporta el centro (t) y el acercamiento (d); la capa del pronóstico se pinta celda
   por celda sobre la grilla de 3 km (70 × 35) y el relieve es un sombreado de la altura media de
   cada celda (celdas.json). No descarga alto.png ni sat.jpg y solo redibuja cuando algo cambia. */
import { clamp, facil, mix } from "./matematica";
import type { Camara, CamaraParcial, CampoMotor, Columna, Motor, NocheMotor, PuntoCinta, Terreno } from "./motor";

type V3 = [number, number, number];
type AlCuadro = (dt: number, E: Motor) => void;

/* Colores por clases: los mismos del sombreador (motor/sombreadores.ts) y de ui/leyendas.ts. */
const rgb = (r: number, g: number, b: number): V3 => [r * 255, g * 255, b * 255];
function bandaT(t: number): V3 {
  if (t <= -8) return rgb(0.18, 0.07, 0.31); if (t <= -3) return rgb(0.36, 0.18, 0.54); if (t <= 0) return rgb(0.24, 0.45, 0.83);
  if (t <= 3) return rgb(0.56, 0.72, 0.92); if (t <= 8) return rgb(0.95, 0.89, 0.63); if (t <= 13) return rgb(0.96, 0.73, 0.34);
  if (t <= 18) return rgb(0.93, 0.48, 0.2); return rgb(0.78, 0.19, 0.18);
}
const bandaRH = (h: number): V3 => (h < 40 ? rgb(0.93, 0.76, 0.48) : h < 60 ? rgb(0.62, 0.82, 0.78) : h < 80 ? rgb(0.31, 0.6, 0.85) : rgb(0.1, 0.33, 0.69));
const bandaV = (k: number): V3 => (k < 15 ? rgb(0.75, 0.9, 0.83) : k < 29 ? rgb(0.25, 0.62, 0.42) : k < 43 ? rgb(0.89, 0.63, 0.2) : rgb(0.82, 0.28, 0.24));
const SEM: V3[] = [rgb(0.25, 0.62, 0.42), rgb(0.89, 0.63, 0.2), rgb(0.82, 0.28, 0.24)];
function altura(x: number): V3 {
  const a = [0.12, 0.42, 0.23], b = [0.56, 0.75, 0.29], c = [0.88, 0.72, 0.35], d = [0.66, 0.39, 0.23], e = [0.48, 0.25, 0.63];
  const m = (p: number[], q: number[], u: number) => rgb(mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u));
  return x < 2800 ? m(a, b, clamp((x - 2000) / 800, 0, 1)) : x < 3800 ? m(b, c, (x - 2800) / 1000) : x < 4500 ? m(c, d, (x - 3800) / 700) : m(d, e, clamp((x - 4500) / 700, 0, 1));
}
const css = (c: readonly number[]) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${c[3] ?? 1})`;

export interface OpcionesPlano {
  progreso?: (p: number) => void;
  interp: (arr: ArrayLike<number>, c: number, f: number) => number;
  /** Altura media de cada celda (m), fila 0 al sur. */
  dem: ArrayLike<number>;
  /** ¿Página clara (vistas)? Cambia el fondo y el tono del relieve. */
  claro: () => boolean;
}

export function iniciarMotorPlano(cv: HTMLCanvasElement, T: Terreno, op: OpcionesPlano): Motor {
  const PI = Math.PI, F = T.F, C = T.C;
  const ESC = 0.1, EX = 1.75; // mismas unidades que el motor 3D: 1 unidad = 10 km
  const cLat = (T.marco.sur + T.marco.norte) / 2, cLon = (T.marco.oeste + T.marco.este) / 2;
  const KLON = 111.32 * Math.cos((cLat * PI) / 180), KLAT = 110.57;
  const XM = (T.marco.este - cLon) * KLON * ESC, ZM = (T.marco.norte - cLat) * KLAT * ESC;
  const yDeM = (m: number) => (m / 1000) * ESC * EX;
  const geoXZ = (lat: number, lon: number): [number, number] => [(lon - cLon) * KLON * ESC, -(lat - cLat) * KLAT * ESC];
  const AC = (1 / (KLON * ESC) / (T.lon1 - T.lon0)) * (C - 1), BC = ((cLon - T.lon0) / (T.lon1 - T.lon0)) * (C - 1);
  const AF = (-1 / (KLAT * ESC) / (T.lat1 - T.lat0)) * (F - 1), BF = ((cLat - T.lat0) / (T.lat1 - T.lat0)) * (F - 1);
  const aCelda = (x: number, z: number): [number, number] => [x * AC + BC, z * AF + BF];
  const deCelda = (c: number, f: number): [number, number] => [(c - BC) / AC, (f - BF) / AF];
  const altM = (x: number, z: number) => { const [c, f] = aCelda(x, z); return op.interp(op.dem, clamp(c, 0, C - 1), clamp(f, 0, F - 1)); };
  const yEn = (x: number, z: number) => yDeM(altM(x, z));

  const ctx = cv.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas 2D no disponible");
  const g: CanvasRenderingContext2D = ctx;

  const hua = geoXZ(T.centro.lat, T.centro.lon);
  const E = {
    listo: false, pausado: false, W: 1, H: 1, dpr: 1, t: 0, fps: 60,
    dia: 1, diaObj: 1, diaVel: 2.0,
    modoA: 0, modoB: 0, fr: -1, cen: [0, 0], op: 0.75, opObj: 0.75, ver: 1, verObj: 1,
    res: 99, rev: 99, curvas: 1, malla27: 0, malla27Obj: 0, marco: 1, hover: 0, cur: [99, 99],
    iso: 4500, viento: 0, vientoObj: 0, luces: 0, lucesObj: 0,
    cam: { t: [0, 0, 0], d: 14, a: 0, p: 0.6 }, camObj: { t: [0, 0, 0], d: 14, a: 0, p: 0.6 }, vuelo: null, parallax: [0, 0],
    calidad: 0, nPart: 0, corrX: 0, corrXObj: 0,
    HUA: hua,
  } as unknown as Motor;
  const copiaCam = (c: Camara): Camara => ({ t: [c.t[0], c.t[1], c.t[2]], d: c.d, a: c.a, p: c.p });

  E.yDeM = yDeM; E.yEn = yEn; E.altM = altM; E.aCelda = aCelda; E.deCelda = deCelda;
  E.geo = (lat, lon, extra = 0) => { const p = geoXZ(lat, lon); return [p[0], yEn(p[0], p[1]) + extra, p[1]]; };
  E.lugar = (L, extra = 0) => E.geo(L.lat, L.lon, extra);
  E.celda = (f, c, extra = 0) => { const p = deCelda(c, f); return [p[0], yEn(p[0], p[1]) + extra, p[1]]; };
  E.resG = () => 0;
  E.yGrueso = yEn;

  /* --- imágenes de la grilla (una celda = un píxel; fila de arriba = norte) --- */
  const lienzoGrilla = () => { const c = document.createElement("canvas"); c.width = C; c.height = F; return c; };
  const imRelieve = lienzoGrilla(), imCapa = lienzoGrilla();
  const pix = (f: number, c: number) => ((F - 1 - f) * C + c) * 4;
  function pintarRelieve() {
    const x = imRelieve.getContext("2d")!, im = x.createImageData(C, F), d = im.data, dem = op.dem;
    const h = (f: number, c: number) => dem[clamp(f, 0, F - 1) * C + clamp(c, 0, C - 1)];
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
      // sombreado con luz del noroeste (3 km entre celdas) y tono según la altura: valle gris cálido, nevado casi blanco
      const dx = (h(f, c + 1) - h(f, c - 1)) / 6000, dy = (h(f + 1, c) - h(f - 1, c)) / 6000;
      const luz = clamp(0.78 + (-dx + dy) * 1.1, 0.35, 1.12), z = clamp((h(f, c) - 1500) / 4500, 0, 1);
      const k = pix(f, c), base = mix(178, 236, z);
      d[k] = clamp(base * luz + 6, 0, 255); d[k + 1] = clamp(base * luz + 2, 0, 255); d[k + 2] = clamp(base * luz - 6, 0, 255); d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  }
  pintarRelieve();

  let fino: CampoMotor | null = null, noche: NocheMotor | null = null, modoPintado = -1, version = 0;
  function pintarCapa() {
    const m = Math.round(E.modoB);
    modoPintado = m;
    const x = imCapa.getContext("2d")!, im = x.createImageData(C, F), d = im.data;
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
      const i = f * C + c, k = pix(f, c);
      let col: V3 | null = null, a = 1;
      if (m === 1 && fino) col = bandaT(fino.T[i]);
      else if (m === 2 && fino) col = bandaRH(fino.RH[i]);
      else if (m === 3 && fino) col = bandaV(Math.hypot(fino.U[i], fino.V[i]) * 3.6);
      else if (m === 4 && noche) {
        // heladas de la noche, solo en la zona agrícola (como el sombreador)
        const tm = noche.T[i], cu = noche.cultivo;
        // cultivo elegido: riesgo (rojo) o cerca del umbral (ámbar suave); sin riesgo y fuera de la zona, sin color
        if (cu) { if (cu[i] === 3) col = rgb(0.82, 0.28, 0.24); else if (cu[i] === 2) col = rgb(0.95, 0.78, 0.45); }
        else if (noche.agricola[i] && tm <= 3) col = tm > 0 ? rgb(0.56, 0.72, 0.92) : noche.tipo[i] === 2 ? rgb(0.29, 0.12, 0.45) : rgb(0.84, 0.93, 1.0);
      } else if (m === 5 && fino) {
        // semáforo de montaña: solo sobre 3 500 m, como en el relieve 3D
        if (op.dem[i] >= 3500) col = SEM[clamp(Math.round(fino.sem[i]), 0, 2)];
      } else if (m === 6) col = altura(op.dem[i]);
      if (!col) { a = 0; col = [0, 0, 0]; }
      d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = a * 255;
    }
    x.putImageData(im, 0, 0);
  }
  E.ponerCampos = (f, _g, iso) => { fino = f; E.iso = iso; modoPintado = -1; };
  E.ponerNoche = (n) => { noche = n; modoPintado = -1; };

  /* --- ruta, límites y columnas (se guardan y se dibujan encima de la capa) --- */
  let cinta: { pts: PuntoCinta[]; ancho: number } = { pts: [], ancho: 0.028 };
  let lineas: { pts: [number, number][]; c: readonly number[]; ancho: number }[] = [];
  let columnas: Columna[] = [];
  E.cinta = (pts, ancho = 0.028) => { cinta = { pts, ancho }; version++; };
  E.lineas = (l) => { lineas = l; version++; };
  E.columnas = (l) => { columnas = l; version++; };

  E.cargar = async () => { op.progreso?.(1); E.listo = true; };

  /* --- cámara (mismo comportamiento que el motor 3D, sin giro ni inclinación) --- */
  interface Vuelo { de: Camara; a: Camara; t0: number; dur: number; fin?: () => void; salto: number }
  let vuelo: Vuelo | null = null;
  const aplicar = (dst: Camara, obj: CamaraParcial) => {
    if (obj.d != null) dst.d = obj.d;
    if (obj.a != null) dst.a = obj.a;
    if (obj.p != null) dst.p = obj.p;
    if (obj.t) dst.t = [obj.t[0], obj.t[1], obj.t[2]];
  };
  E.apuntar = (obj, inmediato) => { aplicar(E.camObj, obj); if (inmediato) E.cam = copiaCam(E.camObj); vuelo = null; E.vuelo = null; };
  E.volar = (obj, dur = 2.4, alFin, salto) => {
    const de = copiaCam(E.cam), a = copiaCam(E.camObj);
    aplicar(a, obj);
    const dist = Math.hypot(a.t[0] - de.t[0], a.t[2] - de.t[2]);
    // vuelos más cortos que en 3D: en el plano no hay paisaje que recorrer
    vuelo = { de, a, t0: E.t, dur: Math.min(dur, 1.2), fin: alFin, salto: Math.min(2, (salto ?? dist * 0.3)) };
    E.vuelo = vuelo;
    E.camObj = copiaCam(a);
  };
  E.terminarVuelo = () => { if (!vuelo) return; const v = vuelo; vuelo = null; E.vuelo = null; E.cam = copiaCam(v.a); v.fin?.(); };
  function pasoCam(dt: number) {
    if (vuelo) {
      const v = vuelo, u = clamp((E.t - v.t0) / v.dur, 0, 1), e = facil(u);
      E.cam.t = [mix(v.de.t[0], v.a.t[0], e), mix(v.de.t[1], v.a.t[1], e), mix(v.de.t[2], v.a.t[2], e)];
      E.cam.d = mix(v.de.d, v.a.d, e) + Math.sin(PI * u) * v.salto;
      E.cam.a = v.a.a; E.cam.p = v.a.p;
      if (u >= 1) { vuelo = null; E.vuelo = null; v.fin?.(); }
      return;
    }
    const k = 1 - Math.exp(-dt * 5);
    E.cam.t = [E.cam.t[0] + (E.camObj.t[0] - E.cam.t[0]) * k, E.cam.t[1], E.cam.t[2] + (E.camObj.t[2] - E.cam.t[2]) * k];
    E.cam.d += (E.camObj.d - E.cam.d) * k;
    E.cam.a = E.camObj.a; E.cam.p = E.camObj.p;
  }

  /* --- proyección: centro de la cámara al medio de la pantalla; alto visible = 1,5 × distancia + 2,6 (unos 80 km en «Mi chacra», toda la grilla en «Cómo funciona») --- */
  const escala = () => E.H / (1.5 * Math.max(0.6, E.cam.d) + 2.6);
  const centroX = () => E.W / 2 + E.corrX * E.W / 2;
  // en el celular, el panel de la vista tapa la mitad de abajo: el lugar queda en la franja visible de arriba
  const centroY = () => (op.claro() && E.W <= 860 ? E.H * 0.3 : E.H / 2);
  E.proyectar = (p) => { const s = escala(); return [centroX() + (p[0] - E.cam.t[0]) * s, centroY() + (p[2] - E.cam.t[2]) * s, 1]; };
  E.tocar = (sx, sy) => {
    const s = escala(), x = E.cam.t[0] + (sx - centroX()) / s, z = E.cam.t[2] + (sy - centroY()) / s;
    if (Math.abs(x) > XM || Math.abs(z) > ZM) return null;
    return [x, yEn(x, z), z];
  };

  /* --- tamaño --- */
  E.ajustar = () => {
    E.dpr = Math.min(window.devicePixelRatio || 1, 2);
    E.W = cv.clientWidth || innerWidth; E.H = cv.clientHeight || innerHeight;
    cv.width = Math.round(E.W * E.dpr); cv.height = Math.round(E.H * E.dpr);
    version++;
  };
  E.ajustar();
  const alRedimensionar = () => E.ajustar();
  window.addEventListener("resize", alRedimensionar);

  /* --- dibujo --- */
  function dibujar() {
    const s = escala(), claro = op.claro();
    g.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    g.fillStyle = claro ? "#e7e4dc" : "#11151c";
    g.fillRect(0, 0, E.W, E.H);
    // esquinas de la grilla en el mundo: columna −0,5…C−0,5 (oeste→este), fila F−0,5 (norte) … −0,5 (sur)
    const [x0, zN] = deCelda(-0.5, F - 0.5), [x1, zS] = deCelda(C - 0.5, -0.5);
    const P0 = E.proyectar([x0, 0, zN]), P1 = E.proyectar([x1, 0, zS]);
    const w = P1[0] - P0[0], h = P1[1] - P0[1];
    g.imageSmoothingEnabled = true;
    g.globalAlpha = claro ? 1 : 0.55;
    g.drawImage(imRelieve, P0[0], P0[1], w, h);
    g.globalAlpha = 1;
    if (modoPintado !== Math.round(E.modoB)) pintarCapa();
    if (Math.round(E.modoB) > 0) {
      g.imageSmoothingEnabled = false; // celdas de 3 km bien marcadas
      g.globalAlpha = claro ? 0.82 : 0.72;
      g.drawImage(imCapa, P0[0], P0[1], w, h);
      g.globalAlpha = 1;
    }
    // líneas de la grilla cuando la celda se ve grande (cada celda = 3 km)
    const tc = w / C;
    if (tc >= 16) {
      g.strokeStyle = claro ? "rgba(29,31,36,.10)" : "rgba(255,255,255,.08)"; g.lineWidth = 1;
      g.beginPath();
      for (let c = 0; c <= C; c++) { const x = P0[0] + c * tc; if (x >= -1 && x <= E.W + 1) { g.moveTo(x, Math.max(0, P0[1])); g.lineTo(x, Math.min(E.H, P1[1])); } }
      for (let f = 0; f <= F; f++) { const y = P0[1] + f * (h / F); if (y >= -1 && y <= E.H + 1) { g.moveTo(Math.max(0, P0[0]), y); g.lineTo(Math.min(E.W, P1[0]), y); } }
      g.stroke();
    }
    g.strokeStyle = claro ? "rgba(29,31,36,.35)" : "rgba(255,255,255,.25)"; g.lineWidth = 1;
    g.strokeRect(P0[0], P0[1], w, h);
    // límites de distritos
    g.lineJoin = "round"; g.lineCap = "round";
    for (const L of lineas) {
      if (L.pts.length < 2) continue;
      g.strokeStyle = L.c[0] > 0.9 && L.c[1] > 0.9 ? (claro ? "rgba(40,40,48,.55)" : "rgba(255,255,255,.7)") : css(L.c);
      g.lineWidth = Math.max(L.ancho > 0.01 ? 3 : 1, L.ancho * s * 2);
      g.beginPath();
      L.pts.forEach((p, k) => { const q = E.proyectar([p[0], 0, p[1]]); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
      g.stroke();
    }
    // ruta: borde oscuro y tramos con el color del riesgo
    if (cinta.pts.length > 1) {
      const pts = cinta.pts.map((p) => E.proyectar([p.x, 0, p.z])), ancho = Math.max(5, cinta.ancho * s * 2);
      g.strokeStyle = "rgba(20,22,28,.75)"; g.lineWidth = ancho + 3;
      g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke();
      g.lineWidth = ancho;
      for (let k = 0; k < pts.length - 1; k++) {
        g.strokeStyle = css(cinta.pts[k].c);
        g.beginPath(); g.moveTo(pts[k][0], pts[k][1]); g.lineTo(pts[k + 1][0], pts[k + 1][1]); g.stroke();
      }
    }
    // columnas de «Mi distrito»: círculos con el color de la prioridad
    for (const q of columnas) {
      const p = E.proyectar([q.x, 0, q.z]), r = Math.max(6, q.radio * s * 1.4);
      g.fillStyle = css(q.c); g.strokeStyle = "rgba(20,22,28,.7)"; g.lineWidth = 1.5;
      g.beginPath(); g.arc(p[0], p[1], r, 0, PI * 2); g.fill(); g.stroke();
    }
  }

  /* --- bucle: los avisos de cada cuadro siempre; el dibujo solo si algo cambió --- */
  const alCuadro: AlCuadro[] = [], alDibujo: AlCuadro[] = [];
  const quitar = (lista: AlCuadro[], fn: AlCuadro) => () => { const i = lista.indexOf(fn); if (i >= 0) lista.splice(i, 1); };
  E.cadaCuadro = (fn) => { alCuadro.push(fn); return quitar(alCuadro, fn); };
  E.trasDibujar = (fn) => { alDibujo.push(fn); return quitar(alDibujo, fn); };
  let ultimo = performance.now(), fpsAcum = 0, fpsN = 0, raf = 0, vivo = true, firma = "";

  function cuadro(ahora: number) {
    if (!vivo) return;
    const dt = Math.min(0.06, (ahora - ultimo) / 1000);
    ultimo = ahora; E.t += dt;
    fpsAcum += dt; fpsN++;
    if (fpsAcum > 1) { E.fps = fpsN / fpsAcum; fpsAcum = 0; fpsN = 0; }
    for (let i = 0; i < alCuadro.length; i++) alCuadro[i](dt, E);
    E.corrX += (E.corrXObj - E.corrX) * (1 - Math.exp(-dt * 4));
    E.dia = E.diaObj;
    pasoCam(dt);
    if (E.listo && !E.pausado) {
      const c = E.cam;
      const f = `${c.t[0].toFixed(3)},${c.t[2].toFixed(3)},${c.d.toFixed(3)},${E.corrX.toFixed(3)},${Math.round(E.modoB)},${modoPintado},${version},${op.claro()}`;
      if (f !== firma) { firma = f; dibujar(); }
      for (let i = 0; i < alDibujo.length; i++) alDibujo[i](dt, E);
    }
    raf = requestAnimationFrame(cuadro);
  }
  raf = requestAnimationFrame(cuadro);
  E.destruir = () => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener("resize", alRedimensionar); };
  return E;
}
