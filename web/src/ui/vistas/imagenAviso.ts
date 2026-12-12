/* Tarjeta-imagen del pronóstico para compartir (WhatsApp, estados, grupos de la comunidad).
   Se dibuja en un canvas con lo que muestra la tarjeta de respuesta visible: lugar, titular, cifra,
   etiqueta de riesgo y acción, con el color del riesgo. Sin red: todo sale de la página ya cargada. */

const ANCHO = 1080, ALTO = 1350;
const SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

const textoDe = (raiz: Element, sel: string) => (raiz.querySelector(sel)?.textContent ?? "").replace(/\s+/g, " ").trim();

/** Parte un texto en líneas que caben en `ancho` (como mucho `max` líneas, la última con «…»). */
function lineas(ctx: CanvasRenderingContext2D, txt: string, ancho: number, max: number): string[] {
  const out: string[] = [];
  let act = "";
  for (const p of txt.split(" ")) {
    const prueba = act ? `${act} ${p}` : p;
    if (ctx.measureText(prueba).width <= ancho) { act = prueba; continue; }
    if (act) out.push(act);
    act = p;
    if (out.length === max) break;
  }
  if (out.length < max && act) out.push(act);
  if (out.length === max && out.join(" ").length < txt.length) out[max - 1] = out[max - 1].replace(/\s*\S*$/, "") + " …";
  return out;
}

export interface DatosImagen { lugar: string; titular: string; cifra: string; detalleCifra: string; etiqueta: string; accion: string; color: string; pie: string; marca: string }

/** Lee la tarjeta de respuesta visible. Devuelve null si no hay tarjeta. */
export function datosDeTarjeta(pie: string, marca: string): DatosImagen | null {
  const tj = document.querySelector("#vistas .tarjeta-respuesta");
  if (!tj) return null;
  const color = getComputedStyle(tj).borderTopColor || "#3d74d4";
  const lugar = textoDe(tj, ".ctx-lugar") || textoDe(tj, ".respuesta-contexto > span") || textoDe(tj, ".via-direccion");
  return {
    lugar, titular: textoDe(tj, ".resp-t"), cifra: textoDe(tj, ".cifra b"), detalleCifra: textoDe(tj, ".cifra span"),
    etiqueta: textoDe(tj, ".etq") || textoDe(tj, "[data-guia=pastilla]"),
    accion: textoDe(tj, ".accion-limite") || textoDe(tj, ".respuesta-franja"),
    color, pie, marca,
  };
}

/** Dibuja la tarjeta y la devuelve como PNG. */
export async function dibujarImagen(d: DatosImagen): Promise<Blob | null> {
  const cv = document.createElement("canvas");
  cv.width = ANCHO; cv.height = ALTO;
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  // fondo: papel con una franja del color del riesgo arriba y un degradado suave
  ctx.fillStyle = "#f6f3ec"; ctx.fillRect(0, 0, ANCHO, ALTO);
  const g = ctx.createLinearGradient(0, 0, 0, 620);
  g.addColorStop(0, d.color); g.addColorStop(1, "rgba(246,243,236,0)");
  ctx.globalAlpha = 0.28; ctx.fillStyle = g; ctx.fillRect(0, 0, ANCHO, 620); ctx.globalAlpha = 1;
  ctx.fillStyle = d.color; ctx.fillRect(0, 0, ANCHO, 26);
  // montañas de fondo (silueta simple)
  ctx.fillStyle = "rgba(29,31,36,.06)";
  ctx.beginPath(); ctx.moveTo(0, 1110);
  [[140, 980], [260, 1050], [420, 900], [560, 1020], [700, 930], [860, 1060], [1000, 960], [1080, 1010]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(ANCHO, ALTO); ctx.lineTo(0, ALTO); ctx.closePath(); ctx.fill();
  const X = 84, W = ANCHO - 2 * X;
  let y = 120;
  ctx.textBaseline = "alphabetic";
  // marca
  ctx.fillStyle = "#1d1f24"; ctx.font = `800 40px ${SANS}`; ctx.fillText(d.marca, X, y);
  y += 70;
  // lugar
  if (d.lugar) { ctx.fillStyle = "#45433e"; ctx.font = `600 44px ${SANS}`; for (const l of lineas(ctx, d.lugar, W, 2)) { ctx.fillText(l, X, y); y += 56; } }
  // fecha de la consulta (al reenviarla se sabe de qué día es)
  ctx.fillStyle = "#5b5850"; ctx.font = `500 34px ${SANS}`;
  ctx.fillText(new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }), X, y); y += 44;
  y += 40;
  // titular
  ctx.fillStyle = "#1d1f24"; ctx.font = `800 84px ${SANS}`;
  for (const l of lineas(ctx, d.titular, W, 3)) { y += 84; ctx.fillText(l, X, y); y += 8; }
  // cifra grande
  if (d.cifra) {
    y += 190; ctx.font = `800 200px ${SANS}`; ctx.fillStyle = "#1d1f24"; ctx.fillText(d.cifra, X - 6, y);
    if (d.detalleCifra) { y += 64; ctx.font = `500 40px ${SANS}`; ctx.fillStyle = "#45433e"; for (const l of lineas(ctx, d.detalleCifra, W, 2)) { ctx.fillText(l, X, y); y += 50; } }
  }
  // etiqueta de riesgo
  if (d.etiqueta) {
    y += 44; ctx.font = `800 42px ${SANS}`;
    const w = Math.min(W, ctx.measureText(d.etiqueta).width + 60);
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.roundRect(X, y - 46, w, 70, 35); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(d.etiqueta, X + 30, y + 2); y += 60;
  }
  // acción
  if (d.accion) {
    y += 40; ctx.font = `700 44px ${SANS}`;
    const ls = lineas(ctx, d.accion, W - 60, 3), alto = ls.length * 58 + 44;
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.roundRect(X, y, W, alto, 22); ctx.fill();
    ctx.fillStyle = d.color; ctx.fillRect(X, y, 12, alto);
    ctx.fillStyle = "#1d1f24"; ls.forEach((l, i) => ctx.fillText(l, X + 40, y + 66 + i * 58));
  }
  // pie
  ctx.font = `500 30px ${SANS}`; ctx.fillStyle = "#5b5850";
  lineas(ctx, d.pie, W, 2).forEach((l, i) => ctx.fillText(l, X, ALTO - 110 + i * 40));
  return new Promise((ok) => cv.toBlob((b) => ok(b), "image/png"));
}

/** Comparte la imagen (menú del celular) o, si no se puede, la descarga. */
export async function compartirImagen(d: DatosImagen, texto: string, nombre: string): Promise<"compartida" | "descargada" | "error"> {
  const b = await dibujarImagen(d);
  if (!b) return "error";
  const archivo = new File([b], nombre, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [archivo] })) {
    try { await nav.share({ files: [archivo], text: texto }); return "compartida"; } catch (e) { if ((e as Error).name === "AbortError") return "compartida"; }
  }
  const url = URL.createObjectURL(b), a = document.createElement("a");
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "descargada";
}
