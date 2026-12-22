// Modelos hechos con Blender (tools/blender/*.py): lectura del .bin y material con el horneado.
// __m3load(escenario, nombre, texturas) → promesa { pieza: Mesh }. Cada textura lleva R = oclusión, G = canto gastado, B = envejecido.
function __m3mat(tex, extra = "") {
  const m = new p.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 1 });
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
