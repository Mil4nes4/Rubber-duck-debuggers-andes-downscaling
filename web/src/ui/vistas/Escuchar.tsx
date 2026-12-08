import { useEffect, useRef, useState } from "react";
import { useT } from "../../i18n/usar";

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

/** Parte el texto en frases: algunos navegadores cortan la voz si el texto es muy largo. */
const frases = (t: string) => (t.match(/[^.:;!?]+[.:;!?]*/g) ?? []).map((s) => s.trim()).filter((s) => /\w/.test(s));

/**
 * Botón «Escuchar»: lee en voz alta el mensaje principal de la vista con la voz del navegador.
 * Cambia a «Detener» mientras habla y se calla al salir de la vista. Sin voz, no aparece.
 */
export function BotonEscuchar({ texto }: { texto: string }) {
  const [hablando, setHablando] = useState(false), { t } = useT();
  const turno = useRef(0), activo = useRef(false);

  const detener = () => {
    turno.current++;
    if (activo.current) speechSynthesis.cancel();
    activo.current = false;
    setHablando(false);
  };
  // al salir de la vista (desmontaje) o si cambia el mensaje, se deja de hablar
  useEffect(() => () => { if (HAY_VOZ) detener(); }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!HAY_VOZ) return null;

  const hablar = () => {
    speechSynthesis.cancel();
    const mio = ++turno.current, voz = elegirVoz(), partes = frases(texto);
    if (!partes.length) return;
    const fin = () => { if (turno.current === mio) { activo.current = false; setHablando(false); } };
    partes.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = voz?.lang ?? "es-PE";
      if (voz) u.voice = voz;
      u.rate = 0.9;
      if (i === partes.length - 1) u.onend = fin;
      u.onerror = fin;
      speechSynthesis.speak(u);
    });
    activo.current = true;
    setHablando(true);
  };

  return (
    <button data-guia="escuchar" className={`btn claro escuchar${hablando ? " on" : ""}`} aria-pressed={hablando} onClick={hablando ? detener : hablar}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor" />
        {hablando
          ? <rect x="11" y="5" width="4" height="6" rx="1" fill="currentColor" />
          : <path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />}
      </svg>
      {hablando ? t("v.escuchar.detener") : t("v.escuchar")}
    </button>
  );
}
