// La página 404: un ordenador compacto busca la página pedida, no puede leer su disco y pide otro. Se compila con tools/build_404.py → vendor/404.js.
// La luz viene ya calculada de Blender (tools/blender/e404.py) en dos capas: la habitación y la pantalla, que aquí se tiñe con lo que se ve en ella.
// Solo se dibuja cuando algo cambia. Sin WebGL 2, sin tarjeta gráfica o con menos movimiento, la página funciona igual con enlaces normales.
/* global E404_V, gsap */
const V = typeof E404_V === "undefined" ? "dev" : E404_V, url = f => `/vendor/3d/404/${f}?v=${V}`, PI = Math.PI, cumple = q => matchMedia(q).matches;
const calma = cumple("(prefers-reduced-motion:reduce)"), raton = cumple("(hover:hover) and (pointer:fine)"), $ = q => document.querySelector(q), raiz = document.documentElement;

// --- medidas de la escena (las mismas que en e404.py) ---
const PANT = [0, 2.2, 1.78, 1.335], RANURA = [.42, 1.02], SITIOS = [0, 1, 2, 3, 4].map(k => [-2.1 + 1.05 * k, .085, 2.32]), INCL = -.33, CAM = { pos: [-3.1, 5.0, 14.6], mira: [.05, 1.52, .3] };
const TINTES = ["#DCD3BD", "#7FB0E0", "#3B4048", "#2F5F96", "#E39A34", "#1C1E22"], PANTALLA = [.74, .88, 1.];
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), mez = (a, b, t) => a + (b - a) * t, mez3 = (a, b, t) => a.map((x, i) => mez(x, b[i], t));

const FONDO = [.0052, .0061, .0078].map(x => ((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14)) ** (1 / 2.2));
// --- cuentas ---
const mat = (x, y, z, rx = 0, ry = 0, rz = 0) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz); return [c * e + d * b * f, a * f, -d * e + c * b * f, 0, -c * f + d * b * e, a * e, d * f + c * b * e, 0, d * a, -b, c * a, 0, x, y, z, 1]; };
const resta = (a, b) => a.map((x, i) => x - b[i]), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
// cámara de agujero: f = focal en px, (cx, cy) = dónde cae el centro en la página
function ojo({ pos, mira, f, cx, cy }, w, h) {
  const z = uni(resta(pos, mira)), x = uni(cruz([0, 1, 0], z)), y = cruz(z, x), n = .4, l = 60, A = 2 * f / w, B = 2 * f / h, ox = 1 - 2 * cx / w, oy = 2 * cy / h - 1, c = (l + n) / (n - l), d = 2 * l * n / (n - l), t = [x, y, z].map(q => -punto(q, pos));
  const m = []; for (let i = 0; i < 3; i++) m.push(A * x[i] + ox * z[i], B * y[i] + oy * z[i], c * z[i], -z[i]); m.push(A * t[0] + ox * t[2], B * t[1] + oy * t[2], c * t[2] + d, -t[2]);
  return { m, pos, a: p => { const q = resta(p, pos), k = -punto(q, z); return [cx + punto(q, x) * f / k, cy - punto(q, y) * f / k, k]; }, rayo: (px, py) => uni([0, 1, 2].map(i => x[i] * (px - cx) / f + y[i] * (cy - py) / f - z[i])), z };
}

// --- la pantalla: un lienzo de 512 × 384 que se vuelve a pintar solo cuando cambia ---
const TINTA = "#0A0D12", PAPEL = "#DFE9F5", cp = document.createElement("canvas"); cp.width = 512; cp.height = 384; const c = cp.getContext("2d"), MONO = '"Martian Mono",ui-monospace,monospace', SANS = "Geist,system-ui,sans-serif";
const CUATRO = ["....##.", "...###.", "..####.", ".##.##.", "##..##.", "#######", "#######", "....##.", "....##.", "....##."], PREG = [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."];
const pixeles = (d, x, y, k, col) => { c.fillStyle = col; d.forEach((l, j) => [...l].forEach((q, i) => q === "#" && c.fillRect(x + i * k, y + j * k, k, k))); };
const trama = (() => { const t = document.createElement("canvas"); t.width = t.height = 4; const q = t.getContext("2d"); q.fillStyle = "#8EA0B5"; q.fillRect(0, 0, 4, 4); q.fillStyle = "#6D7F95"; q.fillRect(0, 0, 2, 2); q.fillRect(2, 2, 2, 2); return c.createPattern(t, "repeat"); })();
function disquete(x, y, k, dentro) {                                                     // 18 × 18 celdas
  c.fillStyle = TINTA; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16 * k, y); c.lineTo(x + 18 * k, y + 2 * k); c.lineTo(x + 18 * k, y + 18 * k); c.lineTo(x, y + 18 * k); c.fill();
  c.fillStyle = PAPEL; c.fillRect(x + k, y + k, 15 * k, 16 * k); c.fillRect(x + 16 * k, y + 2 * k, k, 15 * k); c.fillStyle = TINTA; c.fillRect(x + 4 * k, y, 10 * k, 6 * k); c.fillStyle = PAPEL; c.fillRect(x + 5 * k, y + k, 8 * k, 4 * k); c.fillStyle = TINTA; c.fillRect(x + 10 * k, y + 2 * k, 2 * k, 2 * k);
  c.fillRect(x + 3 * k, y + 8 * k, 12 * k, 10 * k); c.fillStyle = "#fff"; c.fillRect(x + 4 * k, y + 9 * k, 10 * k, 8 * k); dentro(x + 9 * k, y + 13 * k);
}
const barra = t => { c.fillStyle = PAPEL; c.fillRect(0, 0, 512, 30); c.fillStyle = TINTA; c.fillRect(0, 30, 512, 2); c.font = `600 16px ${SANS}`; c.textBaseline = "middle"; c.textAlign = "left"; c.fillRect(18, 9, 12, 12); t.menu.reduce((x, q) => { c.fillText(q, x, 16); return x + c.measureText(q).width + 22; }, 48); c.textAlign = "right"; const d = new Date(); c.fillText(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), 494, 16); };
const rotulo = (s, y, tam = 19) => { c.font = `600 ${tam}px ${SANS}`; const w = Math.min(470, c.measureText(s).width + 40); c.fillStyle = TINTA; c.fillRect(256 - w / 2 + 4, y - 18 + 4, w, 38); c.fillStyle = PAPEL; c.fillRect(256 - w / 2, y - 18, w, 38); c.strokeStyle = TINTA; c.lineWidth = 2; c.strokeRect(256 - w / 2 + 1, y - 17, w - 2, 36); c.fillStyle = TINTA; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 256, y + 2, w - 24); };
const PINTA = {
  nada() { c.fillStyle = "#020304"; c.fillRect(0, 0, 512, 384); return .0; },
  traza(e, t) {
    c.fillStyle = "#05080C"; c.fillRect(0, 0, 512, 384); c.textAlign = "left"; c.textBaseline = "alphabetic"; let y = 46, n = e.letras;
    for (const [s, col, der] of e.lineas) { if (n <= 0) break; c.font = `500 17px ${MONO}`; c.fillStyle = col; c.fillText(s.slice(0, n), 26, y); if (der && n > s.length) { c.textAlign = "right"; c.fillText(der, 488, y); c.textAlign = "left"; } n -= s.length + 6; if (n <= 0 || e.lineas.at(-1)[0] === s) { c.fillRect(26 + c.measureText(s.slice(0, Math.max(0, n + s.length + 6))).width + 4, y - 14, 9, 17); } y += 38; }
    return .07;
  },
  pide(e, t) {
    c.fillStyle = trama; c.fillRect(0, 0, 512, 384); barra(t); const y = 92, k = 13;
    for (const x of [44, 512 - 44 - 7 * k]) { pixeles(CUATRO, x + 5, y + 21, k, "rgba(10,13,18,.35)"); pixeles(CUATRO, x, y + 16, k, TINTA); }
    disquete(256 - 9 * 9 + 4, y + 2, 9, (a, b) => e.parpa && pixeles(PREG, a - 15, b - 21, 6, TINTA)); rotulo(e.pista || t.pide, 326); return .5;
  },
  lee(e, t) { c.fillStyle = trama; c.fillRect(0, 0, 512, 384); barra(t); disquete(256 - 81, 94, 9, (a, b) => { for (let i = 0; i < 3; i++) { c.fillStyle = i <= e.paso ? TINTA : "#A9B4C2"; c.fillRect(a - 24 + i * 18, b - 6, 12, 12); } }); rotulo(t.lee, 326); return .5; },
  feliz(e, t) {                                                                           // el ordenador contento
    c.fillStyle = PAPEL; c.fillRect(0, 0, 512, 384); const x = 256, y = 60; c.fillStyle = TINTA; c.fillRect(x - 78, y, 156, 178); c.fillRect(x - 66, y + 178, 132, 18); c.fillStyle = PAPEL; c.fillRect(x - 70, y + 8, 140, 162); c.fillStyle = TINTA; c.fillRect(x - 54, y + 24, 108, 92); c.fillStyle = "#fff"; c.fillRect(x - 46, y + 32, 92, 76);
    c.fillStyle = TINTA; c.fillRect(x - 26, y + 48, 8, 16); c.fillRect(x + 18, y + 48, 8, 16); c.fillRect(x - 2, y + 48, 8, 26); c.fillRect(x - 10, y + 70, 12, 8); c.fillRect(x - 22, y + 84, 8, 8); c.fillRect(x - 14, y + 90, 28, 8); c.fillRect(x + 14, y + 84, 8, 8); c.fillRect(x + 4, y + 138, 46, 8);
    c.textAlign = "center"; c.font = `600 24px ${SANS}`; c.fillText(e.titulo, 256, 296, 460); c.lineWidth = 2; c.strokeStyle = TINTA; c.strokeRect(137, 318, 238, 16); c.fillRect(141, 322, 230 * e.carga, 8); return .74;
  }
};

const VERT = `#version 300 es
in vec3 p; in vec2 u; uniform mat4 C, M; out vec2 v; out vec3 l; void main(){ v = u; l = p; gl_Position = C * M * vec4(p, 1.); }`;
const CAB = `#version 300 es
precision highp float; in vec2 v; in vec3 l; out vec4 o; vec3 tono(vec3 x){ return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
float ruido(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }`;
const F_LUZ = CAB + `
uniform sampler2D hab, pan, eti; uniform vec2 esc, luz; uniform vec3 colp, tinte; uniform vec4 E; uniform float borde;
void main(){ vec3 a = texture(hab, v).rgb, b = texture(pan, v).rgb, k = a * a * esc.x * luz.x + b * b * esc.y * luz.y * colp;
  if (E.w > 0.) { vec2 q = vec2((l.x + .38) / .76, (.56 - l.y) / .5); k *= pow(texture(eti, vec2(mix(E.x, E.y, q.x), mix(E.z, E.w, q.y))).rgb, vec3(2.2)) * 1.18; } else k *= tinte;
  if (borde > 0.) k = mix(k, vec3(.0052, .0061, .0078), max(smoothstep(4.2, 7.3, l.y), max(smoothstep(3.4, 6.1, l.z), smoothstep(6., 8.4, abs(l.x)))));      // la mesa y la pared se pierden en la penumbra antes de acabarse
  o = vec4(tono(k) + ruido(gl_FragCoord.xy) / 255., 1.); }`;
// la pantalla: píxeles nítidos, líneas de barrido que desaparecen si no caben, esquinas oscuras y el reflejo de la habitación en el cristal
const F_PANT = CAB + `
uniform sampler2D cont, refl; uniform vec4 R; uniform float enc, brillo, luz, esc;
vec3 lee(vec2 q){ vec2 t = vec2(512., 384.), p = q * t, w = fwidth(p) * .7 + 1e-4, i = floor(p - .5) + .5, f = clamp((p - i - .5) / w + .5, 0., 1.); return pow(texture(cont, (i + f) / t).rgb, vec3(2.2)); }
void main(){ vec2 q = vec2((l.x - R.x) / R.z + .5, .5 - (l.y - R.y) / R.w), s = q; s.y = (q.y - .5) / max(enc, .004) + .5; vec3 k = vec3(0.); float w = fwidth(q.y) * 384.;
  if (s.y > 0. && s.y < 1. && q.x > 0. && q.x < 1.) { k = lee(s); k = mix(k, pow(textureLod(cont, s, 2.5).rgb, vec3(2.2)), .14) + pow(textureLod(cont, s, 4.).rgb, vec3(2.2)) * .05;      // halo del fósforo
    k *= 1. - .16 * (1. - smoothstep(.25, .6, w)) * (.5 + .5 * cos(s.y * 384. * 6.28318)); k += vec3(.5, .7, 1.) * (1. - enc) * 1.5; }
  vec2 d = abs(q - .5) * 2.; k *= mix(1., .62, pow(max(d.x, d.y), 4.)) * smoothstep(0., .02, 1. - pow(pow(d.x, 14.) + pow(d.y, 14.), 1. / 14.)); vec3 r = texture(refl, v).rgb;
  o = vec4(tono(k * brillo + r * r * esc * luz) + ruido(gl_FragCoord.xy) / 255., 1.); }`;
const F_MANCHA = CAB + `
uniform vec4 color; uniform float duro; void main(){ vec2 q = v * 2. - 1.; float d = mix(length(q), length(max(abs(q) - .45, 0.)) / .55, duro), a = pow(clamp(1. - d, 0., 1.), 1.7) * color.a;
  if (duro > 1.5) { float y = 1. - v.y, w = mix(.04, .2, y), x = v.x - y * .1; a = smoothstep(.02, .02 + w, x) * smoothstep(.98, .98 - w, x + y * .06) * pow(v.y, 1.5) * smoothstep(0., .06, y) * color.a; }      // la sombra que echa sobre el frente el disco que asoma: nace pegada a él y se abre hacia abajo
  o = vec4(color.rgb * a, a * step(color.r, .01)); }`;
// último paso: la escena y, encima, la tarjeta de cristal con forma de disquete, que dobla lo que tiene detrás
const F_FIN = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D img; uniform vec2 res; uniform vec4 G, P; uniform float dpr, radio, fundido, sombra;
float ruido(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r, m = max(q, 0.); return pow(pow(m.x, 2.6) + pow(m.y, 2.6), 1. / 2.6) + min(max(q.x, q.y), 0.) - r; }
float carta(vec2 p){ p -= G.xy; float d = caja(p, G.zw, radio), c = dot(p - vec2(G.z - 40., -G.w), vec2(.7071, -.7071)), h = max(8. - abs(d - c), 0.) / 8.; d = max(d, c) + h * h * 2.; vec2 q = vec2(abs(p.x) - G.z + 25., p.y - G.w + 23.); return max(d, -caja(q, vec2(7.), 2.5)); }
vec3 foto(vec2 p, float n){ return lin(textureLod(img, vec2(p.x, res.y / dpr - p.y) / res * dpr, n).rgb); }
vec3 suave(vec2 p){ float n = 4.2 + log2(dpr); vec2 e = vec2(14., 0.); return (foto(p, n) * 2. + foto(p + e, n) + foto(p - e, n) + foto(p + e.yx, n) + foto(p - e.yx, n)) / 6.; }
void main(){ vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / dpr; vec3 k = foto(p, 0.), k0 = k; float d = carta(p);
  if (G.z > 0. && d < 90.) { vec2 q = p - G.xy; float s = sombra * exp(-max(caja(q - vec2(0., 22.), G.zw, radio), 0.) / 30.) * (1. - smoothstep(40., 90., d)); vec3 fuera = k * (1. - s);
    if (d < 1.) { vec2 n = normalize(vec2(carta(p + vec2(1., 0.)) - carta(p - vec2(1., 0.)), carta(p + vec2(0., 1.)) - carta(p - vec2(0., 1.))) + 1e-5); float x = clamp(-d / 26., 0., 1.), canto = 1. - x, des = canto * canto * 40., sube = q.y / G.w;
      vec3 g = vec3(foto(p - n * des * .9, 1.).r, foto(p - n * des, 1.).g, foto(p - n * des * 1.1, 1.).b); g = mix(suave(p), g, canto * canto); vec3 humo = mix(vec3(.0095, .0105, .0135), vec3(.017, .019, .024), clamp(.5 - sube * .5, 0., 1.)); k = mix(g * 1.1, humo, .62 * mix(.5, 1., x));
      float t = mix(.34, .0205, smoothstep(0., .7, x)), lum = dot(k, vec3(.2126, .7152, .0722)); k *= t / (t + lum);
      vec2 L = normalize(vec2(-.5, -.86)); float al = max(dot(n, L), 0.), co = max(dot(n, -L), 0.), cur = P.z * exp(-dot(p - P.xy, p - P.xy) / 26000.), hilo = smoothstep(1.7, .5, abs(-d - .9)); k += vec3(.92, .96, 1.) * hilo * (.05 + .5 * al * al + .18 * pow(co, 3.) + .75 * cur) + vec3(.8, .9, 1.) * .05 * al * canto * canto * canto;
      vec2 u = vec2(dot(q, vec2(.86, .5)), dot(q, vec2(-.5, .86))); float r = u.x + u.y * u.y * .0011 - mix(-G.z * .5, dot(P.xy - G.xy, vec2(.86, .5)), P.z * .55); k += vec3(.75, .86, 1.) * (exp(-r * r / 5200.) * .0085 + exp(-(r - 74.) * (r - 74.) / 420.) * .0045); }
    k = mix(k0, mix(fuera, k, smoothstep(.5, -.5, d * min(dpr, 1.5))), P.w); }
  o = vec4(pow(max(k * fundido, 0.), vec3(1. / 2.2)) + ruido(gl_FragCoord.xy) / 255., 1.); }`;

export async function arranca({ lienzo, tarjeta, textos, discos: LISTA, ruta, lineas, elegido, llega, roto }) {
  const gl = lienzo.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) throw Error("sin WebGL 2");
  if (!/[?&]3d=1/.test(location.search)) { const x = gl.getExtension("WEBGL_debug_renderer_info"), n = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ""); if (/swiftshader|llvmpipe|software|basic render/i.test(n)) { gl.getExtension("WEBGL_lose_context")?.loseContext(); throw Error("sin tarjeta gráfica"); } }
  const guion = calma || window.gsap ? null : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/vendor/gsap.min.js"; s.onload = ok; s.onerror = no; document.head.append(s); });      // solo se descarga si va a hacer falta
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

  // --- programas, geometría y texturas (se piden a la vez) ---
  const programa = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }); gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "u"); gl.linkProgram(p); return p; };
  const VF = `#version 300 es\nin vec3 p; out vec2 v; void main(){ v = p.xy; gl_Position = vec4(p.xy * 2. - 1., 0., 1.); }`, PR = { luz: programa(VERT, F_LUZ), pant: programa(VERT, F_PANT), mancha: programa(VERT, F_MANCHA), fin: programa(VF, F_FIN) };
  const espera = ms => new Promise(r => setTimeout(r, ms)), par = gl.getExtension("KHR_parallel_shader_compile"); if (par) for (const p of Object.values(PR)) while (!gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await espera(16);
  const U = {}; for (const [n, p] of Object.entries(PR)) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(n + ": " + (gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join())); U[n] = {}; for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const q = gl.getActiveUniform(p, i).name; U[n][q] = gl.getUniformLocation(p, q); } }
  const textura = (im, mip = true, nitida = false) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return t; };
  const baja = async f => textura(await createImageBitmap(await (await fetch(url(f + ".webp"))).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }));
  const CAPAS = ["mesa_hab", "mesa_pan", "maq_hab", "maq_pan", "disco_hab", "disco_pan", "vidrio_hab"], chico = innerWidth < 700 && (devicePixelRatio || 1) < 3 ? "-m" : "";
  const [bin, esc, ...tx] = await Promise.all([fetch(url("escena.bin")).then(async r => { if (!r.ok) throw Error("escena " + r.status); return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); }), fetch(url("luz.json")).then(r => r.json()), ...CAPAS.map(n => baja(n + (/maq_hab|mesa_hab/.test(n) ? chico : ""))), Promise.all(["600 40px Geist", '500 17px "Martian Mono"'].map(f => document.fonts.load(f))).catch(() => 0), guion]);
  const TX = Object.fromEntries(CAPAS.map((n, i) => [n, tx[i]])), PZ = {}; { const hl = bin[0] | bin[1] << 8 | bin[2] << 16; let o = 4 + hl;
    const u16 = (n, k) => { const a = new Uint16Array(n * k), s = n * k; for (let q = 0; q < k; q++) for (let i = 0, x = 0; i < n; i++) { x = x + bin[o + q * n + i] + (bin[o + s + q * n + i] << 8) & 65535; a[i * k + q] = x; } o += 2 * s; return a; };
    for (const h of JSON.parse(new TextDecoder().decode(bin.subarray(4, o)))) { const P = u16(h.v, 3), W = u16(h.v, 2), pos = new Float32Array(h.v * 3), I = new (h.v > 65535 ? Uint32Array : Uint16Array)(h.i); for (let i = 0; i < h.v * 3; i++) pos[i] = P[i] / 65535 * h.s + h.o[i % 3]; for (let i = 0, x = 0, m = h.i; i < m; i++) { const z = bin[o + i] | bin[o + m + i] << 8 | bin[o + 2 * m + i] << 16; x += z & 1 ? -(z + 1 >> 1) : z >> 1; I[i] = x; } o += 3 * h.i; PZ[h.n] = malla(pos, W, I); } }
  function malla(pos, uv, I) { const a = gl.createVertexArray(); gl.bindVertexArray(a); [[pos, 3, gl.FLOAT, false], [uv, 2, gl.UNSIGNED_SHORT, true]].forEach(([d, n, t, s], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, s, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); return { a, n: I.length, t: I.BYTES_PER_ELEMENT > 2 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; }
  const cuadro1 = malla(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), new Uint16Array([0, 0, 65535, 0, 65535, 65535, 0, 65535]), new Uint16Array([0, 1, 2, 0, 2, 3]));

  // --- etiquetas de los discos: las seis en una textura de 2 × 3 ---
  const ce = document.createElement("canvas"), e = ce.getContext("2d"), EW = 512, EH = 336; ce.width = EW * 2; ce.height = EH * 3; let etiquetas;
  const rotula = () => { const L = [...LISTA, { perdido: 1 }]; L.forEach((d, i) => { e.save(); e.translate(i % 2 * EW, (i >> 1) * EH); e.beginPath(); e.rect(0, 0, EW, EH); e.clip(); e.fillStyle = "#F4F1E8"; e.fillRect(0, 0, EW, EH); const col = d.perdido ? "#C2561B" : TINTES[i], osc = i === 0 ? "#8B7F62" : col; e.fillStyle = osc; e.fillRect(0, 0, EW, 58); e.fillStyle = i === 1 || i === 4 ? "#12161C" : "#fff"; e.font = `600 30px ${MONO}`; e.textBaseline = "middle"; e.textAlign = "left"; e.fillText(d.perdido ? "404" : "0" + (i + 1), 30, 31); e.textAlign = "right"; e.fillText("jasancho", EW - 30, 31);
    e.fillStyle = "rgba(60,90,130,.25)"; for (const y of [150, 218, 286]) e.fillRect(30, y, EW - 60, 3); e.fillStyle = "#14171C"; e.textAlign = "left"; e.textBaseline = "alphabetic"; let t = d.perdido ? ruta : d.nombre, z = d.perdido ? 58 : 84; do { e.font = `650 ${z}px ${d.perdido ? MONO : SANS}`; z -= 2; } while (z > 30 && e.measureText(t).width > EW - 60); e.fillText(t, 30, 140, EW - 60); e.font = `500 34px ${SANS}`; e.fillStyle = "#4A5058"; e.fillText(d.perdido ? textos.ilegible : d.sub, 30, 206, EW - 60); e.restore(); }); if (etiquetas) gl.deleteTexture(etiquetas); etiquetas = textura(ce); };
  rotula();

  // --- estado ---
  let w = 1, h = 1, dpr = 1, col, prof, fbA, fbB, foto, cam, tl, id = 0, antes = 0, sobre = null, coge = null, yendo = false, visible = true, parpadeo = 0, dormido = false;
  const S = { modo: "nada", hab: 0, pan: 0, enc: 0, brillo: 1, fundido: 1, cam: calma ? 1 : 0, dentro: 0, letras: 0, parpa: true, pista: "", titulo: "", carga: 0, paso: 0, lector: 0, lineas, tarjeta: 1 }, mira = { x: 0, y: 0, vx: 0, vy: 0 }, puntero = { x: -999, y: -999, z: 0, vz: 0 }, tpant = textura(cp); let sucia = true, brilla = 0;
  const reposo = k => ({ x: SITIOS[k][0], y: SITIOS[k][1], z: SITIOS[k][2], rx: INCL, ry: 0, rz: 0 }), enRanura = z => ({ x: RANURA[0], y: RANURA[1] + .018, z, rx: -PI / 2, ry: 0, rz: 0 });
  const D = LISTA.map((d, k) => ({ ...d, k, p: reposo(k), alza: 0, sale: d.sugerido ? .55 : 0 })), perdido = { k: 5, p: enRanura(-.12), alza: 0, sale: 0 };
  const pide = () => { if (!id && visible) id = requestAnimationFrame(cuadro); }, pon = (modo, x = {}) => { Object.assign(S, { modo }, x); sucia = true; pide(); };

  // --- encuadres: el hueco libre de la página decide dónde y a qué tamaño va la escena ---
  function mide() {
    const r = lienzo.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, 2); dpr = Math.min(dpr, Math.sqrt(3.4e6 / (w * h))); const W = Math.round(w * dpr), H = Math.round(h * dpr); if (lienzo.width === W && lienzo.height === H && foto) return; lienzo.width = W; lienzo.height = H;
    [col, prof].forEach(q => q && gl.deleteRenderbuffer(q)); [fbA, fbB].forEach(q => q && gl.deleteFramebuffer(q)); if (foto) gl.deleteTexture(foto); const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = f => { const q = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, q); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H); return q; };
    col = rb(gl.RGBA8); prof = rb(gl.DEPTH_COMPONENT24); fbA = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, col); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
    foto = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, foto); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(W, H))) + 1, gl.RGBA8, W, H); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); fbB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, foto, 0);
  }
  const debajo = matchMedia("(max-width:1100px) and (orientation:portrait),(max-width:640px)"); let libre = null;      // la misma regla que en 404.html
  function hueco() { if (yendo && libre) { const f = 1 - S.tarjeta, v = Math.min(h, innerHeight), m = { x: 14, y: 56, w: w - 28, h: v - 84 }, r = { lado: libre.lado }; for (const q in m) r[q] = mez(libre[q], m[q], f); return r; } return libre = hueco0(); }      // al irse la tarjeta, el ordenador se centra
  function hueco0() { const a = lienzo.getBoundingClientRect(), t = tarjeta.getBoundingClientRect(), v = Math.min(h, innerHeight), lado = !debajo.matches; return lado ? { x: t.right - a.left + 26, y: 64, w: Math.min(w - (t.right - a.left) - 62, 1230), h: v - 92, lado } : { x: 6, y: 52, w: w - 12, h: t.top - a.top - 62, lado }; }
  function encaja(cm, pts, q, tope = 1e9) { const o = ojo({ ...cm, f: 1000, cx: 0, cy: 0 }, w, h), P = pts.map(o.a), x = P.map(p => p[0]), y = P.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), k = Math.min(q.w / (x1 - x0), q.h / (y1 - y0), tope); return { ...cm, f: 1000 * k, cx: q.x + q.w / 2 - (x0 + x1) / 2 * k, cy: q.y + q.h / 2 - (y0 + y1) / 2 * k }; }
  function encuadre() {
    const q = hueco(), g = [CAM.pos[0] - CAM.mira[0], CAM.pos[2] - CAM.mira[2]], a = Math.atan2(g[0], g[1]) + mira.x * .055, r = Math.hypot(...g), base = { pos: [CAM.mira[0] + Math.sin(a) * r, CAM.pos[1] - mira.y * .42, CAM.mira[2] + Math.cos(a) * r], mira: CAM.mira }, quieta = { pos: CAM.pos, mira: CAM.mira }, [px, py, pw, ph] = PANT;
    const todo = [[-1.25, 3.5, -2.3], [1.25, 3.5, -2.3], [-2.65, .0, 2.65], [2.65, .0, 2.65], [-2.65, .9, 2.1], [2.72, .9, 2.1], ...(q.lado ? [[3.5, 2.3, -1.5]] : [])], A = encaja(quieta, todo, q, 2.4), B = encaja({ pos: [px - 1.3, py + .75, 10], mira: [px, py, 0] }, [[px - pw * .6, py - ph * .62, 0], [px + pw * .6, py - ph * .62, 0], [px - pw * .6, py + ph * .64, 0], [px + pw * .6, py + ph * .64, 0]], q);
    const t = S.cam, k = { pos: mez3(B.pos, base.pos, t), mira: mez3(B.mira, base.mira, t), f: Math.exp(mez(Math.log(B.f), Math.log(A.f), t)), cx: mez(B.cx, A.cx, t), cy: mez(B.cy, A.cy, t) }; if (!S.dentro) return k;
    const v = Math.min(h, innerHeight), F = { pos: [px, py, 8], mira: [px, py, 0], f: Math.max(w / (pw * .93), v / (ph * .93)) * 8.2, cx: w / 2, cy: v / 2 + (scrollY > 4 ? scrollY : 0) }, d = S.dentro; return { pos: mez3(k.pos, F.pos, d), mira: mez3(k.mira, F.mira, d), f: Math.exp(mez(Math.log(k.f), Math.log(F.f), d)), cx: mez(k.cx, F.cx, d), cy: mez(k.cy, F.cy, d) };
  }

  // --- dibujo ---
  const pose = d => { const s = Math.max(d.alza, d.sale), p = d.p; return mat(p.x, p.y + s * .15 * Math.cos(p.rx) * (d.libre ? 0 : 1), p.z + s * .02, p.rx + s * .05 * (d.libre ? 0 : 1), p.ry, p.rz); };
  const pinza = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  function horneado(z, nom, M, tinte, E) { const u = U.luz; pinza(0, TX[nom + "_hab"]); pinza(1, TX[nom + "_pan"]); gl.uniform2f(u.esc, esc[nom + "_hab"], esc[nom + "_pan"]); gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.tinte, tinte); gl.uniform4fv(u.E, E); gl.bindVertexArray(z.a); gl.drawElements(gl.TRIANGLES, z.n, z.t, 0); }
  const NO = [0, 0, 0, 0], BLANCO = [1, 1, 1], YO = mat(0, 0, 0), TL = TINTES.map(lin);
  function disco(d) { const M = pose(d), g = d.k; horneado(PZ.cuerpo, "disco", M, TL[g], NO); horneado(PZ.chapa, "disco", M, BLANCO, NO); if (d.k < 5 || d.p.z > .1 || d.p.y > 2) pinza(2, etiquetas), horneado(PZ.papel, "disco", M, BLANCO, [g % 2 / 2, (g % 2 + 1) / 2, (g >> 1) / 3, ((g >> 1) + 1) / 3]); }
  function mancha(M, color, duro = 0) { gl.uniformMatrix4fv(U.mancha.M, false, M); gl.uniform4fv(U.mancha.color, color); gl.uniform1f(U.mancha.duro, duro); gl.bindVertexArray(cuadro1.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); }
  const tapa = (x, y, z, a, b, rx = 0, ry = 0) => { const m = mat(x, y, z, rx, ry); for (let i = 0; i < 3; i++) { m[12 + i] -= (m[i] * a + m[4 + i] * b) / 2; m[i] *= a; m[4 + i] *= b; } return m; };
  function dibuja() {
    if (sucia) { sucia = false; brilla = PINTA[S.modo](S, textos); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tpant); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cp); gl.generateMipmap(gl.TEXTURE_2D); }
    cam = ojo(encuadre(), w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(...FONDO, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    let u = U.luz; gl.useProgram(PR.luz); gl.uniformMatrix4fv(u.C, false, cam.m); gl.uniform1i(u.hab, 0); gl.uniform1i(u.pan, 1); gl.uniform1i(u.eti, 2); gl.uniform2f(u.luz, S.hab, S.pan * S.enc * 1.25); gl.uniform3fv(u.colp, PANTALLA); horneado(PZ.maq, "maq", YO, BLANCO, NO); D.forEach(disco); if (!perdido.fuera) disco(perdido); gl.uniform1f(u.borde, 1); horneado(PZ.mesa, "mesa", YO, BLANCO, NO); gl.uniform1f(u.borde, 0);
    u = U.pant; gl.useProgram(PR.pant); gl.uniformMatrix4fv(u.C, false, cam.m); gl.uniformMatrix4fv(u.M, false, YO); pinza(0, tpant); pinza(1, TX.vidrio_hab); gl.uniform1i(u.cont, 0); gl.uniform1i(u.refl, 1); gl.uniform4fv(u.R, PANT); gl.uniform1f(u.enc, S.enc); gl.uniform1f(u.brillo, S.brillo * 1.05); gl.uniform1f(u.luz, S.hab * (1 - S.dentro)); gl.uniform1f(u.esc, esc.vidrio_hab); gl.bindVertexArray(PZ.vidrio.a); gl.drawElements(gl.TRIANGLES, PZ.vidrio.n, PZ.vidrio.t, 0);
    gl.useProgram(PR.mancha); gl.uniformMatrix4fv(U.mancha.C, false, cam.m); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const f = perdido.p, dentro = Math.min(1, Math.max(0, (f.z + .02) / .4)); if (!perdido.fuera) { if (f.y < 1.4 && f.z < .8) mancha(tapa(RANURA[0] + .07, RANURA[1] - .045 - .29 * dentro, .008, 1.14, .62 * dentro + .01), [0, 0, 0, .62 * dentro], 2); if (perdido.posa) mancha(tapa(f.x + .02, 3.456, f.z - .45, 1.35, 1.35, -PI / 2, f.ry), [0, 0, 0, .6 * perdido.posa], 1); }
    mancha(tapa(-.99, .74, .02, .2, .2), [.10 * S.enc, .42 * S.enc, .30 * S.enc, 1]); if (S.lector) mancha(tapa(RANURA[0] + .49, RANURA[1] - .005, -.03, .2, .2), [.95 * S.lector, .48 * S.lector, .08 * S.lector, 1]);
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbA); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbB); gl.blitFramebuffer(0, 0, lienzo.width, lienzo.height, 0, 0, lienzo.width, lienzo.height, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    pinza(0, foto); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(PR.fin); u = U.fin; const a = lienzo.getBoundingClientRect(), t = tarjeta.getBoundingClientRect(); gl.uniform1i(u.img, 0); gl.uniform2f(u.res, lienzo.width, lienzo.height); gl.uniform1f(u.dpr, dpr); gl.uniform4f(u.G, t.left - a.left + t.width / 2, t.top - a.top + t.height / 2, S.tarjeta > .004 ? t.width / 2 : 0, t.height / 2); gl.uniform4f(u.P, puntero.x, puntero.y, puntero.z, S.tarjeta); gl.uniform1f(u.radio, 22); gl.uniform1f(u.fundido, S.fundido); gl.uniform1f(u.sombra, .6);
    gl.bindVertexArray(cuadro1.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }
  function cuadro(ahora) {
    id = 0; const dt = Math.min(.05, Math.max(.001, (ahora - antes) / 1000)); antes = ahora; let sigue = false; const va = (o, q, meta, v, min = 5e-4) => { const d = meta - o[q]; if (calma || Math.abs(d) < min) { o[q] = meta; return; } o[q] += d * (1 - Math.exp(-dt * v)); sigue = true; };
    va(mira, "x", yendo ? 0 : mira.vx, 3.2); va(mira, "y", yendo ? 0 : mira.vy, 3.2); va(puntero, "z", puntero.vz, 7, .004); for (const d of D) va(d, "alza", d === sobre && !coge && !yendo ? 1 : 0, 11, .002); va(S, "pan", brilla, 14, .003);
    if (coge) { const m = coge.meta; for (const q of ["x", "y", "z", "rx"]) va(coge.d.p, q, m[q], 18, .001); } mide(); dibuja(); if (sigue) pide();
  }

  // --- meter un disco: sale el perdido, entra el nuevo, el ordenador sonríe y la cámara pasa por la pantalla ---
  const mueve = (o, a, t, ease = "power2.inOut") => ({ ...a, duration: t, ease, overwrite: "auto" });
  function mete(d) {
    if (yendo || calma) { llega(d, true); return; } yendo = true; sobre = null; coge = null; d.libre = true; d.sale = 0; tl?.kill(); parar(); raiz.classList.add("yendo"); lienzo.style.cursor = ""; llega(d, false); setTimeout(() => llega(d, true), 4500);      // en un equipo muy lento no se espera a la animación
    const t = tl = gsap.timeline({ onUpdate: pide }), p = d.p, z = perdido.p, cerca = p.rx < -1.2 && p.z < 2.2; if (S.modo !== "pide") pon("pide", { letras: 999 }); t.to(S, { cam: 1, hab: 1, enc: 1, duration: .5, ease: "power2.out" }, 0).to(S, { tarjeta: 0, duration: .85, ease: "power2.inOut", onUpdate() { tarjeta.style.opacity = Math.max(0, S.tarjeta * 1.6 - .6); tarjeta.style.transform = `translateY(${(1 - S.tarjeta) * 26}px)`; } }, .05);
    t.to(z, mueve(z, { z: 1.35 }, .22, "power2.in"), 0).to(z, mueve(z, { x: -.35, y: 4.15, z: .3, ry: .3 }, .42, "sine.inOut"), .2).to(z, mueve(z, { y: 3.475, z: -.75, ry: .42 }, .3, "power2.in"), .6).to(perdido, { posa: 1, duration: .28, ease: "power2.in" }, .62);
    if (!cerca) t.to(p, mueve(p, { y: p.y + .55, z: p.z + .25, rx: INCL - .1 }, .28, "power2.out"), 0); t.to(p, mueve(p, enRanura(1.3), .52, "power2.inOut"), cerca ? .3 : .26).to(p, mueve(p, { z: -.1 }, .34, "power2.in"), ">-.02").add(() => { pon("lee", { paso: 0 }); S.lector = 1; }, ">").add(() => pon("lee", { paso: 1 }), "+=.12").add(() => pon("lee", { paso: 2 }), "+=.12");
    t.add(() => { S.lector = 0; pon("feliz", { titulo: textos.vamos + " " + d.nombre, carga: 0 }); }, "+=.14").to(S, { carga: 1, duration: .75, ease: "power1.inOut", onUpdate: () => { sucia = true; } }).to(S, { dentro: 1, duration: .95, ease: "power3.in" }, "<.18").to(S, { fundido: 0, duration: .26, ease: "none" }, ">-.2").add(() => llega(d, true));
  }

  // --- reposo: solo parpadea la interrogación, una vez por segundo ---
  const parar = () => clearInterval(parpadeo), late = () => { parar(); parpadeo = setInterval(() => { if (visible && S.modo === "pide") pon("pide", { parpa: !S.parpa }); }, 700); };
  const quieto = () => { Object.assign(S, { cam: 1, hab: 1, enc: 1, lector: 0 }); perdido.p.z = .34; pon("pide", { parpa: true }); if (!calma) late(); };
  function intro() {
    const n = lineas.reduce((a, l) => a + l[0].length + 6, 0); S.modo = "traza"; tl = gsap.timeline({ onUpdate: pide, onComplete: late });
    tl.to(S, { hab: 1, duration: .9, ease: "power1.out" }, 0).to(S, { enc: 1, duration: .32, ease: "power3.out" }, .1).to(S, { letras: n, duration: 2.1, ease: "none", onUpdate: () => { sucia = true; } }, .35).to(S, { lector: 1, duration: .1 }, .4).add(() => { S.lector = 0; pon("pide", { parpa: true }); }, 2.85).to(S, { cam: 1, duration: 1.35, ease: "power3.inOut" }, 2.6).to(perdido.p, { z: .34, duration: .4, ease: "back.out(1.5)" }, 3.25);
  }

  // --- cursor: coger, soltar y encender el canto del cristal ---
  const lugar = v => { const a = lienzo.getBoundingClientRect(); return [v.clientX - a.left, v.clientY - a.top]; };
  function bajo(x, y) { if (!cam || S.cam < .9 || yendo) return null; const r = cam.rayo(x, y); let mejor = null, cerca = 1e9; for (const d of D) { const M = pose(d), q = resta(cam.pos, [M[12], M[13], M[14]]), n = [M[8], M[9], M[10]], t = -punto(q, n) / punto(r, n); if (t < 0 || t > cerca) continue; const p = q.map((s, i) => s + r[i] * t), a = punto(p, [M[0], M[1], M[2]]), b = punto(p, [M[4], M[5], M[6]]); if (Math.abs(a) < .49 && b > -.06 && b < .99) { cerca = t; mejor = d; } } return mejor; }
  const marca = d => { if (sobre === d) return; sobre = d; elegido(d); lienzo.style.cursor = d ? "grab" : ""; if (S.modo === "pide") pon("pide", { pista: d ? "▸ " + d.nombre + " · " + d.sub : "" }); pide(); };
  const nivel = (x, y, z) => { const r = cam.rayo(x, y), t = (z - cam.pos[2]) / r[2]; return cam.pos.map((q, i) => q + r[i] * t); };
  addEventListener("pointermove", v => {
    if (v.pointerType === "touch" || yendo) return; const [x, y] = lugar(v); if (!calma) { mira.vx = v.clientX / innerWidth * 2 - 1; mira.vy = v.clientY / innerHeight * 2 - 1; } puntero.x = x; puntero.y = y; puntero.vz = v.target.closest?.(".tarjeta") ? 1 : 0;
    if (coge && calma) return; if (coge) { if (!coge.va && Math.hypot(x - coge.x, y - coge.y) < 6) return; if (!coge.va) { coge.va = true; coge.d.libre = true; coge.d.sale = 0; lienzo.style.cursor = "grabbing"; } const [a, b] = cam.a([RANURA[0], RANURA[1], .9]), k = Math.max(0, 1 - Math.hypot(x - a, y - b) / (cam.a([1, 1, 1])[0] - cam.a([-1, 1, 1])[0]) / .8), s = k * k * (3 - 2 * k), q = nivel(x, y, mez(2.6, 1.9, s)); coge.d.meta = coge.meta = { x: mez(q[0], RANURA[0], s * .5), y: Math.max(.1, q[1] - mez(.5, .0, s)), z: mez(2.6, 1.9, s), rx: mez(INCL, -PI / 2, s) }; coge.k = k; if (k > .2) S.lector = k; else S.lector = 0; }
    else if (v.target === lienzo) marca(bajo(x, y)); else if (!v.target.closest?.("a[data-k]")) marca(null); pide();
  }, { passive: true });
  lienzo.addEventListener("pointerdown", v => { const d = bajo(...lugar(v)); if (!d) return; if (v.pointerType === "touch") return; const [x, y] = lugar(v); coge = { d, x, y, meta: { ...d.p } }; lienzo.setPointerCapture(v.pointerId); v.preventDefault(); });
  const suelta = v => { if (!coge) return; const { d, va: movido, k = 0 } = coge; coge = null; S.lector = 0; lienzo.style.cursor = ""; if (!movido || k > .3) { mete(d); return; } gsap.to(d.p, { ...reposo(d.k), duration: .45, ease: "power3.out", onUpdate: pide, onComplete: () => { d.libre = false; } }); };
  lienzo.addEventListener("pointerup", suelta); lienzo.addEventListener("pointercancel", () => { if (coge) { coge.k = 0; coge.va = true; suelta(); } });
  lienzo.addEventListener("click", v => { const d = v.pointerType === "touch" && bajo(...lugar(v)); if (d) { marca(d); mete(d); } else if (!yendo && tl?.isActive()) tl.progress(1); });      // un toque salta la entrada
  document.addEventListener("pointerleave", () => { mira.vx = mira.vy = 0; puntero.vz = 0; marca(null); });

  new ResizeObserver(() => { pide(); }).observe(lienzo); new ResizeObserver(() => pide()).observe(tarjeta); document.addEventListener("visibilitychange", () => { visible = !document.hidden; pide(); });
  lienzo.addEventListener("webglcontextlost", v => { v.preventDefault(); visible = false; parar(); roto(); });
  addEventListener("pageshow", v => { if (v.persisted) location.reload(); });
  mide(); if (calma) quieto(); else intro(); pide();
  const api = { mete: k => mete(D[k]), marca: k => marca(k == null ? null : D[k]), textos(t, L, lin2) { Object.assign(textos, t); L.forEach((x, i) => Object.assign(D[i], x)); L.forEach((x, i) => Object.assign(LISTA[i], x)); S.lineas = lin2; S.pista = ""; rotula(); sucia = true; pide(); }, quieto() { tl?.progress(1); quieto(); }, S, D, dibuja: () => { mide(); dibuja(); }, cam: () => cam };
  if (/[?&]3d=1/.test(location.search)) window.__e404 = api;                            // solo para las pruebas
  return api;
}
