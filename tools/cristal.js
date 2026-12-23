// El cristal de las tarjetas. Cada tarjeta .cristal lleva dentro su propio lienzo, así que se mueve con ella y no hay que redibujar al hacer scroll.
// Solo se dibuja cuando algo cambia: el tamaño, el color de la tarjeta o el cursor encima. Los ajustes están en index.html (variables --cristal-*).
// Detrás va una luz ambiental por sección ([data-luz="4"] → vendor/3d/luz/4.webp), que se pinta una vez. Sin WebGL 2 queda la versión ligera, solo con CSS.
/* global CR_V */
const M = 64, raiz = document.documentElement, V = typeof CR_V === "undefined" ? "dev" : CR_V, foto = n => `/vendor/3d/luz/${n}.webp?v=${V}`;
const cumple = q => matchMedia(q).matches, calma = cumple("(prefers-reduced-motion:reduce)"), raton = cumple("(hover:hover) and (pointer:fine)");
const lee = n => parseFloat(getComputedStyle(raiz).getPropertyValue("--cristal-" + n));

// silueta según el objeto. Medidas en px desde el centro (w y h = mitad de la tarjeta): partes que se funden con ella y huecos que la atraviesan
const FORMAS = {
  lisa: () => ({}),
  acreditacion: (w, h) => ({ partes: [[0, -h, 48, 14]], huecos: [[0, -h - 1, 17, 4]] }),
};

const BASE = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D img; uniform vec2 res, tam, org; uniform float dpr, luz, alto;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float ruido(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
vec3 suave(vec2 uv){ vec2 t = vec2(textureSize(img, 0)), p = uv * t - .5, f = fract(p); p -= f; vec2 f2 = f * f, f3 = f2 * f, a = (1. - f) * (1. - f) * (1. - f) / 6., b = (4. - 6. * f2 + 3. * f3) / 6., c = (1. + 3. * f + 3. * f2 - 3. * f3) / 6., d = f3 / 6., s = a + b, q = c + d, x = p - .5 + b / s, y = p + 1.5 + d / q;
  return mix(mix(texture(img, y / t).rgb, texture(img, vec2(x.x, y.y) / t).rgb, s.x), mix(texture(img, vec2(y.x, x.y) / t).rgb, texture(img, x / t).rgb, s.x), s.y); }      // muestreo cúbico: la foto es muy pequeña y así no se le notan los píxeles
vec3 foto(vec2 p){ vec2 uv = p / tam; float r = tam.x / tam.y / 1.7778; if (r > 1.) uv.y = (uv.y - .5) / r + .5; else uv.x = (uv.x - .5) * r + .58; return min(lin(suave(uv)) * luz, vec3(1.)); }
float velo(vec2 p){ float b = min(alto, tam.y * .3); return smoothstep(0., b, p.y) * smoothstep(0., b, tam.y - p.y); }
vec2 punto(){ return vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / dpr; }`;
const F_LUZ = BASE + `
void main(){ vec2 p = punto(); float a = velo(p); o = vec4(max(pow(foto(p) + .004, vec3(1. / 2.2)) + ruido(gl_FragCoord.xy) / 255., 0.) * a, a); }`;
const F_CARTA = BASE + `
uniform vec4 C, S[2], O[2], P; uniform vec3 A; uniform float radio, lente, borde, tinte, brillo, tope, pasa;
float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r, m = max(q, 0.); return pow(pow(m.x, 2.6) + pow(m.y, 2.6), 1. / 2.6) + min(max(q.x, q.y), 0.) - r; }
float une(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float carta(vec2 p){ float d = caja(p - C.xy, C.zw, radio);
  for (int i = 0; i < 2; i++) if (S[i].z > 0.) d = une(d, caja(p - C.xy - S[i].xy, S[i].zw, min(12., min(S[i].z, S[i].w))), 26.);
  for (int i = 0; i < 2; i++) if (O[i].z > 0.) d = max(d, -caja(p - C.xy - O[i].xy, O[i].zw, min(O[i].z, O[i].w)));
  return d; }
vec3 detras(vec2 p){ p += org; return mix(vec3(.004), foto(p), velo(p)); }
void main(){
  vec2 p = punto(), q = p - C.xy; float d = carta(p), fin = 1. - smoothstep(0., 58., d); fin *= fin;      // todo lo de fuera muere antes del borde del lienzo
 
  float som = caja(q - vec2(0., 18.), C.zw, radio), s = .62 * exp(-max(som, 0.) / 26.) * fin;                                                       // sombra, y la luz que el cristal deja caer debajo
  vec3 cae = A * .05 * exp(-max(d, 0.) / 22.) * smoothstep(-.2, 1., q.y / C.w) * brillo; cae = pow(cae, vec3(1. / 2.2)) * .5 * fin; float sa = max(s, max(cae.r, max(cae.g, cae.b)));
  vec4 fuera = vec4(cae, sa); if (d > 1.) { o = fuera; return; }
  vec2 n = normalize(vec2(carta(p + vec2(1., 0.)) - carta(p - vec2(1., 0.)), carta(p + vec2(0., 1.)) - carta(p - vec2(0., 1.))) + 1e-5);
  float hondo = -d, x = clamp(hondo / borde, 0., 1.), canto = 1. - x, des = canto * canto * lente;
  vec3 g = vec3(detras(p - n * des * .9).r, detras(p - n * des).g, detras(p - n * des * 1.1).b);                                                       // el canto dobla lo que hay detrás y separa un poco los colores
  vec3 humo = mix(vec3(.0095, .0105, .0135), vec3(.017, .019, .024), clamp(.5 - q.y / C.w * .5, 0., 1.)), k = mix(g * 1.15, humo, tinte * mix(.55, 1., x));
  k += A * .030 * exp(-length((q - vec2(C.z, -C.w)) / vec2(230., 190.)) * 1.6) * brillo;
  float t = mix(.10 + .24 * brillo, tope, smoothstep(0., min(.8, 18. / borde), x)), lum = dot(k, vec3(.2126, .7152, .0722)); k *= t / (t + lum);      // tope de luz bajo el texto: el contraste no depende de lo que haya detrás
  vec2 L = normalize(vec2(-.5, -.86)); float al = max(dot(n, L), 0.), co = max(dot(n, -L), 0.), cur = P.z * exp(-dot(p - P.xy, p - P.xy) / 26000.), hilo = smoothstep(1.7, .5, abs(hondo - .9)), bisel = canto * canto * canto;
  k += vec3(.92, .96, 1.) * hilo * (.045 + .55 * pow(al, 2.) + .16 * pow(co, 3.) + .75 * cur) * brillo; k += (vec3(.8, .9, 1.) * .055 * al + A * .16 * cur + A * .05 * co) * bisel * brillo;
  vec2 u = vec2(dot(q, vec2(.86, .5)), dot(q, vec2(-.5, .86))); float R = length(C.zw), v = u.x + u.y * u.y * .0011, r = v - mix(-C.z * .7, dot(P.xy - C.xy, vec2(.86, .5)), P.z * .55), w = v - mix(-R, R * 1.3, pasa);      // reflejo curvo que acompaña al cursor, y otro que cruza al cambiar el contenido
  k += vec3(.75, .86, 1.) * (exp(-r * r / 5200.) * .0085 + exp(-(r - 74.) * (r - 74.) / 420.) * .0045 + (exp(-w * w / 3800.) * .012 + exp(-w * w / 3800.) * hilo * .5) * sin(pasa * 3.1416)) * min(brillo, .8);
  k = pow(max(k, 0.), vec3(1. / 2.2)) + ruido(gl_FragCoord.xy) / 255.; o = mix(fuera, vec4(k, 1.), smoothstep(.5, -.5, d * min(dpr, 1.5)));
}`;

let gl, cv, LUZ, CARTA; const fotos = new Map(), cartas = new Set(), luces = new Set(), aj = {}; let pide = 0, lento = false, mx = -9999, my = -9999, movido = false;
const pinta = document.createElement("canvas").getContext("2d"), color = s => { pinta.fillStyle = "#52a5ff"; pinta.fillStyle = s.trim(); const h = parseInt(pinta.fillStyle.slice(1), 16); return [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v / 255) ** 2.2); };

function programa(fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
  gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "cristal");
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); } return { p, u };
}
function prepara() {
  cv = document.createElement("canvas"); gl = cv.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false }); if (!gl) return false;
  LUZ = programa(F_LUZ); CARTA = programa(F_CARTA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  cv.addEventListener("webglcontextlost", e => e.preventDefault()); cv.addEventListener("webglcontextrestored", () => { fotos.clear(); try { if (prepara()) for (const c of [...luces, ...cartas]) dibuja(c); } catch (e) { /* las tarjetas conservan su último dibujo */ } });
  return true;
}
const textura = n => fotos.get(n) || fotos.set(n, new Promise((ok, mal) => { const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); ok(t); }; im.onerror = mal; im.src = foto(n); })).get(n);

// dibuja en el lienzo común y copia el resultado al de la tarjeta (o al de la luz)
function vuelca(d, w, h, dpr, prog, pon) {
  const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
  gl.viewport(0, 0, W, H); gl.scissor(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog.p);
  const u = prog.u; gl.uniform2f(u.res, W, H); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.luz, aj.luz); gl.uniform1f(u.alto, 170); pon(u); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (d.width !== W || d.height !== H) { d.width = W; d.height = H; } else d.getContext("2d").clearRect(0, 0, W, H);
  d.getContext("2d").drawImage(cv, 0, cv.height - H, W, H, 0, 0, W, H);
}
function dibuja(c) {
  if (!c.tex || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, c.tex);
  if (c.esLuz) { const w = c.cv.clientWidth, h = c.cv.clientHeight; if (w && h) vuelca(c.cv, w, h, 1, LUZ, u => gl.uniform2f(u.tam, w, h)); return; }
  const w = c.el.offsetWidth, h = c.el.offsetHeight; if (!w || !h) return;
  const a = c.cv.getBoundingClientRect(), l = c.luz.cv.getBoundingClientRect(), F = (FORMAS[c.el.dataset.forma] || FORMAS.lisa)(w / 2, h / 2), junta = v => { const r = new Float32Array(8); (v || []).forEach((b, i) => r.set(b, i * 4)); return r; };
  vuelca(c.cv, w + 2 * M, h + 2 * M, Math.min(devicePixelRatio || 1, 2), CARTA, u => { gl.uniform2f(u.tam, l.width, l.height); gl.uniform2f(u.org, a.left - l.left, a.top - l.top); gl.uniform4f(u.C, M + w / 2, M + h / 2, w / 2, h / 2); gl.uniform4fv(u.S, junta(F.partes)); gl.uniform4fv(u.O, junta(F.huecos));
    gl.uniform3fv(u.A, c.col); gl.uniform4f(u.P, c.x + M, c.y + M, c.k, 0); gl.uniform1f(u.pasa, c.pasa); for (const n of ["radio", "lente", "borde", "tinte", "brillo", "tope"]) gl.uniform1f(u[n], aj[n]); });
}

const cae = () => { if (!pide) pide = requestAnimationFrame(paso); };
function paso(ts) {
  pide = 0; let sigue = false; const quieto = calma || lento;
  for (const c of cartas) { if (!c.vis) continue; let toca = c.toca; c.toca = false;
    if (movido && !lento) { const r = c.el.getBoundingClientRect(), dentro = mx > r.left - 60 && mx < r.right + 60 && my > r.top - 60 && my < r.bottom + 60; c.kt = dentro ? 1 : 0; if (dentro) { c.xt = mx - r.left; c.yt = my - r.top; if (c.k < .02) { c.x = c.xt; c.y = c.yt; } } }
    for (const [a, b, v, min] of [["x", "xt", .2, .3], ["y", "yt", .2, .3], ["k", "kt", .12, .004]]) { const q = c[b] - c[a]; if (!q) continue; toca = true; if (Math.abs(q) > min && !quieto) { c[a] += q * v; sigue = true; } else c[a] = c[b]; }
    for (let i = 0; i < 3; i++) { const q = c.colT[i] - c.col[i]; if (!q) continue; toca = true; if (Math.abs(q) > .004 && !quieto) { c.col[i] += q * .14; sigue = true; } else c.col[i] = c.colT[i]; }
    if (c.t0) { if (c.t0 < 0) c.t0 = ts; const f = Math.min(1, (ts - c.t0) / 900); c.pasa = f < 1 ? f * f * (3 - 2 * f) : 0; toca = true; if (f < 1) sigue = true; else c.t0 = 0; }
    if (toca) dibuja(c); }
  movido = false; if (sigue) cae();
}

function monta() {
  for (const z of document.querySelectorAll("[data-luz]")) { if (z.__luz) continue; const n = document.createElement(gl ? "canvas" : "div"); n.className = "luz"; n.setAttribute("aria-hidden", "true"); if (!gl) n.style.backgroundImage = `url("${foto(z.dataset.luz)}")`; z.prepend(n);
    const l = z.__luz = { cv: n, esLuz: true, n: z.dataset.luz }; if (!gl) continue; luces.add(l); const pon = () => textura(l.n).then(t => { l.tex = t; dibuja(l); }).catch(() => {}); new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { io.disconnect(); pon(); new ResizeObserver(() => dibuja(l)).observe(n); } }, { rootMargin: "600px 0px" }).observe(z); }
  for (const el of document.querySelectorAll(".cristal")) { if (el.__cristal || !gl) continue; const z = el.closest("[data-luz]"); if (!z) continue; const n = document.createElement("canvas"); n.className = "cristal-l"; n.setAttribute("aria-hidden", "true");
    const mira = () => color(getComputedStyle(el).getPropertyValue("--c")), col = mira(), c = el.__cristal = { el, cv: n, luz: z.__luz, col, colT: [...col], x: 0, y: 0, xt: 0, yt: 0, k: 0, kt: 0, pasa: 0, t0: 0, vis: false, toca: false };
    new IntersectionObserver(e => { c.vis = e[e.length - 1].isIntersecting; if (!c.vis) { c.kt = c.k = 0; return; }
      if (c.tex) { c.toca = true; cae(); return; } textura(z.dataset.luz).then(t => { c.tex = t; cartas.add(c); el.prepend(n); const a = performance.now(); dibuja(c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); dibuja(c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); if (performance.now() - a > 60) lento = true;      // sin aceleración gráfica: el cristal se queda quieto
        el.classList.add("cr"); new ResizeObserver(() => dibuja(c)).observe(el); new MutationObserver(() => { c.colT = mira(); cae(); }).observe(el, { attributes: true, attributeFilter: ["style"] }); }).catch(() => {}); }, { rootMargin: "300px 0px" }).observe(el); }
}

try { if (cumple("(prefers-reduced-transparency:reduce)") || cumple("(forced-colors:active)") || !prepara()) gl = null; } catch (e) { console.warn("[cristal]", e.message); gl = null; }
for (const n of ["radio", "lente", "borde", "tinte", "brillo", "tope", "luz"]) aj[n] = lee(n);
monta();
if (raton) { addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; movido = true;
    if (gl) return cae(); const c = e.target.closest && e.target.closest(".cristal"); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty("--gx", mx - r.left + "px"); c.style.setProperty("--gy", my - r.top + "px"); } }, { passive: true });
  raiz.addEventListener("pointerleave", () => { mx = my = -9999; movido = true; if (gl) cae(); }); }
if (gl) addEventListener("resize", () => { for (const c of cartas) { c.toca = true; } cae(); });
window.cristal = { monta, pasa(el) { const c = el && el.__cristal; if (c && c.vis && c.tex && !calma && !lento) { c.t0 = -1; cae(); } }, get estado() { return { gl: !!gl, lento, cartas: cartas.size }; }, set lento(v) { lento = v; } };
