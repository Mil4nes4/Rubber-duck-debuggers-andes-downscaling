import { modeloProvisional } from "../../datos/consultas";
import { useEstado } from "../../estado";
import { useT } from "../../i18n/usar";
import { useEscena } from "../contexto";
import { fechaHoraPeru } from "../texto";
import { Tarjeta } from "./comunes";

/* Cerros comunes a los tres dibujos (viewBox 64 × 44). */
const CERROS = "M4 40L17 20l6 7 10-17 11 15 5-5 11 20z";
const NIEVE = "M29.5 15.5L33 10l3.6 5";
/* Tono de cada cuadrito del paso 3 (cada uno con su propio valor). */
const TONOS = [.15, .22, .4, .55, .3, .18, .2, .35, .6, .75, .45, .22, .28, .45, .65, .8, .55, .3, .35, .5, .55, .6, .5, .4];

/** Dibujo sencillo de cada paso: 1 = cuadros grandes, 2 = forma del terreno, 3 = cuadritos. */
function Dibujo({ paso }: { paso: 1 | 2 | 3 }) {
  if (paso === 1) return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <rect x="4" y="4" width="56" height="36" className="relleno" style={{ opacity: .3 }} />
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M4 4h56v36H4zM32 4v36" className="reja" />
    </svg>
  );
  if (paso === 2) return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M12 34q5-3 9 0M38 23q5-3 8 1M27 35q6-4 11 0" className="fino" />
      <path d="M46 5c-6 1-10 4-11 9M32.6 11.6l2.4 2.9 2.4-2.8" />
    </svg>
  );
  return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      {TONOS.map((o, i) => <rect key={i} x={4 + (i % 6) * 28 / 3} y={4 + Math.floor(i / 6) * 9} width={28 / 3} height="9" className="relleno" style={{ opacity: o }} />)}
      <path d={CERROS} /><path d={NIEVE} />
      <path d="M4 4h56v36H4zM13.33 4v36M22.67 4v36M32 4v36M41.33 4v36M50.67 4v36M4 13h56M4 22h56M4 31h56" className="reja" />
    </svg>
  );
}

export function Como() {
  const S = useEscena(), M = S.M, meta = M.meta;
  const on = useEstado((e) => e.mantener27);
  const g = meta.gfs_grilla;
  const { t } = useT();
  /* Las cifras de validación son del modelo provisional (ensamble peso_mayjun); otro modelo aún no tiene cifra publicada. */
  const provisional = /provisional/i.test(meta.modelo.archivo ?? "");
  const medido = !M.ejemplo && (provisional || meta.modelo.nombre === "peso_mayjun");
  return (
    <>
      <Tarjeta>
        <p className="meta">{t("vista.como.t")}</p>
        <h1 className="resp-t">{t("como.titulo")}</h1>
        <p className="contexto">El pronóstico del tiempo que se usa en todo el mundo ve la cordillera en cuadros muy grandes. Nosotros lo afinamos para que cada quebrada tenga su propio pronóstico de heladas, frío y viento.</p>
        <button className={`btn mantener${on ? " on" : ""}`}
          onPointerDown={(e) => { e.preventDefault(); S.ver27(true); }} onPointerUp={() => S.ver27(false)} onPointerLeave={() => S.ver27(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) S.ver27(true); }} onKeyUp={(e) => { if (e.key === "Enter") S.ver27(false); }}>
          {on ? t("como.btn.viendo") : t("como.btn.mantenga")}
        </button>
        <p className="nota">También con la barra espaciadora. Mientras lo mantiene, el mapa muestra los cuadros grandes del pronóstico mundial de cada hora; al soltar, se afina desde el Huascarán.</p>
      </Tarjeta>
      <Tarjeta titulo="En tres pasos">
        <div className="pasos-dib">
          <div><Dibujo paso={1} /><div><h4>1. Tomamos el pronóstico mundial</h4><p>Ve la cordillera en cuadros grandes de unos 27 km. Dentro de un mismo cuadro, un valle y un nevado tienen el mismo número.</p></div></div>
          <div><Dibujo paso={2} /><div><h4>2. Lo corregimos con la forma del terreno</h4><p>Nuestro modelo aprendió, de simulaciones mucho más finas, cómo cambian el frío y el viento según los cerros y las quebradas.</p></div></div>
          <div><Dibujo paso={3} /><div><h4>3. Cada quebrada tiene su pronóstico</h4><p>El resultado sale en cuadritos de 3 km, hora por hora, para las próximas {M.H} horas.</p></div></div>
        </div>
      </Tarjeta>
      <Tarjeta titulo="¿Qué tan seguro es?">
        {medido ? (
          <>
            <p className="cifra"><b>0,9 °C</b><span>desvío promedio de la temperatura en las pruebas</span></p>
            <p className="contexto">En pruebas con días que el modelo no había visto (mayo y junio de 2024), la temperatura se desvió en promedio unos 0,9 °C de la simulación fina.</p>
            <p className="nota">Esa prueba usó los datos del reto. Con el pronóstico de cada día se suma el error del propio pronóstico mundial, así que el desvío real puede ser mayor. Si en su zona marca cerca de 0 °C, tómelo como posible helada.</p>
          </>
        ) : (
          <p className="contexto">Lo estamos midiendo: todavía no publicamos cuánto se desvía este modelo, en grados. Mientras tanto, si en su zona marca cerca de 0 °C, tómelo como posible helada.</p>
        )}
      </Tarjeta>
      <Tarjeta titulo="Lo que no hace">
        <ul className="consejo">
          <li>No pronostica lluvia, nieve ni tormentas: solo temperatura, humedad y viento.</li>
          <li>No reemplaza los avisos del SENAMHI ni a un guía de montaña.</li>
          {provisional && <li>Usa un modelo provisional, todavía en prueba.</li>}
          <li>Mira unas {M.H} horas hacia adelante y se actualiza cada 6 horas.</li>
          <li>Un cuadrito de 3 km promedia la ladera: en una cumbre o en el fondo de una quebrada puede hacer más o menos frío.</li>
          {M.ejemplo && <li>En esta versión los números son datos de ejemplo.</li>}
        </ul>
      </Tarjeta>
      <Tarjeta titulo="Quiénes lo hicieron y para qué">
        <p className="contexto">Lo hizo el equipo Rubber Duck Debuggers para la Hackathon IA PUCP 2026. Queremos avisar a tiempo de heladas y frío a quienes viven y trabajan en el Callejón de Huaylas: agricultores, conductores, montañistas y municipalidades.</p>
        <p className="nota">Usa datos abiertos:</p>
        <ul className="consejo fuentes">
          <li>Pronóstico mundial: GFS, a través de Open-Meteo (CC BY 4.0).</li>
          <li>Simulaciones finas: WRF del reto de la Hackathon IA PUCP 2026, con las que aprendió el modelo.</li>
          <li>Imagen satelital: Sentinel-2 cloudless 2020 de EOX (s2maps.eu), CC BY-NC-SA 4.0, con datos modificados de Copernicus Sentinel 2020.</li>
          <li>Relieve: AWS Terrain Tiles (SRTM y otros).</li>
          {M.distritos && <li>{t("v.limites.fuente")}</li>}
        </ul>
      </Tarjeta>
      <Tarjeta>
        <details className="tecnico">
          <summary>Detalles técnicos</summary>
          <ul className="consejo">
            <li>Entrada: GFS de Open-Meteo, {g.filas} × {g.cols} puntos cada 0,25° (unos 27 km), con temperatura, humedad y viento, hora por hora.</li>
            <li>Modelo: una red neuronal y un ajuste lineal, combinados, usan el relieve, la hora y las horas previas para corregir cada celda. Aprendió de simulaciones de alta resolución (WRF).</li>
            <li>Salida: {meta.grilla.filas} × {meta.grilla.cols} celdas ({meta.grilla.filas * meta.grilla.cols}) con temperatura, humedad y viento U/V para las próximas {M.H} h, en hora de Perú.</li>
            {medido && <li>Validación del modelo provisional (corte temporal: entrenado hasta el 16 de mayo, el 1 de junio y el 16 de junio de 2024 y probado en las dos semanas siguientes; 3 semillas; horas cada 3 h): RMSE de temperatura 0,91 °C, humedad 9,6 puntos, viento U 1,6 m/s y V 1,5 m/s. Puntaje local 0,469 (1 − promedio de RMSE / RMSE de la climatología; 0 = climatología, 1 = perfecto); no es el puntaje de Kaggle. Con la entrada 1,5 °C más fría y más seca, el RMSE de temperatura sube a 1,34 °C.</li>}
            <li>Este pronóstico: {meta.modelo.descripcion ?? meta.modelo.nombre ?? "—"}.</li>
            {modeloProvisional(meta) && <li><b>{t("como.provisional.prueba")}</b></li>}
            <li>Entrada usada: {meta.origen_gfs}.</li>
            <li>Generado: {fechaHoraPeru(meta.generado_utc, true)} (hora de Perú). Se publica de nuevo cada 6 horas, tras cada corrida del GFS.</li>
            {M.distritos && <li>{t("v.como.limites")} {t("v.limites.fuente")}</li>}
            <li>El GFS que llega hoy no es idéntico al usado para entrenar (fuente y época del año): puede haber sesgo.</li>
            {meta.avisos.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </details>
      </Tarjeta>
    </>
  );
}
