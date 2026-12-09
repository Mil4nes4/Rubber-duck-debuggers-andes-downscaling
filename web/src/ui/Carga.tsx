import { useEffect, useRef, useState } from "react";
import type { Escena } from "../escena";
import { tienda, useEstado, VISTAS, type Vista } from "../estado";
import { ta, useT } from "../i18n/usar";
import { ir } from "../navegacion";
import { modo3d } from "../sin3d";
import { useEnLinea } from "./red";
import "../estilos/senal.css";
import type { Modelo } from "../datos/modelo";
import { TextoPrimero } from "./TextoPrimero";

/* Claves del catálogo; el texto se pide en el idioma de ese momento. */
const FRASES = ["carga.frase.relieve", "carga.frase.satelite", "carga.frase.gfs", "carga.frase.afinar", "carga.frase.listoCorto"] as const;
const RAMPA = " .·:-=+*#%@";

/** Transición de carga: relieve en ASCII que se ilumina desde el Huascarán y contador. Ya no es la
    primera pantalla (lo es la de idioma) ni pide elegir sonido: aparece solo cuando la persona va a
    la página antes de que esté lista y entra sola. A una vista (#chacra…) entra en cuanto llegan los
    datos del pronóstico, aunque el mapa 3D siga cargando; a la portada (#inicio), cuando el mapa
    está completo, porque la portada es el mapa. */
export function Carga({ escena, M, dem, filas, cols, error, alSin3d }: { escena: Escena | null; /** Datos del pronóstico ya listos (antes que el mapa): bloque «texto primero». */ M?: Modelo | null; dem: number[] | null; filas: number; cols: number; error: string | null; /** Sin WebGL: salida al pronóstico en el mapa plano. */ alSin3d?: () => void }) {
  const asciiRef = useRef<HTMLPreElement>(null), numRef = useRef<HTMLElement>(null), fraseRef = useRef<HTMLParagraphElement>(null);
  const cargando = useEstado((e) => e.cargando);
  // si se monta cuando la página ya entró, no hay nada que mostrar
  const [saliendo, setSaliendo] = useState(!cargando), [oculta, setOculta] = useState(!cargando);
  // carga lenta: a los 8 s, o si el porcentaje no avanza en 5 s, se ofrece la versión liviana
  const { t } = useT(), enLinea = useEnLinea();
  const [lenta, setLenta] = useState(false), [cerrada, setCerrada] = useState(false);
  const nacio = useRef(Date.now()), ultimo = useRef({ v: -1, en: Date.now() });

  useEffect(() => {
    const id = setInterval(() => {
      if (!tienda.get().cargando) return;
      const ahora = Date.now();
      if (ahora - nacio.current >= 8000 || ahora - ultimo.current.en >= 5000) setLenta(true);
    }, 1000);
    return () => clearInterval(id);
  }, []);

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
      if (!tienda.get().cargando) return;
      const v = escena ? escena.pasoCarga() : tienda.get().carga;
      if (v !== ultimo.current.v) ultimo.current = { v, en: Date.now() };
      if (numRef.current) numRef.current.textContent = `${Math.round(v * 100)}`;
      dibujar(v);
      const fi = v >= 1 ? 4 : Math.min(3, Math.floor(v * 4));
      if (fi !== fraseAct && fraseRef.current) { fraseAct = fi; fraseRef.current.textContent = ta(FRASES[fi]); }
      if (escena) {
        const vista = location.hash.replace("#", "");
        if ((VISTAS as string[]).includes(vista)) { tienda.set({ listoParaEntrar: true }); escena.entrar(false, vista as Vista); return; }
        if (v >= 1) { tienda.set({ listoParaEntrar: true }); escena.entrar(false); return; }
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
  const sinRed = !!error && !enLinea;
  return (
    <div id="carga" role="status" aria-label={ta("carga.aria")} className={saliendo ? "sale" : ""}>
      <pre id="ascii" ref={asciiRef} aria-hidden="true" />
      <div className="carga-pie">
        <div className="carga-num"><b ref={numRef}>0</b><span>%</span></div>
        <p className="carga-frase" ref={fraseRef}>{error ? "" : ta(FRASES[0])}</p>
        {/* carga lenta: tarjeta con la versión liviana (2D) o seguir esperando; se oculta una vez */}
        {lenta && !cerrada && !error && cargando && (
          <div className="carga-lenta" role="status">
            <p className="carga-lenta-t">{t("senal.lenta.titulo")}</p>
            <p>{t("senal.lenta.texto")}</p>
            <div className="carga-lenta-btns">
              <button type="button" className="ent-btn lleno" onClick={() => modo3d.elegir(true)}>{t("senal.lenta.usar")}</button>
              <button type="button" className="ent-btn" onClick={() => setCerrada(true)}>{t("senal.lenta.esperar")}</button>
            </div>
          </div>
        )}
      </div>
      {!error && <TextoPrimero M={M ?? null} />}
      {/* si el relieve 3D no puede mostrarse (sin WebGL) o los datos no llegan: aviso legible con qué
          hacer y salida a los paneles, en vez de un contador detenido sobre fondo negro. Sin conexión,
          el mensaje dice qué revisar y ofrece reintentar (y la versión liviana, que no necesita red) */}
      {error && (
        <div className="carga-error" role="alert">
          <p className="carga-error-t">{sinRed ? t("senal.error.sinConexion") : error}</p>
          {!sinRed && <p>{ta("carga.error.ayuda")}</p>}
          {sinRed && <button type="button" className="ent-btn lleno" onClick={() => location.reload()}>{t("senal.error.reintentar")}</button>}
          {(alSin3d || sinRed) && <button type="button" className={`ent-btn${sinRed ? "" : " lleno"}`} onClick={alSin3d ?? (() => modo3d.elegir(true))}>{ta("sin3d.carga.btn")}</button>}
          <button type="button" className={`ent-btn${alSin3d || sinRed ? "" : " lleno"}`} onClick={() => ir("elegir")}>{ta("barra.inicio")}</button>
        </div>
      )}
    </div>
  );
}
