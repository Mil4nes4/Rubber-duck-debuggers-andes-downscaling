import { LAPSO, riesgoHielo, type Modelo, type Riesgo } from "./modelo";
import { RUTAS, type DefRuta, type Via } from "./rutas";

export const VELOCIDAD: Record<Via, number> = { asfalto: 50, trocha: 25, montana: 20 };
export const NIVEL = { bajo: 0, medio: 1, alto: 2 } as const;
export type RiesgoPaso = Riesgo | "sinDatos";
type LugarRuta = { f: number; c: number; z: number; nombre?: string };
type Arista = { a: LugarRuta; b: LugarRuta; km: number; via: Via; grupo: number };
export type RutaModelo = {
  id: string; nombre: string; aristas: Arista[]; hitos: string[]; parcial: boolean;
  km: number; alto: LugarRuta; origen: string; destino: string;
};

const mezcla = (a: number, b: number, u: number) => a + (b - a) * u;
function punto(a: LugarRuta, b: LugarRuta, u: number): LugarRuta {
  if (u === 0) return a;
  if (u === 1) return b;
  return { f: mezcla(a.f, b.f, u), c: mezcla(a.c, b.c, u), z: mezcla(a.z, b.z, u) };
}

/** Recorta contra los centros extremos. No une trozos separados por una salida de la grilla. */
function recortar(a: LugarRuta, b: LugarRuta, F: number, C: number) {
  let desde = 0, hasta = 1;
  for (const [ini, fin, max] of [[a.f, b.f, F - 1], [a.c, b.c, C - 1]]) {
    if (ini === fin) {
      if (ini < 0 || ini > max) return null;
      continue;
    }
    const x = -ini / (fin - ini), y = (max - ini) / (fin - ini);
    desde = Math.max(desde, Math.min(x, y));
    hasta = Math.min(hasta, Math.max(x, y));
  }
  return desde < hasta ? { desde, hasta } : null;
}

export function rutaCubierta(def: DefRuta, M: Pick<Modelo, "lats" | "lons" | "F" | "C">): RutaModelo | null {
  const series: Arista[][] = [];
  let serie: Arista[] = [];
  const cerrar = () => { if (serie.length) series.push(serie); serie = []; };
  def.vias.forEach((coordenadas, grupo) => {
    const via = coordenadas.filter(([lat, lon], i) => i === 0 || lat !== coordenadas[i - 1][0] || lon !== coordenadas[i - 1][1]);
    const inicio = def.anclas[grupo], fin = def.anclas[grupo + 1];
    const dist = [0];
    for (let i = 1; i < via.length; i++) {
      dist.push(dist[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], (via[i][1] - via[i - 1][1]) * 0.986));
    }
    const longitud = dist[dist.length - 1];
    const pts = via.map(([lat, lon], i): LugarRuta => ({
      f: (lat - M.lats[0]) / (M.lats[M.F - 1] - M.lats[0]) * (M.F - 1),
      c: (lon - M.lons[0]) / (M.lons[M.C - 1] - M.lons[0]) * (M.C - 1),
      z: mezcla(inicio[3], fin[3], dist[i] / longitud),
      nombre: i === 0 ? inicio[2] : i === via.length - 1 ? fin[2] : undefined,
    }));
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], km = def.km[grupo] * (dist[i] - dist[i - 1]) / longitud;
      if (!km) continue;
      const corte = recortar(a, b, M.F, M.C);
      if (!corte) { cerrar(); continue; }
      if (corte.desde > 0) cerrar();
      serie.push({ a: punto(a, b, corte.desde), b: punto(a, b, corte.hasta),
        km: km * (corte.hasta - corte.desde), via: inicio[4] ?? "asfalto", grupo });
      if (corte.hasta < 1) cerrar();
    }
  });
  cerrar();
  const distancia = (a: Arista[]) => a.reduce((s, p) => s + p.km, 0);
  const aristas = series.sort((a, b) => distancia(b) - distancia(a))[0];
  const total = def.km.reduce((a, b) => a + b, 0);
  if (!aristas || distancia(aristas) < total * 0.3) return null;
  const sitios = [aristas[0].a, ...aristas.map((a) => a.b)];
  return {
    id: def.id, nombre: def.nombre, aristas, hitos: def.anclas.map((p) => p[2]),
    parcial: total - distancia(aristas) > 0.01, km: distancia(aristas),
    alto: sitios.reduce((a, b) => b.z > a.z ? b : a),
    origen: def.anclas[0][2], destino: def.anclas[def.anclas.length - 1][2],
  };
}

export const rutasCubiertas = (M: Modelo) => RUTAS.flatMap((def) => {
  const ruta = rutaCubierta(def, M);
  return ruta ? [ruta] : [];
});

type DatoPaso = { lugar: LugarRuta; hora: number; T: number; RH: number; riesgo: Riesgo };
export type TramoPaso = { grupo: number; hora: number; riesgo: RiesgoPaso; dato?: DatoPaso; incompleto: boolean };
export type PasoMapa = Arista & { entrada: number; salida: number; riesgo: RiesgoPaso };
export type Viaje = {
  salida: number; llegada: number; alto: number; tramos: TramoPaso[]; pasos: PasoMapa[];
  riesgo: RiesgoPaso; peor: Riesgo; incompleto: boolean;
};
type Muestra = (p: LugarRuta, hora: number) => { T: number; RH: number } | null;

export function datosPaso(M: Modelo): Muestra {
  return (p, hora) => {
    if (hora < 0 || hora > M.H - 1) return null;
    const f = Math.max(0, Math.min(M.F - 1, Math.round(p.f)));
    const c = Math.max(0, Math.min(M.C - 1, Math.round(p.c)));
    const i = f * M.C + c, h = Math.floor(hora), u = hora - h;
    const a = M.campo(h), b = u ? M.campo(h + 1) : a;
    return { T: mezcla(a.T[i], b.T[i], u) - LAPSO * (p.z - M.dem[i]) / 1000,
      RH: mezcla(a.RH[i], b.RH[i], u) };
  };
}

const mejorEvidencia = (a?: DatoPaso, b?: DatoPaso) =>
  b && (!a || NIVEL[b.riesgo] > NIVEL[a.riesgo] || (b.riesgo === a.riesgo && b.T < a.T)) ? b : a;
const riesgoVisible = (incompleto: boolean, riesgo?: Riesgo): RiesgoPaso =>
  incompleto && riesgo !== "alto" ? "sinDatos" : riesgo ?? "sinDatos";

export function planViaje(ruta: RutaModelo, salida: number, sentido: "ida" | "vuelta", muestra: Muestra): Viaje {
  const aristas = sentido === "ida" ? ruta.aristas : ruta.aristas.slice().reverse().map((a) => ({ ...a, a: a.b, b: a.a }));
  const tramos = new Map<number, TramoPaso>();
  let llegada = salida, alto = salida, mayorAltitud = -Infinity, peor: Riesgo = "bajo", incompleto = false;
  const pasos = aristas.map((a): PasoMapa => {
    const entrada = llegada;
    llegada += a.km / VELOCIDAD[a.via];
    let dato: DatoPaso | undefined, falta = false;
    for (const u of [0, 0.5, 1]) {
      const lugar = punto(a.a, a.b, u), hora = mezcla(entrada, llegada, u), m = muestra(lugar, hora);
      if (lugar.z > mayorAltitud) { mayorAltitud = lugar.z; alto = hora; }
      if (!m) { falta = true; continue; }
      dato = mejorEvidencia(dato, { lugar, hora, ...m, riesgo: riesgoHielo(m.T, m.RH) });
    }
    const anterior = tramos.get(a.grupo), evidencia = mejorEvidencia(anterior?.dato, dato);
    const tramoIncompleto = falta || !!anterior?.incompleto;
    tramos.set(a.grupo, { grupo: a.grupo, hora: evidencia?.hora ?? anterior?.hora ?? entrada,
      riesgo: riesgoVisible(tramoIncompleto, evidencia?.riesgo), dato: evidencia, incompleto: tramoIncompleto });
    incompleto ||= falta;
    if (dato && NIVEL[dato.riesgo] > NIVEL[peor]) peor = dato.riesgo;
    return { ...a, entrada, salida: llegada, riesgo: riesgoVisible(falta, dato?.riesgo) };
  });
  return { salida, llegada, alto, tramos: [...tramos.values()], pasos, riesgo: riesgoVisible(incompleto, peor), peor, incompleto };
}

export function salidasPorHora(ruta: RutaModelo, horas: number, sentido: "ida" | "vuelta", muestra: Muestra) {
  return Array.from({ length: horas }, (_, h) => planViaje(ruta, h, sentido, muestra));
}

export function tramosConHielo(planes: Viaje[]) {
  return new Set(planes.flatMap((p) => p.tramos.filter((t) => t.dato && t.dato.riesgo !== "bajo").map((t) => t.grupo))).size;
}

export function mejorPlan(planes: Viaje[], desde: number) {
  return planes.filter((p) => p.salida >= desde && !p.incompleto)
    .sort((a, b) => NIVEL[a.peor] - NIVEL[b.peor] || a.salida - b.salida)[0];
}

export function opcionesRegreso(ida: Viaje, horas: number, primeraHoraLocal: number) {
  const dia = Math.floor((primeraHoraLocal + ida.salida) / 24);
  return Array.from({ length: horas }, (_, h) => h)
    .filter((h) => h >= ida.llegada && Math.floor((primeraHoraLocal + h) / 24) === dia);
}

export function planRegreso(ida: Viaje, regreso: Viaje) {
  return { viaje: regreso, masRiesgoso: !ida.incompleto && !regreso.incompleto && NIVEL[regreso.peor] > NIVEL[ida.peor] };
}

/** La clave identifica la regla original del modelo. Si falta cobertura se conserva la evidencia disponible. */
export const explicarTramo = (tramo: TramoPaso) => tramo.dato
  ? { clave: tramo.dato.riesgo, ...tramo.dato }
  : null;

export function posicionVehiculo(viaje: Viaje, transcurrido: number) {
  const hora = Math.min(viaje.llegada, Math.max(viaje.salida, viaje.salida + transcurrido));
  const p = viaje.pasos.find((a) => hora <= a.salida) ?? viaje.pasos[viaje.pasos.length - 1];
  return punto(p.a, p.b, (hora - p.entrada) / (p.salida - p.entrada));
}
