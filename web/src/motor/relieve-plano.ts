import { clamp, mix } from "./matematica";
import type { Terreno } from "./motor";

type Punto = readonly [number, number];
type Caja = readonly [oeste: number, norte: number, este: number, sur: number];
interface Trazo { puntos: readonly Punto[]; color: string; ancho: number }

const TINTAS = [
  [0, 114, 144, 125], [2200, 128, 151, 111], [3000, 160, 169, 126],
  [3800, 192, 174, 135], [4600, 169, 151, 132], [5050, 181, 180, 174],
  [5500, 238, 240, 237], [6700, 251, 252, 250],
];

async function demFino(T: Terreno): Promise<((lon: number, lat: number) => number) | null> {
  const imagen = new Image();
  imagen.src = T.altoUrl;
  try {
    await imagen.decode();
    const c = document.createElement("canvas");
    const w = c.width = imagen.naturalWidth, h = c.height = imagen.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(imagen, 0, 0);
    const bytes = g.getImageData(0, 0, w, h).data;
    const { oeste, este, sur, norte } = T.marco;
    const altura = (x: number, y: number) => {
      const i = (y * w + x) * 4;
      return bytes[i] * 256 + bytes[i + 1];
    };
    return (lon, lat) => {
      const x = clamp((lon - oeste) / (este - oeste) * (w - 1), 0, w - 1);
      const y = clamp((norte - lat) / (norte - sur) * (h - 1), 0, h - 1);
      const a = Math.min(w - 2, Math.floor(x)), b = Math.min(h - 2, Math.floor(y));
      return mix(mix(altura(a, b), altura(a + 1, b), x - a),
        mix(altura(a, b + 1), altura(a + 1, b + 1), x - a), y - b);
    };
  } catch {
    return null;
  }
}

// Marching squares. En una silla, el promedio de las esquinas decide qué
// cruces conectar. Cada cruce se interpola sobre la arista que lo contiene.
function curvas(g: CanvasRenderingContext2D, dem: Float32Array, w: number, h: number) {
  const paso = 2, caminos = Array.from({ length: 13 }, () => new Path2D());
  const vx = [0, paso, paso, 0], vy = [0, 0, paso, paso];
  for (let y = 0; y + paso < h; y += paso) {
    for (let x = 0; x + paso < w; x += paso) {
      const i = y * w + x;
      const a = dem[i], b = dem[i + paso], c = dem[i + paso * w + paso], d = dem[i + paso * w];
      const primero = Math.floor(Math.min(a, b, c, d) / 500) + 1;
      const ultimo = Math.min(caminos.length, Math.floor(Math.max(a, b, c, d) / 500));
      if (primero > ultimo) continue;
      const alturas = [a, b, c, d];
      for (let k = Math.max(1, primero); k <= ultimo; k++) {
        const nivel = k * 500, cruces: Punto[] = [];
        for (let j = 0; j < 4; j++) {
          const n = (j + 1) % 4, p = alturas[j], q = alturas[n];
          if ((p >= nivel) === (q >= nivel)) continue;
          const u = (nivel - p) / (q - p);
          cruces.push([x + mix(vx[j], vx[n], u), y + mix(vy[j], vy[n], u)]);
        }
        const camino = caminos[k - 1];
        const segmento = (u: Punto, v: Punto) => {
          camino.moveTo(u[0] + 0.5, u[1] + 0.5);
          camino.lineTo(v[0] + 0.5, v[1] + 0.5);
        };
        if (cruces.length === 2) segmento(cruces[0], cruces[1]);
        if (cruces.length === 4) {
          const orden = (a >= nivel) === ((a + b + c + d) / 4 >= nivel) ? [0, 1, 2, 3] : [0, 3, 1, 2];
          segmento(cruces[orden[0]], cruces[orden[1]]);
          segmento(cruces[orden[2]], cruces[orden[3]]);
        }
      }
    }
  }
  g.lineCap = "round";
  caminos.forEach((camino, i) => {
    const maestra = i % 2 === 1;
    g.strokeStyle = maestra ? "rgba(64,53,45,.36)" : "rgba(64,53,45,.23)";
    g.lineWidth = maestra ? 1.05 : 0.7;
    g.stroke(camino);
  });
}

/** Hornea una base alineada con los bordes de la grilla de pronóstico. */
export async function prepararRelievePlano(
  T: Terreno, caja: Caja, anchoM: number, altoM: number,
  respaldo: (lon: number, lat: number) => number, trazos: readonly Trazo[],
): Promise<HTMLCanvasElement> {
  const muestrear = await demFino(T) ?? respaldo;
  const mapa = document.createElement("canvas");
  // Aproximadamente 250 m por píxel, con un último vértice para las curvas.
  const w = mapa.width = 421, h = mapa.height = 841;
  const g = mapa.getContext("2d")!;
  const [oeste, norte, este, sur] = caja;
  const dem = new Float32Array(w * h);
  const lons = Array.from({ length: w }, (_, x) => mix(oeste, este, (x + 0.5) / w));
  for (let y = 0; y < h; y++) {
    const lat = mix(norte, sur, (y + 0.5) / h);
    for (let x = 0; x < w; x++) dem[y * w + x] = muestrear(lons[x], lat);
  }
  const imagen = g.createImageData(w, h), rgba = imagen.data;
  const dx = anchoM / w, dy = altoM / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, z = dem[i];
    const sx = (dem[i + Number(x < w - 1)] - dem[i - Number(x > 0)]) / (2 * dx);
    const sy = (dem[i + (y < h - 1 ? w : 0)] - dem[i - (y > 0 ? w : 0)]) / (2 * dy);
    // Normal (-sx, -sy, 1) y luz desde el NO, a 45° sobre el horizonte.
    const luz = (0.5 * (sx + sy) + Math.SQRT1_2) / Math.hypot(sx, sy, 1);
    const sombra = 0.69 + 0.41 * clamp(luz, 0, 1);
    let k = 0;
    while (k < TINTAS.length - 2 && z > TINTAS[k + 1][0]) k++;
    const a = TINTAS[k], b = TINTAS[k + 1], u = clamp((z - a[0]) / (b[0] - a[0]), 0, 1);
    for (let j = 1; j <= 3; j++) rgba[i * 4 + j - 1] = mix(a[j], b[j], u) * sombra;
    rgba[i * 4 + 3] = 255;
  }
  g.putImageData(imagen, 0, 0);
  curvas(g, dem, w, h);
  g.lineJoin = "round";
  for (const { puntos, color, ancho } of trazos) {
    g.beginPath();
    puntos.forEach(([lat, lon], i) => {
      const x = (lon - oeste) / (este - oeste) * w, y = (lat - norte) / (sur - norte) * h;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.strokeStyle = color;
    g.lineWidth = ancho;
    g.stroke();
  }
  return mapa;
}
