import { useEffect, useRef, useState } from "react";
import { useT } from "../../i18n/usar";
import { limpiarParaVoz } from "../hablar";
import { Ico } from "../Iconos";

const HAY_VOZ = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
// algunos navegadores cargan la lista de voces tarde: se pide una vez al inicio
if (HAY_VOZ) speechSynthesis.getVoices();

/* Voz: no hay voces quechuas en los navegadores. En quechua se lee el TEXTO QUECHUA con la misma
   voz española (la ortografía quechua es casi fonética para ella), así quien eligió quechua oye su
   idioma; las cifras van en palabras castellanas, como suelen decirse en Áncash. */

/** Voz en español: primero de Perú, luego latinoamericana, luego cualquier español. */
function elegirVoz(): SpeechSynthesisVoice | null {
  const voces = speechSynthesis.getVoices(), lang = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  return voces.find((v) => lang(v) === "es-pe")
    ?? voces.find((v) => lang(v) === "es-419")
    ?? voces.find((v) => /^es-(us|mx|co|cl|ar|bo|ec)$/.test(lang(v)))
    ?? voces.find((v) => lang(v).startsWith("es"))
    ?? null;
}

/* Quita de lo que se lee los símbolos que la voz leería letra por letra o diría mal:
   «−» → «menos», «°C» → «grados», «%» → «por ciento», «km/h», «a. m.» y «p. m.», flechas y puntos medios. */
const paraVoz = (t: string) => limpiarParaVoz(t
  .replace(/[▶◎⟲×]/g, " ")
  .replace(/−/g, "menos ")
  .replace(/\s*°\s*C\b/g, " grados")
  .replace(/°/g, " grados")
  .replace(/(\d)\s*%/g, "$1 por ciento")
  .replace(/\bkm\/h\b/g, "kilómetros por hora")
  .replace(/\bkm²/g, "kilómetros cuadrados")
  .replace(/\bkm\b/g, "kilómetros")
  .replace(/\ba\. m\./g, "de la mañana")
  .replace(/\bp\. m\./g, "de la tarde"));

/** Parte el texto en frases: algunos navegadores cortan la voz si el texto es muy largo. */
const frases = (t: string) => (paraVoz(t).match(/[^.:;!?]+[.:;!?]*/g) ?? []).map((s) => s.trim()).filter((s) => /\w/.test(s));

/**
 * Botón «Escuchar»: lee en voz alta el mensaje principal de la vista con la voz del navegador.
 * Cambia a «Detener» mientras habla y se calla al salir de la vista. Sin voz, no aparece.
 */
export function BotonEscuchar({ texto }: { texto: string }) {
  const [hablando, setHablando] = useState(false), { t, idioma } = useT();
  // aviso breve si la voz falla o no empieza (role="status": el lector de pantalla lo anuncia)
  const [fallo, setFallo] = useState(false);
  const turno = useRef(0), activo = useRef(false), espera = useRef<number | undefined>(undefined);

  const detener = () => {
    turno.current++;
    window.clearTimeout(espera.current);
    if (activo.current) speechSynthesis.cancel();
    activo.current = false;
    setHablando(false);
  };
  // al salir de la vista (desmontaje) o si cambia el mensaje, se deja de hablar
  useEffect(() => { setFallo(false); return () => { if (HAY_VOZ) detener(); }; }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  // sin voz en el navegador el botón no aparece; queda solo el aviso
  if (!HAY_VOZ) return <span role="status" className="escuchar-estado">{t("v.escuchar.noVoz")}</span>;

  const hablar = () => {
    speechSynthesis.cancel();
    setFallo(false);
    const mio = ++turno.current, voz = elegirVoz(), partes = frases(texto);
    if (!partes.length) return;
    let empezo = false;
    const fin = () => { if (turno.current === mio) { window.clearTimeout(espera.current); activo.current = false; setHablando(false); } };
    // «interrupted» y «canceled» llegan al detener a propósito: no son fallos
    const error = (e: SpeechSynthesisErrorEvent) => {
      if (turno.current !== mio) return;
      if (e.error !== "interrupted" && e.error !== "canceled") setFallo(true);
      fin();
    };
    partes.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = voz?.lang ?? "es-PE";
      if (voz) u.voice = voz;
      u.rate = 0.9;
      if (i === 0) u.onstart = () => { empezo = true; };
      if (i === partes.length - 1) u.onend = fin;
      u.onerror = error;
      speechSynthesis.speak(u);
    });
    // algunos equipos aceptan la orden pero nunca hablan (sin voces instaladas): se avisa a los 6 s
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => {
      if (turno.current !== mio || empezo || speechSynthesis.speaking) return;
      speechSynthesis.cancel();
      setFallo(true);
      fin();
    }, 6000);
    activo.current = true;
    setHablando(true);
  };

  return (
    <>
      <button data-guia="escuchar" className={`btn claro escuchar${hablando ? " on" : ""}`} aria-pressed={hablando} onClick={hablando ? detener : hablar}>
        <Ico n={hablando ? "detener" : "altavoz"} />
        {hablando ? t("v.escuchar.detener") : t("v.escuchar")}
      </button>
      <span role="status" className="escuchar-estado">{fallo ? t("v.escuchar.fallo") : ""}</span>
      {idioma === "qu" && <span className="nota" style={{ margin: 0 }}>{t("v.escuchar.nota")}</span>}
    </>
  );
}
