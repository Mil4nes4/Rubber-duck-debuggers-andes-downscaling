import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { filtrarLugares, lugarMasCercano, zonaDe } from "../../datos/buscar";
import type { Clave, Params } from "../../i18n/textos";
import { useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { corto } from "../texto";

const HAY_GEO = typeof navigator !== "undefined" && "geolocation" in navigator;

/**
 * Buscador de lugar con sugerencias (patrón «combobox» accesible): se escribe el nombre sin
 * importar tildes ni mayúsculas, se elige con el dedo, el ratón o las flechas y Enter.
 * Al tocarlo sin escribir muestra la lista completa. Incluye «Usar mi ubicación» salvo con
 * `conUbicacion={false}` (en «Voy a subir» el destino más cercano no responde «¿adónde va?»).
 */
export function Buscador({ etiqueta, nombres, valor, alElegir, conUbicacion = true }: { etiqueta: string; nombres: string[]; valor: string; alElegir: (n: string) => void; conUbicacion?: boolean }) {
  const S = useEscena(), M = S.M, id = useId(), { t } = useT();
  const [abierto, setAbierto] = useState(false), [consulta, setConsulta] = useState(""), [activo, setActivo] = useState(0);
  // el mensaje se guarda como clave del catálogo: si cambia el idioma, cambia con él
  const [msg, setMsg] = useState<{ k: Clave; p?: Params } | null>(null), [buscando, setBuscando] = useState(false);
  const mensaje = msg ? t(msg.k, msg.p) : "";
  const setMensaje = (k: Clave | null, p?: Params) => setMsg(k ? { k, p } : null);
  const entrada = useRef<HTMLInputElement>(null), lista = useRef<HTMLUListElement>(null), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);

  const opciones = filtrarLugares(nombres, consulta);
  const idLista = `${id}-lista`, idOpcion = (i: number) => `${id}-op-${i}`;

  // la opción activa siempre a la vista dentro de la lista
  useEffect(() => {
    if (abierto) lista.current?.querySelector<HTMLElement>(`[data-i="${activo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activo, abierto]);

  const abrir = () => { setAbierto(true); setConsulta(""); setActivo(Math.max(0, nombres.indexOf(valor))); };
  const cerrar = () => { setAbierto(false); setConsulta(""); };
  const elegir = (n: string) => { cerrar(); setMensaje(null); if (n !== valor) alElegir(n); };

  const tecla = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!abierto) { abrir(); return; }
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActivo((a) => (opciones.length ? (a + d + opciones.length) % opciones.length : 0));
    } else if (e.key === "Enter") {
      if (abierto && opciones.length) { e.preventDefault(); elegir(opciones[Math.min(activo, opciones.length - 1)]); }
    } else if (e.key === "Escape") {
      if (abierto) { e.preventDefault(); cerrar(); }
    }
  };

  const ubicar = () => {
    setBuscando(true);
    setMensaje("v.buscar.buscando");
    navigator.geolocation.getCurrentPosition((pos) => {
      if (!vivo.current) return;
      setBuscando(false);
      const candidatos = M.lugares.filter((L) => nombres.includes(L.n));
      const r = lugarMasCercano(candidatos, pos.coords.latitude, pos.coords.longitude, zonaDe(M.lats, M.lons));
      if (!r) { setMensaje("v.buscar.fuera"); return; }
      const km = Math.round(r.km);
      setMensaje(km < 2 ? "v.buscar.cerca2" : "v.buscar.cercaKm", { lugar: corto(r.L.n), km });
      cerrar();
      if (r.L.n !== valor) alElegir(r.L.n);
    }, (err) => {
      if (!vivo.current) return;
      setBuscando(false);
      setMensaje(err.code === err.PERMISSION_DENIED ? "v.buscar.sinPermiso" : "v.buscar.error");
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  };

  return (
    <div className="buscador" data-guia="buscador">
      <label className="meta" htmlFor={`${id}-entrada`}>{etiqueta}</label>
      <div className="buscador-fila">
        <input
          ref={entrada} id={`${id}-entrada`} type="text" role="combobox" autoComplete="off" spellCheck={false} enterKeyHint="search"
          aria-autocomplete="list" aria-expanded={abierto} aria-controls={idLista}
          aria-activedescendant={abierto && opciones.length ? idOpcion(Math.min(activo, opciones.length - 1)) : undefined}
          placeholder={abierto ? t("v.buscar.escriba") : corto(valor)}
          value={abierto ? consulta : corto(valor)}
          onFocus={abrir} onClick={() => { if (!abierto) abrir(); }} onBlur={cerrar}
          onChange={(e) => { setConsulta(e.target.value); setActivo(0); if (!abierto) setAbierto(true); }}
          onKeyDown={tecla}
        />
        {HAY_GEO && conUbicacion && (
          <button type="button" className="btn claro ubicar" onClick={ubicar} disabled={buscando}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="8" cy="8" r="1.8" fill="currentColor" /><path d="M8 0v3M8 13v3M0 8h3M13 8h3" stroke="currentColor" strokeWidth="1.5" /></svg>
            {t("v.buscar.ubicar")}
          </button>
        )}
        {HAY_GEO && conUbicacion && <small className="nota" style={{ flexBasis: "100%" }}>{t("v.buscar.ubicar.nota")}</small>}
      </div>
      <ul className="sugerencias" id={idLista} role="listbox" aria-label={etiqueta} ref={lista} hidden={!abierto}>
        {opciones.map((n, i) => (
          <li key={n} id={idOpcion(i)} data-i={i} role="option" aria-selected={i === activo}
            className={`${i === activo ? "activa" : ""}${n === valor ? " actual" : ""}`.trim()}
            onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActivo(i)} onClick={() => { elegir(n); entrada.current?.blur(); }}>
            {corto(n)}
          </li>
        ))}
      </ul>
      {abierto && !opciones.length && <p className="nota">{t("v.buscar.ninguno")}</p>}
      <p className="nota buscador-msg" role="status">{mensaje}</p>
    </div>
  );
}
