// El motor: dibuja la escena en un lienzo con WebGL 2. Le da igual vivir en un Web Worker o en la página.
import cfg from "./config.js";
import { camara, color, clamp, suave } from "./mates.js";
import { PROGRAMAS, TEXTOS } from "./sombreadores.js";
import { piezas } from "./piezas.js";
import * as M from "./maquina.js";

const POR = 7;                                                                          // números por copia
const V = cfg.velocidad, Q = cfg.calidad, I = cfg.intensidad;

/** `avisa(estado, datos)` cuenta lo que pasa: "listo", "sin" (no hay WebGL 2), "perdido", "vuelto" y "cifras". */
export function motor(lienzo, avisa, { cifras = false, fija = false } = {}) {
  let gl, prog, geo, ubo, tira, viva = true;
  const e = new Float32Array(16 + 4 * 15 + 5 * TEXTOS), VP = e.subarray(0, 16);            // el bloque «E» de los sombreadores
  const pts = new Float32Array(M.PUNTOS * 5), dob = new Float32Array(M.PUNTOS * 10), vis = new Float32Array(11);
  const lotes = { nucleo: lote(3), rodillo: lote(4), cabezal: lote(1), paquete: lote(3), lata: lote(M.LATAS), disco: lote(6), plano: lote(1) };
  function lote(n) { return { d: new Float32Array(n * POR), n: 0, b: null }; }
  const L = M.largo(V.vueltas);

  // lo que llega de fuera
  let ancho = 1, alto = 1, dpr = 1, movil = false, y = 0, fin = 1, ys = [0, 1, 2, 3, 4, 5, 6], zonas = [], mx = 0, my = 0, quieto = false, lento = false, hecha = false, oculto = true;
  // lo que se mueve
  let ye = 0, ve = 0, rx = 0, ry = 0, luz = 0, propio = 0, ocio = 0, sec = 0, primera = true, medida = false;
  let raf = 0, antes = 0, ultimo = 0, escala = 1, tope = 9, cambio = true, velos = false, n = 0, suma = 0, peor = 0, lentos = 0, dib = 0, ms = 0, tc = 0;

  // ---------------------------------------------------------------- montaje
  function monta() {
    const o = { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false };
    gl = lienzo.getContext("webgl2", { ...o, failIfMajorPerformanceCaveat: true });         // sin tarjeta gráfica de verdad (la dibujaría el procesador) no se anima: una imagen fija por sección
    if (!gl) { gl = lienzo.getContext("webgl2", o); if (!fija) lento = quieto = true; }
    if (!gl) return false;
    prog = {}; const pend = [];
    for (const [k, [v, f]] of Object.entries(PROGRAMAS)) {                                // primero se lanzan todos y luego se pregunta: así compilan a la vez
      const p = gl.createProgram(), a = gl.createShader(gl.VERTEX_SHADER), b = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(a, v); gl.shaderSource(b, f); gl.compileShader(a); gl.compileShader(b); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); prog[k] = p; pend.push([k, p, a, b]);
    }
    for (const [k, p, a, b] of pend) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`Fondo, sombreador «${k}»: ${gl.getShaderInfoLog(a) || ""}${gl.getShaderInfoLog(b) || ""}${gl.getProgramInfoLog(p) || ""}`);
      gl.uniformBlockBinding(p, gl.getUniformBlockIndex(p, "E"), 0); gl.deleteShader(a); gl.deleteShader(b);
    }
    ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, e.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
    geo = {};
    for (const [k, g] of Object.entries(piezas())) {
      const va = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), l = lotes[k]; l.b = gl.createBuffer(); gl.bindVertexArray(va);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW); at(0, 3, 28, 0); at(1, 3, 28, 12); at(2, 1, 28, 24);
      gl.bindBuffer(gl.ARRAY_BUFFER, l.b); gl.bufferData(gl.ARRAY_BUFFER, l.d.byteLength, gl.DYNAMIC_DRAW); at(3, 3, 28, 0, 1); at(4, 4, 28, 12, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW); geo[k] = { va, vb, ib, n: g.i.length };
    }
    const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dob.byteLength, gl.DYNAMIC_DRAW); at(0, 4, 20, 0); at(1, 1, 20, 16); tira = { va, vb };
    const b = parseInt(cfg.colores.base.slice(1), 16); gl.clearColor((b >> 16) / 255, (b >> 8 & 255) / 255, (b & 255) / 255, 1); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    color(e, 32, cfg.colores.grafito); color(e, 36, cfg.colores.crema); color(e, 40, cfg.colores.cinta); color(e, 44, cfg.colores.acento); color(e, 48, cfg.colores.base);
    return true;
  }
  function at(i, n, paso, des, cada = 0) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso, des); if (cada) gl.vertexAttribDivisor(i, cada); }

  // ---------------------------------------------------------------- un fotograma
  function pon(l, x, y, z, tumbado, a, r, w) { const d = l.d; let k = l.n++ * POR; d[k++] = x; d[k++] = y; d[k++] = z; d[k++] = tumbado; d[k++] = a; d[k++] = r; d[k] = w; }
  function dentro(x, y, z, r) {                                                          // ¿la esfera toca lo que ve la cámara?
    const m = VP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    for (let k = 0; k < 2; k++) { const c = m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12], a = Math.hypot(m[k], m[k + 4], m[k + 8]) + 1; if (Math.abs(c) > w + r * a) return false; }
    return w > -r;
  }
  function pinta(p, q) {
    const W = Math.max(2, Math.round(ancho * base() * escala)), H = Math.max(2, Math.round(alto * base() * escala)); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    M.vista(vis, movil ? M.VISTAS_MOVIL : M.VISTAS, p);
    const asp = ancho / alto, ab = asp < 1.5 && !movil ? 1.5 / asp : 1, px = rx * V.raton, py = ry * V.raton;      // en pantallas estrechas la cámara se aleja en vez de recortar
    const ex = vis[3] + (vis[0] - vis[3]) * ab + px, ey = vis[4] + (vis[1] - vis[4]) * ab - py, ez = vis[5] + (vis[2] - vis[5]) * ab;
    camara(VP, ex, ey, ez, vis[3] + px * .15, vis[4] - py * .15, vis[5], vis[6], vis[7] * Math.PI / 180, asp, vis[8], vis[9]);
    const rs = M.radio(1 - q), rt = M.radio(q), corre = L * q + propio, as = -M.angulo(L, rs) + propio / rs, a2 = M.angulo(L, rt) + propio / rt, al = vis[10] + (1 - luz) * 1.1 + rx * .12;
    e[16] = ex; e[17] = ey; e[18] = ez; e[19] = I.escena * suave(luz); e[20] = Math.cos(al) * .6; e[21] = Math.sin(al) * .6; e[22] = .8; e[23] = lento ? I.trasTexto : I.brillo;                      // sin gráfica, toda la escena va tan apagada como detrás de un texto: así no hay que redibujar al mover la página
    e[24] = ancho; e[25] = alto; e[26] = H / alto; e[27] = I.trasTexto; e[28] = I.borde; e[29] = corre; e[30] = rs; e[31] = rt;
    e[52] = as; e[53] = a2; e[54] = clamp(1.25 - Math.abs(p - 3) * 1.1) ; let t = 0;
    e[56] = Math.cos(as); e[57] = Math.sin(as); e[58] = Math.cos(a2); e[59] = Math.sin(a2);
    for (let i = 0; i < 7; i++) { const z = clamp(ys[i] / fin); e[60 + i] = i ? M.radio(1 - z) : -9; e[68 + i] = i ? M.radio(z) : -9; }
    e[75] = -L * clamp((ys[4] - alto * .75) / fin);                                      // el último bloque llega al cabezal cuando acaba la auditoría
    for (let i = 0; !lento && i < zonas.length && t < TEXTOS; i++) {                               // solo los textos que se ven ahora
      const z = zonas[i], cy = z.y - y; if (!z.p || cy + z.h < -I.borde || cy - z.h > alto + I.borde) continue;
      const k = 76 + t * 4; e[k] = z.x; e[k + 1] = cy; e[k + 2] = z.w; e[k + 3] = z.h; e[76 + TEXTOS * 4 + t++] = z.p;
    }
    e[55] = t;
    for (const k in lotes) lotes[k].n = 0;
    const maq = dentro(0, -1, 0, 13.5), pila = dentro(M.PILA[0], M.PILA[1] + 4.5, M.PILA[2], 7.5);
    if (maq) {
      pon(lotes.paquete, M.S[0], M.S[1], 0, 0, as, rs, 0); pon(lotes.paquete, M.T[0], M.T[1], 0, 0, a2, rt, 1);
      pon(lotes.nucleo, M.S[0], M.S[1], 0, 0, as, 0, 9); pon(lotes.nucleo, M.T[0], M.T[1], 0, 0, a2, 0, 9);
      for (let i = 0; i < 4; i++) pon(lotes.rodillo, M.RODILLOS[i][0], M.RODILLOS[i][1], 0, 0, (i === 1 || i === 2 ? -1 : 1) * corre / .8, 0, 0);
      pon(lotes.cabezal, M.CABEZAL[0], M.CABEZAL[1], 0, 0, 0, 0, 0);
      for (const z of [.62, -.62]) { pon(lotes.disco, M.S[0], M.S[1], 0, 0, as, 0, z); pon(lotes.disco, M.T[0], M.T[1], 0, 0, a2, 0, z); }
    }
    if (pila) {
      const g = clamp((p - 3.2) / .8), [x, yy, z] = M.PILA, ar = yy + M.LATAS * M.PISO - .02, ga = 1.2 + g * 1.6 + propio * .3;
      for (let i = M.LATAS; i-- > 0;) pon(lotes.lata, x + Math.sin(i * 2.3) * .16, yy + i * M.PISO, z + Math.cos(i * 3.1) * .12, 1, -.12 + Math.sin(i * 1.7) * .3 * (2 - g), 0, i);
      pon(lotes.paquete, x, ar, z, 1, ga, 4.1, 2); pon(lotes.nucleo, x, ar, z, 1, ga, 0, 9); pon(lotes.disco, x, ar, z, 1, ga, 0, .62); pon(lotes.disco, x, ar, z, 1, ga, 0, -.62);
    }
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, e); dib = 0;
    gl.disable(gl.BLEND); copia("disco", prog.chapa);                                  // de delante atrás: lo que ya está tapado no se vuelve a calcular
    if (maq) {
      M.cinta(pts, rs, rt); for (let i = 0; i < M.PUNTOS; i++) for (let k = 0; k < 5; k++) dob[i * 10 + k] = dob[i * 10 + 5 + k] = pts[i * 5 + k];
      gl.useProgram(prog.cinta); gl.bindVertexArray(tira.va); gl.bindBuffer(gl.ARRAY_BUFFER, tira.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dob); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, M.PUNTOS * 2, 2); dib++;
    }
    copia("nucleo", prog.pieza); copia("paquete", prog.paquete); copia("rodillo", prog.pieza); copia("cabezal", prog.pieza); copia("lata", prog.lata);
    gl.useProgram(prog.tablero); gl.bindVertexArray(geo.plano.va); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); dib++;      // el tablero, el último de lo opaco: solo se calcula donde se ve
    gl.enable(gl.BLEND); copia("disco", prog.bordes);
  }
  function copia(k, p) {
    const l = lotes[k], g = geo[k]; if (!l.n) return;
    gl.useProgram(p); gl.bindVertexArray(g.va); gl.bindBuffer(gl.ARRAY_BUFFER, l.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.d, 0, l.n * POR); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, l.n); dib++;
  }

  // ---------------------------------------------------------------- el bucle: solo gira mientras hay algo que mover
  function despierta() { ocio = 0; pide(); }
  function pide() { if (!raf && viva && gl && medida && !oculto) { antes = 0; n = suma = 0; raf = requestAnimationFrame(paso); } }
  function paso(t) {
    raf = 0; if (!viva || oculto || gl.isContextLost()) return;
    const real = antes ? (t - antes) / 1000 : 1 / 60, dt = Math.min(real, .05); antes = t;
    if (primera) { primera = false; ye = y; sec = cerca(); if (y > 40 || quieto) luz = quieto ? 1 : luz; }
    let sigue = false, p, q;
    if (quieto) {                                                                        // movimiento reducido: una imagen fija por sección, y un fundido entre ellas
      const s = cerca(); const f = Math.min(real, .2) * 4; luz = clamp(luz + (s === sec ? f : -f)); if (s !== sec && luz === 0) sec = s;
      p = sec; q = clamp(ys[sec] / fin); sigue = s !== sec || luz < 1; propio = rx = ry = 0;
      if (lento) { velos = false; if (!sigue && !cambio && hecha) return; hecha = !sigue; }
    } else {
      const k = V.inercia, d = ye - y, c = (ve + k * d) * dt, x = Math.exp(-k * dt); ve = (ve - k * c) * x; ye = y + (d + c) * x;      // muelle con amortiguación crítica: llega sin pasarse
      const va = Math.abs(ye - y) > .3 || Math.abs(ve) > 2; if (!va) { ye = y; ve = 0; }
      const m = 1 - Math.exp(-4 * dt); rx += (mx - rx) * m; ry += (my - ry) * m; const rat = Math.abs(mx - rx) + Math.abs(my - ry) > .004;
      ocio += Math.min(real, 1); const g = V.marcha * suave(clamp((V.reposo - ocio) / 3)); propio += g * dt; if (va) propio *= Math.exp(-1.5 * dt);
      luz = Math.min(1, luz + dt / V.entrada); p = M.tramo(ye, ys, alto); q = clamp(ye / fin); sigue = va || rat || g > .001 || luz < 1;
      if (!va && !rat && luz === 1 && t - ultimo < 1000 / Q.fpsReposo - 4 && sigue && !cambio && !velos) { raf = requestAnimationFrame(paso); return; }
      if (va || luz < 1) mide(real); else n = suma = peor = 0;
    }
    if (velos) { velos = false; for (let i = 0; i < zonas.length; i++) { const z = zonas[i]; if (z.p !== z.a) { z.p = z.a ? Math.min(1, z.p + dt * 2.5) : Math.max(0, z.p - dt * 2.5); velos = true; } } sigue ||= velos; }
    cambio = false; const t0 = performance.now(); pinta(p, q); ms += (performance.now() - t0 - ms) * .1;
    if (cifras) { tc = tc || t; if (t - tc > 400) { avisa("cifras", { fps: Math.round(1000 / Math.max(1, t - ultimo)), ms: +ms.toFixed(2), ancho: lienzo.width, alto: lienzo.height, escala: +escala.toFixed(2), dibujos: dib, quieto }); tc = t; } }
    ultimo = t; if (sigue) raf = requestAnimationFrame(paso); else if (cifras) avisa("cifras", { fps: 0, ancho: lienzo.width, alto: lienzo.height, escala: +escala.toFixed(2), dibujos: dib, quieto });
  }
  function vela(t) {                                                                     // textos nuevos: los que ya estaban siguen igual, los demás entran y salen con un fundido
    const antes = zonas; zonas = [];
    for (let i = 0; i < t.length; i += 4) {
      const [x, y, w, h] = t.subarray(i, i + 4), k = antes.findIndex((z) => z.a && Math.abs(z.x - x) + Math.abs(z.y - y) + Math.abs(z.w - w) + Math.abs(z.h - h) < 90);
      zonas.push({ x, y, w, h, p: k < 0 ? +!medida : antes[k].p, a: 1 }); if (k >= 0) antes.splice(k, 1);
    }
    for (const z of antes) if (z.p) { z.a = 0; zonas.push(z); }
    velos = true;
  }
  function cerca() { let i = 6; while (i > 0 && y < ys[i] - alto * .5) i--; return i; }
  function mide(d) {                                                                     // empieza en una resolución prudente: si va sobrado sube, si no llega baja, y si ni así, una imagen fija por sección
    if (fija || d > 2) return; suma += d; peor = Math.max(peor, d); if (++n < 45 && (n < 3 || suma < 2)) return;
    const fps = (n - 1) / (suma - peor), max = Math.min(tope, dpr / base()); n = suma = peor = 0;        // un tirón suelto (el peor fotograma) no cuenta
    if (fps < Q.fpsBajos) {
      tope = escala * .98;                                                               // aquí no llega: no se vuelve a intentar
      if (escala > Q.minima + .01) { escala = fps < 12 ? Q.minima : Math.max(Q.minima, escala * clamp(Math.sqrt(fps / Q.fpsBajos), .7, .9)); lentos = 0; } else if (fps >= 18) lentos = 0; else if (++lentos > 1) { lento = quieto = true; luz = 0; escala = 1; }
    } else if (fps > 56 && escala < max - .01) escala = Math.min(max, escala * 1.12);
  }
  function base() { return Math.min(dpr, 1); }

  // ---------------------------------------------------------------- arranque, pérdida del contexto y cierre
  const pierde = (ev) => { ev.preventDefault(); cancelAnimationFrame(raf); raf = 0; avisa("perdido"); }, vuelve = () => { if (viva && monta()) { cambio = true; avisa("vuelto"); despierta(); } };
  lienzo.addEventListener("webglcontextlost", pierde); lienzo.addEventListener("webglcontextrestored", vuelve);
  if (!monta()) { avisa("sin"); viva = false; } else avisa("listo");

  return {
    mide(o) { ancho = o.ancho; alto = o.alto; dpr = o.dpr; movil = o.movil; fin = Math.max(1, o.fin); ys = o.ys; vela(o.textos); medida = cambio = true; pide(); },
    scroll(v) { y = v; despierta(); },
    raton(a, b) { mx = a; my = b; despierta(); },
    oculta(v) { oculto = v; if (v) { cancelAnimationFrame(raf); raf = 0; } else { cambio = true; despierta(); } },
    calma(v) { quieto = v || lento; cambio = true; despierta(); },
    cierra() {
      viva = false; cancelAnimationFrame(raf); raf = 0; lienzo.removeEventListener("webglcontextlost", pierde); lienzo.removeEventListener("webglcontextrestored", vuelve); if (!gl) return;
      for (const k in prog) gl.deleteProgram(prog[k]); for (const k in geo) { gl.deleteVertexArray(geo[k].va); gl.deleteBuffer(geo[k].vb); gl.deleteBuffer(geo[k].ib); gl.deleteBuffer(lotes[k].b); }
      gl.deleteVertexArray(tira.va); gl.deleteBuffer(tira.vb); gl.deleteBuffer(ubo); gl.getExtension("WEBGL_lose_context")?.loseContext(); gl = null;
    },
  };
}
