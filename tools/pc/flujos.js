// Lo que circula: líquido por los tubos y el radiador, aire por la caja, corriente por los cables y calor del procesador al bloque.
import * as C from "./config.js";

const RUIDO = "float az(float n){ return fract(sin(n * 91.345) * 47453.5453); }";
// ondas anchas y suaves: nada fino que pueda parpadear
const OLA = "float ola(float s){ float f = fract(s); return smoothstep(0., .5, f) * smoothstep(1., .62, f); }";

export function flujos(T, { u, cal, canales, raiz }) {
  const col = n => new T.Color(C.COLOR[n]), V = a => a.map(p => new T.Vector3(...p)), curva = a => new T.CatmullRomCurve3(V(a), false, "catmullrom", .5), k = { agua: { value: 0 }, corriente: { value: 0 }, aire: { value: 0 }, calor: { value: 0 }, polvo: { value: 0 }, alza: { value: 0 }, frio: { value: col("frio") }, caliente: { value: col("calor") }, energia: { value: col("energia") } };
  // --- tubos: goma mate; al pasar el líquido se ven translúcidos por el centro. Caliente a la ida, frío a la vuelta
  C.TUBOS.forEach((P, i) => {
    const g = new T.TubeGeometry(curva(P), 90, .056, 16), m = new T.MeshStandardMaterial({ color: "#0B0C0E", roughness: .58, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uT: u.uT, agua: k.agua, alza: k.alza, colA: i ? k.frio : k.caliente, uClave: u.uClave, uVT: u.uVT, uCielo: u.uCielo });
      s.vertexShader = "uniform float alza; varying vec2 vS;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS = uv; transformed.z += alza * pow(1. - smoothstep(0., .72, uv.x), 1.4);");
      s.fragmentShader = `uniform float uT, agua, uClave, uCielo; uniform vec3 colA, uVT; varying vec2 vS; ${OLA}\n` + s.fragmentShader
        .replace("#include <emissivemap_fragment>", `float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))), nucleo = pow(nv, 2.2), s1 = ${i ? "1. - vS.x" : "vS.x"}; totalEmissiveRadiance += colA * agua * nucleo * (.42 + 1.5 * pow(ola(s1 * 3.2 - uT * .45), 1.6)); totalEmissiveRadiance += (vec3(uClave * .012) + uVT * .02);`)
        .replace("#include <aomap_fragment>", "reflectedLight.indirectSpecular *= .55;");
    }; raiz.add(new T.Mesh(g, m));
  });
  // --- canales del radiador: el líquido entra caliente por un lado del depósito, recorre los canales, da la vuelta y regresa frío por el otro
  const mc = dentro => new T.ShaderMaterial({ uniforms: { uT: u.uT, agua: k.agua, a: k.caliente, b: k.frio, f: { value: dentro ? .2 : .8 } }, transparent: true, depthWrite: false, depthTest: !dentro, blending: T.AdditiveBlending,
    vertexShader: "varying vec3 w; varying vec3 n, e; void main(){ w = position; vec4 q = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -q.xyz; gl_Position = projectionMatrix * q; }",
    fragmentShader: `uniform float uT, agua, f; uniform vec3 a, b; varying vec3 w, n, e; ${OLA} void main(){ float x = clamp((1.94 - w.x) / 3.96, 0., 1.), vuelta = step(1.02, w.z), s = mix(x * .5, 1. - x * .5, vuelta), c = floor((w.z - .43) / .091);
      if (mod(c, 2.) > .5) discard; vec3 k = a * smoothstep(.52, .0, s) + b * smoothstep(.38, .95, s); float p = pow(ola(s * 5. - uT * .32 + fract(c * .37)), 1.5); gl_FragColor = vec4(k * agua * f * (.30 + 1.25 * p), 1.); }` });
  const rx = new T.Mesh(canales, mc(true)), rc = new T.Mesh(canales, mc(false)); rx.renderOrder = 6; raiz.add(rc, rx);
  // --- corriente: brillo dentro de los cables de verdad; lo que va por detrás de la bandeja se intuye
  const mk = dentro => new T.ShaderMaterial({ uniforms: { uT: u.uT, on: k.corriente, c: k.energia, f: { value: dentro ? .22 : 1 } }, transparent: true, depthWrite: false, depthTest: !dentro, blending: T.AdditiveBlending, vertexShader: "varying vec2 s; varying vec3 n, e; void main(){ s = uv; vec4 q = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -q.xyz; gl_Position = projectionMatrix * q; }",
    fragmentShader: `uniform float uT, on, f; uniform vec3 c; varying vec2 s; varying vec3 n, e; ${OLA} void main(){ float nv = pow(abs(dot(normalize(n), normalize(e))), 2.4), llega = smoothstep(s.x - .12, s.x + .02, on * 1.12); gl_FragColor = vec4(c * nv * llega * f * min(on * 2., 1.) * (.22 + 1.5 * pow(ola(s.x * 2.6 - uT * .7), 2.)), 1.); }` });
  const cg = C.CABLES.map((P, i) => new T.TubeGeometry(curva(P), 70, i === 1 ? .07 : .12, 12)), en = []; const m1 = mk(false), m2 = mk(true); cg.forEach(g => { const a = new T.Mesh(g, m1), b = new T.Mesh(g, m2); a.renderOrder = b.renderOrder = 7; raiz.add(a, b); en.push(a, b); });
  // --- calor: velo que sube del procesador a la base de cobre
  const calor = new T.Mesh(new T.CylinderGeometry(.24, .17, 1, 40, 12, true), new T.ShaderMaterial({ uniforms: { uT: u.uT, on: k.calor, c: { value: col("calor").lerp(col("energia"), .6) }, alza: k.alza }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: "uniform float alza; varying float h; varying vec3 n, e; void main(){ h = position.y + .5; vec3 p = vec3(position.x, position.z, h * max(alza - .02, .001)); vec4 q = modelViewMatrix * vec4(p, 1.); n = normalMatrix * vec3(normal.x, normal.z, 0.); e = -q.xyz; gl_Position = projectionMatrix * q; }",
    fragmentShader: `uniform float uT, on; uniform vec3 c; varying float h; varying vec3 n, e; ${OLA} void main(){ float b = pow(abs(dot(normalize(n), normalize(e))), 1.6); gl_FragColor = vec4(c * on * b * (.05 + .20 * pow(ola(h * 1.6 - uT * .5), 1.4)) * smoothstep(0., .12, h) * smoothstep(1., .8, h), 1.); }` })); calor.position.set(C.CPU[0], C.CPU[1], C.CPU[2] + .05); calor.renderOrder = 8; calor.frustumCulled = false; raiz.add(calor);
  // --- aire: cintas anchas y suaves que siguen el camino real (delante → componentes → arriba o detrás)
  const N = cal.aire, SEG = 14, pos = [], ix = []; for (let i = 0; i <= SEG; i++) pos.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const ga = new T.InstancedBufferGeometry(); ga.instanceCount = N; ga.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); ga.setIndex(ix); const P = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 3)), az = new Float32Array(N * 3); let sem = 5; const al = (a = 0, b = 1) => { sem = sem * 16807 % 2147483647; return a + (b - a) * sem / 2147483647; };
  for (let i = 0; i < N; i++) {
    const f = i % 3, y = [4.2, 2.95, 1.70][f], an = al(0, 6.28), r = .5 * Math.sqrt(al()), dy = Math.sin(an) * r, dz = Math.cos(an) * r, atras = f === 0 ? al() < .55 : f === 1 ? al() < .35 : al() < .25, xs = [-1.27, -.05, 1.17][al(0, 3) | 0] + al(-.45, .45);
    const c = [[al(3.8, 4.6), y + dy * 1.5, .93 + dz * 1.5], [1.75, y + dy, .93 + dz]];
    if (f === 2) c.push([al(-.6, .9), al(1.45, 1.75), .95 + dz]); else c.push([al(.2, 1.1), y + dy * .8 + (f === 1 ? .15 : 0), Math.max(.55, .98 + dz * .8)]);                       // el de abajo alimenta la gráfica por debajo; los otros cruzan la caja
    if (atras) { const a2 = al(0, 6.28), r2 = .42 * Math.sqrt(al()); c.push([-1.5, 3.8 + Math.sin(a2) * r2, 1.15 + Math.cos(a2) * r2], [al(-4.4, -3.6), 3.9 + Math.sin(a2) * r2 * 2, 1.1 + Math.cos(a2) * r2 * 2]); } else { const zz = 1.02 + al(-.42, .42); c.push([xs, 4.05, zz], [xs + al(-.25, .25), al(6.3, 7), zz + al(-.2, .2)]); }
    c.forEach((q, j) => P[j].set(q, i * 3)); az.set([al(), al(.75, 1.25), al(.55, 1.25)], i * 3);
  }
  P.forEach((a, j) => ga.setAttribute("p" + j, new T.InstancedBufferAttribute(a, 3))); ga.setAttribute("az", new T.InstancedBufferAttribute(az, 3));
  const aire = new T.Mesh(ga, new T.ShaderMaterial({ uniforms: { uT: u.uT, on: k.aire, a: k.frio, b: k.caliente }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 p0, p1, p2, p3, p4, az; uniform float uT; varying float s, l, y; vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float t){ return .5 * ((2. * b) + (c - a) * t + (2. * a - 5. * b + 4. * c - d) * t * t + (3. * b - a - 3. * c + d) * t * t * t); }
      vec3 via(float t){ t = clamp(t, 0., .9999) * 4.; float i = floor(t), f = t - i; if (i < 1.) return cr(p0 * 2. - p1, p0, p1, p2, f); if (i < 2.) return cr(p0, p1, p2, p3, f); if (i < 3.) return cr(p1, p2, p3, p4, f); return cr(p2, p3, p4, p4 * 2. - p3, f); }
      void main(){ float c = fract(az.x + uT * .085 * az.y) * 1.3; l = position.x; y = position.y; s = c - (1. - l) * .34; vec3 a = via(s), b = via(s + .012); vec4 q = viewMatrix * modelMatrix * vec4(a, 1.); vec3 d = mat3(viewMatrix) * (b - a); vec2 n = normalize(vec2(-d.y, d.x) + 1e-6); float gordo = .095 * az.z * smoothstep(0., .6, l); q.xy += n * y * gordo; gl_Position = projectionMatrix * q; }`,
    fragmentShader: "uniform float on; uniform vec3 a, b; varying float s, l, y; void main(){ if (s < 0. || s > 1.) discard; float f = pow(1. - y * y, 1.5) * smoothstep(0., .75, l) * smoothstep(1., .9, l) * smoothstep(0., .08, s) * smoothstep(1., .86, s); float c = smoothstep(.36, .78, s); vec3 k = (a + vec3(.26, .30, .36)) * (1. - smoothstep(0., .55, c)) + vec3(1., .52, .27) * smoothstep(.4, 1., c) * .8 + vec3(.24) * smoothstep(0., .5, c) * smoothstep(1., .5, c); gl_FragColor = vec4(k * f * on * .22, 1.); }" })); aire.frustumCulled = false; aire.renderOrder = 9; raiz.add(aire);
  // --- polvo en suspensión, muy poco
  let polvo; if (cal.polvo) { const n = cal.polvo, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([al(-6, 6), al(.2, 6.5), al(-1, 9), al(0, 100)], i * 4); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("q", new T.BufferAttribute(a, 4));
    polvo = new T.Points(g, new T.ShaderMaterial({ uniforms: { uT: u.uT, on: k.polvo }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: "attribute vec4 q; uniform float uT; varying float a; void main(){ vec3 p = q.xyz + vec3(sin(uT * .05 + q.w), sin(uT * .037 + q.w * 1.7), cos(uT * .043 + q.w)) * .6; vec4 e = viewMatrix * vec4(p, 1.); a = smoothstep(1., 3., -e.z) * smoothstep(16., 9., -e.z); gl_PointSize = clamp(46. / -e.z, 3., 12.); gl_Position = projectionMatrix * e; }", fragmentShader: "uniform float on; varying float a; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.55, .7, .9) * a * on * .10 * pow(max(0., 1. - r), 2.), 1.); }" })); polvo.frustumCulled = false; polvo.renderOrder = 10; raiz.add(polvo); }
  return { pon(e) {
    k.agua.value = e.agua; k.corriente.value = e.corriente; k.aire.value = e.aire; k.calor.value = e.calor; k.polvo.value = e.polvo; k.alza.value = e.bloque * .95;
    rx.visible = rc.visible = e.agua > .01; en.forEach(m => m.visible = e.corriente > .01); calor.visible = e.calor > .01 && e.bloque > .05; aire.visible = e.aire > .01; if (polvo) polvo.visible = e.polvo > .01;
  } };
}
