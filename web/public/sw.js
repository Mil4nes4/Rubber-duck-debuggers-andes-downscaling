/* Service worker de Tamya Willay (escrito a mano, sin plugins). Lo registra src/main.tsx solo en la
   compilación de producción, con alcance relativo ("./"): sirve igual en GitHub Pages (/<repo>/), en
   FastAPI (/pagina/) y en local.

   Para qué: quien abrió la página una vez con señal puede volver a abrirla sin señal y ver el último
   pronóstico que se guardó. Estrategias:
   - index.html (navegación): primero la red (con plazo), y si no hay, lo guardado. Así nunca queda
     atrapada una versión vieja de la página mientras haya red.
   - assets/* (nombres con hash de Vite, no cambian nunca): primero lo guardado.
   - pronostico.json (en cualquier carpeta) y los demás .json (celdas del terreno, distritos): primero
     la red, con plazo de ~4 s; si no llega, lo guardado, marcado con la cabecera X-Desde-Cache: 1
     (src/datos/cargar.ts la lee y la página avisa).
   - binario del pronóstico: src/datos/cargar.ts lo pide con ?v=<fecha de generación>; con versión en
     la dirección es inmutable, así que primero lo guardado. De cada archivo se guarda solo la última
     versión. Sin ?v=, como el JSON.
   - terreno, imágenes y demás: lo guardado al momento y se actualiza por detrás (stale-while-
     revalidate), con un tope de archivos. Nada se precarga salvo index.html: se guarda lo que se usa.
   Nunca se guardan respuestas con error, peticiones que no sean GET ni de otro origen. */

/* Cambiar VERSION solo si cambia la forma de guardar: al activarse, se borran las cachés de otras
   versiones. Las versiones nuevas de la página NO necesitan cambiarla (index.html va primero a la red). */
const VERSION = "v1";
const APP = `tw-app-${VERSION}`;
const ASSETS = `tw-assets-${VERSION}`;
const DATOS = `tw-datos-${VERSION}`;
const ESTATICOS = `tw-estaticos-${VERSION}`;
const PROPIAS = [APP, ASSETS, DATOS, ESTATICOS];
const PLAZO_RED = 4000; // ms antes de responder con lo guardado (señal débil)
const MAX_ASSETS = 60;
const MAX_ESTATICOS = 50;
const MAX_DATOS = 20;

const ALCANCE = self.registration.scope; // termina en "/"
const INDEX = new URL("index.html", ALCANCE).href;

self.addEventListener("install", (ev) => {
  ev.waitUntil(
    caches.open(APP)
      .then((c) => c.add(new Request(INDEX, { cache: "reload" })))
      .catch(() => { /* sin red al instalar: se guardará en la próxima visita */ })
      // activar de inmediato: con index.html primero a la red no hay riesgo de mezclar versiones
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("tw-") && !PROPIAS.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(ALCANCE)) return;
  const ruta = url.pathname;
  if (ruta.endsWith("/sw.js")) return;

  const esIndex = url.href.split(/[?#]/)[0] === ALCANCE || ruta.endsWith("/index.html");
  if (req.mode === "navigate") {
    // la página es una sola (navegación por #hash); otras navegaciones siguen su curso normal
    if (esIndex) ev.respondWith(redPrimero(ev, APP, INDEX));
    return;
  }
  if (esIndex) ev.respondWith(redPrimero(ev, APP, INDEX));
  // pronostico.json y los demás JSON (celdas.json del terreno, distritos): deben ir de acuerdo con el
  // pronóstico publicado, así que también van primero a la red
  else if (ruta.endsWith(".json")) ev.respondWith(redPrimero(ev, DATOS, url.href));
  else if (ruta.endsWith(".bin")) ev.respondWith(url.searchParams.has("v") ? guardadoPrimero(ev, DATOS, MAX_DATOS, true) : redPrimero(ev, DATOS, url.href));
  else if (ruta.includes("/assets/")) ev.respondWith(guardadoPrimero(ev, ASSETS, MAX_ASSETS, false));
  else ev.respondWith(guardadoYActualizar(ev, ESTATICOS, MAX_ESTATICOS));
});

/** ¿Se puede guardar? Solo respuestas completas y del mismo origen. */
const guardable = (r) => r && r.status === 200 && r.type === "basic";

/** Copia de lo guardado con la marca X-Desde-Cache: 1 (y sin la bandera «redirigida»). */
function marcar(r) {
  const h = new Headers(r.headers);
  h.set("X-Desde-Cache", "1");
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

/** Borra lo más antiguo de una caché si pasa del tope. */
async function recortar(nombre, max) {
  const c = await caches.open(nombre), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}

/** Primero la red, con plazo; si no llega a tiempo o falla, lo guardado (marcado). La respuesta de
    la red, si llega después del plazo, igual se guarda para la próxima vez. */
function redPrimero(ev, nombre, clave) {
  const red = fetch(ev.request).then(async (r) => {
    if (guardable(r)) {
      const c = await caches.open(nombre);
      await c.put(clave, r.clone());
    }
    return r;
  });
  ev.waitUntil(red.then(() => recortar(nombre, nombre === DATOS ? MAX_DATOS : MAX_ASSETS)).catch(() => {}));
  return (async () => {
    let reloj;
    const plazo = new Promise((res) => { reloj = setTimeout(res, PLAZO_RED, null); });
    try {
      const r = await Promise.race([red, plazo]);
      clearTimeout(reloj);
      // la red respondió: vale su respuesta (un 404 es real), salvo un error del servidor con algo guardado
      if (r && r.status < 500) return r;
      const g = await caches.match(clave, { cacheName: nombre });
      if (g) return marcar(g);
      if (r) return r;
    } catch {
      clearTimeout(reloj);
      /* sin red */
    }
    const g = await caches.match(clave, { cacheName: nombre });
    if (g) return marcar(g);
    return red; // nada guardado: seguir esperando a la red (o fallar como sin service worker)
  })();
}

/** Primero lo guardado (archivos que no cambian: assets con hash, binario con ?v=). unaVersion: al
    guardar uno nuevo, borra las otras versiones (otro ?v=) del mismo archivo. */
async function guardadoPrimero(ev, nombre, max, unaVersion) {
  const c = await caches.open(nombre);
  const g = await c.match(ev.request);
  if (g) return g;
  const r = await fetch(ev.request);
  if (guardable(r)) {
    const copia = r.clone();
    ev.waitUntil((async () => {
      await c.put(ev.request, copia);
      if (unaVersion) {
        const u = new URL(ev.request.url);
        for (const k of await c.keys()) {
          const ku = new URL(k.url);
          if (ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k);
        }
      }
      await recortar(nombre, max);
    })().catch(() => {}));
  }
  return r;
}

/** Lo guardado al momento y, por detrás, la versión nueva de la red (si hay red). */
async function guardadoYActualizar(ev, nombre, max) {
  const c = await caches.open(nombre);
  const g = await c.match(ev.request);
  const red = fetch(ev.request).then(async (r) => {
    if (guardable(r)) { await c.put(ev.request, r.clone()); await recortar(nombre, max); }
    return r;
  });
  ev.waitUntil(red.catch(() => {}));
  return g || red;
}
