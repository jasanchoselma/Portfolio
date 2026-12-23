// El mundo tridimensional: monta las piezas y, en cada fotograma, copia en ellas lo que diga el estado que mueve GSAP.
import * as C from "./config.js";
import { modelos, textura } from "./carga.js";
import { materiales } from "./materiales.js";
import { flujos } from "./flujos.js";

const Q = Math.PI / 2, mez = (a, b, k) => a + (b - a) * k;

/** estudio de luz para los reflejos: una caja grande arriba, tiras verticales a los lados y un contra por detrás */
function estudio(T, rend) {
  const s = new T.Scene(), g = new T.PlaneGeometry(1, 1), caja = (x, y, z, w, h, pot, col = "#fff") => { const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false, uniforms: { c: { value: new T.Color(col).multiplyScalar(pot) } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform vec3 c; varying vec2 u; void main(){ vec2 d = smoothstep(vec2(0.), vec2(.34), min(u, 1. - u)); gl_FragColor = vec4(c * d.x * d.y, 1.); }" })); m.position.set(x, y, z); m.scale.set(w, h, 1); m.lookAt(0, 0, 0); s.add(m); return m; };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 p; void main(){ float y = normalize(p).y; gl_FragColor = vec4(mix(vec3(.010, .011, .013), vec3(.05, .056, .066), smoothstep(-.2, .9, y)), 1.); }" })));
  caja(-1, 9, 2, 9, 3.2, 7); caja(4, 7.5, 6, 3, 1, 5); caja(-9, 2.5, 3, 1.3, 9, 9, "#F4F8FF"); caja(9.5, 2, -1.5, 1, 10, 8, "#CFE3FF"); caja(6, 1.5, 8, .5, 7, 3.4, "#DCEBFF"); caja(-4, 3.5, 9, 5, 2, 1.1); caja(0, 4.5, -9, 12, 2.4, 5, "#BFD9FF");
  const p = new T.PMREMGenerator(rend), t = p.fromScene(s, .012).texture; p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}

/** la pantallita de la bomba: temperatura en grande, como un aparato de los de antes con la limpieza de ahora */
function pantalla(T, en) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; let antes = "";
  t.userData = { pinta(grados, k) {
    const id = grados + "|" + Math.round(k * 40); if (id === antes) return; antes = id;
    x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); x.lineCap = "round"; x.lineWidth = 9; const a = Math.PI * .75, b = Math.PI * 1.5;
    x.strokeStyle = "#16202C"; x.beginPath(); x.arc(128, 128, 104, a, a + b); x.stroke(); x.strokeStyle = "#7FC0FF"; x.beginPath(); x.arc(128, 128, 104, a, a + b * k); x.stroke();
    x.fillStyle = "#EAF4FF"; x.textAlign = "center"; x.font = "600 84px Geist, system-ui, sans-serif"; x.fillText(grados + "°", 137, 152); x.fillStyle = "#7FA6CC"; x.font = "500 21px 'Martian Mono', monospace"; x.fillText("CPU", 128, 192); t.needsUpdate = true;
  } }; return t;
}

/** rótulo de texto como textura (canto de la gráfica, etiqueta de la fuente, grabado del procesador) */
function rotulo(T, w, h, alto, pinta) { const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext("2d"); x.textAlign = "center"; x.textBaseline = "middle"; pinta(x, c.width, c.height); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }

export async function mundo(T, rend, cal, aviso = () => {}) {
  const sf = cal.tex, an = Math.min(8, rend.capabilities.getMaxAnisotropy()); let hecho = 0; const paso = p => p.then(r => (aviso(++hecho / 11), r));
  const [fijo, movil, vent, f1, f2, m1, m2, v1, s1, s2, pistas] = await Promise.all([...["fijo", "movil", "vent"].map(n => modelos(T, n)), ...["f1", "f2", "m1", "m2", "v1", "s1", "s2"].map(n => textura(T, n + sf)), textura(T, "pistas" + sf, an)].map(paso));
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .05, 60), M = materiales(T, { pistas }), { u } = M, raiz = new T.Group(); esc.add(raiz); esc.environment = estudio(T, rend);
  const malla = (g, m, a = raiz) => { const o = new T.Mesh(g, m); a.add(o); return o; };
  // lo que no se mueve
  const mf = M.pbr("FIJO", { t1: f1, t2: f2 }); malla(fijo.fijo, mf); malla(fijo.pcb, M.pbr("PCB", { t1: f1, t2: f2 })); const cable = malla(fijo.cable_gpu, mf);
  // ventiladores: marcos, aspas y aros en tres dibujos para los siete
  const inst = (g, m, sitios, grupo) => { const o = new T.InstancedMesh(g.clone(), m, sitios.length), d = new T.Object3D(), a = new Float32Array(sitios.length * 2); sitios.forEach(([x, y, z, rx, ry, k = 0], i) => { d.position.set(x, y, z); d.rotation.set(rx, ry, 0, "YXZ"); d.updateMatrix(); o.setMatrixAt(i, d.matrix); a[i * 2] = k; a[i * 2 + 1] = i * 1.7; }); o.geometry.setAttribute("aG", new T.InstancedBufferAttribute(a, 2)); o.frustumCulled = false; (grupo || raiz).add(o); return o; };
  const mv = M.pbr("VENT", { t1: v1 }), mr = M.pbr("VENT", { t1: v1 }); mr.defines.GIRA = "uAng"; inst(vent.vent_marco, mv, C.VENT); inst(vent.vent_rotor, mr, C.VENT);
  const aro = inst(vent.luz_vent, M.led(u.uVF, true), C.VENT);
  const detras = inst(vent.luz_vent, aro.material, C.VENT.map(([x, y, z, rx, ry, k]) => [x, y, z, rx + (rx ? Math.PI : 0), ry + (rx ? 0 : Math.PI), k]));
  // gráfica: un grupo con su centro como eje, y dentro las capas del despiece
  const pose = { value: 0 }, poseB = { value: 0 }, poseS = { value: 0 }, mg = M.pbr("MOVIL", { t1: m1, t2: m2, pose }), gpu = new T.Group(), eje = new T.Group(), capa = {}; gpu.add(eje); eje.position.set(0, -.70, -.28); raiz.add(gpu);
  for (const n of ["gpu_placa", "gpu_disipador", "gpu_carcasa", "gpu_trasera"]) capa[n] = malla(movil[n], n === "gpu_placa" ? M.pbr("MOVIL", { t1: m1, t2: m2, pose, extra: { uDG: { value: 0 }, __f: "uniform float uDG;\n" }, emis: `{ vec2 q = vL.xy - vec2(-.18, .66); vec2 a = abs(q); float r = max(a.x, a.y), z = step(vL.z, .013) * step(.30, r) * step(r, .56);
      float eje = a.x > a.y ? q.y : q.x, l = abs(fract(eje * 26.) - .5), w = fwidth(eje * 26.); float linea = smoothstep(.30 + w, .30 - w, l) * step(min(a.x, a.y), .34); float f = r * 3. + uT * .6 + fract(sin(floor(eje * 26.) * 7.13) * 43.7); float p = smoothstep(0., .4, fract(f)) * smoothstep(1., .7, fract(f));
      totalEmissiveRadiance += uAcento * z * linea * uDG * (.22 + 3.2 * p * p); }` }) : mg, eje);
  const datosGPU = capa.gpu_placa.material; let uDG; { const o = datosGPU.onBeforeCompile; datosGPU.onBeforeCompile = s => { o(s); uDG = s.uniforms.uDG; }; }
  const mrg = M.pbr("VENT", { t1: v1, pose }); mrg.defines.GIRA = "uAngG"; mrg.defines.GRAFICA = 1; const rotG = inst(vent.gpu_rotor, mrg, C.VENT_G.map(x => [x, .70, 0, 0, 0, 0]), eje), lg = malla(vent.luz_gpu, M.led(u.uGPU), eje);
  const txt = [], letrero = (w, h, pinta, op, padre, x, y, z, rx = 0) => { const t = rotulo(T, w, h, 0, pinta), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, ...op })); m.position.set(x, y, z); m.rotation.x = rx; padre.add(m); txt.push(t); return m; }, mono = "'Martian Mono', monospace";
  const lt = letrero(.62, .085, (x, w, h) => { x.fillStyle = "#fff"; x.font = `600 ${h * .78}px ${mono}`; x.fillText("JASANCHO LAB", w / 2, h * .54, w * .96); }, { blending: T.AdditiveBlending }, eje, .72, 1.4025, .335, -Q);
  letrero(1.12, .5, (x, w, h) => { x.fillStyle = "#111418"; x.fillRect(0, 0, w, h); x.strokeStyle = "#3a424d"; x.lineWidth = 3; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = "#aeb7c2"; x.font = `600 ${h * .2}px ${mono}`; x.fillText("JASANCHO LAB", w / 2, h * .32); x.fillStyle = "#6f7a87"; x.font = `500 ${h * .115}px ${mono}`; x.fillText("ATX 3.1 · 1000 W", w / 2, h * .56); x.fillText("80 PLUS GOLD", w / 2, h * .74); }, { color: "#8a8f96", transparent: false, depthWrite: true }, raiz, -1.37, .68, 1.712);
  // procesador, bloque, memoria y SSD
  const cpu = malla(movil.cpu, M.pbr("MOVIL", { t1: m1, t2: m2, pose: poseB })); cpu.position.set(...C.CPU); const gr = letrero(.26, .2, (x, w, h) => { x.fillStyle = "#23262b"; x.font = `600 ${h * .15}px ${mono}`; x.fillText("JASANCHO LAB", w / 2, h * .3); x.font = `500 ${h * .105}px ${mono}`; x.fillText("X1 · 16 NÚCLEOS", w / 2, h * .52); x.fillText("HECHO CON CÓDIGO", w / 2, h * .7); }, { opacity: .8 }, cpu, 0, 0, .0466);
  const bloque = new T.Group(); raiz.add(bloque); malla(movil.bloque, M.pbr("MOVIL", { t1: m1, t2: m2, pose: poseB, emis: "totalEmissiveRadiance += uCalorC * uCalor * .5 * smoothstep(.036, .0, vL.z);" }), bloque); malla(vent.luz_bloque, M.led(u.uComp), bloque);
  const tp = pantalla(T), lcd = new T.Mesh(new T.CircleGeometry(.30, 48), new T.MeshBasicMaterial({ map: tp, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); lcd.position.z = .4725; bloque.add(lcd);
  const plano = C.RAM.map(p => [...p, 0, 0]), ram = new T.InstancedMesh(movil.ram, M.pbr("MOVIL", { t1: m1, t2: m2 }), 4), lr = new T.InstancedMesh(vent.luz_ram, M.led(u.uRam, false, .95), 4), d = new T.Object3D(); plano.forEach(([x, y, z], i) => { d.position.set(x, y, z); d.updateMatrix(); ram.setMatrixAt(i, d.matrix); lr.setMatrixAt(i, d.matrix); }); ram.frustumCulled = lr.frustumCulled = false; raiz.add(ram, lr);
  const ssd = new T.Group(); ssd.position.set(...C.SSD); raiz.add(ssd); const ms = M.pbr("MOVIL", { t1: m1, t2: m2, pose: poseS }); malla(movil.ssd, ms, ssd); const tapa = malla(movil.ssd_tapa, ms, ssd);
  malla(vent.luz_placa, M.led(u.uComp)); const boton = { value: new T.Color(0) }; malla(vent.luz_boton, M.led(boton));
  const cristal = malla(vent.cristal, M.cristal); cristal.renderOrder = 20;
  // luz de acercamiento: sale de cerca de la cámara y mira al punto de interés
  const foco = new T.SpotLight("#fff", 0, 0, .5, 1, 0); esc.add(foco, foco.target); const contra = new T.SpotLight("#BFDcFF", 0, 0, .5, 1, 0); esc.add(contra, contra.target);
  const fl = flujos(T, { u, cal, canales: fijo.rad_canales, raiz });
  // suelo: luz horneada + reflejo de la torre que se difumina al alejarse
  const refl = { value: null }, suelo = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShaderMaterial({ uniforms: { s1: { value: s1 }, s2: { value: s2 }, refl, vp: { value: new T.Matrix4() }, uCielo: u.uCielo, uClave: u.uClave, uVF: u.uVF, uVT: u.uVT, uComp: u.uComp, op: { value: 1 }, px: { value: new T.Vector2() } },
    vertexShader: "uniform mat4 vp; varying vec3 w; varying vec4 r; varying vec2 vU; void main(){ vU = uv; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; r = vp * p; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: `uniform sampler2D s1, s2, refl; uniform vec3 uVF, uVT, uComp; uniform vec2 px; uniform float uCielo, uClave, op; varying vec3 w; varying vec4 r; varying vec2 vU;
      void main(){ vec2 q = vec2(vU.x, 1. - vU.y); vec3 a = texture2D(s1, q).rgb, b = texture2D(s2, q).rgb; a *= a; b *= b; vec3 irr = vec3(a.r * uCielo * .4 + a.g * 1.6 * uClave) + b.r * .35 * uVF + b.g * .35 * uVT + a.b * .6 * uComp;
        vec3 V = normalize(cameraPosition - w); float F = .10 + .75 * pow(1. - V.y, 3.), dd = clamp(length(max(abs(w.xz - vec2(0., .75)) - vec2(2.4, 1.2), 0.)) * .5, 0., 1.); vec3 e = vec3(0.); vec2 c = r.xy / r.w * .5 + .5;
        #ifdef REFL
          float tot = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float k = exp(-float(i * i + j * j) * .3); e += min(texture2D(refl, c + vec2(i, j) * px * (1. + dd * 5.)).rgb, vec3(3.)) * k; tot += k; } e /= tot;
        #endif
        vec3 col = irr * vec3(.040, .043, .048) + e * F * (1. - dd * .55); float l = length((w.xz - vec2(0., .8)) * vec2(.92, 1.)); gl_FragColor = vec4(col, (1. - smoothstep(3.2, 7.4, l)) * exp(-l * l * .035) * op); }` , transparent: true, depthWrite: false })); suelo.rotation.x = -Q; suelo.position.set(0, 0, .8); esc.add(suelo); suelo.renderOrder = -1;
  // fondo de estudio: un resplandor muy tenue detrás de la torre para que se recorte
  const telon = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, x: { value: 0 }, asp: { value: 1 } }, vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: "uniform float k, x, asp; varying vec2 p; void main(){ vec2 q = vec2((p.x - x) * min(asp, 1.8), p.y * 1.05 - .08); float d = dot(q, q); gl_FragColor = vec4(vec3(.030, .038, .052) * k * exp(-d * 1.15), 1.); }" })); telon.frustumCulled = false; telon.renderOrder = -10; esc.add(telon);
  let rtR = null; const camR = new T.PerspectiveCamera(); if (cal.refl) suelo.material.defines = { REFL: 1 };

  const col = n => new T.Color(C.COLOR[n]), frio = col("frio"), hielo = col("hielo"), blanco = col("blanco"), v = new T.Vector3(); let asp = 1, alto = 1, rpmA = 0, tiempo = 0; esc.background = new T.Color(0); const FIN = new T.Vector3(.35, 2.25, 4.6), INI = new T.Vector3(C.GPU[0], C.GPU[1] - .28, C.GPU[2] + .70);

  return {
    esc, cam, u,
    tam(w, h, dpr) { asp = w / h; alto = h; if (cal.refl) { rtR?.dispose(); rtR = new T.WebGLRenderTarget(Math.max(2, w * dpr * cal.refl | 0), Math.max(2, h * dpr * cal.refl | 0), { type: T.HalfFloatType }); refl.value = rtR.texture; suelo.material.uniforms.px.value.set(1 / rtR.width, 1 / rtR.height); } },
    /** e = estado de GSAP, dt = segundos desde el fotograma anterior (solo para lo que gira o fluye) */
    pon(e, dt) {
      tiempo += dt; rpmA += dt * e.rpm * 6.6; u.uAng.value = -rpmA % 62.83185; u.uAngG.value = -rpmA * 1.12 % 62.83185; u.uT.value = tiempo % 1000;
      const L = e.luz; u.uCielo.value = L.cielo; u.uClave.value = L.clave; u.uVF.value.copy(frio).multiplyScalar(L.vf); u.uVT.value.copy(frio).lerp(hielo, .35).multiplyScalar(L.vt); u.uComp.value.copy(hielo).lerp(blanco, .3).multiplyScalar(L.comp); u.uRam.value.copy(frio).lerp(hielo, .55).multiplyScalar(L.comp * (1 + e.datos.ram * .5)); u.uGPU.value.copy(hielo).multiplyScalar(L.gpu); boton.value.copy(blanco).multiplyScalar(L.boton * 1.6);
      u.uDatos.value.set(e.datos.ram, e.datos.gpu, e.datos.ssd, e.datos.chip); u.uBorde.value.copy(blanco).multiplyScalar(L.borde * .55); u.uBloque.value = e.bloque; u.uSSD.value = e.ssd; u.uCalor.value = e.calor;
      { const t = telon.material.uniforms; t.k.value = L.fondo; t.x.value = asp > 1.2 ? e.marco.x : 0; t.asp.value = asp; } esc.environmentIntensity = L.entorno; esc.environmentRotation.set(0, L.giro, 0);
      // cámara; en pantallas estrechas abre el objetivo y se aleja lo justo para que quepa lo mismo a lo ancho
      const est = Math.max(0, 1.55 - asp) / 1.55; cam.position.set(e.cam.x, e.cam.y, e.cam.z); v.set(e.mira.x, e.mira.y, e.mira.z); cam.position.sub(v).multiplyScalar(1 + est * .55).add(v); cam.fov = Math.min(64, e.fov * (1 + est * .75)); cam.aspect = asp; cam.lookAt(v); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] -= e.marco.x * Math.min(1, Math.max(0, (asp - 1) / .5)); cam.projectionMatrix.elements[9] -= e.marco.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
      foco.intensity = L.foco * 2.2; contra.intensity = L.foco * 1.1; v.set(e.foco.x, e.foco.y, e.foco.z); foco.target.position.copy(v); contra.target.position.copy(v); foco.position.set(1.6, 1.9, 1.2).applyQuaternion(cam.quaternion).add(cam.position); contra.position.set(-3.4, 2.4, -.4).applyQuaternion(cam.quaternion).add(cam.position);
      const dF = foco.position.distanceTo(v), dC = contra.position.distanceTo(v); foco.angle = Math.atan(2.1 / dF); contra.angle = Math.atan(2.4 / dC);
      // gráfica
      const g = e.gpu, z = g.z; gpu.position.set(mez(INI.x, FIN.x, g.x), mez(INI.y, FIN.y, g.x), mez(INI.z, FIN.z, z)); gpu.rotation.set(mez(Q, -.10, g.rx), g.ry * .72, 0, "YXZ"); pose.value = Math.min(1, z * .5 + g.abre * .5 + g.rx * .3);
      const a = g.abre; capa.gpu_carcasa.position.z = lg.position.z = 1.7 * a + 1.5 * g.datos; rotG.position.z = .47 + 2.15 * a + 1.6 * g.datos; capa.gpu_disipador.position.z = .72 * a + 1.15 * g.datos; capa.gpu_placa.position.z = -.75 * a; capa.gpu_trasera.position.z = -1.45 * a; if (uDG) uDG.value = g.datos;
      lt.material.color.copy(blanco).multiplyScalar(L.gpu * 1.7); lt.position.z = .335 + 1.7 * a + 1.5 * g.datos; cable.visible = g.cable < .99; cable.position.y = -1.25 * g.cable;
      bloque.position.set(C.BLOQUE[0], C.BLOQUE[1], C.BLOQUE[2] + e.bloque * .95); poseB.value = e.bloque; tapa.position.set(0, e.ssd * .22, e.ssd * .5); tapa.rotation.x = -e.ssd * .62; poseS.value = Math.min(1, e.ssd * 1.4);
      const grados = Math.round(31 + 14 * Math.min(1, e.rpm) + 8 * e.calor + 4 * e.corriente); tp.userData.pinta(grados, grados / 90); lcd.material.color.setScalar(Math.min(1.6, L.comp * 1.6));
      M.cristal.userData.op.value = e.cristal; cristal.visible = e.cristal > .01; 
      suelo.visible = e.suelo > .01; suelo.material.uniforms.op.value = e.suelo; fl.pon(e, tiempo);
    },
    /** reflejo del suelo: la misma escena vista desde debajo, a poca resolución y solo cuando el suelo se ve */
    refleja(e) {
      if (!rtR || e.suelo < .02) return; const m = cam.matrixWorld.elements; camR.position.set(cam.position.x, -cam.position.y, cam.position.z); v.set(cam.position.x - m[8], -(cam.position.y - m[9]), cam.position.z - m[10]); camR.lookAt(v); camR.updateMatrixWorld(); camR.projectionMatrix.copy(cam.projectionMatrix);
      suelo.material.uniforms.vp.value.multiplyMatrices(camR.projectionMatrix, camR.matrixWorldInverse.copy(camR.matrixWorld).invert()); suelo.visible = telon.visible = false; const c = cristal.visible; cristal.visible = false; const bg = esc.background; esc.background = null; rend.setRenderTarget(rtR); rend.setClearColor(0, 1); rend.clear(); rend.render(esc, camR); rend.setRenderTarget(null); esc.background = bg; suelo.visible = telon.visible = true; cristal.visible = c;
    },
    proyecta(p, o) { v.set(...p).project(cam); o.x = v.x * .5 + .5; o.y = .5 - v.y * .5; o.v = v.z < 1; return o; },
    fuera() { esc.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose?.(); }); [f1, f2, m1, m2, v1, s1, s2, pistas, tp, ...txt, esc.environment].forEach(t => t.dispose()); rtR?.dispose(); },
  };
}
