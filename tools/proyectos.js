// Escena de Proyectos: siete racks en arco alrededor de la consola (los seis bloques y «Otros proyectos»: lista RACKS de index.html). Mueble, frontales, consola y suelo vienen de Blender
// (tools/blender/proyectos.py); aquí va lo que se mueve o cambia: puertas, cajones, luces, bobinas, radar, cables, pantalla y etiquetas.
function __tele() {                                                                             // pantalla con la imagen de cada proyecto; si hay más de uno, va cambiando de canal
  const W = 512, H = 380, c = document.createElement("canvas"), g = c.getContext("2d"), fotos = []; c.width = W; c.height = H; let va = 0, reloj = 0;
  const tex = new p.CanvasTexture(c); tex.colorSpace = p.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
  const pinta = i => {
    g.fillStyle = "#0B0D0C"; g.fillRect(0, 0, W, H); const f = fotos[i]; if (f) { const k = Math.max(W / f.width, H / f.height), w = f.width * k, h = f.height * k; g.filter = "brightness(1.45) saturate(1.1)"; g.drawImage(f, (W - w) / 2, (H - h) / 2, w, h); g.filter = "none"; }
    g.fillStyle = "rgba(0,0,0,.16)"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5);                 // líneas de barrido
    const v = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * .82); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = v; g.fillRect(0, 0, W, H); tex.needsUpdate = true;
  };
  OTROS.slice(0, 6).forEach((o, i) => { const f = new Image(); f.onload = () => { fotos[i] = f; if (i === va) { pinta(i); __go(400); } }; f.src = "/vendor/otros/" + o.img[0].f.replace(/\.webp$/, "-m.webp"); }); pinta(0);
  const malla = new p.Mesh(Fs(.45, .335, .02), new p.MeshBasicMaterial({ map: tex, toneMapped: false }));
  return { malla, tick(dt) { if (OTROS.length < 2 || !dt) return; reloj += dt; if (reloj > 5) { reloj = 0; va = (va + 1) % Math.min(6, OTROS.length); pinta(va); } } };
}
function wx(s) {
  return Yn(s, e => {
    const { scene } = e, n = RACKS.length, R = 4.4, O = new p.Vector3(0, 0, .6), W = .95, H = 2.2, D = .95, ZF = D / 2 - .03, YS = [1.19, .9, .61, .32], YM = 1.632, YC = 2.035, mono = '"Courier New", monospace';
    const nom = j => (LANG === "en" && PROJECTS_EN[j.id] || {}).host || j.host;             // nombre del equipo; solo cambia con el idioma el de «Otros proyectos»
    const up = j => j.status === "ok" ? je.ok : je.warn, fine = matchMedia("(pointer:fine)").matches;
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y con antialias de 4 muestras
    qn(scene, { size: 8, key: 1.2 }); pi(scene, { y: 5, z: -.4, i: 3, dist: 18 });
    e.rig = new Dn(e.camera, { target: [0, .55, -.15], r: 14.6, th: 0, ph: 1.1, sway: .12 });
    let tele = null;                                                                         // el televisor de «Otros proyectos»
    const all = new p.Group(); all.visible = false; scene.add(all);                         // nada a la vista hasta que el modelo está entero
    let ready = false, start = null;

    const TW = 540, TH = 310, plate = k => [k % 2 * 270 / TW, (100 + (k >> 1) * 105) / TH, (k % 2 * 270 + 252) / TW, (202 + (k >> 1) * 105) / TH];
    const quieto = __m3quads([[-.09, YC + .008, D / 2 - .028, .535, .096, 0, 0, 535 / TW, 96 / TH], ...[0, 2, 3].map(k => [-.185, YS[k] + .032, ZF - .006, .252, .102, ...plate(k)])]), movil = __m3quads([[-.185, .032, -.006, .252, .102, ...plate(1)]]);
    const rotulos = (j, i, c) => ct(TW, TH, (g, w, h) => {
      const l = g.createLinearGradient(0, 0, 0, 96); l.addColorStop(0, "#E9E6DE"); l.addColorStop(1, "#B9B6AE"); g.fillStyle = l; g.fillRect(0, 0, w, 98); g.fillStyle = c; g.fillRect(0, 0, 16, 98); g.fillStyle = "#24221E";
      g.font = "700 54px Helvetica, Arial, sans-serif"; g.fillText(nom(j).toUpperCase(), 36, 67); g.font = "700 26px " + mono; g.textAlign = "right"; g.fillStyle = "#6A6353"; g.fillText("RACK-0" + (i + 1), 520, 63); g.textAlign = "left";
      for (let k = 0; k < 4; k++) {
        const x = k % 2 * 270, y = 100 + (k >> 1) * 105, t = tx((j.stack || [])[k] || nom(j)); g.fillStyle = "#EDE6D4"; g.fillRect(x, y, 266, 103); g.fillStyle = "#1F1D19";
        let z = 38, r; do {                                                                   // en una o dos líneas, lo más grande que quepa
          g.font = `700 ${z}px Helvetica, Arial, sans-serif`; r = [""]; for (const q of t.split(" ")) { const a = (r[r.length - 1] + " " + q).trim(); if (g.measureText(a).width <= 226 || !r[r.length - 1]) r[r.length - 1] = a; else r.push(q.replace("·", "")); } r = r.map(a => a.replace(/ ·$/, "")).filter(Boolean); z -= 2;
        } while (z > 18 && (r.length > 2 || r.some(a => g.measureText(a).width > 226)));
        r.forEach((a, q) => g.fillText(a, x + 16, y + 52 + z * .38 + (q - (r.length - 1) / 2) * (z + 6)));
      }
    });

    // --- racks ---
    const bola = new p.SphereGeometry(.5, 12, 8), barra = Re(.015, .17, .014, .005), tmp = new p.Object3D(), radar = { value: 0 }, reels = [];
    const T = RACKS.map((j, i) => {
      const a = (i / Math.max(1, n - 1) - .5) * Math.min(2.35, .336 * (n - 1)), g = new p.Group(), inner = new p.Group(), dr = new p.Group(), hinge = new p.Group(), col = new p.Color(AREA_C[j.area] || AREA_C[j.cats[0]] || je.vio).getStyle();
      g.position.set(Math.sin(a) * R, 0, O.z - Math.cos(a) * R); g.rotation.y = -a; g.add(inner); all.add(g); dr.position.set(0, YS[1], ZF); hinge.position.set(-W / 2 + .01, 0, D / 2 + .012); inner.add(dr, hinge);
      const tag = rotulos(j, i, col), tm = new p.MeshStandardMaterial({ map: tag.tex, color: "#D8D8D8", roughness: .9, metalness: 0, envMapIntensity: .5 });
      for (const [q, c] of [[quieto, inner], [movil, dr]]) { const m = new p.Mesh(q, tm); m.receiveShadow = true; c.add(m); }
      const bars = new p.InstancedMesh(barra, Xn(col, .55, "#1A1410"), 4); bars.frustumCulled = false; inner.add(bars); const bar = (k, z) => { tmp.position.set(-.35, YS[k], ZF - .006 + z); tmp.updateMatrix(); bars.setMatrixAt(k, tmp.matrix); bars.instanceMatrix.needsUpdate = true; }; for (let k = 0; k < 4; k++) bar(k, 0);
      const leds = new Hi(inner, 16), led2 = new Hi(dr, 4); leds.mesh.geometry = led2.mesh.geometry = bola;
      const fijo = (x, y, z, d, c) => { leds.on[leds.add(new p.Vector3(x, y, z), [d, d, d * .6], c, 0)] = true; }; fijo(.3, YC + .02, D / 2 - .012, .056, up(j)); if (j.id === "wazuh") [je.alert, Ne.AMBER, je.ok].forEach((c, k) => leds.add(new p.Vector3(.28, YM + .19 - k * .1, ZF + .006), [.062, .062, .05], c, k === 2 ? .02 : .05 + k * .05));
      YS.forEach((y, k) => [je.ok, Ne.AMBER, Ne.AMBER, col].forEach((c, q) => (k === 1 ? led2 : leds).add(new p.Vector3(-.295 + q * .045, (k === 1 ? 0 : y) - .085, (k === 1 ? 0 : ZF) + .002), [.024, .024, .014], c, .1 + q * .04)));
      const luna = new p.Mesh(new p.PlaneGeometry(W - .14, 1.62), px(Ne.SMOKE, .2)); luna.position.set((W - .02) / 2, 1.03, .004); hinge.add(luna);
      const pool = bt(col, 1.7, .16); pool.position.set(0, .06, .78); inner.add(pool);
      const hit = new p.Mesh(new p.BoxGeometry(W + .06, H + .1, D + .1)); hit.visible = false; hit.position.y = H / 2 + .05; hit.userData.pick = i; inner.add(hit); e.pickables.push(hit);      // el ratón prueba contra una caja, no contra miles de triángulos
      const dir = new p.Vector3(-Math.sin(a), 0, Math.cos(a)), P = d => g.position.clone().addScaledVector(dir, d).setY(.027), cable = Wi(new p.LineCurve3(P(.6), P(R - .84)), col, .017, .55 + i * .03, 3); all.add(cable);
      const lb = _n(e, `<b><i style="background:${up(j)};box-shadow:0 0 8px ${up(j)}"></i>${esc(nom(j))}</b>`, g, "hn rk", H + .17);
      return { j, tag, g, inner, dr, hinge, bars, bar, leds, led2, pool, cable, lb, a, col, door: 0, gDoor: 0, open: 0, lift: 0, dim: 0, gDim: 0, d: "" };
    });

    // --- consola ---
    const con = new p.Group(); con.position.copy(O); all.add(con);
    let sel = -1, hov = null, shown = -2;
    const term = ct(512, 384, (g, w, h, k = -1) => {
      g.fillStyle = "#120A02"; g.fillRect(0, 0, w, h); g.font = "700 28px " + mono; g.shadowColor = g.fillStyle = Ne.AMBER; g.shadowBlur = 9; g.fillText("core-sw# show racks", 24, 48);
      RACKS.slice(0, 7).forEach((j, i) => { const y = 98 + i * 40; if (i === k) { g.shadowBlur = 0; g.fillRect(14, y - 28, w - 28, 38); g.fillStyle = "#120A02"; } g.fillText(`${i === k ? ">" : " "} ${String(i + 1).padStart(2, "0")} ${nom(j).padEnd(11)}${j.status === "ok" ? "up" : "wip"}`, 24, y); g.fillStyle = Ne.AMBER; g.shadowBlur = 9; }); cs(g, w, h);
    });
    const show = k => { if (k !== shown) { shown = k; term.redraw(k); } };
    const scr = new p.Mesh(Fs(.47, .35, .028), new p.MeshBasicMaterial({ map: term.tex, toneMapped: false })), glow = bt(Ne.AMBER, 1.3, .08); scr.position.set(0, 1.11, .096); glow.position.set(0, 1.11, .4); con.add(scr, glow);
    const lamps = new Hi(con, 12); lamps.mesh.geometry = bola;                                 // dos filas de pilotos en el puente izquierdo
    { const b = new p.Object3D(), c = new p.Object3D(), d = new p.Object3D(); b.position.set(-.66, .765, -.17); b.rotation.y = .2; c.position.set(0, .183, .069); c.rotation.x = -(Math.PI / 2 - Math.atan2(.25, .22)); b.add(c); c.add(d); con.updateMatrixWorld(true);
      for (let i = 0; i < 12; i++) { d.position.set(-.19 + i % 6 * .076, .092 - (i / 6 | 0) * .045, .002); b.updateMatrixWorld(true); lamps.add(new p.Vector3().setFromMatrixPosition(d.matrixWorld), [.03, .03, .03], i % 5 === 3 ? "#FF6A4A" : Ne.AMBER, .1 + i % 5 * .04); } }
    _n(e, "<b>core-sw</b>", con, "hn", 1.52);

    // --- foco sobre el rack que se abre ---
    const haz = new p.Mesh(new p.CylinderGeometry(.35, 1, 4.2, 32, 1, true), new p.MeshBasicMaterial({ color: "#8CC8FF", transparent: true, opacity: 0, blending: p.AdditiveBlending, depthWrite: false, side: p.DoubleSide, toneMapped: false })); haz.visible = false; all.add(haz);

    // --- piezas de Blender ---
    const frente = { sri: ["rejilla", "puertos", "mandos"], samba: ["discos", "mandos", "rejilla"], docker: ["puertos", "turbinas", "discos"], aws: ["cinta", "rejilla", "turbinas"], pfsense: ["puertos", "mandos", "rejilla"], wazuh: ["mandos", "cinta", "discos"], otros: ["cinta", "turbinas", "rejilla"] }, caras = Object.keys(frente);
    __m3load(e, "proyectos", { sala: ["sala"], suelo: ["suelo"], mueble: ["caja", "puerta"], frentes: [...caras, "discos", "puertos", "rejilla", "turbinas", "mandos", "cinta", "bobina"], bandeja: ["bandeja"] }, { suelo: __m3suelo(13.4, 6.48, .72, 6.498, 5.9) }).then(m => {
      m.suelo.castShadow = false; all.add(m.sala, m.suelo);
      T.forEach((t, i) => {
        const c = frente[t.j.id] ? t.j.id : caras[i % caras.length]; t.inner.add(m.caja.clone(), __m3une([[m[c], 0, YM, ZF], ...frente[c].map((u, k) => [m[u], 0, YS[k ? k + 1 : 0], ZF])])); t.hinge.add(m.puerta.clone()); t.tray = m.bandeja.clone(); t.tray.visible = false; t.dr.add(m.discos.clone(), t.tray);
        if (t.j.id === "aws") for (const k of [-1, 1]) { const b = m.bobina.clone(); b.position.set(k * .185, YM + .062, ZF - .014); b.castShadow = false; t.inner.add(b); reels.push(b); }
        if (t.j.id === "otros") { tele = __tele(); tele.malla.position.set(-.125, YM + .03, ZF - .02); t.inner.add(tele.malla); }
        if (t.j.id === "wazuh") { const r = new p.Mesh(new p.CircleGeometry(.197, 48), new p.ShaderMaterial({
          uniforms: { t: radar }, toneMapped: false, vertexShader: "varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
          fragmentShader: `uniform float t; varying vec2 v;
            float eco(vec2 q, float a){ float g = mod(a - atan(q.y, q.x), 6.28318); return smoothstep(.1, .02, length(v - q)) * exp(-g * .55); }
            void main(){ float r = length(v), w = fwidth(r) * 1.2, a = -t * .9, g = mod(atan(v.y, v.x) - a, 6.28318), k = abs(fract(r * 3. + .5) - .5) / 3.; vec2 e = abs(v) / fwidth(v);
              float l = max(1. - smoothstep(0., w, k), 1. - min(1., min(e.x, e.y))) * min(1., .02 / w + .35);
              vec3 c = vec3(.004, .03, .018) + vec3(.03, .22, .12) * l + vec3(.05, .55, .28) * exp(-g * 1.6);
              c += vec3(.35, 1.3, .7) * (eco(vec2(.38, .42), -a) + eco(vec2(-.5, .18), -a)) + vec3(1.5, .3, .18) * eco(vec2(.2, -.56), -a);
              gl_FragColor = vec4(c * (1. - .35 * r * r), 1.);
              #include <colorspace_fragment>
            }` })); r.position.set(-.15, YM, ZF - .012); t.inner.add(r); }
      });
      return [m.sala, m.suelo, m.caja, m.sri, m.bandeja].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});      // texturas y sombreadores listos antes de enseñarla
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err); const osc = ae("#2B2925", .6);
      T.forEach(t => { [-1, 1].forEach(k => L(Re(.05, H, D, .015), pt(), k * W / 2, H / 2, 0, t.inner)); L(Re(W + .08, .08, D + .06, .02), pt(), 0, H + .04, 0, t.inner); L(Re(W - .1, H - .1, .04, .01), osc, 0, H / 2, D / 2 - .1, t.inner); YS.forEach((y, k) => L(Re(.81, .27, .04, .01), pt(), 0, k === 1 ? 0 : y, k === 1 ? -.03 : ZF - .03, k === 1 ? t.dr : t.inner)); });
      L(new p.CylinderGeometry(6.55, 6.62, .2, 64), ae("#8C887E", .7), 0, -.1, -.2, all); L(Re(1.9, .06, .95, .02), ae("#8A5A34", .5), 0, .74, 0, con); L(Re(1.7, .66, .7, .02), pt(), 0, .36, 0, con); L(Re(.62, .54, .4, .03), pt(), 0, 1.06, -.12, con);
    }).finally(() => { ready = e.ready = all.visible = true; e.__cl = null; e.__ch2 = NaN; __go(1200); });

    // --- lo que usa la página ---
    let idle = 0, foco = -1, brillo = 0, golpe = 0;
    const marca = () => e.outline([hov != null ? T[hov].inner : null, sel >= 0 ? T[sel].inner : null]);
    e.select = (i, fly = true) => {
      sel = i; marca(); show(i); T.forEach((t, k) => { t.gDoor = k === i ? 1 : 0; t.lb.el.classList.toggle("on", k === i); });
      if (fly && i >= 0) { const t = T[i], q = t.g.position; e.rig.go({ target: [q.x * .92, 1.05, q.z * .92 + .25], r: 6.2, th: -t.a * .85, ph: 1.22, k: 2.2 }); idle = 0; }
    };
    e.focus = i => { const t = T[i], q = t.g.position; foco = i; golpe = 1; e.select(i, false); e.rig.go({ target: [q.x * .9, 1.2, q.z * .9 + .2], r: 5.2, th: -t.a * .85, ph: 1.18, k: 3.2 }); idle = -999; haz.position.set(q.x, 2.1, q.z); };
    e.unfocus = () => { if (foco < 0) return; T[foco].gDoor = 0; foco = -1; e.rig.goHome(1.4); idle = 0; };
    e.screenOf = i => {
      const t = T[i]; if (!t) return null; const v = t.g.localToWorld(new p.Vector3(0, 1.3, .4)).project(e.camera), r = e.el.getBoundingClientRect(), b = e.bleed;
      return { x: r.left - b + (v.x + 1) / 2 * (r.width + 2 * b), y: r.top - b + (1 - v.y) / 2 * (r.height + 2 * b) };
    };
    let habla = LANG; e.relabel = () => { if (habla === LANG) return; habla = LANG; T.forEach(t => { t.lb.el.querySelector("b").lastChild.textContent = nom(t.j); t.tag.redraw(); }); term.redraw(shown); };
    e.home = () => e.rig.goHome(1.6); e.poke = () => { idle = 0; };
    e.filter = c => T.forEach(t => { t.gDim = c === "Todos" || t.j.cats.includes(c) ? 0 : 1; });
    e.onHover = i => { hov = i; T.forEach((t, k) => t.lb.el.classList.toggle("hv", k === i)); marca(); show(i ?? sel); if (i != null && fine && window.prShow) window.prShow(i, false, true); };
    e.onPick = i => { window.prShow && window.prShow(i); };
    e.onEnter = () => {};
    e.update = (dt, now, q) => {
      if (!ready) { e.labels.forEach(l => { l.hidden = true; }); return; }
      if (start === null) { start = q; e.labels.forEach(l => { l.hidden = false; }); }
      T.forEach((t, i) => {
        const k = Bt ? 1 : jt(Math.min(1, Math.max(0, (q - start - i * .09) / .9))), z = t.open;
        t.lift = Et(t.lift, hov === i ? .05 : 0, 6, dt); t.inner.position.y = (1 - k) * -2.5 + t.lift; t.inner.visible = k > .01; t.lb.hidden = k < .9;      // al entrar, los racks suben desde el suelo
        t.door = Et(t.door, t.gDoor, 2.6, dt); t.hinge.rotation.y = -qi(Math.min(1, t.door)) * 1.8;
        t.open = Et(t.open, t.gDoor && t.door > .6 ? 1 : 0, 3, dt);                            // el cajón espera a que la puerta esté abierta
        if (t.open !== z) { const o = jt(Math.min(1, t.open)) * (foco === i ? .62 : .5); t.dr.position.z = ZF + o; t.bar(1, o); if (t.tray) t.tray.visible = t.open > .004; }
        t.dim = Et(t.dim, t.gDim, 4, dt); const l = 1 - t.dim * .85, on = sel === i ? 1 : 0; let em = .55 + on * .8, po = .14 + on * .2 + (hov === i ? .1 : 0);
        if (foco === i) { em += golpe * 1.5 + (Bt ? 0 : Math.sin(now * 6) * .15); po = .4 + golpe * .4; }
        t.bars.material.emissiveIntensity = em * l; t.pool.material.opacity = po * l * k; t.cable.tick(Bt ? 0 : dt * (on ? 2.2 : 1)); t.cable.userData.flow.material.opacity = l * k; t.cable.userData.base.material.opacity = .22 * l * k;
        t.leds.mesh.visible = t.led2.mesh.visible = l > .4; t.leds.tick(foco === i ? dt * 2 : dt); t.led2.tick(dt); const d = l.toFixed(2); if (d !== t.d) t.lb.el.style.setProperty("--dim", t.d = d);
      });
      if (tele) tele.tick(Bt ? 0 : dt); lamps.tick(dt); if (!Bt) { radar.value = (radar.value + dt) % 6981.317; reels.forEach(r => { r.rotation.z -= dt * 1.1; }); }
      brillo = Et(brillo, foco >= 0 ? 1 : 0, 3, dt); golpe = Et(golpe, 0, 2.2, dt); haz.visible = brillo > .01; haz.material.opacity = brillo * .025 + golpe * .05;
      idle += dt; if (idle > 14 && sel >= 0 && hov == null) { idle = -999; e.rig.goHome(1.2); }
    };
    show(-1);
  });
}
