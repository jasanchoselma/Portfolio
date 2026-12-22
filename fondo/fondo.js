// Une el fondo con la página: crea el lienzo, mide y avisa al motor de lo que pasa. Se carga cuando el contenido ya está puesto.
import cfg from "./config.js";

const raiz = document.documentElement, ID = ["proyectos", "despliegue", "auditoria", "stack", "trayectoria", "contacto"];
const quiere = new URLSearchParams(location.search), calma = matchMedia("(prefers-reduced-motion: reduce)"), tactil = matchMedia("(hover: none)");
const justo = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const opciones = { cifras: quiere.has("fps"), fija: quiere.get("calidad") === "fija" };
let lienzo, obrero, motor, listo = false, pend = 0, ancho = 0, alto = 0, tabla;
const fin = new AbortController(), oye = (o, e, f) => o.addEventListener(e, f, { passive: true, signal: fin.signal });

const manda = (hace, ...con) => { if (obrero) obrero.postMessage({ hace, con }); else motor?.[hace](...con); };
function avisa(estado, datos) {
  if (estado === "listo") { listo = true; mide(); manda("scroll", scrollY); if (calma.matches) manda("calma", true); manda("oculta", document.hidden); raiz.classList.add("bobina"); }
  else if (estado === "sin") { obrero?.terminate(); lienzo.remove(); if (obrero) { obrero = null; enPagina(); } }                      // el worker no tiene WebGL 2: se prueba en la página
  else if (estado === "perdido") raiz.classList.remove("bobina"); else if (estado === "vuelto") raiz.classList.add("bobina");
  else if (estado === "cifras") cuenta(datos);
}
function crea() { lienzo = document.createElement("canvas"); lienzo.id = "fondo"; lienzo.setAttribute("aria-hidden", "true"); document.body.prepend(lienzo); return lienzo; }
async function enPagina() { try { const m = await import("./motor.js"); motor = m.motor(crea(), (e, d) => queueMicrotask(() => avisa(e, d)), opciones); } catch (e) { lienzo?.remove(); console.warn(e.message); } }
function enWorker() {
  if (!HTMLCanvasElement.prototype.transferControlToOffscreen || !self.Worker) return enPagina();
  try {
    obrero = new Worker(new URL("./obrero.js", import.meta.url), { type: "module", name: "fondo" });
    obrero.onmessage = ({ data }) => avisa(data.estado, data.datos); obrero.onerror = (e) => { e.preventDefault?.(); if (!listo) avisa("sin"); };
    const o = crea().transferControlToOffscreen(); obrero.postMessage({ lienzo: o, opciones }, [o]);
  } catch { obrero?.terminate(); obrero = null; lienzo?.remove(); enPagina(); }
}

// ------------------------------------------------------------------ medir: al empezar, cuando cambia el tamaño y al pararse; nunca durante el scroll
function mide() {
  pend = 0; if (!listo) return;
  const y = scrollY, movil = innerWidth < 760, tope = raiz.scrollHeight - innerHeight; ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
  const ys = [0, ...ID.map((id) => { const s = document.getElementById(id); return s ? s.getBoundingClientRect().top + y : tope; })]; ys[6] = Math.min(ys[6], tope);
  manda("mide", { ancho, alto, movil, fin: tope, ys, textos: textos(y), dpr: Math.min(devicePixelRatio || 1, justo ? cfg.calidad.dprJusto : movil ? cfg.calidad.dprMovil : cfg.calidad.dpr) });
}
/** ¿Este elemento, o alguno que lo contiene, tapa el fondo con un color propio? */
let tapados = new Map();
function tapa(el) {
  if (!el || el === document.body) return false; if (tapados.has(el)) return tapados.get(el);
  const s = getComputedStyle(el), c = s.backgroundColor.match(/[\d.]+/g), g = s.backgroundImage;
  const r = c && (c.length < 4 || +c[3] > .82) || g.includes("gradient") && !/rgba|transparent|\/ 0?\./.test(g) || tapa(el.parentElement); tapados.set(el, r); return r;
}
/** Rectángulos de los textos que van directamente sobre el fondo, juntando los vecinos: centro y mitad del tamaño, de cuatro en cuatro. */
function textos(y) {                                                                   // (el aviso de incidentes, #sev, crece hacia la izquierda cuando salta uno: se le reserva el hueco)
  const C = [], G = [], g = document.createRange(); tapados = new Map();
  for (const zona of document.querySelectorAll("main, footer")) {
    const w = document.createTreeWalker(zona, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const t = w.currentNode, el = t.parentElement; if (!/\S/.test(t.data) || el.closest("script,style,svg") || el.closest(".l3d")?.style.opacity === "0") continue;
      g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.left > ancho || tapa(el)) continue;
      C.push([r.left - (el.id === "sev" ? 110 : 14), r.top + y - 14, r.right + 14, r.bottom + y + 14]);
    }
  }
  C.sort((a, b) => a[1] - b[1]);
  for (const c of C) { const g = G.findLast((g) => c[1] < g[3] + 24 && c[0] < g[2] + 24 && c[2] > g[0] - 24); if (g) { g[0] = Math.min(g[0], c[0]); g[2] = Math.max(g[2], c[2]); g[3] = Math.max(g[3], c[3]); } else G.push(c); }
  tapados.clear(); return Float32Array.from(G.flatMap(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, (c - a) / 2, (d - b) / 2]));
}
const luego = self.requestIdleCallback || ((f) => setTimeout(f, 200));
const remide = (ms = 160) => { clearTimeout(pend); pend = setTimeout(() => luego(mide, { timeout: 600 }), ms); };

// ------------------------------------------------------------------ ?fps en la dirección enseña las cifras reales de cada equipo
function cuenta(d) {
  if (!tabla) { tabla = document.createElement("output"); tabla.id = "fondo-cifras"; document.body.append(tabla); }
  tabla.textContent = `${d.fps ? d.fps + " fps" : "en reposo"} · ${d.ancho}×${d.alto} · calidad ${Math.round(d.escala * 100)} % · ${d.dibujos} llamadas${d.quieto ? " · fijo" : ""}${obrero ? " · worker" : ""}`;
}

// ------------------------------------------------------------------ arranque
function empieza() {
  enWorker();
  oye(self, "scroll", () => { if (!listo) return; obrero ? obrero.postMessage(scrollY) : motor.scroll(scrollY); remide(500); });          // al pararse se vuelven a medir los textos, por si algo ha cambiado
  if (!tactil.matches) { let x = 0, y = 0, r = 0; oye(self, "pointermove", (e) => { x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; if (!r && listo) r = requestAnimationFrame(() => { r = 0; manda("raton", x, y); }); }); }
  oye(document, "visibilitychange", () => manda("oculta", document.hidden)); oye(calma, "change", () => manda("calma", calma.matches));
  const ro = new ResizeObserver(() => remide()); ro.observe(document.body);
  oye(document, "transitionend", (e) => { if (e.propertyName === "opacity" && e.target.classList?.contains("l3d")) remide(300); });      // los rótulos de cada escena 3D aparecen con un fundido cuando termina de cargar
  oye(self, "pointerup", () => remide(900));                                             // y se mueven si se gira la escena
  oye(self, "resize", () => remide()); document.fonts?.ready.then(() => remide()); fin.signal.addEventListener("abort", () => ro.disconnect());
}
/** Lo desmonta todo: worker, memoria de la gráfica, eventos y lienzo. */
export function desmonta() { fin.abort(); clearTimeout(pend); if (obrero) obrero.postMessage({ cierra: true }); motor?.cierra(); obrero = motor = null; listo = false; lienzo?.remove(); tabla?.remove(); raiz.classList.remove("bobina"); }

if (document.readyState === "complete") luego(empieza, { timeout: 1500 }); else addEventListener("load", () => luego(empieza, { timeout: 1500 }), { once: true });
