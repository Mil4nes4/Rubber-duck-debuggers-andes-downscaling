/* Motor 3D de la página: relieve real (AWS Terrain) con imagen satelital (Sentinel-2
   cloudless), luz de noche a día, capas de datos del modelo, malla de 27 km alineada con la
   grilla GFS, partículas de viento que siguen U/V, cinta de ruta, columnas por distrito y
   cámara con vuelo. WebGL1 propio, sin librerías. No conoce reglas del modelo: recibe los
   campos ya calculados (ver datos/modelo.ts). */
import { clamp, facil, inv4, mirar, mix, mix3, mul, norm, persp, suave, type V3 } from "./matematica";
import * as SH from "./sombreadores";

export interface Terreno {
  marco: { sur: number; norte: number; oeste: number; este: number }; // extensión de las imágenes
  lat0: number; lat1: number; lon0: number; lon1: number; // centros de la primera y última celda
  F: number; C: number;
  altoUrl: string; altoW: number; altoH: number;
  satUrl: string;
  gfsMapa: { ax: number; bx: number; ay: number; by: number };
  centro: { lat: number; lon: number }; // punto desde el que se afina (Huascarán)
  luces: { lat: number; lon: number; grande: boolean }[];
}

export interface CampoMotor { T: ArrayLike<number>; RH: ArrayLike<number>; U: ArrayLike<number>; V: ArrayLike<number>; sem: ArrayLike<number> }
/** z: relieve medio de cada celda (m), para corregir el semáforo por altura en el sombreador. */
/** cultivo: riesgo para el cultivo elegido en cada celda (0 fuera de la zona agrícola, 1 sin riesgo, 2 cerca,
    3 riesgo; ver datos/cultivosMapa.ts). Si viene, la capa de heladas pinta esas categorías. */
export interface NocheMotor { T: ArrayLike<number>; tipo: ArrayLike<number>; agricola: ArrayLike<number>; z?: ArrayLike<number>; cultivo?: ArrayLike<number> }
export interface Camara { t: V3; d: number; a: number; p: number }
export interface CamaraParcial { t?: V3 | number[]; d?: number; a?: number; p?: number }
export interface PuntoCinta { x: number; y: number; z: number; c: readonly number[] }
export interface Columna { x: number; z: number; y0: number; alto: number; radio: number; c: readonly number[] }
type AlCuadro = (dt: number, E: Motor) => void;

export interface Motor {
  listo: boolean; W: number; H: number; dpr: number; t: number; fps: number;
  /** En pausa no se dibuja (el lienzo está tapado por la entrada); la animación sigue. */
  pausado: boolean;
  dia: number; diaObj: number; diaVel: number;
  modoA: number; modoB: number; fr: number; cen: [number, number]; op: number; opObj: number;
  ver: number; verObj: number; // vista del mapa: 0 satelital, 1 mixta, 2 datos
  res: number; rev: number; curvas: number; malla27: number; malla27Obj: number; marco: number; hover: number; cur: [number, number];
  iso: number; viento: number; vientoObj: number; luces: number; lucesObj: number;
  cam: Camara; camObj: Camara; vuelo: unknown; parallax: [number, number];
  calidad: number; nPart: number; corrX: number; corrXObj: number;
  HUA: [number, number];
  cargar(): Promise<void>;
  ponerCampos(fino: CampoMotor, grueso: CampoMotor, iso: number): void;
  ponerNoche(n: NocheMotor): void;
  apuntar(obj: CamaraParcial, inmediato?: boolean): void;
  volar(obj: CamaraParcial, dur?: number, alFin?: () => void, salto?: number | null): void;
  terminarVuelo(): void;
  proyectar(p: readonly number[]): [number, number, number];
  tocar(sx: number, sy: number): V3 | null;
  cinta(pts: PuntoCinta[], ancho?: number): void;
  /** Líneas sobre el relieve (límites de distritos): cintas finas que siguen el terreno; [x, z] en unidades del mapa. */
  lineas(lista: { pts: [number, number][]; c: readonly number[]; ancho: number }[]): void;
  columnas(lista: Columna[]): void;
  geo(lat: number, lon: number, extra?: number): V3;
  lugar(L: { lat: number; lon: number }, extra?: number): V3;
  celda(f: number, c: number, extra?: number): V3;
  yDeM(m: number): number;
  yEn(x: number, z: number): number;
  altM(x: number, z: number): number;
  aCelda(x: number, z: number): [number, number];
  deCelda(c: number, f: number): [number, number];
  resG(x: number, z: number): number;
  yGrueso(x: number, z: number): number;
  ajustar(): void;
  cadaCuadro(fn: AlCuadro): () => void;
  trasDibujar(fn: AlCuadro): () => void;
  destruir(): void;
}

/* ---------- luz por momento del día (0 = noche, 0,5 = amanecer, 1 = día) ---------- */
interface Fase { k: number; top: number[]; mid: number[]; hor: number[]; luz: number[]; amb: number[]; est: number; luna: number; solA: number; solC: number[]; niebla: number[]; dens: number }
const FASES: Fase[] = [
  { k: 0.00, top: [0.004, 0.012, 0.045], mid: [0.010, 0.030, 0.090], hor: [0.035, 0.075, 0.170], luz: [0.30, 0.38, 0.62], amb: [0.030, 0.042, 0.085], est: 1.0, luna: 1.0, solA: 0.0, solC: [0, 0, 0], niebla: [0.035, 0.05, 0.10], dens: 0.020 },
  { k: 0.30, top: [0.030, 0.050, 0.120], mid: [0.090, 0.110, 0.210], hor: [0.300, 0.250, 0.340], luz: [0.55, 0.50, 0.66], amb: [0.070, 0.080, 0.130], est: 0.4, luna: 0.4, solA: 0.2, solC: [1.0, 0.5, 0.3], niebla: [0.16, 0.15, 0.22], dens: 0.022 },
  { k: 0.55, top: [0.180, 0.300, 0.540], mid: [0.700, 0.560, 0.560], hor: [1.000, 0.700, 0.480], luz: [1.05, 0.70, 0.50], amb: [0.170, 0.170, 0.220], est: 0.0, luna: 0.0, solA: 1.0, solC: [1.0, 0.62, 0.32], niebla: [0.78, 0.66, 0.60], dens: 0.020 },
  { k: 1.00, top: [0.250, 0.480, 0.820], mid: [0.560, 0.720, 0.920], hor: [0.860, 0.910, 0.960], luz: [1.06, 1.02, 0.96], amb: [0.300, 0.330, 0.380], est: 0.0, luna: 0.0, solA: 0.35, solC: [1.0, 0.95, 0.8], niebla: [0.84, 0.89, 0.95], dens: 0.016 },
];
interface FaseCalc { top: V3; mid: V3; hor: V3; luz: V3; amb: V3; solC: V3; niebla: V3; est: number; luna: number; solA: number; dens: number; luzD: V3 }
export function fase(k: number): FaseCalc {
  k = clamp(k, 0, 1);
  let i = 0;
  while (i < FASES.length - 2 && k > FASES[i + 1].k) i++;
  const A = FASES[i], B = FASES[i + 1], t = suave((k - A.k) / (B.k - A.k));
  const alt = mix(-0.05, 0.85, suave(k * 1.25 - 0.15)), az = mix(0.2, 0.75, k);
  let luzD = norm([Math.cos(alt) * Math.cos(az) * 0.9 + 0.1, Math.sin(alt) + 0.25, -Math.cos(alt) * Math.sin(az) * 0.6]);
  const luna = norm([-0.45, 0.55, -0.55]);
  if (k < 0.2) luzD = luna;
  else if (k < 0.35) luzD = norm(mix3(luna, luzD, (k - 0.2) / 0.15));
  return {
    top: mix3(A.top, B.top, t), mid: mix3(A.mid, B.mid, t), hor: mix3(A.hor, B.hor, t), luz: mix3(A.luz, B.luz, t),
    amb: mix3(A.amb, B.amb, t), solC: mix3(A.solC, B.solC, t), niebla: mix3(A.niebla, B.niebla, t),
    est: mix(A.est, B.est, t), luna: mix(A.luna, B.luna, t), solA: mix(A.solA, B.solA, t), dens: mix(A.dens, B.dens, t), luzD,
  };
}

function cargarImg(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => mal(new Error(`no se pudo cargar ${src}`));
    im.src = src;
  });
}

type Prog = { p: WebGLProgram } & Record<string, WebGLUniformLocation | number | WebGLProgram>;

export function iniciarMotor(cv: HTMLCanvasElement, T: Terreno, op: { progreso?: (p: number) => void; interp: (arr: ArrayLike<number>, c: number, f: number) => number }): Motor {
  const PI = Math.PI, F = T.F, C = T.C;
  const ESC = 0.1, EX = 1.75; // 1 unidad = 10 km; altura exagerada
  const cLat = (T.marco.sur + T.marco.norte) / 2, cLon = (T.marco.oeste + T.marco.este) / 2;
  const KLON = 111.32 * Math.cos((cLat * PI) / 180), KLAT = 110.57;
  const XM = (T.marco.este - cLon) * KLON * ESC, ZM = (T.marco.norte - cLat) * KLAT * ESC;
  const yDeM = (m: number) => (m / 1000) * ESC * EX;
  const geoXZ = (lat: number, lon: number): [number, number] => [(lon - cLon) * KLON * ESC, -(lat - cLat) * KLAT * ESC];
  const AC = (1 / (KLON * ESC) / (T.lon1 - T.lon0)) * (C - 1), BC = ((cLon - T.lon0) / (T.lon1 - T.lon0)) * (C - 1);
  const AF = (-1 / (KLAT * ESC) / (T.lat1 - T.lat0)) * (F - 1), BF = ((cLat - T.lat0) / (T.lat1 - T.lat0)) * (F - 1);
  const aCelda = (x: number, z: number): [number, number] => [x * AC + BC, z * AF + BF];
  const deCelda = (c: number, f: number): [number, number] => [(c - BC) / AC, (f - BF) / AF];
  const AW = T.altoW, AH = T.altoH;
  let ALT: Float32Array | null = null;
  const altM = (x: number, z: number) => {
    if (!ALT) return 0;
    const u = clamp((x + XM) / (2 * XM), 0, 1) * (AW - 1), v = clamp((z + ZM) / (2 * ZM), 0, 1) * (AH - 1);
    const i = Math.min(AW - 2, u | 0), j = Math.min(AH - 2, v | 0), fx = u - i, fy = v - j, k = j * AW + i;
    return ALT[k] * (1 - fx) * (1 - fy) + ALT[k + 1] * fx * (1 - fy) + ALT[k + AW] * (1 - fx) * fy + ALT[k + AW + 1] * fx * fy;
  };
  const yEn = (x: number, z: number) => yDeM(altM(x, z));

  const glc = cv.getContext("webgl", { antialias: true, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!glc) throw new Error("WebGL no disponible");
  const gl: WebGLRenderingContext = glc;
  gl.getExtension("OES_standard_derivatives");
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const sh = (t: number, s: string) => {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? "error de sombreador");
    return o;
  };
  const prog = (v: string, f: string, ns: string[]): Prog => {
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "error al enlazar");
    const o = { p } as Prog;
    ns.forEach((n) => (o[n] = n[0] === "a" ? gl.getAttribLocation(p, n) : gl.getUniformLocation(p, n)!));
    return o;
  };
  const PC = prog(SH.VS_CIELO, SH.FS_CIELO, ["aP", "uTop", "uMid", "uHor", "uEst", "uT", "uAsp", "uLuna", "uLunaA", "uSolC", "uSol", "uSolA"]);
  const PR = prog(SH.VS_REL, SH.FS_REL, ["aXZ", "aH", "aHg", "uMVP", "uRes", "uHua", "uFr", "uCen", "uT", "uSat", "uNor", "uDat", "uDatG", "uNoc", "uXM", "uMap", "uTex", "uGfs",
    "uLuzD", "uLuz", "uAmb", "uNiebla", "uOjo", "uDia", "uDens", "uModoA", "uModoB", "uOp", "uVer", "uIso", "uYm", "uCurvas", "uMalla27", "uRev", "uMarco", "uAgri", "uHover", "uCur", "uCult"]);
  const PL = prog(SH.VS_LIN, SH.FS_LIN, ["aP", "aC", "uMVP"]);
  const PP = prog(SH.VS_PUN, SH.FS_PUN, ["aP", "aC", "aS", "uMVP", "uPx"]);
  const PS = prog(SH.VS_SOL, SH.FS_SOL, ["aP", "aN", "aC", "uMVP", "uLuzD", "uLuz", "uAmb"]);
  const U = (p: Prog, n: string) => p[n] as WebGLUniformLocation;
  const A = (p: Prog, n: string) => p[n] as number;

  const bufCielo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufCielo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const tex = (filtro?: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro ?? gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    return t;
  };
  const tSat = tex(gl.LINEAR_MIPMAP_LINEAR), tNor = tex(gl.LINEAR_MIPMAP_LINEAR), tDat = tex(), tDatG = tex(), tNoc = tex();

  const hua = geoXZ(T.centro.lat, T.centro.lon);
  const E = {
    listo: false, pausado: false, W: 1, H: 1, dpr: 1, t: 0, fps: 60,
    dia: 0, diaObj: 0, diaVel: 2.0,
    modoA: 0, modoB: 0, fr: -1, cen: [0, 0], op: 0.75, opObj: 0.75, ver: 1, verObj: 1,
    res: 99, rev: 99, curvas: 1, malla27: 0, malla27Obj: 0, marco: 1, hover: 0, cur: [99, 99],
    iso: 4500, viento: 0, vientoObj: 0, luces: 1, lucesObj: 1,
    cam: { t: [0, 0, 0], d: 14, a: 0, p: 0.6 }, camObj: { t: [0, 0, 0], d: 14, a: 0, p: 0.6 }, vuelo: null, parallax: [0, 0],
    calidad: 1, nPart: 3600, corrX: 0, corrXObj: 0,
    HUA: hua,
  } as unknown as Motor;
  const copiaCam = (c: Camara): Camara => ({ t: [c.t[0], c.t[1], c.t[2]], d: c.d, a: c.a, p: c.p });

  E.yDeM = yDeM; E.yEn = yEn; E.altM = altM; E.aCelda = aCelda; E.deCelda = deCelda;
  E.geo = (lat, lon, extra = 0) => { const p = geoXZ(lat, lon); return [p[0], yEn(p[0], p[1]) + extra, p[1]]; };
  E.lugar = (L, extra = 0) => E.geo(L.lat, L.lon, extra);
  E.celda = (f, c, extra = 0) => { const p = deCelda(c, f); return [p[0], yEn(p[0], p[1]) + extra, p[1]]; };

  /* --- malla del relieve (alturas finas y por bloque GFS) --- */
  const NX = 181, NZ = 361, nVert = NX * NZ;
  let nIdx = 0, hG: Float32Array | null = null;
  const bufXZ = gl.createBuffer(), bufH = gl.createBuffer(), bufHg = gl.createBuffer(), bufI = gl.createBuffer();
  const gm = T.gfsMapa;
  function construirMalla() {
    const xz = new Float32Array(nVert * 2), hF = new Float32Array(nVert);
    hG = new Float32Array(nVert);
    const sumas = new Map<number, [number, number]>(), claves = new Int32Array(nVert);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = -XM + (2 * XM * i) / (NX - 1), z = -ZM + (2 * ZM * j) / (NZ - 1);
      xz[k * 2] = x; xz[k * 2 + 1] = z; hF[k] = yEn(x, z);
      const cf = aCelda(x, z), key = Math.floor(cf[1] * gm.ay + gm.by) * 1000 + Math.floor(cf[0] * gm.ax + gm.bx);
      claves[k] = key;
      const s = sumas.get(key) ?? [0, 0];
      s[0] += hF[k]; s[1]++; sumas.set(key, s);
    }
    for (let k = 0; k < nVert; k++) { const s = sumas.get(claves[k])!; hG[k] = s[0] / s[1]; }
    const idx = new Uint16Array((NX - 1) * (NZ - 1) * 6);
    nIdx = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
      idx.set([a, c, b, b, c, d], nIdx); nIdx += 6;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufXZ); gl.bufferData(gl.ARRAY_BUFFER, xz, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufH); gl.bufferData(gl.ARRAY_BUFFER, hF, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufHg); gl.bufferData(gl.ARRAY_BUFFER, hG, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  }
  E.yGrueso = (x, z) => {
    const i = clamp(Math.round(((x + XM) / (2 * XM)) * (NX - 1)), 0, NX - 1), j = clamp(Math.round(((z + ZM) / (2 * ZM)) * (NZ - 1)), 0, NZ - 1);
    return hG ? hG[j * NX + i] : 0;
  };

  /* --- carga de imágenes --- */
  const progreso = (p: number) => op.progreso?.(p);
  E.cargar = async () => {
    progreso(0.05);
    const im = await cargarImg(T.altoUrl);
    progreso(0.25);
    const c2 = document.createElement("canvas"); c2.width = AW; c2.height = AH;
    const x2 = c2.getContext("2d", { willReadFrequently: true })!;
    x2.drawImage(im, 0, 0);
    const d = x2.getImageData(0, 0, AW, AH).data;
    ALT = new Float32Array(AW * AH);
    for (let i = 0; i < AW * AH; i++) ALT[i] = d[i * 4] * 256 + d[i * 4 + 1];
    const nor = new Uint8Array(AW * AH * 4), dx = (2 * XM) / (AW - 1), dz = (2 * ZM) / (AH - 1);
    for (let j = 0; j < AH; j++) for (let k = 0; k < AW; k++) {
      const q = j * AW + k;
      const hl = ALT[j * AW + Math.max(0, k - 1)], hr = ALT[j * AW + Math.min(AW - 1, k + 1)];
      const hu = ALT[Math.max(0, j - 1) * AW + k], hd = ALT[Math.min(AH - 1, j + 1) * AW + k];
      const n = norm([-yDeM(hr - hl) / (2 * dx), 1, -yDeM(hd - hu) / (2 * dz)]);
      nor[q * 4] = (n[0] * 0.5 + 0.5) * 255; nor[q * 4 + 1] = (n[1] * 0.5 + 0.5) * 255; nor[q * 4 + 2] = (n[2] * 0.5 + 0.5) * 255;
      nor[q * 4 + 3] = clamp(ALT[q] / 7000, 0, 1) * 255;
    }
    gl.bindTexture(gl.TEXTURE_2D, tNor); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, AW, AH, 0, gl.RGBA, gl.UNSIGNED_BYTE, nor); gl.generateMipmap(gl.TEXTURE_2D);
    progreso(0.45);
    construirMalla();
    progreso(0.6);
    const sat = await cargarImg(T.satUrl);
    gl.bindTexture(gl.TEXTURE_2D, tSat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sat); gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    progreso(0.85);
    construirLuces(); iniciarParticulas();
    progreso(1);
    E.listo = true;
  };

  /* --- texturas de datos --- */
  function datosA(c: CampoMotor): Uint8Array {
    const a = new Uint8Array(F * C * 4);
    for (let i = 0; i < F * C; i++) {
      const ms = Math.hypot(c.U[i], c.V[i]);
      a[i * 4] = clamp((c.T[i] + 20) / 50, 0, 1) * 255;
      a[i * 4 + 1] = clamp(c.RH[i] / 100, 0, 1) * 255;
      a[i * 4 + 2] = clamp(ms / 15, 0, 1) * 255;
      a[i * 4 + 3] = c.sem[i] === 0 ? 0 : c.sem[i] === 1 ? 128 : 255;
    }
    return a;
  }
  const subir = (t: WebGLTexture, arr: Uint8Array) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, C, F, 0, gl.RGBA, gl.UNSIGNED_BYTE, arr); };
  let campoViento: CampoMotor | null = null;
  E.ponerCampos = (fino, grueso, iso) => { subir(tDat, datosA(fino)); subir(tDatG, datosA(grueso)); E.iso = iso; campoViento = fino; };
  let hayCultivo = 0;
  E.ponerNoche = (n) => {
    const a = new Uint8Array(F * C * 4), cu = n.cultivo;
    hayCultivo = cu ? 1 : 0;
    for (let i = 0; i < F * C; i++) {
      a[i * 4] = clamp((n.T[i] + 20) / 50, 0, 1) * 255;
      a[i * 4 + 1] = n.tipo[i] === 2 ? 255 : n.tipo[i] === 1 ? 128 : 0;
      // con cultivo elegido, su categoría en el canal azul (0, 85, 170, 255); si no, zona agrícola sí o no
      a[i * 4 + 2] = cu ? clamp(cu[i], 0, 3) * 85 : n.agricola[i] ? 255 : 0;
      a[i * 4 + 3] = n.z ? clamp(n.z[i] / 7000, 0, 1) * 255 : 255;
    }
    subir(tNoc, a);
  };

  /* --- luces de pueblos (noche) --- */
  const bufLuz = gl.createBuffer();
  let nLuz = 0;
  function construirLuces() {
    const arr: number[] = [];
    T.luces.forEach((L) => {
      const p = E.lugar(L, 0.015), big = L.grande ? 1.6 : 1;
      for (let k = 0; k < 7; k++) {
        const r = Math.random() * 0.07 * big, a = Math.random() * PI * 2, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r;
        arr.push(x, yEn(x, z) + 0.012, z, 1.0, 0.78, 0.45, 0.85, (k === 0 ? 0.2 : 0.07) * big);
      }
    });
    nLuz = arr.length / 8;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLuz); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
  }

  /* --- partículas de viento (siguen U/V del modelo) --- */
  interface Part { c: number; f: number; edad: number; vida: number; h: [number, number][] }
  const NPMAX = 4200, bufPart = gl.createBuffer();
  let parts: Part[] = [], arrPart = new Float32Array(0), nSeg = 0;
  const nueva = (p?: Part): Part => {
    const q = p ?? ({} as Part);
    q.c = Math.random() * (C - 1); q.f = Math.random() * (F - 1); q.edad = (Math.random() * 80) | 0; q.vida = 60 + Math.random() * 70; q.h = [];
    return q;
  };
  function iniciarParticulas() { parts = []; for (let i = 0; i < NPMAX; i++) parts.push(nueva()); arrPart = new Float32Array(NPMAX * 14); }
  E.resG = (x, z) => { if (E.res >= 40) return 0; const d = Math.hypot(x - hua[0], z - hua[1]); return 1 - suave((E.res - d) / 1.2); };
  function moverParticulas(dt: number) {
    if (!campoViento || E.viento < 0.01) { nSeg = 0; return; }
    const cv2 = campoViento, n = Math.min(NPMAX, E.nPart | 0), paso = Math.min(dt, 0.05) * 9, oscuro = E.dia < 0.5;
    let o = 0;
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      const u = op.interp(cv2.U, p.c, p.f), v = op.interp(cv2.V, p.c, p.f);
      if (E.hover > 0.01) {
        const w = deCelda(p.c, p.f), dx = w[0] - E.cur[0], dz = w[1] - E.cur[1], d2 = dx * dx + dz * dz;
        if (d2 < 0.5) { const fu = (0.5 - d2) * 0.9; p.c += dx * AC * fu; p.f += dz * AF * fu; }
      }
      p.h.unshift([p.c, p.f]); if (p.h.length > 6) p.h.pop();
      p.c += (u * paso / 3.0) * 0.11; p.f += (v * paso / 3.0) * 0.11; p.edad++;
      if (p.edad > p.vida || p.c < 0 || p.f < 0 || p.c > C - 1 || p.f > F - 1) { nueva(p); continue; }
      if (p.h.length < 2) continue;
      const k = clamp(Math.hypot(u, v) / 9, 0, 1);
      const fade = Math.min(1, p.edad / 12, (p.vida - p.edad) / 12) * E.viento;
      const col = oscuro ? mix3([0.45, 0.85, 1.0], [1.0, 0.55, 0.85], k) : mix3([0.10, 0.35, 0.70], [0.75, 0.15, 0.45], k);
      const al = (oscuro ? 0.55 : 0.75) * fade;
      const a = p.h[0], b = p.h[Math.min(p.h.length - 1, 4)];
      const Aw = deCelda(a[0], a[1]), Bw = deCelda(b[0], b[1]);
      const yA = mix(yEn(Aw[0], Aw[1]), E.yGrueso(Aw[0], Aw[1]), E.resG(Aw[0], Aw[1])) + 0.035;
      const yB = mix(yEn(Bw[0], Bw[1]), E.yGrueso(Bw[0], Bw[1]), E.resG(Bw[0], Bw[1])) + 0.035;
      arrPart.set([Aw[0], yA, Aw[1], col[0], col[1], col[2], al, Bw[0], yB, Bw[1], col[0], col[1], col[2], 0], o); o += 14;
    }
    nSeg = o / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufPart); gl.bufferData(gl.ARRAY_BUFFER, arrPart.subarray(0, o), gl.DYNAMIC_DRAW);
  }

  /* --- cinta (ruta) y columnas --- */
  const bufCinta = gl.createBuffer(), bufSol = gl.createBuffer();
  let nCinta = 0, nSol = 0;
  E.cinta = (pts, ancho = 0.028) => {
    const arr: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * ancho, nz = (dx / l) * ancho;
      const p1 = [a.x + nx, a.y, a.z + nz], p2 = [a.x - nx, a.y, a.z - nz], p3 = [b.x + nx, b.y, b.z + nz], p4 = [b.x - nx, b.y, b.z - nz];
      [p1, p2, p3, p3, p2, p4].forEach((p, k) => { const c = k === 2 || k === 3 || k === 5 ? b.c : a.c; arr.push(p[0], p[1], p[2], c[0], c[1], c[2], c[3]); });
    }
    nCinta = arr.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufCinta); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
  };
  const bufLin = gl.createBuffer();
  let nLin = 0;
  E.lineas = (lista) => {
    const arr: number[] = [];
    for (const L of lista) {
      // se densifica cada ~0,04 unidades (400 m) para que la línea siga el relieve
      const den: [number, number, number][] = [];
      for (let i = 0; i < L.pts.length - 1; i++) {
        const a = L.pts[i], b = L.pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04));
        for (let k = 0; k < n; k++) { const x = mix(a[0], b[0], k / n), z = mix(a[1], b[1], k / n); den.push([x, yEn(x, z) + 0.012, z]); }
      }
      const u = L.pts[L.pts.length - 1];
      if (u) den.push([u[0], yEn(u[0], u[1]) + 0.012, u[1]]);
      for (let i = 0; i < den.length - 1; i++) {
        const a = den[i], b = den[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * L.ancho, nz = (dx / l) * L.ancho;
        const p1 = [a[0] + nx, a[1], a[2] + nz], p2 = [a[0] - nx, a[1], a[2] - nz], p3 = [b[0] + nx, b[1], b[2] + nz], p4 = [b[0] - nx, b[1], b[2] - nz];
        [p1, p2, p3, p3, p2, p4].forEach((p) => arr.push(p[0], p[1], p[2], L.c[0], L.c[1], L.c[2], L.c[3]));
      }
    }
    nLin = arr.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLin); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
  };
  E.columnas = (lista) => {
    const arr: number[] = [], S = 14;
    lista.forEach((q) => {
      for (let k = 0; k < S; k++) {
        const a0 = (k / S) * PI * 2, a1 = ((k + 1) / S) * PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const r = q.radio, y0 = q.y0, y1 = q.y0 + q.alto;
        const Pa = [q.x + c0 * r, y0, q.z + s0 * r], Pb = [q.x + c1 * r, y0, q.z + s1 * r], Pc = [q.x + c0 * r, y1, q.z + s0 * r], Pd = [q.x + c1 * r, y1, q.z + s1 * r];
        const n0 = [c0, 0, s0], n1 = [c1, 0, s1], up = [0, 1, 0], top = [q.x, y1, q.z];
        ([[Pa, n0], [Pc, n0], [Pb, n1], [Pb, n1], [Pc, n0], [Pd, n1], [Pc, up], [top, up], [Pd, up]] as number[][][]).forEach((v) =>
          arr.push(v[0][0], v[0][1], v[0][2], v[1][0], v[1][1], v[1][2], q.c[0], q.c[1], q.c[2], q.c[3]));
      }
    });
    nSol = arr.length / 10;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufSol); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
  };

  /* --- cámara --- */
  interface Vuelo { de: Camara; a: Camara; t0: number; dur: number; fin?: () => void; salto: number }
  let MVP: Float32Array = new Float32Array(16), INV: Float32Array | null = null, vuelo: Vuelo | null = null;
  const ojoDe = (c: Camara): V3 => { const cp = Math.cos(c.p); return [c.t[0] + c.d * cp * Math.sin(c.a), c.t[1] + c.d * Math.sin(c.p), c.t[2] + c.d * cp * Math.cos(c.a)]; };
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
    while (a.a - de.a > PI) a.a -= 2 * PI;
    while (a.a - de.a < -PI) a.a += 2 * PI;
    const dist = Math.hypot(a.t[0] - de.t[0], a.t[2] - de.t[2]);
    vuelo = { de, a, t0: E.t, dur, fin: alFin, salto: salto ?? Math.min(6, dist * 0.45) };
    E.vuelo = vuelo;
    E.camObj = copiaCam(a);
  };
  E.terminarVuelo = () => { if (!vuelo) return; const v = vuelo; vuelo = null; E.vuelo = null; E.cam = copiaCam(v.a); v.fin?.(); };
  function pasoCam(dt: number) {
    if (vuelo) {
      const v = vuelo, u = clamp((E.t - v.t0) / v.dur, 0, 1), e = facil(u), arco = Math.sin(PI * clamp(u * 1.05, 0, 1));
      E.cam.t = [mix(v.de.t[0], v.a.t[0], e), mix(v.de.t[1], v.a.t[1], e), mix(v.de.t[2], v.a.t[2], e)];
      E.cam.d = mix(v.de.d, v.a.d, e) + arco * v.salto;
      // el leve cabeceo del vuelo es proporcional al salto (un vuelo corto no «salta»)
      E.cam.a = mix(v.de.a, v.a.a, e); E.cam.p = mix(v.de.p, v.a.p, e) + arco * 0.12 * Math.min(1, v.salto / 1.2);
      if (u >= 1) { vuelo = null; E.vuelo = null; v.fin?.(); }
      return;
    }
    const k = 1 - Math.exp(-dt * 3.2);
    for (let i = 0; i < 3; i++) E.cam.t[i] += (E.camObj.t[i] - E.cam.t[i]) * k;
    E.cam.d += (E.camObj.d - E.cam.d) * k; E.cam.p += (E.camObj.p - E.cam.p) * k;
    let da = E.camObj.a - E.cam.a;
    while (da > PI) da -= 2 * PI;
    while (da < -PI) da += 2 * PI;
    E.cam.a += da * k;
  }
  E.proyectar = (p) => {
    const m = MVP, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [((x / w) * 0.5 + 0.5) * E.W, (1 - ((y / w) * 0.5 + 0.5)) * E.H, w];
  };
  E.tocar = (sx, sy) => {
    if (!INV || !ALT) return null;
    const M = INV, nx = (sx / E.W) * 2 - 1, ny = 1 - (sy / E.H) * 2;
    const un = (z: number): V3 => {
      const x = M[0] * nx + M[4] * ny + M[8] * z + M[12], y = M[1] * nx + M[5] * ny + M[9] * z + M[13], zz = M[2] * nx + M[6] * ny + M[10] * z + M[14], w = M[3] * nx + M[7] * ny + M[11] * z + M[15];
      return [x / w, y / w, zz / w];
    };
    const a = un(-1), b = un(1), d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    let p: V3 = [a[0], a[1], a[2]], prev: V3 | null = null;
    for (let i = 0; i < 2400; i++) {
      p = [p[0] + d[0] * 0.04, p[1] + d[1] * 0.04, p[2] + d[2] * 0.04];
      if (Math.abs(p[0]) > XM || Math.abs(p[2]) > ZM) { if (prev) break; continue; }
      prev = p;
      if (p[1] <= yEn(p[0], p[2])) return p;
    }
    return null;
  };

  /* --- tamaño --- */
  E.ajustar = () => {
    // densidad de píxeles con tope: 1,75 en pantallas grandes, 1,5 en celulares (lado corto ≤ 500 px,
    // donde 3× multiplicaría por 4 el trabajo del procesador gráfico) y 1 en el modo ligero
    const tope = E.calidad < 1 ? 1.0 : Math.min(innerWidth, innerHeight) <= 500 ? 1.5 : 1.75;
    E.dpr = Math.min(window.devicePixelRatio || 1, tope);
    E.W = cv.clientWidth; E.H = cv.clientHeight;
    cv.width = Math.round(E.W * E.dpr); cv.height = Math.round(E.H * E.dpr);
  };
  E.ajustar();
  const alRedimensionar = () => E.ajustar();
  window.addEventListener("resize", alRedimensionar);

  /* --- bucle --- */
  const alCuadro: AlCuadro[] = [], alDibujo: AlCuadro[] = [];
  const quitar = (lista: AlCuadro[], fn: AlCuadro) => () => { const i = lista.indexOf(fn); if (i >= 0) lista.splice(i, 1); };
  E.cadaCuadro = (fn) => { alCuadro.push(fn); return quitar(alCuadro, fn); };
  E.trasDibujar = (fn) => { alDibujo.push(fn); return quitar(alDibujo, fn); };
  const atr = (loc: number, buf: WebGLBuffer | null, n: number, stride: number, off: number) => {
    if (loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, off * 4);
  };
  const apagar = (locs: number[]) => locs.forEach((l) => { if (l >= 0) gl.disableVertexAttribArray(l); });
  let ultimo = performance.now(), fpsAcum = 0, fpsN = 0, raf = 0, vivo = true;

  function cuadro(ahora: number) {
    if (!vivo) return;
    const dt = Math.min(0.06, (ahora - ultimo) / 1000);
    ultimo = ahora; E.t += dt;
    fpsAcum += dt; fpsN++;
    if (fpsAcum > 1) { E.fps = fpsN / fpsAcum; fpsAcum = 0; fpsN = 0; }
    for (let i = 0; i < alCuadro.length; i++) alCuadro[i](dt, E);
    const kd = 1 - Math.exp(-dt * E.diaVel); E.dia += (E.diaObj - E.dia) * kd;
    const k3 = 1 - Math.exp(-dt * 3);
    E.op += (E.opObj - E.op) * k3; E.viento += (E.vientoObj - E.viento) * k3; E.malla27 += (E.malla27Obj - E.malla27) * k3;
    E.ver += (E.verObj - E.ver) * (1 - Math.exp(-dt * 11));
    E.luces += (E.lucesObj - E.luces) * k3; E.corrX += (E.corrXObj - E.corrX) * (1 - Math.exp(-dt * 2.2));
    pasoCam(dt);
    if (!E.listo || E.pausado) { raf = requestAnimationFrame(cuadro); return; }
    const S = fase(E.dia);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // cielo
    gl.useProgram(PC.p); atr(A(PC, "aP"), bufCielo, 2, 2, 0);
    gl.uniform3fv(U(PC, "uTop"), S.top); gl.uniform3fv(U(PC, "uMid"), S.mid); gl.uniform3fv(U(PC, "uHor"), S.hor);
    gl.uniform1f(U(PC, "uEst"), S.est); gl.uniform1f(U(PC, "uT"), E.t); gl.uniform1f(U(PC, "uAsp"), E.W / E.H);
    gl.uniform2f(U(PC, "uLuna"), 0.86, 0.8); gl.uniform1f(U(PC, "uLunaA"), S.luna); gl.uniform3fv(U(PC, "uSolC"), S.solC);
    gl.uniform2f(U(PC, "uSol"), 0.78, mix(0.22, 0.95, E.dia)); gl.uniform1f(U(PC, "uSolA"), S.solA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); apagar([A(PC, "aP")]);
    // cámara
    const c: Camara = { t: E.cam.t, d: E.cam.d, a: E.cam.a + E.parallax[0], p: clamp(E.cam.p + E.parallax[1], 0.05, 1.5) };
    const OJO = ojoDe(c);
    const y0 = yEn(OJO[0], OJO[2]) + 0.12;
    if (OJO[1] < y0) OJO[1] = y0;
    const P = persp((40 * PI) / 180, E.W / E.H, 0.03, 90), V = mirar(OJO, c.t, [0, 1, 0]);
    P[8] = -E.corrX;
    MVP = mul(P, V); INV = inv4(MVP);
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    // relieve
    gl.useProgram(PR.p);
    atr(A(PR, "aXZ"), bufXZ, 2, 2, 0); atr(A(PR, "aH"), bufH, 1, 1, 0); atr(A(PR, "aHg"), bufHg, 1, 1, 0);
    gl.uniformMatrix4fv(U(PR, "uMVP"), false, MVP);
    gl.uniform1f(U(PR, "uRes"), E.res); gl.uniform2fv(U(PR, "uHua"), hua); gl.uniform1f(U(PR, "uFr"), E.fr); gl.uniform2fv(U(PR, "uCen"), E.cen); gl.uniform1f(U(PR, "uT"), E.t);
    ([["uSat", tSat], ["uNor", tNor], ["uDat", tDat], ["uDatG", tDatG], ["uNoc", tNoc]] as const).forEach(([n, t], k) => {
      gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(PR, n), k);
    });
    gl.uniform2f(U(PR, "uXM"), XM, ZM); gl.uniform4f(U(PR, "uMap"), AC, BC, AF, BF); gl.uniform2f(U(PR, "uTex"), C, F);
    gl.uniform4f(U(PR, "uGfs"), gm.ax, gm.bx, gm.ay, gm.by);
    gl.uniform3fv(U(PR, "uLuzD"), S.luzD); gl.uniform3fv(U(PR, "uLuz"), S.luz); gl.uniform3fv(U(PR, "uAmb"), S.amb); gl.uniform3fv(U(PR, "uNiebla"), S.niebla); gl.uniform3fv(U(PR, "uOjo"), OJO);
    gl.uniform1f(U(PR, "uDia"), E.dia); gl.uniform1f(U(PR, "uDens"), S.dens);
    gl.uniform1f(U(PR, "uModoA"), E.modoA); gl.uniform1f(U(PR, "uModoB"), E.modoB); gl.uniform1f(U(PR, "uOp"), E.op); gl.uniform1f(U(PR, "uVer"), E.ver); gl.uniform1f(U(PR, "uIso"), E.iso); gl.uniform1f(U(PR, "uYm"), yDeM(1));
    gl.uniform1f(U(PR, "uCurvas"), E.curvas); gl.uniform1f(U(PR, "uMalla27"), E.malla27); gl.uniform1f(U(PR, "uRev"), E.rev); gl.uniform1f(U(PR, "uMarco"), E.marco);
    gl.uniform1f(U(PR, "uHover"), E.hover); gl.uniform2fv(U(PR, "uCur"), E.cur); gl.uniform1f(U(PR, "uCult"), hayCultivo);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    apagar([A(PR, "aXZ"), A(PR, "aH"), A(PR, "aHg")]);
    // columnas
    if (nSol) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(PS.p); atr(A(PS, "aP"), bufSol, 3, 10, 0); atr(A(PS, "aN"), bufSol, 3, 10, 3); atr(A(PS, "aC"), bufSol, 4, 10, 6);
      gl.uniformMatrix4fv(U(PS, "uMVP"), false, MVP); gl.uniform3fv(U(PS, "uLuzD"), S.luzD); gl.uniform3fv(U(PS, "uLuz"), S.luz); gl.uniform3fv(U(PS, "uAmb"), S.amb);
      gl.drawArrays(gl.TRIANGLES, 0, nSol); apagar([A(PS, "aP"), A(PS, "aN"), A(PS, "aC")]);
    }
    gl.enable(gl.BLEND);
    // cinta de la ruta
    if (nCinta) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PL.p); atr(A(PL, "aP"), bufCinta, 3, 7, 0); atr(A(PL, "aC"), bufCinta, 4, 7, 3); gl.uniformMatrix4fv(U(PL, "uMVP"), false, MVP);
      gl.drawArrays(gl.TRIANGLES, 0, nCinta); apagar([A(PL, "aP"), A(PL, "aC")]); gl.depthMask(true);
    }
    // límites (por encima del relieve, sin tapar los datos: cintas finas)
    if (nLin) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PL.p); atr(A(PL, "aP"), bufLin, 3, 7, 0); atr(A(PL, "aC"), bufLin, 4, 7, 3); gl.uniformMatrix4fv(U(PL, "uMVP"), false, MVP);
      gl.drawArrays(gl.TRIANGLES, 0, nLin); apagar([A(PL, "aP"), A(PL, "aC")]); gl.depthMask(true);
    }
    // viento
    moverParticulas(dt);
    if (nSeg) {
      gl.blendFunc(gl.SRC_ALPHA, E.dia < 0.5 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PL.p); atr(A(PL, "aP"), bufPart, 3, 7, 0); atr(A(PL, "aC"), bufPart, 4, 7, 3); gl.uniformMatrix4fv(U(PL, "uMVP"), false, MVP);
      gl.drawArrays(gl.LINES, 0, nSeg); apagar([A(PL, "aP"), A(PL, "aC")]); gl.depthMask(true);
    }
    // luces de pueblos
    const lz = E.luces * (1 - suave(E.dia * 2.2));
    if (nLuz && lz > 0.01) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
      gl.useProgram(PP.p); atr(A(PP, "aP"), bufLuz, 3, 8, 0); atr(A(PP, "aC"), bufLuz, 4, 8, 3); atr(A(PP, "aS"), bufLuz, 1, 8, 7);
      gl.uniformMatrix4fv(U(PP, "uMVP"), false, MVP); gl.uniform1f(U(PP, "uPx"), cv.height * lz * 1.2);
      gl.drawArrays(gl.POINTS, 0, nLuz); apagar([A(PP, "aP"), A(PP, "aC"), A(PP, "aS")]); gl.depthMask(true);
    }
    gl.disable(gl.BLEND);
    for (let i = 0; i < alDibujo.length; i++) alDibujo[i](dt, E);
    raf = requestAnimationFrame(cuadro);
  }
  raf = requestAnimationFrame(cuadro);
  E.destruir = () => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener("resize", alRedimensionar); };
  return E;
}
