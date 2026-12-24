// El fondo de la web: un viaje por dentro de un ordenador. ScrollTrigger une el scroll de toda la página con la línea de tiempo
// (cada sección se abre con una portada y una pieza, ver VIAJE) y three.js la dibuja detrás. Fuera de las portadas se apaga y no gasta.
import { SUAVE, MARCO, CALIDAD, VIAJE, LUZ, ENCIENDE, REPOSO, RUTA, V } from "./config.js";
import { guion, estado, curva } from "./guion.js";
import { mundo as crea } from "./mundo.js";
import { revelado, ZONAS } from "./revelado.js";

const raiz = document.documentElement, { gsap, ScrollTrigger } = window, q = new URLSearchParams(location.search), forzada = q.get("pc");
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, tactil = matchMedia("(pointer:coarse)").matches, ahorra = !!navigator.connection?.saveData, estrecho = () => innerWidth < 760;
/** las portadas de la página, con su sitio en ella */
const portadas = () => VIAJE.map(v => { const n = document.querySelector(v.id ? `#${v.id}${v.luz ? "" : " .pt"}` : "#pt-inicio"), r = n?.getBoundingClientRect(); return n && { ...v, y: v.id ? r.top + scrollY : 0, h: v.id ? r.height : r.bottom + scrollY }; }).filter(Boolean);
/** cuánta portada hay a la vista, de 0 (manda el contenido) a 1 */
function alumbra(P) { const y = scrollY, vh = innerHeight; let m = 0, cual = P[0]; for (const p of P) { const k = (Math.min(p.y + p.h, y + vh) - Math.max(p.y, y)) / Math.min(vh, p.h); if (k > m) { m = k; cual = p; } } const s = Math.min(1, Math.max(0, (m - .24) / .46)); return [s * s * (3 - 2 * s) * (cual.luz || 1), cual]; }

/** ¿hay gráfica de verdad? Con una emulada por software iría a tirones: se queda la versión en imágenes */
function hayGrafica() { if (forzada) return true; try { const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); if (!g) return false; g.getExtension("WEBGL_lose_context")?.loseContext(); return true; } catch { return false; } }

/** sin 3D: una imagen fija por sección, que cambia con un fundido */
function imagenes() {
  const marco = document.createElement("div"); marco.id = "fondo"; marco.setAttribute("aria-hidden", "true"); document.body.prepend(marco); let va = 0;
  const pon = n => { if (n === va) return; va = n; const i = new Image(); i.alt = ""; i.decoding = "async"; i.src = `${RUTA}fase-${n}.webp?v=${V}`; i.decode().catch(() => { }).then(() => { if (va !== n) return; marco.append(i); requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add("on"))); setTimeout(() => { while (marco.firstChild !== i && marco.contains(i)) marco.firstChild.remove(); }, 1300); }); };
  let pend = 0; const mira = () => { pend = 0; const [k, v] = alumbra(portadas()); marco.classList.toggle("plena", k > .4 && !v.luz); marco.classList.toggle("media", k > .2 && !!v.luz); if (k > 0) pon(v.fija); };
  addEventListener("scroll", () => { pend ||= requestAnimationFrame(mira); }, { passive: true }); addEventListener("resize", mira); mira(); return null;
}

export function monta() {
  if (!gsap || !ScrollTrigger || quieto || ahorra || !hayGrafica()) return imagenes();
  gsap.registerPlugin(ScrollTrigger); const lienzo = document.createElement("canvas"); lienzo.id = "fondo"; lienzo.setAttribute("aria-hidden", "true"); document.body.prepend(lienzo);
  const e = estado(), tl = guion(gsap, e); let nivel = forzada && +forzada >= 0 ? +forzada : tactil || estrecho() ? 0 : (navigator.hardwareConcurrency || 4) >= 8 ? 2 : 1, rend, mundo, rev, W = 0, H = 0, cargando = null, antes = 0, dprK = 1, vivo = true, fallos = 0;

  const reloj = () => performance.now() / 1000;
  const boot = document.getElementById("boot"), arrancando = () => !!boot && !boot.classList.contains("off");      // la pantalla de arranque tapa la página: mientras dura no se dibuja nada
  // ---- el director: un solo ScrollTrigger para toda la página. La curva dice en qué momento de la película cae cada punto del scroll
  let paso = r => r, tope = 1, P = [];
  function hitos() {
    const vh = innerHeight, K = []; tope = Math.max(1, raiz.scrollHeight - vh); P = portadas();
    const pon = (y, t) => { const u = K.at(-1); if (u && y < u[0] + 24) { if (t > u[1]) { u[0] = Math.max(K.at(-2)?.[0] + 24 || 0, (u[0] + y) / 2); u[1] = t; } return; } K.push([y, t]); };      // si dos portadas se tocan, el paso de una a otra se junta
    for (const p of P) { if (p.y > 0) pon(p.y - vh * .92, p.entra); pon(p.y, p.cima); pon(p.y + p.h * .92, p.sale); }
    while (K.length > 1 && K.at(-1)[0] > tope - 24) K.pop(); K.push([tope, 100]); const f = curva(K.map(([y, t]) => [y / tope, t / 100]), .8); paso = r => f(r)[0];
  }
  hitos();
  const lleva = { t: VIAJE[0].cima, k: scrollY > innerHeight * .5 ? 1 : 0 };                     // t: momento que pide el scroll · k: encendido, de 0 a 1 al abrir
  const viaje = gsap.fromTo(lleva, { t: VIAJE[0].cima }, { t: 100, duration: 1, ease: r => { const a = VIAJE[0].cima / 100; return (paso(r) - a) / (1 - a); }, immediateRender: true, scrollTrigger: { start: 0, end: "max", scrub: SUAVE, onRefreshInit: hitos } }), st = viaje.scrollTrigger;

  // ---- los textos que van directamente sobre el fondo: detrás de ellos la escena se queda en penumbra. Se miden al pararse, nunca durante el scroll
  let zonas = [], huella = 0, medida = 0, una = false;                                           // una: hay que dibujar un fotograma aunque esté en reposo
  function mideZonas() {
    if (raiz.classList.contains("map-full")) return; const y = scrollY, ancho = innerWidth, G = [], C = [], vistos = new Map(), g = document.createRange();
    const tapa = n => { if (!n || n === document.body) return false; if (vistos.has(n)) return vistos.get(n); const s = getComputedStyle(n), c = s.backgroundColor.match(/[\d.]+/g), i = s.backgroundImage, r = c && (c.length < 4 || +c[3] > .82) || i.includes("gradient") && !/rgba|transparent|\/ 0?\./.test(i) || tapa(n.parentElement); vistos.set(n, r); return r; };
    for (const z of document.querySelectorAll("main,body>footer")) for (const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); w.nextNode();) { const n = w.currentNode, p = n.parentElement; if (!/\S/.test(n.data) || p.closest("script,style,svg,noscript") || tapa(p)) continue; g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.left > ancho) continue; C.push([r.left - (p.id === "sev" ? 110 : 12), r.top + y - 12, r.right + 12, r.bottom + y + 12]); }      // #sev crece hacia la izquierda cuando salta un incidente
    C.sort((a, b) => a[1] - b[1]); for (const c of C) { const k = G.findLast(k => c[1] < k[3] + 26 && c[0] < k[2] + 26 && c[2] > k[0] - 26); if (k) { k[0] = Math.min(k[0], c[0]); k[2] = Math.max(k[2], c[2]); k[3] = Math.max(k[3], c[3]); } else G.push(c); }
    zonas = G.map(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, (c - a) / 2, (d - b) / 2, 1]); 
    medida = reloj(); const h = Math.round(zonas.reduce((s, z, i) => s + (z[0] + z[1] * 3 + z[2] * 5 + z[3] * 7) * (i % 7 + 1), 0)); if (h !== huella) { huella = h; una = true; }
  }
  const luego = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 700 }) : f => setTimeout(f, 200); let pend = 0; const remide = (ms = 260) => { clearTimeout(pend); pend = setTimeout(() => luego(() => { if (vivo) mideZonas(); }), ms); };
  function ponZonas() { const u = rev.zonas, y = scrollY; let n = 0; for (const z of zonas) { const c = z[1] - y; if (c + z[3] < -LUZ.borde[1] || c - z[3] > H + LUZ.borde[1]) continue; u.tx.value[n].set(z[0], c, z[2], z[3]); u.pes.value[n] = z[4]; if (++n >= ZONAS) break; } u.nz.value = n; }

  // ---- carga: la portada va primero; el modelo (1,3 MB) se pide con la página ya puesta
  async function carga() {
    if (cargando) return cargando; return cargando = (async () => {
      const T = await tres(); if (!vivo) return; const cal = { ...CALIDAD[nivel] };
      rend = new T.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }); rend.toneMapping = T.NoToneMapping; rend.outputColorSpace = T.LinearSRGBColorSpace; rend.debug.checkShaderErrors = !!forzada; rend.info.autoReset = false;
      lienzo.addEventListener("webglcontextlost", ev => { ev.preventDefault(); caida(); }, { once: true });
      mundo = await crea(T, rend, cal, undefined); if (!vivo) return; rev = revelado(T, rend, cal); rev.zonas.fuera.value = LUZ.fuera; talla(true); mideZonas();
      mundo.pon(e, 0); await rend.compileAsync(mundo.esc, mundo.cam).catch(() => {}); if (!vivo) return; raiz.classList.add("pc-3d"); const enciende = () => { if (!vivo) return; antes = 0; despierta(); gsap.to(lleva, { k: 1, duration: ENCIENDE, ease: "sine.inOut" }); };
      if (arrancando()) { dibuja(0); new MutationObserver((x, o) => { if (!arrancando()) { o.disconnect(); enciende(); } }).observe(boot, { attributes: true, attributeFilter: ["class"] }); } else enciende();      // la torre se enciende cuando ya se ve; antes solo se calienta con un fotograma
      if (api.lista) api.lista();
    })().catch(x => { console.warn("Fondo 3D:", forzada ? x.stack : x.message); caida(); if (api.falla) api.falla(); });
  }
  function tres() { return new Promise((si, no) => { let n = 0; const m = () => window.__3d ? si(window.__3d) : ++n > 400 ? no(Error("three.js no ha cargado")) : setTimeout(m, 50); m(); }); }
  const pide = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => vivo && carga(), { timeout: 2500 }); if (document.readyState === "complete") pide(); else addEventListener("load", pide, { once: true });

  // ---- dibujar
  function talla(fuerza) { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!rend || !w || !h || (!fuerza && w === W && h === H)) return; W = w; H = h; const d = Math.min(devicePixelRatio, CALIDAD[nivel].dpr, Math.sqrt(CALIDAD[nivel].px / (w * h))) * dprK; rend.setPixelRatio(d); rend.setSize(w, h, false); rev.tam(Math.round(w * d), Math.round(h * d)); rev.zonas.esc.value.set(d, h); rev.zonas.luz.value.set(LUZ.libre, LUZ.trasTexto, Math.min(LUZ.borde[1], Math.max(LUZ.borde[0], w * .085))); mundo.tam(w, h, d); una = true; e.marco.x = w / h > 1 ? MARCO.lado : 0; e.marco.y = w / h > 1 ? MARCO.cabecera : MARCO.arriba; }
  let porta = 1, pintado = -1; function dibuja(dt) { rend.info.reset(); pintado = lleva.t * lleva.k; tl.time(pintado); tl.camara(); ponZonas(); rev.zonas.porta.value = porta; mundo.pon(e, dt); mundo.refleja(e); rev.dibuja(mundo.esc, mundo.cam, e); }

  // mientras se mueve la página va a la velocidad de la pantalla; parada, a la mitad (solo giran los ventiladores), y al rato se para del todo y no gasta nada
  let ultimo = 0, mueve = 0, par = false, marcha = 1, altoEn = -9; const despierta = () => { ultimo = reloj(); }, scroll = () => { const r = reloj(); if (r - altoEn < 1 && r - ultimo > 2) { una = true; return; } ultimo = mueve = r; remide(420); };      // si lo que cambia es el alto de la página, el navegador la recoloca solo: eso no es un gesto
  addEventListener("scroll", scroll, { passive: true }); addEventListener("pointermove", despierta, { passive: true });

  // si el equipo no llega se baja la resolución, de un escalón en uno; manda la mediana, para que un tirón suelto no cuente
  let med = []; function mide(dt) { if (forzada) return; med.push(Math.min(dt, 1)); if (med.length < 24 && med.reduce((x, y) => x + y) < 2) return; const m = med.sort((x, y) => x - y)[med.length >> 1]; med = []; if (m > .021 && dprK > .5) { dprK = Math.max(.5, dprK * .82); talla(true); } else if (m > .11 && ++fallos > 3) caida(); }
  // ?fps en la dirección enseña las cifras reales de cada equipo
  let cifras, cn = 0, ct = 0; if (q.has("fps")) { cifras = document.createElement("output"); cifras.id = "fondo-cifras"; document.body.append(cifras); }
  function anota(t, tx) { if (tx) { cifras.textContent = tx; ct = 0; return; } cn++; if (t - ct < .5) return; if (ct) cifras.textContent = `${Math.round(cn / (t - ct))} fps · ${lienzo.width}×${lienzo.height} · nivel ${nivel} · ${rend.info.render.calls} llamadas · ${Math.round(rend.info.render.triangles / 1000)} mil triángulos · momento ${Math.round(e.t)}`; ct = t; cn = 0; }
  // la luz sigue a la portada, pero si la página pasa volando (un enlace del menú, un arrastre largo) se queda baja: nada de destellos
  let yA = scrollY, tA = 0, vel = 0; function luzAhora(t) { const d = Math.min(.25, t - tA) || .016, y = scrollY, v = Math.abs(y - yA) / innerHeight / d; tA = t; yA = y; vel += (v - vel) * (1 - Math.exp(-d * (v > vel ? 30 : 7))); const o = alumbra(P)[0] * (1 - Math.min(1, Math.max(0, (vel - 2.5) / 2.5))); porta += (o - porta) * (1 - Math.exp(-d * 9)); if (Math.abs(o - porta) < .004) porta = o; return o; }
  function tic(t) {
    if (!rev || document.hidden || raiz.classList.contains("map-full") || arrancando()) { antes = 0; return; }
    const r = reloj(), corre = r - mueve < 1.6 || lleva.k < 1 || viaje.scrollTrigger.getTween()?.isActive(), quieta = r - ultimo - REPOSO; marcha = quieta > 0 ? Math.max(0, 1 - quieta / 2.5) : Math.min(1, marcha + .04);
    if (r - medida > 3 && r - mueve > .5 && marcha) { medida = r; remide(0); }                      // los textos también cambian solos: entradas, contadores, avisos
    const quiereL = luzAhora(t); if (!quiereL && !porta && Math.abs(lleva.t * lleva.k - pintado) < .004) { if (antes && cifras) anota(t, "apagado"); antes = 0; una = false; return; }      // manda el contenido: la escena se queda como está y no gasta
    const cambiaL = porta !== quiereL; if (!marcha && !corre && !una && !cambiaL) { if (antes && cifras) anota(t, "en reposo"); antes = 0; return; } una = false; if (!corre && !cambiaL && (par = !par)) return;
    const dt = antes ? Math.min(.1, t - antes) : 0; if (corre && antes && r - mueve < .5) mide(t - antes); else med = []; antes = t; dibuja(dt * marcha); if (cifras) anota(t);
  }
  gsap.ticker.add(tic);
  // si cambia el alto de la página (filtros, idioma, tipografías) se vuelven a repartir las fases
  let altoP = 0; const ro = new ResizeObserver(() => { if (rev) talla(); const a = raiz.scrollHeight; if (a !== altoP) { altoP = a; altoEn = reloj(); una = true; clearTimeout(ro.p); ro.p = setTimeout(() => { if (vivo) { hitos(); st.refresh(); } }, 180); } remide(); }); ro.observe(lienzo); ro.observe(document.body);

  /** sin gráfica o con ella caída: fuera el 3D y quedan las imágenes */
  function caida() { if (!vivo) return; api.fuera(); imagenes(); }
  const api = { e, tl, st, viaje, carga, get info() { return rend?.info; }, get nivel() { return nivel; }, get mundo() { return mundo; }, get zonas() { return zonas; }, mideZonas, dibuja: () => dibuja(0), pon(t) { st.disable(false); gsap.killTweensOf(lleva); lleva.k = 1; lleva.t = t; }, fuera() { vivo = false; clearTimeout(pend); clearTimeout(ro.p); removeEventListener("scroll", scroll); removeEventListener("pointermove", despierta); gsap.ticker.remove(tic); ro.disconnect(); st.kill(); viaje.kill(); gsap.killTweensOf(lleva); tl.kill(); rev?.fuera(); mundo?.fuera(); rend?.dispose(); raiz.classList.remove("pc-3d"); lienzo.remove(); cifras?.remove(); } };
  return api;
}
