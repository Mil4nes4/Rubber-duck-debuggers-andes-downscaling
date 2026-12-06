import { useEffect, useRef, useState } from "react";
import { revolver, type Escena } from "../escena";
import { tienda, useEstado, VISTAS, type Vista } from "../estado";

const FRASES = ["Leyendo el relieve real…", "Pegando la imagen satelital…", "Abriendo el pronóstico global de 27 km…", "Afinando a 3 km, quebrada por quebrada…", "Listo. Elija cómo entrar."];
const RAMPA = " .·:-=+*#%@";

/** Pantalla de carga: relieve en ASCII que se ilumina desde el Huascarán, contador y entrada. */
export function Carga({ escena, dem, filas, cols, error }: { escena: Escena | null; dem: number[] | null; filas: number; cols: number; error: string | null }) {
  const asciiRef = useRef<HTMLPreElement>(null), numRef = useRef<HTMLElement>(null), fraseRef = useRef<HTMLParagraphElement>(null);
  const listo = useEstado((e) => e.listoParaEntrar), cargando = useEstado((e) => e.cargando);
  const [saliendo, setSaliendo] = useState(false), [oculta, setOculta] = useState(false);

  useEffect(() => {
    if (!dem || error) return;
    let raf = 0, fraseAct = -1;
    const hua = (() => { // celda del Huascarán aproximada (fila desde el sur)
      if (!escena) return [43, 16];
      const L = escena.M.lugar("Huascarán");
      return [L.f, L.c];
    })();
    const dibujar = (p: number) => {
      const out: string[] = [], fr = p * 62;
      for (let f = filas - 1; f >= 0; f--) {
        let linea = "";
        for (let c = 0; c < cols; c++) {
          const h = dem[f * cols + c], ch = RAMPA[Math.max(0, Math.min(RAMPA.length - 1, Math.round((h / 6800) * (RAMPA.length - 1))))];
          const d = Math.hypot(f - hua[0], (c - hua[1]) * 1.6), s = ch + ch;
          linea += d < fr - 6 ? `<u>${s}</u>` : d < fr ? `<b>${s}</b>` : s;
        }
        out.push(linea);
      }
      if (asciiRef.current) asciiRef.current.innerHTML = out.join("\n");
    };
    const paso = () => {
      const v = escena ? escena.pasoCarga() : 0;
      if (numRef.current) numRef.current.textContent = `${Math.round(v * 100)}`;
      dibujar(v);
      const fi = v >= 1 ? 4 : Math.min(3, Math.floor(v * 4));
      if (fi !== fraseAct && fraseRef.current) { fraseAct = fi; revolver(fraseRef.current, FRASES[fi], 500); }
      if (v >= 1 && escena) {
        tienda.set({ listoParaEntrar: true });
        const vista = location.hash.replace("#", "");
        if ((VISTAS as string[]).includes(vista)) { escena.entrar(false, vista as Vista); return; }
        if (new URLSearchParams(location.search).has("rapido")) { escena.entrar(false); return; }
        return;
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [escena, dem, filas, cols, error]);

  useEffect(() => {
    if (cargando) return;
    setSaliendo(true);
    const t = setTimeout(() => setOculta(true), 1500);
    return () => clearTimeout(t);
  }, [cargando]);

  if (oculta) return null;
  return (
    <div id="carga" role="dialog" aria-label="Cargando" className={saliendo ? "sale" : ""}>
      <pre id="ascii" ref={asciiRef} aria-hidden="true" />
      <div className="carga-pie">
        <div className="carga-num"><b ref={numRef}>0</b><span>%</span></div>
        <p className="carga-frase" ref={fraseRef}>{error ?? FRASES[0]}</p>
        <div className={`entrar${listo && !error ? " si" : ""}`}>
          <button className="btn-corte" data-magnet onClick={() => escena?.entrar(true)}><span data-scr>Entrar con sonido</span></button>
          <button className="btn-corte fant" data-magnet onClick={() => escena?.entrar(false)}><span data-scr>Entrar en silencio</span></button>
        </div>
      </div>
    </div>
  );
}
