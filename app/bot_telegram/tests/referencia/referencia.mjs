// Casos de referencia para los tests de aviso.py, calculados con el código TypeScript de la página
// (web/src/datos/modelo.ts y consultas.ts), sin instalar nada: Node 22.6+ quita los tipos y hook.mjs
// resuelve los imports sin extensión.
//
//   node app/bot_telegram/tests/referencia/referencia.mjs <raíz del repo> <carpeta del pronóstico> > salida.json
//
// Para cada pueblo de «Mi chacra» y cada noche (calcularNoches): celda (f, c), mínima, humedad,
// índice de la hora de la mínima y tipo de helada.
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { pathToFileURL } from "node:url";

register("./hook.mjs", import.meta.url);
const [repo, carpeta] = process.argv.slice(2);
const web = pathToFileURL(repo + "/web/src/datos/").href;
const { Modelo } = await import(web + "modelo.ts");
const { pueblos } = await import(web + "consultas.ts");

const meta = JSON.parse(readFileSync(carpeta + "/pronostico.json", "utf8"));
const buf = readFileSync(carpeta + "/" + meta.binario.archivo);
const i16 = new Int16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
const H = meta.horas_utc.length;
const bloque = (filas, cols, base) => {
  const N = filas * cols, out = [];
  for (let h = 0; h < H; h++) {
    const campo = {};
    meta.variables.forEach((v, k) => {
      const a = new Float32Array(N), o = base + (h * 4 + k) * N;
      for (let i = 0; i < N; i++) a[i] = i16[o + i] * meta.escala;
      campo[v] = a;
    });
    out.push(campo);
  }
  return out;
};
const g = meta.grilla, q = meta.gfs_grilla;
const fino = bloque(g.filas, g.cols, 0);
const gfs = bloque(q.filas, q.cols, H * 4 * g.filas * g.cols);
const celdas = JSON.parse(readFileSync(repo + "/web/public/terreno/celdas.json", "utf8"));
const M = new Modelo({ meta, fino, gfs }, celdas, Date.UTC(2000, 0, 1));
const out = { fuente: carpeta.replace(/^.*?web\//, "web/"), noches: M.noches.map((n) => ({ clave: n.clave, horas: n.horas })), pueblos: {} };
for (const p of pueblos(M)) {
  const L = M.lugar(p);
  out.pueblos[p] = {
    f: L.f, c: L.c,
    noches: M.noches.map((_, n) => {
      const m = M.minimaNoche(L.f, L.c, n);
      return { T: +m.T.toFixed(2), RH: +m.RH.toFixed(2), h: m.h, tipo: m.helada };
    }),
  };
}
console.log(JSON.stringify(out, null, 1));
