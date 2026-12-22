// Escena de Stack: el armario, los siete servidores y la mesa vienen de Blender (tools/blender/rack.py);
// aquí va lo que se mueve o cambia: cajones, luces, palancas, aguja, bobinas, pantallas y etiquetas.
function bx(s) {
  // losas de suelo técnico: la junta y los agujeros se calculan por píxel con su cobertura exacta (nada más fino que un píxel puede parpadear)
  const SUELO = `
    { vec2 P = vec2(vMapUv.x - .5, .5 - vMapUv.y) * 7.24, q = (P + 3.5) / .58333, c = floor(q), f = fract(q), w = fwidth(q) + 1e-5, d = min(f, 1. - f);
      vec2 l = clamp((.015 - d) / w + .5, 0., 1.) * min(vec2(1.), .03 / w); float g = max(l.x, l.y), dentro = step(length(P), 3.478);
      vec2 h = (f - .5) * 7., k = fract(h + .5) - .5; float a = max(w.x, w.y) * 7., cc = length((c + .5) * .58333 - 3.5);
      float o = mix(clamp((.29 - length(k)) / a + .5, 0., 1.), .264, smoothstep(.45, .9, a)) * step(max(abs(h.x), abs(h.y)), 3.) * step(abs(mod(c.y * 7. + c.x * 3., 9.)), .5) * step(cc, 3.05);
      diffuseColor.rgb *= mix(1., (.96 + .08 * fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5)) * (1. - .86 * max(g, o)), dentro); }`;
  return Yn(s, e => {
    const { scene } = e, W = 1.9, D = 1.3, DH = .36, GAP = .035, n = STACK.length, U = .26 + n * (DH + GAP) + .02, E = W - .16, N = D - .12, MX = .365;
    const mono = '"Courier New", monospace', plane = (w, h, map, x, y, z, parent) => { const m = new p.Mesh(new p.PlaneGeometry(w, h), map); m.position.set(x, y, z); parent.add(m); return m; };
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y, a cambio, con antialias de 4 muestras
    qn(scene, { size: 5.5, key: 1.25 }); pi(scene, { x: 1.8, y: 5, z: 3, i: 2.6 });
    e.rig = new Dn(e.camera, { target: [.6, 1.6, 0], r: 10.8, th: .42, ph: 1.2, sway: .1 });

    const all = new p.Group(); all.visible = false; scene.add(all);                         // nada a la vista hasta que el modelo está entero
    let ready = false, start = null;

    // --- panel de mando ---
    const pan = new p.Group(); pan.position.set(0, U + .25, D / 2 + .045); all.add(pan);
    const lamps = new Hi(pan, 18); lamps.mesh.geometry = new p.SphereGeometry(.5, 12, 8);
    for (let i = 0; i < 18; i++) lamps.add(new p.Vector3(-.72 + i * .062, .14, -.014), [.03, .03, .024], i % 6 < 3 ? Ne.AMBER : "#FF6A4A", .12 + i % 5 * .05);
    const lg = new p.CylinderGeometry(.0125, .0075, .075, 10); lg.translate(0, .0375, 0);
    const lever = new p.InstancedMesh(lg, new p.MeshStandardMaterial({ roughness: .35, metalness: .1 }), 15), lv = [], tmp = new p.Object3D(); lever.frustumCulled = false; pan.add(lever);
    const setLever = i => { tmp.position.set(-.72 + i * .0755, -.02, -.008); tmp.rotation.set(Math.PI / 2 - lv[i].a, 0, 0); tmp.updateMatrix(); lever.setMatrixAt(i, tmp.matrix); lever.instanceMatrix.needsUpdate = true; };
    for (let i = 0; i < 15; i++) { const up = Math.random() < .5; lv.push({ up, a: up ? .55 : -.55 }); setLever(i); lever.setColorAt(i, new p.Color(["#B8372B", "#D9902E", "#E8E2D2"][Math.floor(i / 3) % 3])); }
    const disp = ct(384, 96, (g, w, h, t = "") => { g.fillStyle = "#120902"; g.fillRect(0, 0, w, h); g.fillStyle = Ne.AMBER; g.shadowColor = Ne.AMBER; g.shadowBlur = 12; g.font = "700 58px " + mono; g.textAlign = "center"; g.fillText(t, w / 2, 67); });
    plane(.4, .1, new p.MeshBasicMaterial({ map: disp.tex, toneMapped: false }), .62, -.15, -.02, pan);
    plane(.64, .116, new p.MeshStandardMaterial({ map: ct(640, 116, (g, w, h) => {
      const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#E9E6DE"); l.addColorStop(1, "#B4B1A9"); g.fillStyle = l; g.fillRect(0, 0, w, h);
      g.fillStyle = "#24221E"; g.font = "700 60px Helvetica, Arial, sans-serif"; g.fillText("JASANCHO", 22, 80); g.font = "600 30px " + mono; g.fillText("SYSTEM/87", 384, 76); g.fillStyle = "#B23A2E"; g.fillRect(w - 58, 40, 36, 36);
    }).tex, roughness: .35, metalness: .5 }), -.45, -.158, .0085, pan);
    plane(.37, .19, new p.MeshStandardMaterial({ map: ct(444, 228, (g, w, h) => {
      g.fillStyle = "#EFE6CC"; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = "#2A2722"; g.lineWidth = 4; const c = w / 2, b = h + 30, R = 205;
      g.beginPath(); g.arc(c, b, R, -Math.PI * .78, -Math.PI * .22); g.stroke(); g.strokeStyle = "#B5382C"; g.lineWidth = 12; g.beginPath(); g.arc(c, b, R + 6, -Math.PI * .36, -Math.PI * .22); g.stroke();
      for (let i = 0; i <= 10; i++) { const a = -Math.PI * (.78 - .056 * i), k = i % 5 ? 14 : 26; g.strokeStyle = i > 7 ? "#B5382C" : "#2A2722"; g.lineWidth = i % 5 ? 3 : 5; g.beginPath(); g.moveTo(c + Math.cos(a) * R, b + Math.sin(a) * R); g.lineTo(c + Math.cos(a) * (R - k), b + Math.sin(a) * (R - k)); g.stroke(); }
      g.font = "700 34px Helvetica, Arial, sans-serif"; g.textAlign = "center"; g.fillText("LOAD", c, h - 40);
    }).tex, color: "#C4C4C4", roughness: .8, metalness: 0, envMapIntensity: .4 }), .62, .075, -.013, pan);
    const needle = new p.Group(), ng = new p.BoxGeometry(.0045, .165, .003); needle.position.set(.62, -.035, -.008); ng.translate(0, .0925, 0); needle.add(new p.Mesh(ng, new p.MeshStandardMaterial({ color: "#1B1916", roughness: .4 }))); pan.add(needle);
    let na = .5, nt = 0;

    // --- servidores: hueco → cajón que sale; el frontal llega con el modelo ---
    const label = c => ct(786, 222, (g, w, h) => {
      const i = STACK.indexOf(c); g.fillStyle = "#EDE6D4"; g.fillRect(0, 0, w, h); g.fillStyle = c.color; g.fillRect(0, 0, 20, h); g.fillStyle = "#1F1D19";
      let z = 66; g.font = `700 ${z}px Helvetica, Arial, sans-serif`; const t = c.name[LANG] || c.name.es; while (g.measureText(t).width > w - 90 && z > 30) g.font = `700 ${--z}px Helvetica, Arial, sans-serif`;
      g.fillText(t, 50, 98); g.fillStyle = "#6A6353"; g.font = "700 34px " + mono; g.fillText(`SRV-0${i + 1}  ${c.path || ""}`, 50, 174);
      for (let k = 0, x = w - 190; x < w - 36; k++) { const b = 3 + (k * 7 + i * 5) % 4 * 2; g.fillStyle = k % 2 ? "#EDE6D4" : "#1F1D19"; g.fillRect(x, 134, b, 52); x += b; }
    });
    const strip = Re(.022, .236, .016, .006), T = STACK.map((c, i) => {
      const slot = new p.Group(), dr = new p.Group(), leds = new Hi(dr, 5); slot.position.set(0, U - .02 - DH / 2 - i * (DH + GAP), .02); slot.add(dr); all.add(slot);
      dr.position.z = N / 2 + .025; leds.mesh.geometry = lamps.mesh.geometry;
      const bar = L(strip, Xn(c.color, .55, "#1A1410"), -.83, 0, -.006, dr), tag = label(c); bar.castShadow = false;
      plane(.655, .185, new p.MeshStandardMaterial({ map: tag.tex, color: "#D8D8D8", roughness: .9, metalness: 0, envMapIntensity: .5 }), -.36, .035, -.002, dr).receiveShadow = true;
      [je.ok, Ne.AMBER, Ne.AMBER, c.color, c.color].forEach((k, j) => leds.add(new p.Vector3(-.66 + j * .05, -.128, .002), [.023, .023, .014], k, j ? .1 + j * .04 : 0));
      const hit = new p.Mesh(new p.BoxGeometry(E, DH, N)); hit.visible = false; hit.position.z = -N / 2; hit.userData.pick = i; dr.add(hit); e.pickables.push(hit);      // el ratón prueba contra una caja, no contra miles de triángulos
      const lb = _n(e, `<b><i style="background:${c.color};box-shadow:0 0 8px ${c.color}"></i>${esc(c.name[LANG])}</b>`, slot, "hn sv", 0);
      lb.anchor = lb.obj = new p.Object3D(); lb.anchor.position.set(-E / 2 - .02, .02, .03); dr.add(lb.anchor);
      return { c, slot, dr, leds, bar, tag, lb, open: 0, goal: 0 };
    });

    // --- terminal de la mesa ---
    const desk = new p.Group(), term = ct(640, 470, (g, w, h, i = 0, on = true) => {
      const c = STACK[i] || STACK[0], it = (c.items || []).slice(0, 9); g.fillStyle = "#03140A"; g.fillRect(0, 0, w, h); g.font = "700 30px " + mono; g.shadowColor = g.fillStyle = Ne.GREEN; g.shadowBlur = 10;
      g.fillText(`$ ls /stack${c.path || ""}`, 26, 52); it.forEach((t, k) => { g.fillStyle = k % 2 ? "#5FD88A" : Ne.GREEN; let l = "  " + tx(t); while (g.measureText(l).width > w - 60) l = l.replace(/.…?$/, "…"); g.fillText(l, 26, 94 + k * 37); }); g.fillStyle = Ne.GREEN; g.fillText(`$ ${on ? "█" : ""}`, 26, 94 + it.length * 37); cs(g, w, h);
    });
    desk.position.set(2.05, 0, -.15); desk.rotation.y = .3; all.add(desk);
    const scr = new p.Mesh(Fs(.47, .35, .028), new p.MeshBasicMaterial({ map: term.tex, toneMapped: false })), glow = bt("#4CFF8A", 1.3, .08); scr.position.set(-.1, 1.11, .166); glow.position.set(-.1, 1.11, .5); desk.add(scr, glow);

    // --- piezas de Blender ---
    const reels = [], ids = ["sys", "net", "ctr", "srv", "sec", "soc", "cld"], scope = { value: 0 };
    __m3load(e, "rack", { sala: ["sala"], suelo: ["suelo"], bandeja: ["bandeja"], frentes: [...ids, "bobina"] }, { suelo: SUELO }).then(m => {
      m.suelo.castShadow = false; all.add(m.sala, m.suelo);
      T.forEach((t, i) => {
        t.dr.add(m[ids.includes(t.c.k) ? t.c.k : ids[i % 7]]); t.tray = m.bandeja.clone(); t.tray.position.z = -N / 2 - .025; t.tray.visible = false; t.dr.add(t.tray);
        if (t.c.k === "cld") for (const k of [-1, 1]) { const b = m.bobina.clone(); b.position.set(MX - .07 + k * .118, .008, -.012); b.castShadow = false; t.dr.add(b); reels.push(b); }
        if (t.c.k === "soc") plane(.33, .23, new p.ShaderMaterial({
          uniforms: { t: scope }, toneMapped: false, vertexShader: "varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
          fragmentShader: `uniform float t; varying vec2 v; void main(){ vec2 g = abs(fract(v * vec2(5., 3.) + .5) - .5) / fwidth(v * vec2(5., 3.)); float w = max(fwidth(v.y), .012) * 1.6;
            float y = sin(v.x * 7. + t * 1.6) * .3 * (.6 + .4 * sin(v.x * 2.3 - t * .7)) + .28 * exp(-pow((fract(v.x * .5 - t * .13) - .5) * 14., 2.)), d = abs(v.y - y) / sqrt(1. + pow(dFdx(y) / fwidth(v.x) , 2.));
            vec3 c = vec3(.004, .03, .018) + vec3(.02, .16, .09) * (1. - min(1., min(g.x, g.y))) * .6 + vec3(.25, 1.25, .62) * (smoothstep(w * 1.6, w * .4, d) + .22 * exp(-d * 12.));
            gl_FragColor = vec4(c * (1. - .45 * dot(v, v) * .5), 1.);
            #include <colorspace_fragment>
          }` }), MX - .14, 0, -.012, t.dr);
      });
      // texturas y sombreadores listos antes de enseñarla, repartidos para no dar un tirón
      return [m.sala, m.suelo, m.bandeja, m.sys].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err);
      [-1, 1].forEach(k => L(Re(.06, U + .34, D, .02), pt(), k * (W / 2 + .03), (U + .34) / 2 + .2, 0, all)); L(Re(W + .14, .09, D + .1, .03), pt(), 0, U + .585, 0, all); L(Re(W, .2, D, .02), ae("#2B2925", .6), 0, .12, 0, all);
      L(new p.CylinderGeometry(3.55, 3.62, .2, 64), ae("#8C887E", .7), 0, -.1, 0, all); T.forEach(t => L(Re(E, DH, .05, .015), pt(), 0, 0, -.03, t.dr)); L(Re(E, .48, .04, .015), ae("#2B2925", .45), 0, 0, -.04, pan);
      L(Re(1.1, .05, .7, .015), ae("#8A5A34", .5), 0, .74, 0, desk); L(Re(.62, .54, .4, .03), pt(), -.1, 1.06, -.05, desk);
    }).finally(() => { ready = e.ready = all.visible = true; e.__cl = null; e.__ch2 = NaN; __go(1200); });

    let sel = 0, blink = 0, on = true, shown = -1, flip = 0;
    const show = i => { shown = i; term.redraw(i, on); disp.redraw(`STACK 0${i + 1}`); };
    e.select = i => {
      sel = i; e.outline([T[i].dr]); T.forEach((t, k) => { t.goal = k === i ? 1 : 0; t.lb.el.classList.toggle("on", k === i); }); show(i);
      e.rig.go({ target: [.5, T[i].slot.position.y * .55 + .8, .4], r: 9, th: .42, ph: 1.14, k: 2 });
    };
    e.onHover = i => { e.outline([i != null ? T[i].dr : null, T[sel].dr]); T.forEach((t, k) => t.lb.el.classList.toggle("hv", k === i)); if (i != null && matchMedia("(pointer:fine)").matches && window.rkHover) window.rkHover(i); };
    e.onPick = i => { window.rkPick && window.rkPick(i); };
    e.focus = i => { e.select(i); e.rig.go({ target: [.15, T[i].slot.position.y + .05, .75], r: 5.2, th: .55, ph: 1.28, k: 3 }); };
    e.unfocus = () => e.select(sel);
    e.screenOf = i => {
      const t = T[i]; if (!t) return null; const v = t.dr.localToWorld(new p.Vector3(0, 0, 0)).project(e.camera), r = e.el.getBoundingClientRect(), b = e.bleed || 0;
      return { x: r.left - b + (v.x + 1) / 2 * (r.width + 2 * b), y: r.top - b + (1 - v.y) / 2 * (r.height + 2 * b) };
    };
    e.onEnter = () => {}; show(0);
    e.update = (dt, now, q) => {
      if (!ready) { T.forEach(t => { t.lb.hidden = true; }); return; }
      if (start === null) start = q;
      T.forEach((t, i) => {
        t.open = Et(t.open, t.goal, 3.2, dt); t.dr.position.z = N / 2 + .025 + jt(Math.min(1, t.open)) * N * .82; t.leds.tick(dt); t.bar.material.emissiveIntensity = .55 + t.open * .9; if (t.tray) t.tray.visible = t.open > .004;
        const k = Bt ? 1 : jt(Math.min(1, Math.max(0, (q - start - .1 - i * .12) / .8))); t.slot.position.z = .02 + (1 - k) * 2.4; t.slot.visible = k > .01; t.lb.hidden = k < .9;          // al entrar, cada servidor se mete en su hueco desde delante
      });
      lamps.tick(dt); if (!Bt) { scope.value = (scope.value + dt) % 600; reels.forEach(r => { r.rotation.z -= dt * 1.1; }); }
      blink += dt; if (blink > .55) { blink = 0; on = !on; term.redraw(shown < 0 ? 0 : shown, on); }
      flip += dt; if (flip > 1.4 && !Bt) { flip = 0; const l = lv[Math.floor(Math.random() * 15)]; l.up = !l.up; }
      lv.forEach((l, i) => { const a = Et(l.a, l.up ? .55 : -.55, 10, dt); if (a !== l.a) { l.a = a; setLever(i); } });
      nt -= dt; if (nt < 0) { nt = .6 + Math.random() * 1.6; na = -.62 + Math.random() * .95; } needle.rotation.z = Et(needle.rotation.z, Bt ? .2 : -na, 3, dt);
    };
    e.relabel = () => { T.forEach(t => { t.lb.el.querySelector("b").lastChild.textContent = t.c.name[LANG]; t.tag.redraw(); }); show(shown < 0 ? 0 : shown); };
  });
}
