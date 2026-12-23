// Arranque y ciclo de vida del recorrido: ScrollTrigger fija la escena (pin) y arrastra la línea de tiempo (scrub);
// three.js solo dibuja mientras la sección está en pantalla.
import { LARGO, SUAVE, MARCO, CALIDAD, ETIQUETAS } from "./config.js";
import { guion, estado, INICIO } from "./guion.js";
import { mundo as crea } from "./mundo.js";
import { revelado } from "./revelado.js";

const zona = document.getElementById("pc"), raiz = document.documentElement, { gsap, ScrollTrigger } = window, q = new URLSearchParams(location.search), forzada = q.get("pc");
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, tactil = matchMedia("(pointer:coarse)").matches, ahorra = !!navigator.connection?.saveData, estrecho = () => innerWidth < 760;

/** ¿hay gráfica de verdad? Con una emulada por software el recorrido iría a tirones: se queda la versión en imágenes */
function hayGrafica() { if (forzada) return true; try { const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); if (!g) return false; g.getExtension("WEBGL_lose_context")?.loseContext(); return true; } catch { return false; } }

/** la versión en imágenes: las mismas que ve quien no tiene JavaScript */
function imagenes() { zona?.querySelectorAll(".pc-fase noscript").forEach(n => { n.insertAdjacentHTML("afterend", n.textContent); n.remove(); }); return null; }

export function monta() {
  if (!zona) return null; if (!gsap || !ScrollTrigger || quieto || ahorra || !hayGrafica()) return imagenes();
  gsap.registerPlugin(ScrollTrigger); raiz.classList.add("pc-3d");
  const escena = zona.querySelector(".pc-escena"), lienzo = zona.querySelector("canvas"), marcas = [...zona.querySelectorAll(".pc-nav button")], fichas = [...zona.querySelectorAll(".pc-fase")], ets = ETIQUETAS.map(([id, p, a, b, l, solo]) => ({ p, a, b, l, solo, n: zona.querySelector(`[data-et="${id}"]`), o: {} })).filter(x => x.n); ets.forEach(x => x.n.classList.toggle("izq", x.l < 0));
  const e = estado(), tl = guion(gsap, e); let nivel = forzada && +forzada >= 0 ? +forzada : tactil || estrecho() ? 0 : (navigator.hardwareConcurrency || 4) >= 8 && devicePixelRatio <= 2 ? 2 : 1, rend, mundo, rev, W = 0, H = 0, activa = false, cargando = null, antes = 0, dprK = 1, vivo = true, fallos = 0;

  // textos: cada fase trae los suyos; entran y salen con la misma línea de tiempo, y el ordenador se aparta para dejarles sitio
  fichas.forEach((f, i) => {
    const a = +f.dataset.de, b = +f.dataset.a, p = [...f.children].filter(n => n.tagName !== "NOSCRIPT"), lado = f.classList.contains("pc-i") ? 1 : -1, previa = fichas[i - 1];
    if (a > 0) tl.fromTo(p, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.5, stagger: .28, ease: "power2.out" }, a).fromTo(f, { "--velo": 0 }, { "--velo": 1, duration: 1.6 }, a); else tl.set(p, { opacity: 1 }, 0).set(f, { "--velo": 1 }, 0);
    const ir = f.querySelector(".pc-ir"); if (ir) tl.fromTo(ir, { visibility: "hidden" }, { visibility: "visible", duration: .1 }, a);
    if (b < 100) tl.to(p, { opacity: 0, y: -22, duration: 1.1, stagger: .14, ease: "power2.in" }, b).to(f, { "--velo": 0, duration: 1.5 }, b);
    if (a > 0) tl.to(e.marco, { x: lado * MARCO.lado, duration: 3 }, a - 1.6); else e.marco.x = lado * MARCO.lado;
    if (previa && a - +previa.dataset.a > 3.4) tl.to(e.marco, { x: 0, duration: 2.6 }, +previa.dataset.a - .4);
  });
  const cortes = [...Object.values(INICIO), 100]; let ultimo = "";
  const avance = () => { const t = e.t; for (let i = 0; i < marcas.length; i++) { const k = Math.min(1, Math.max(0, (t - cortes[i]) / (cortes[i + 1] - cortes[i]))).toFixed(3); if (marcas[i].k !== k) { marcas[i].k = k; marcas[i].style.setProperty("--k", k); } } const id = String(cortes.findIndex(c => c > t)); if (id !== ultimo) { ultimo = id; marcas.forEach((m, i) => { if (i === (id < 0 ? marcas.length : +id) - 1) m.setAttribute("aria-current", "step"); else m.removeAttribute("aria-current"); }); } };
  const st = ScrollTrigger.create({ trigger: escena, start: "top top", end: () => "+=" + Math.round(escena.clientHeight * (estrecho() ? LARGO.movil : LARGO.escritorio)), pin: true, anticipatePin: 1, scrub: SUAVE, animation: tl, refreshPriority: 10 });
  // los enlaces del menú no pasan la película entera a toda velocidad: se saltan el recorrido y solo se desliza el último tramo
  // al girar el móvil o cambiar el ancho se sigue en el mismo instante de la película
  let ancho = innerWidth, punto = null; const guarda = () => { punto = innerWidth !== ancho && scrollY > st.start && scrollY < st.end ? (scrollY - st.start) / (st.end - st.start) : null; ancho = innerWidth; }, vuelve = () => { if (punto === null) return; const y = st.start + punto * (st.end - st.start); punto = null; if (desliza) { lz.resize(); desliza(y, { immediate: true, force: true }); } else scrollTo({ top: y, behavior: "instant" }); };
  ScrollTrigger.addEventListener("refreshInit", guarda); ScrollTrigger.addEventListener("refresh", vuelve);
  const lz = window.v7lenis, desliza = lz?.scrollTo.bind(lz);
  if (lz) lz.scrollTo = (a, o = {}) => {
    const y = typeof a === "number" ? a : a?.getBoundingClientRect ? a.getBoundingClientRect().top + scrollY : null;
    if (y !== null && !o.immediate) { const x = scrollY, cruza = Math.min(Math.max(x, y), st.end) - Math.max(Math.min(x, y), st.start); if (cruza > innerHeight * 1.5 && (y > st.end || y < st.start)) { desliza(y > x ? Math.min(y, st.end + innerHeight * .45) : Math.max(y, st.start - innerHeight * .45), { immediate: true, force: true }); ScrollTrigger.update(); st.getTween()?.progress(1); } }
    return desliza(a, o);
  };
  const ve = y => desliza ? desliza(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: "smooth" });
  marcas.forEach(m => m.addEventListener("click", () => ve(st.start + (st.end - st.start) * m.dataset.ir / 100)));
  // la portada va primero: el recorrido (1,3 MB) se pide con la página cargada y tras el primer gesto del visitante; quien solo asoma no lo descarga
  const GESTOS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown", "scroll"], olvida = () => GESTOS.forEach(g => removeEventListener(g, gesto, true));
  function gesto() { olvida(); const v = () => window.requestIdleCallback ? requestIdleCallback(() => vivo && carga(), { timeout: 2000 }) : setTimeout(() => vivo && carga(), 400); if (document.readyState === "complete") v(); else addEventListener("load", v, { once: true }); }
  const pronto = () => scrollY > 40 ? gesto() : GESTOS.forEach(g => addEventListener(g, gesto, { capture: true, passive: true }));
  // cerca de la sección se carga; a la vista se dibuja
  const cerca = ScrollTrigger.create({ trigger: escena, start: "top bottom+=220%", endTrigger: st.pin.parentNode, end: "bottom top-=60%", refreshPriority: 9, onToggle: s => { if (s.isActive) pronto(); } });
  const vista = ScrollTrigger.create({ trigger: st.pin.parentNode, start: "top bottom", end: "bottom top", refreshPriority: 9, onToggle: s => { activa = s.isActive; antes = 0; if (activa) queueMicrotask(carga); } });

  async function carga() {
    if (cargando) return cargando; return cargando = (async () => {
      const T = await tres(); if (!vivo) return; const cal = { ...CALIDAD[nivel] };
      rend = new T.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }); rend.toneMapping = T.NoToneMapping; rend.outputColorSpace = T.LinearSRGBColorSpace; rend.debug.checkShaderErrors = !!forzada; rend.info.autoReset = false;
      lienzo.addEventListener("webglcontextlost", ev => { ev.preventDefault(); caida(); }, { once: true });
      mundo = await crea(T, rend, cal, undefined); if (!vivo) return; rev = revelado(T, rend, cal); talla(true);
      mundo.pon(e, 0); await rend.compileAsync(mundo.esc, mundo.cam).catch(() => {}); zona.classList.add("pc-lista"); antes = 0; if (api.lista) api.lista();
    })().catch(x => { console.warn("Recorrido 3D:", forzada ? x.stack : x.message); caida(); if (api.falla) api.falla(); });
  }
  function tres() { return new Promise((si, no) => { let n = 0; const m = () => window.__3d ? si(window.__3d) : ++n > 400 ? no(Error("three.js no ha cargado")) : setTimeout(m, 50); m(); }); }

  function talla(fuerza) { const w = escena.clientWidth, h = escena.clientHeight; if (!rend || !w || !h || (!fuerza && w === W && h === H)) return; W = w; H = h; const d = Math.min(devicePixelRatio, CALIDAD[nivel].dpr, Math.sqrt(3.4e6 / (w * h))) * dprK; rend.setPixelRatio(d); rend.setSize(w, h, false); rev.tam(Math.round(w * d), Math.round(h * d)); mundo.tam(w, h, d); }
  function etiquetas() { const t = e.t; for (const x of ets) { const k = Math.min(1, Math.max(0, Math.min((t - x.a) / .9, (x.b - t) / .9))); if (k <= 0) { if (x.on) { x.n.style.visibility = "hidden"; x.on = false; } continue; }
      if (!x.on) { x.w = x.n.lastElementChild.offsetWidth + 26; x.iz = x.l < 0; x.n.classList.toggle("izq", x.iz); }
      mundo.proyecta(x.p, x.o); x.on = true; let pie = W < H ? Math.min(1, Math.max(0, (.6 - x.o.y) / .05)) : 1;      // en vertical el texto va debajo: ahí no se ponen etiquetas
      const px = x.o.x * W, cabeD = px + x.w < W, cabeI = px - x.w > 0; if (x.solo) { if (x.iz ? !cabeI : !cabeD) pie = 0; } else if (x.iz ? !cabeI && cabeD : !cabeD && cabeI) { x.iz = !x.iz; x.n.classList.toggle("izq", x.iz); }      // si no cabe por ese lado, por el otro
      x.n.style.cssText = `visibility:visible;opacity:${(k * pie).toFixed(3)};transform:translate3d(${(x.o.x * W).toFixed(1)}px,${(x.o.y * H).toFixed(1)}px,0)`; } }
  function dibuja(dt) { rend.info.reset(); tl.camara(); avance(); mundo.pon(e, dt); mundo.refleja(e); rev.dibuja(mundo.esc, mundo.cam, e); etiquetas(); }

  // si el equipo no llega se baja la resolución, de un escalón en uno; manda la mediana, para que un tirón suelto no cuente
  let med = [], desde = 0; function mide(t, dt) { if (forzada || t - desde < 2.5) return; med.push(Math.min(dt, 1)); if (med.length < 20 && med.reduce((x, y) => x + y) < 2) return; const m = med.sort((x, y) => x - y)[med.length >> 1]; med = []; if (m > .026 && dprK > .5) { dprK = Math.max(.5, dprK * .82); talla(true); } else if (m > .11 && ++fallos > 3 && !forzada) caida(); }
  // ?fps en la dirección enseña las cifras reales de cada equipo
  let cifras, cn = 0, ct = 0; if (q.has("fps")) { cifras = document.createElement("output"); cifras.className = "pc-cifras"; escena.append(cifras); }
  function anota(t) { cn++; if (t - ct < .5) return; if (ct) cifras.textContent = `${Math.round(cn / (t - ct))} fps · ${lienzo.width}×${lienzo.height} · nivel ${nivel} · ${rend.info.render.calls} llamadas · ${Math.round(rend.info.render.triangles / 1000)} mil triángulos`; ct = t; cn = 0; }
  function tic(t) { if (!activa || !rev || document.hidden || raiz.classList.contains("desk-on")) { antes = 0; return; } const dt = antes ? Math.min(.1, t - antes) : 0; if (antes) mide(t, t - antes); else { desde = t; med = []; } antes = t; dibuja(dt); if (cifras) anota(t); }
  gsap.ticker.add(tic); const ro = new ResizeObserver(() => { if (rev) { talla(); } }); ro.observe(escena);

  /** sin gráfica o con ella caída: fuera el 3D y quedan las imágenes con sus textos, sin que la página salte bajo el visitante */
  function caida() {
    if (!vivo) return; const y = scrollY, dentro = y >= st.start - 4 && y <= st.end, tras = y > st.end, sig = zona.nextElementSibling, antesY = sig?.getBoundingClientRect().top, fase = fichas[Math.max(0, cortes.findIndex(c => c > e.t) - 1)] || fichas[8];
    api.fuera(); raiz.classList.remove("pc-3d"); zona.classList.remove("pc-lista"); imagenes(); ScrollTrigger.refresh(); const pon = v => window.v7lenis ? (window.v7lenis.resize(), window.v7lenis.scrollTo(v, { immediate: true, force: true })) : scrollTo({ top: v, behavior: "instant" });
    if (dentro) pon(fase.getBoundingClientRect().top + scrollY - 90); else if (tras && sig) pon(sig.getBoundingClientRect().top + scrollY - antesY);
  }
  const api = { e, tl, st, carga, get info() { return rend?.info; }, get nivel() { return nivel; }, get mundo() { return mundo; }, dibuja: () => dibuja(0), pon(t) { tl.time(t); }, fuera() { vivo = false; olvida(); gsap.ticker.remove(tic); ro.disconnect(); removeEventListener("resize", encuadre); if (lz) lz.scrollTo = desliza; ScrollTrigger.removeEventListener("refreshInit", guarda); ScrollTrigger.removeEventListener("refresh", vuelve); cerca.kill(); vista.kill(); st.kill(true); tl.kill(); if (fichas.length) gsap.set(fichas.flatMap(f => [...f.children]), { clearProps: "all" }); rev?.fuera(); mundo?.fuera(); rend?.dispose(); } };
  e.marco.y = 0; const encuadre = () => { e.marco.y = innerWidth / innerHeight < 1 ? MARCO.arriba : MARCO.cabecera; }; encuadre(); addEventListener("resize", encuadre);
  ScrollTrigger.sort(); ScrollTrigger.refresh(); avance(); return api;
}
