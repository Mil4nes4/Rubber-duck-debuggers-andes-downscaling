/* Efectos del puntero de la portada: botones magnéticos con brillo que sigue al cursor,
   texto que se descifra al entrar, onda al hacer clic, tarjetas que se inclinan y chispas.
   Se instalan una vez, por delegación, así sirven para cualquier elemento que pinte React. */
import { revolver } from "../escena";
import { tienda } from "../estado";
import { sonido } from "../sonido";

const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = () => matchMedia("(pointer:fine)").matches;

export function instalarEfectos(chispas: HTMLCanvasElement): () => void {
  let actualMag: HTMLElement | null = null, actualTilt: HTMLElement | null = null;
  const soltarMag = () => { if (actualMag) actualMag.style.transform = ""; actualMag = null; };
  const soltarTilt = () => {
    if (!actualTilt) return;
    actualTilt.style.setProperty("--rx", "0deg"); actualTilt.style.setProperty("--ry", "0deg"); actualTilt.style.setProperty("--go", "0");
    actualTilt = null;
  };

  const mover = (e: PointerEvent) => {
    const t = e.target as HTMLElement | null;
    const b = t?.closest?.<HTMLElement>("[data-magnet]") ?? null;
    if (b !== actualMag) {
      soltarMag();
      if (b) {
        actualMag = b;
        const s = b.querySelector<HTMLElement>("[data-scr]");
        if (s) { s.dataset.txt ??= s.textContent ?? ""; revolver(s, s.dataset.txt, 380); }
        sonido.toque(true);
      }
    }
    if (b) {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${e.clientX - r.left}px`); b.style.setProperty("--my", `${e.clientY - r.top}px`);
      if (fino() && !reducido()) b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    }
    const c = t?.closest?.<HTMLElement>("[data-tilt]") ?? null;
    if (c !== actualTilt) soltarTilt();
    if (c && !reducido()) {
      actualTilt = c;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", `${(x - 0.5) * 10}deg`); c.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
      c.style.setProperty("--gx", `${x * 100}%`); c.style.setProperty("--gy", `${y * 100}%`); c.style.setProperty("--go", "1");
    }
  };

  const clic = (e: MouseEvent) => {
    const b = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-magnet]");
    if (!b) return;
    const r = b.getBoundingClientRect(), o = document.createElement("span"), d = Math.max(r.width, r.height);
    o.className = "onda";
    o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(o);
    setTimeout(() => o.remove(), 650);
  };

  // chispas al hacer clic (solo portada)
  const cx = chispas.getContext("2d")!;
  let lista: { x: number; y: number; a: number; t: number }[] = [], raf = 0, ultimo = 0;
  const ajustar = () => { chispas.width = innerWidth * devicePixelRatio; chispas.height = innerHeight * devicePixelRatio; cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
  ajustar();
  const paso = (ahora: number) => {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
    cx.clearRect(0, 0, innerWidth, innerHeight); cx.strokeStyle = "#5ee6ff"; cx.lineWidth = 1.5;
    lista = lista.filter((s) => {
      s.t += dt * 2.4;
      if (s.t >= 1) return false;
      const r0 = 6 + s.t * 30, r1 = r0 + 10 * (1 - s.t);
      cx.globalAlpha = 1 - s.t; cx.beginPath();
      cx.moveTo(s.x + Math.cos(s.a) * r0, s.y + Math.sin(s.a) * r0); cx.lineTo(s.x + Math.cos(s.a) * r1, s.y + Math.sin(s.a) * r1); cx.stroke();
      return true;
    });
    raf = lista.length ? requestAnimationFrame(paso) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  };
  const abajo = (e: PointerEvent) => {
    if (tienda.get().vista || tienda.get().cargando || reducido()) return;
    for (let i = 0; i < 10; i++) lista.push({ x: e.clientX, y: e.clientY, a: (i / 10) * Math.PI * 2, t: 0 });
    if (!raf) { ultimo = performance.now(); raf = requestAnimationFrame(paso); }
  };

  document.addEventListener("pointermove", mover, { passive: true });
  document.addEventListener("pointerleave", soltarMag);
  document.addEventListener("click", clic);
  window.addEventListener("pointerdown", abajo);
  window.addEventListener("resize", ajustar);
  return () => {
    document.removeEventListener("pointermove", mover);
    document.removeEventListener("pointerleave", soltarMag);
    document.removeEventListener("click", clic);
    window.removeEventListener("pointerdown", abajo);
    window.removeEventListener("resize", ajustar);
    cancelAnimationFrame(raf);
  };
}
