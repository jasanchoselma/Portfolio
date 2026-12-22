// Modelos hechos con Blender (tools/blender/*.py): lectura del .bin y material con el horneado.
// __m3load(escenario, nombre, texturas) → promesa { pieza: Mesh }. Cada textura lleva R = oclusión, G = canto gastado, B = envejecido.
function __m3mat(tex, extra = "") {
  const m = new p.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 1, shadowSide: p.DoubleSide });                                          // doble cara en la sombra: los frentes no llevan trasera
  m.onBeforeCompile = s => {
    s.vertexShader = "attribute vec4 c4; varying vec4 vC;\n" + s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvC = c4;");
    s.fragmentShader = "varying vec4 vC;\n" + s.fragmentShader
      .replace("#include <map_fragment>", `vec3 bk = texture2D(map, vMapUv).rgb; float mt = step(.5, vC.a), ro = vC.a * 2. - mt;
        vec3 co = pow(vC.rgb, vec3(2.2)) * mix(vec3(1.), vec3(1.05, 1., .9), (bk.b - .35) * .5 * (1. - mt));
        diffuseColor.rgb = (co + bk.g * (co * .35 + .015)) * mix(vec3(.2, .185, .175), vec3(1.), bk.r);${extra}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(ro + (bk.b - .5) * .14 - bk.g * .08, .08, 1.);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = mt;")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= bk.r; reflectedLight.indirectSpecular *= bk.r * bk.r;");
  };
  m.customProgramCacheKey = () => "modelo" + extra;
  return m;
}
// losas de suelo técnico: juntas y agujeros calculados por píxel con su cobertura exacta (nada más fino que un píxel puede parpadear)
// u = lado que cubre la textura, m = media rejilla, l = lado de la losa, r = radio del suelo (o [medio ancho, medio fondo, esquina]), a = hasta dónde hay losas con agujeros, k = contraste de juntas y agujeros, s = suavizado en píxeles
const __m3suelo = (u, m, l, r, a, k = .86, s = 1) => (f => `
    { vec2 P = vec2(vMapUv.x - .5, .5 - vMapUv.y) * ${f(u)}, q = (P + ${f(m)}) / ${f(l)}, c = floor(q), f = fract(q), w = fwidth(q) * ${f(s)} + 1e-5, d = min(f, 1. - f);
      vec2 l = clamp((.015 - d) / w + .5, 0., 1.) * min(vec2(1.), .03 / w); float g = max(l.x, l.y), dentro = ${r.map ? `step(length(max(abs(P) - vec2(${f(r[0] - r[2])}, ${f(r[1] - r[2])}), 0.)), ${f(r[2])})` : `step(length(P), ${f(r)})`};
      vec2 h = (f - .5) * 7., k = fract(h + .5) - .5; float a = max(w.x, w.y) * 7., cc = length((c + .5) * ${f(l)} - ${f(m)});
      float o = mix(clamp((.29 - length(k)) / a + .5, 0., 1.), .264, smoothstep(.45, .9, a)) * step(max(abs(h.x), abs(h.y)), 3.) * step(abs(mod(c.y * 7. + c.x * 3., 9.)), .5) * step(cc, ${f(a)});
      diffuseColor.rgb *= mix(1., (.96 + .08 * fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5)) * (1. - ${f(k)} * max(g, o)), dentro); }`)(x => x.toFixed(5));
const __m3url = f => "/vendor/3d/" + f + "?v=" + "MODELOS_V";
async function __m3geo(name) {
  const r = await fetch(__m3url(name + ".bin")); if (!r.ok) throw Error(name + " " + r.status);
  const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), hl = b[0] | b[1] << 8 | b[2] << 16, out = {};
  let o = 4 + hl;
  const u16 = (n, k) => { const a = new Uint16Array(n * k), s = n * k; for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < n; i++) { v = v + b[o + c * n + i] + (b[o + s + c * n + i] << 8) & 65535; a[i * k + c] = v; } o += 2 * s; return a; };
  for (const h of JSON.parse(new TextDecoder().decode(b.subarray(4, o)))) {
    const n = h.v, P = u16(n, 3), U = u16(n, 2), pos = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), I = new (n > 65535 ? Uint32Array : Uint16Array)(h.i), g = new p.BufferGeometry();
    for (let i = 0; i < n * 3; i++) pos[i] = P[i] / 65535 * h.s + h.o[i % 3];
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) N[i * 4 + c] = b[o++] << 24 >> 24;
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) C[i * 4 + c] = b[o++];
    for (let i = 0; i < n; i++) C[i * 4 + 3] = (b[o + i] >> 1) + (b[o + n + i] > 127 ? 128 : 0); o += 2 * n;
    for (let i = 0, v = 0, m = h.i; i < m; i++) { const z = b[o + i] | b[o + m + i] << 8 | b[o + 2 * m + i] << 16; v += z & 1 ? -(z + 1 >> 1) : z >> 1; I[i] = v; } o += 3 * h.i;
    g.setAttribute("position", new p.BufferAttribute(pos, 3)); g.setAttribute("normal", new p.BufferAttribute(N, 4, true)); g.setAttribute("uv", new p.BufferAttribute(U, 2, true)); g.setAttribute("c4", new p.BufferAttribute(C, 4, true));
    g.setIndex(new p.BufferAttribute(I, 1)); g.computeBoundingSphere(); out[h.n] = g;
    await new Promise(r => setTimeout(r));                                                  // sin bloquear la página entre pieza y pieza
  }
  return out;
}
// junta varias piezas de la misma textura en una sola malla: [[pieza, x, y, z], …]
function __m3une(ps) {
  const g = new p.BufferGeometry(), nv = ps.reduce((a, [m]) => a + m.geometry.attributes.position.count, 0), I = new Uint32Array(ps.reduce((a, [m]) => a + m.geometry.index.count, 0));
  for (const k of ["position", "normal", "uv", "c4"]) {
    const a = ps[0][0].geometry.attributes[k], A = new a.array.constructor(nv * a.itemSize); let o = 0;
    for (const [m, ...d] of ps) { const b = m.geometry.attributes[k].array; A.set(b, o); if (k === "position") for (let i = 0; i < b.length; i++) A[o + i] += d[i % 3]; o += b.length; }
    g.setAttribute(k, new p.BufferAttribute(A, a.itemSize, a.normalized));
  }
  let o = 0, v = 0; for (const [m] of ps) { const b = m.geometry.index.array; for (let i = 0; i < b.length; i++) I[o + i] = b[i] + v; o += b.length; v += m.geometry.attributes.position.count; }
  g.setIndex(new p.BufferAttribute(I, 1)); g.computeBoundingSphere(); const r = new p.Mesh(g, ps[0][0].material); r.castShadow = r.receiveShadow = true; return r;
}
// lo mismo con giro, escala y color: [[pieza, Matrix4, color], …]. Se usa cuando una pieza se repite muchas veces
function __m3junta(ps) {
  const g = new p.BufferGeometry(), nv = ps.reduce((a, [m]) => a + m.geometry.attributes.position.count, 0), ni = ps.reduce((a, [m]) => a + m.geometry.index.count, 0), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), U = new Uint16Array(nv * 2), C = new Uint8Array(nv * 4), I = new Uint32Array(ni), v = new p.Vector3(), n3 = new p.Matrix3(), k = new p.Color(); let o = 0, q = 0;
  for (const [m, M, c] of ps) {
    const { position: a, normal: b, uv, c4 } = m.geometry.attributes, ix = m.geometry.index.array, n = a.count; n3.getNormalMatrix(M); k.set(c || "#fff").convertLinearToSRGB(); if (!c) k.setRGB(1, 1, 1);
    for (let i = 0; i < n; i++) { v.fromArray(a.array, i * 3).applyMatrix4(M).toArray(P, (o + i) * 3); v.set(b.array[i * 4], b.array[i * 4 + 1], b.array[i * 4 + 2]).applyMatrix3(n3).normalize(); N[(o + i) * 4] = v.x * 127; N[(o + i) * 4 + 1] = v.y * 127; N[(o + i) * 4 + 2] = v.z * 127; C[(o + i) * 4] = c4.array[i * 4] * k.r; C[(o + i) * 4 + 1] = c4.array[i * 4 + 1] * k.g; C[(o + i) * 4 + 2] = c4.array[i * 4 + 2] * k.b; C[(o + i) * 4 + 3] = c4.array[i * 4 + 3]; }
    U.set(uv.array, o * 2); for (let i = 0; i < ix.length; i++) I[q + i] = ix[i] + o; o += n; q += ix.length;
  }
  g.setAttribute("position", new p.BufferAttribute(P, 3)); g.setAttribute("normal", new p.BufferAttribute(N, 4, true)); g.setAttribute("uv", new p.BufferAttribute(U, 2, true)); g.setAttribute("c4", new p.BufferAttribute(C, 4, true));
  g.setIndex(new p.BufferAttribute(I, 1)); g.computeBoundingSphere(); const r = new p.Mesh(g, ps[0][0].material); r.castShadow = r.receiveShadow = true; return r;
}
// varios rótulos con un solo dibujo: [x, y, z, ancho, alto, u0, v0, u1, v1] sobre la misma textura
const __m3quads = a => {
  const g = new p.BufferGeometry(), P = [], N = [], U = [], I = [];
  a.forEach(([x, y, z, w, h, u0, v0, u1, v1], k) => { for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x + (i - .5) * w, y + (j - .5) * h, z); N.push(0, 0, 1); U.push(i ? u1 : u0, 1 - (j ? v0 : v1)); } I.push(4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3); });
  g.setAttribute("position", new p.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new p.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new p.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
};
const __m3tex = f => new Promise((ok, no) => {
  const i = new Image(); i.onerror = no; i.onload = () => {
    let c = i; if (Ht && i.width > 1024) { c = document.createElement("canvas"); c.width = c.height = i.width / 2; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); }      // móvil: un cuarto de memoria
    const t = new p.Texture(c); t.colorSpace = p.NoColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; ok(t); }; i.src = __m3url(f + ".webp");
});
// espera a que la escena esté cerca de la pantalla; en ordenador, también vale con que la página lleve un rato cargada
const __m3near = el => new Promise(ok => {
  const io = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { io.disconnect(); ok(); } }, { rootMargin: "160% 0px" }); io.observe(el);
  if (!Ht && !(navigator.connection && navigator.connection.saveData)) { const f = () => setTimeout(() => { io.disconnect(); ok(); }, 5000); document.readyState === "complete" ? f() : addEventListener("load", f, { once: true }); }
});
// piezas: { textura: [nombres de pieza] }
async function __m3load(e, name, piezas, extra = {}) {
  await __m3near(e.el);
  const [geo, ...tex] = await Promise.all([__m3geo(name), ...Object.keys(piezas).map(k => __m3tex(name + "-" + k))]), out = {};
  Object.values(piezas).forEach((ns, i) => { const m = __m3mat(tex[i], extra[Object.keys(piezas)[i]]); ns.forEach(n => { const o = new p.Mesh(geo[n], m); o.castShadow = o.receiveShadow = true; out[n] = o; }); });
  return out;
}
