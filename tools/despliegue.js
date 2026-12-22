// Escena de Despliegue: la petición es una cápsula que va por tubos neumáticos de cristal del ordenador a la centralita (DNS),
// al globo (CDN) y a la unidad de cinta (repositorio), y vuelve en verde. Los objetos vienen de Blender (tools/blender/despliegue.py).
function Ax(s) {
  return Yn(s, e => {
    const { scene } = e, XS = Ht ? [-3.45, -1.15, 1.15, 3.45] : [-4.6, -1.5333, 1.5333, 4.6], AN = Ht ? 9.6 : 12.6, B0 = .3, GY = 1.3, GR = .69, mono = '"Courier New", monospace', COL = [Ne.AMBER, "#7CCF8A", Ne.GREEN, je.ok];
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y con antialias de 4 muestras
    qn(scene, { size: 9, key: 1.2 }); pi(scene, { y: 4.8, z: 1.5, i: 3, dist: 16 });
    e.rig = new Dn(e.camera, { target: [0, 1.12, 0], r: Ht ? 14.8 : 13.2, th: 0, ph: 1.2, sway: .08 });
    const all = new p.Group(); all.visible = false; scene.add(all);                         // nada a la vista hasta que el modelo está entero
    let ready = false, start = null;
    const plano = (w, h, mat, x, y, z, a) => { const m = new p.Mesh(new p.PlaneGeometry(w, h), mat); m.position.set(x, y, z); a.add(m); return m; }, papel = (tex, x = {}) => new p.MeshStandardMaterial({ map: tex, color: "#D0D0D0", roughness: .85, metalness: 0, envMapIntensity: .5, ...x });
    const bola = new p.SphereGeometry(.5, 14, 10);

    // --- lo común de cada estación: placa, piloto y aro de luz ---
    const T = ["CLIENTE", "DNS", "CDN", "ORIGEN"].map((n, i) => {
      const g = new p.Group(); g.position.x = XS[i]; all.add(g);
      plano(.564, .125, papel(ct(564, 125, (c, w, h) => { c.fillStyle = "#EDE6D4"; c.fillRect(0, 0, w, h); c.fillStyle = COL[i]; c.fillRect(0, 0, 18, h); c.fillStyle = "#1F1D19"; c.font = "700 72px Helvetica, Arial, sans-serif"; c.fillText(n, 160, 88); c.fillStyle = "#6A6353"; c.font = "700 60px " + mono; c.fillText("0" + (i + 1), 48, 84); }).tex), 0, .147, 1.091, g);
      const lamp = L(bola, dt(COL[i]), .43, .147, 1.022, g); lamp.scale.set(.05, .05, .035); lamp.castShadow = false;
      const ring = new p.Mesh(new p.TorusGeometry(.985, .014, 8, 96), dt(COL[i], .5)); ring.rotation.x = Math.PI / 2; ring.position.y = B0 + .006; g.add(ring);
      const luz = bt(COL[i], 2.2, .07); luz.position.y = .5; g.add(luz);
      return { g, lamp, ring, luz, flash: 0 };
    });

    // --- 01 ordenador: ventana de un navegador de los ochenta ---
    const web = ct(512, 392, (c, w, h, k = 0) => {
      c.fillStyle = "#E9E8E2"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.fillRect(0, 0, w, 26); c.fillStyle = "#E9E8E2"; c.font = "700 16px " + mono; c.fillText("  File  Edit  View  Special", 8, 18);
      c.strokeStyle = "#111"; c.lineWidth = 3; c.strokeRect(20, 42, w - 40, h - 66); c.fillStyle = "#111"; for (let y = 48; y < 64; y += 4) c.fillRect(24, y, w - 48, 1.5); c.fillStyle = "#E9E8E2"; c.fillRect(w / 2 - 118, 44, 236, 22);
      c.fillStyle = "#111"; c.font = "700 17px " + mono; c.textAlign = "center"; c.fillText("https://jasancho.com", w / 2, 61); c.textAlign = "left"; c.font = "700 32px Helvetica, Arial, sans-serif"; c.fillText("José Antonio", 44, 122); c.fillText("Sancho Selma", 44, 158);
      c.fillStyle = "#8E8E88"; for (let i = 0; i < 4; i++) c.fillRect(44, 186 + i * 18, 210 - i * 30, 9); c.lineWidth = 3; c.strokeRect(300, 98, 168, 128); c.fillStyle = "#55554F"; c.fillRect(306, 104, 156 * Math.min(1, k), 116);
      c.strokeRect(44, 274, w - 88, 24); c.fillStyle = "#111"; c.fillRect(49, 279, (w - 98) * Math.min(1, k === 0 ? .12 : k), 14); c.font = "700 18px " + mono; c.fillText(k >= 1 ? (LANG === "en" ? "200 OK  page loaded" : "200 OK  página cargada") : (LANG === "en" ? "Loading…" : "Cargando…"), 44, 330); cs(c, w, h, false);
    });
    const pc = new p.Group(); pc.position.set(-.02, B0, -.08); pc.rotation.y = .3; T[0].g.add(pc);
    const scr = new p.Mesh(Fs(.66, .51, .025), new p.MeshBasicMaterial({ map: web.tex, toneMapped: false })), halo = bt("#FFF4E0", 1.3, .07); scr.position.set(0, .835, .385); halo.position.set(0, .835, .7); pc.add(scr, halo);

    // --- 02 centralita ---
    const dns = new p.Group(); dns.position.set(0, B0 + 1.2, -.04); T[1].g.add(dns);
    plano(.63, .09, new p.MeshBasicMaterial({ map: ct(630, 90, (c, w, h) => { c.fillStyle = "#120B03"; c.fillRect(0, 0, w, h); c.font = "700 50px " + mono; c.shadowColor = c.fillStyle = Ne.AMBER; c.shadowBlur = 10; c.textAlign = "center"; c.fillText("CNAME pages.dev", w / 2, 61); }).tex, toneMapped: false }), -.12, .415, -.004, dns);
    const luces = new Hi(dns, 8); luces.mesh.geometry = bola; for (let i = 0; i < 8; i++) luces.add(new p.Vector3(-.37 + i * .106, .305, .004), [.034, .034, .024], i % 3 === 1 ? "#7CFF6B" : Ne.AMBER, .1 + i % 4 * .08);
    const ficha = new p.Group(); ficha.position.set(.68, B0 + .24, .58); ficha.rotation.y = -.35; T[1].g.add(ficha);

    // --- 03 globo: los nodos van en su sitio y al llegar la petición se vuelve hacia España ---
    const eje = new p.Group(), globo = new p.Group(), ll = (la, lo, r) => { const f = (lo + 180) * Math.PI / 180, a = la * Math.PI / 180; return new p.Vector3(-Math.cos(f) * Math.cos(a) * r, Math.sin(a) * r, Math.sin(f) * Math.cos(a) * r); };
    eje.position.y = GY; eje.rotation.z = -.41; eje.add(globo); T[2].g.add(eje);
    const nodos = new Hi(globo, 24); nodos.mesh.geometry = bola;
    [[40.4, -3.7], [51.5, -.1], [50.1, 8.7], [59.3, 18], [41, 29], [40.7, -74], [37.3, -122], [41.9, -87.6], [25.8, -80.2], [19.4, -99.1], [4.7, -74], [-23.5, -46.6], [-34.6, -58.4], [6.5, 3.4], [-26.2, 28], [30, 31.2], [25.2, 55.3], [19, 72.8], [1.35, 103.8], [22.3, 114.2], [35.7, 139.7], [37.5, 127], [-33.9, 151.2]].forEach(([a, o], i) => { const k = nodos.add(ll(a, o, GR + .006), i ? [.042, .042, .042] : [.075, .075, .075], i ? Ne.AMBER : je.ok, 0); nodos.on[k] = true; });
    const llave = new p.Group(), arco = new p.Group(); llave.position.set(0, 2.32, .1); llave.visible = false; llave.add(arco); T[2].g.add(llave);

    // --- 04 unidad de cinta: bobinas, rama de commits y agujas ---
    const cin = new p.Group(), rollos = []; cin.position.set(0, B0 + .93, .18); T[3].g.add(cin);
    const rama = new Hi(cin, 7); rama.mesh.geometry = bola; [[-.4, -.125], [-.2, -.125], [0, -.125], [.2, -.125], [.4, -.125], [-.1, 0], [.1, 0]].forEach(([x, y], i) => { rama.on[rama.add(new p.Vector3(x, y, -.014), [.05, .05, .034], i === 4 ? je.ok : i > 4 ? "#7CCF8A" : Ne.AMBER, 0)] = true; });
    plano(.46, .18, papel(ct(460, 180, (c, w, h) => { c.fillStyle = "#EFE2BC"; c.fillRect(0, 0, w, h); for (const x of [115, 345]) { c.lineWidth = 5; c.strokeStyle = "#2A2722"; c.beginPath(); c.arc(x, 176, 118, -2.5, -.64); c.stroke(); c.lineWidth = 11; c.strokeStyle = "#B5382C"; c.beginPath(); c.arc(x, 176, 124, -1.1, -.64); c.stroke(); } c.fillStyle = "#2A2722"; c.fillRect(228, 14, 4, 152); }).tex), -.25, -.4, -.007, cin);
    const aguja = new p.BoxGeometry(.006, .125, .003), agujas = [-.115, .115].map(x => { const g = new p.Group(); g.position.set(-.25 + x, -.485, -.003); const m = new p.Mesh(aguja, new p.MeshStandardMaterial({ color: "#1B1916", roughness: .5 })); m.position.y = .062; g.add(m); cin.add(g); return { g, a: 0, t: 0, n: 0 }; });

    // --- tubos neumáticos ---
    const PX = .78, PZ = -.5, YT = 2.14, RC = .34, vidrio = new p.MeshStandardMaterial({ color: "#BFE4EA", roughness: .06, metalness: .1, transparent: true, opacity: .11, depthWrite: false, envMapIntensity: 1.5 });
    const tubos = [0, 1, 2].map(i => {
      const a = XS[i] + PX, b = XS[i + 1] - PX, P = [], r = Math.min(RC, (b - a) / 2 - .02); for (let k = 0; k < 8; k++) P.push([a, B0 + (YT - r - B0) * k / 8]);
      for (let k = 0; k <= 8; k++) { const t = Math.PI * (1 - k / 16); P.push([a + r + Math.cos(t) * r, YT - r + Math.sin(t) * r]); } for (let k = 1; k < 5; k++) P.push([a + r + (b - a - 2 * r) * k / 5, YT]);
      for (let k = 0; k <= 8; k++) { const t = Math.PI / 2 * (1 - k / 8); P.push([b - r + Math.cos(t) * r, YT - r + Math.sin(t) * r]); } for (let k = 7; k >= 0; k--) P.push([b, B0 + (YT - r - B0) * k / 8]);
      const V = P.map(q => new p.Vector3(q[0], q[1], PZ)), c = new p.CatmullRomCurve3(V, false, "centripetal"), m = new p.Mesh(new p.TubeGeometry(c, 110, .088, 18), vidrio.clone()); m.renderOrder = 4; all.add(m); return { c, r: new p.CatmullRomCurve3(V.slice().reverse(), false, "centripetal"), m, a, b, q: r, luz: 0 };
    });
    const cap = new p.Group(), nucleo = new p.Mesh(new p.CylinderGeometry(.044, .044, .12, 14), dt(Ne.AMBER)), brillo = bt(Ne.AMBER, .8, .9), eL = new p.Vector3(0, 0, 1); nucleo.rotation.x = Math.PI / 2; cap.add(nucleo, brillo); cap.visible = false; all.add(cap);
    const cola = Array.from({ length: 12 }, (_, i) => { const m = bt(Ne.AMBER, .42 * (1 - i / 12) + .08, .55 * (1 - i / 12)); m.visible = false; all.add(m); return m; }), pasos = [], ondas = [];

    // luz bajo el tablero
    { const Q = [], a = AN / 2 + .03, b = 1.73, r = .54; [[a - r, b - r, 0], [-a + r, b - r, 1], [-a + r, -b + r, 2], [a - r, -b + r, 3]].forEach(([x, z, k]) => { for (let i = 0; i <= 6; i++) { const t = (k + i / 6) * Math.PI / 2; Q.push(new p.Vector3(x + Math.cos(t) * r, -.235, z + Math.sin(t) * r)); } });
      all.add(new p.Mesh(new p.TubeGeometry(new p.CatmullRomCurve3(Q, true, "centripetal"), 220, .02, 6, true), dt(je.vio, .9))); }

    // --- piezas de Blender ---
    let fichas = null; const SU = Ht ? "suelom" : "suelo";
    Promise.all([__m3load(e, "despliegue", { piezas: ["navegador", "centralita", "soporte", "cinta", "fichas", "bobina", "candado", "arco", "capsula", "anillo"], [SU]: [SU] }, { [SU]: __m3suelo(AN + .2, AN / 2 - .3, .6, [AN / 2 - .06, 1.64, .44], 99) }), __m3near(e.el).then(() => __m3tex("despliegue-globo"))]).then(([m, mapa]) => {
      m[SU].castShadow = false; all.add(m[SU]); T[0].g.add(m.navegador); T[1].g.add(m.centralita); T[2].g.add(m.soporte); T[3].g.add(m.cinta);
      fichas = m.fichas; ficha.add(fichas); mapa.colorSpace = p.SRGBColorSpace; mapa.flipY = true; mapa.wrapS = p.RepeatWrapping;
      const bol = new p.Mesh(new p.SphereGeometry(GR, 64, 40), new p.MeshStandardMaterial({ map: mapa, color: "#C8C8C8", roughness: .5, metalness: 0, envMapIntensity: .6 }));
      bol.castShadow = bol.receiveShadow = bol.userData.still = fichas.userData.still = true; globo.add(bol);      // giran sobre su eje: su sombra no cambia y no hay que recalcularla
      for (const k of [-1, 1]) { const b = m.bobina.clone(); b.position.set(k * .25, .47, -.012); b.castShadow = false; cin.add(b); rollos.push(b); }
      m.candado.position.y = -.05; arco.add(m.arco); m.arco.position.y = .08; llave.add(m.candado); m.capsula.castShadow = m.candado.castShadow = m.arco.castShadow = false; cap.add(m.capsula);
      const an = new p.InstancedMesh(m.anillo.geometry, m.anillo.material, 12), o = new p.Object3D(); an.castShadow = true; tubos.forEach((t, i) => [[t.a, 1.1, 0], [t.b, 1.1, 0], [t.a + t.q, YT, 1], [t.b - t.q, YT, 1]].forEach(([x, y, h], k) => { o.position.set(x, y, PZ); o.rotation.z = h ? Math.PI / 2 : 0; o.updateMatrix(); an.setMatrixAt(i * 4 + k, o.matrix); })); an.computeBoundingSphere(); all.add(an);
      return [m.navegador, m[SU], bol].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});      // texturas y sombreadores listos antes de enseñarla
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err); const osc = ae("#2B2925", .6);
      L(Re(AN, .22, 3.4, .1), ae("#8C887E", .7), 0, -.11, 0, all); T.forEach(t => L(new p.CylinderGeometry(1.06, 1.1, B0, 48), pt(), 0, B0 / 2, 0, t.g));
      L(Re(.96, 1.2, .8, .05), pt(), 0, .635, 0, pc); L(Re(1.1, 1.7, .4, .03), pt(), 0, B0 + .9, -.3, T[1].g); L(new p.SphereGeometry(GR, 40, 24), ae("#2C5C68", .5), 0, 0, 0, globo); L(new p.CylinderGeometry(.1, .4, .3, 24), osc, 0, B0 + .15, 0, T[2].g); L(Re(1.12, 1.7, .5, .03), pt(), 0, B0 + .9, -.12, T[3].g); L(Re(.34, .28, .12, .03), Qe(Ne.BRASS, .3, .9), 0, 0, 0, llave);
    }).finally(() => { ready = e.ready = all.visible = true; e.__cl = null; e.__ch2 = NaN; __go(1200); });

    // --- lo que usa la página ---
    const lb = T.map(t => _n(e, "", t.g, "dp-l", 2.62)); let viaje = null, abre = false, le = 0, rot = 0, giro = 0;
    e.setLabels = a => a.forEach((h, i) => { lb[i].el.innerHTML = h; }); e.lit = (i, on, c = "lit") => lb[i] && lb[i].el.classList.toggle(c, on);
    e.travel = (i, vuelta = false, d = .55) => { const c = vuelta ? je.ok : Ne.AMBER; viaje = { c: vuelta ? tubos[i].r : tubos[i].c, t: 0, d: vuelta ? d * 1.5 : d }; tubos[i].luz = 1; tubos[i].m.material.emissive.set(c); pasos.length = 0; cap.visible = true; nucleo.material.color.set(c).multiplyScalar(1.7); brillo.material.color.set(c); cola.forEach(m => m.material.color.set(c)); };
    e.arrive = i => {
      const c = i === 0 ? je.ok : Ne.AMBER, m = new p.Mesh(new p.RingGeometry(1.02, 1.1, 96), dt(c, .9)); m.rotation.x = -Math.PI / 2; m.position.set(XS[i], .03, 0); all.add(m); ondas.push({ m, t: 0 }); T[i].flash = 1; if (i === 1) giro = 9; if (i === 2) abre = true;
    };
    e.reset = () => { abre = false; web.redraw(0); }; e.done = () => { cap.visible = false; cola.forEach(m => { m.visible = false; }); pasos.length = 0; web.redraw(1); };
    e.onEnter = () => {};
    e.update = (dt, now, q) => {
      if (!ready) { lb.forEach(l => { l.hidden = true; }); return; }
      if (start === null) start = q;
      T.forEach((t, i) => {
        const k = Bt ? 1 : jt(Math.min(1, Math.max(0, (q - start - i * .13) / .8))); t.g.scale.setScalar(Math.max(.001, k)); lb[i].hidden = k < .9;
        t.flash = Et(t.flash, 0, 2.5, dt); t.ring.material.opacity = .45 + t.flash * .55; t.ring.material.color.set(COL[i]).multiplyScalar(1 + t.flash * 1.5); t.luz.material.opacity = .06 + t.flash * .3; t.lamp.material.color.set(COL[i]).multiplyScalar(.9 + t.flash * 2);
      });
      const entrada = Bt ? 1 : jt(Math.min(1, Math.max(0, (q - start - .5) / .8))); tubos.forEach(t => { t.luz = Et(t.luz, 0, 1.6, dt); t.m.material.opacity = (.11 + t.luz * .08) * entrada; t.m.material.emissiveIntensity = t.luz * .5; });
      luces.tick(dt); nodos.tick(dt); rama.tick(dt); giro = Et(giro, Bt ? 0 : .35, 1.1, dt); if (fichas) fichas.rotation.x = (fichas.rotation.x + giro * dt) % 6.28319;
      le = Et(le, abre ? 1 : 0, 4, dt); llave.visible = le > .04; llave.scale.setScalar(Math.max(.01, jt(le))); arco.position.y = (1 - Math.min(1, le * 1.25)) * .1; llave.rotation.y = Bt ? 0 : Math.sin(now) * .25;
      if (abre || Bt) { const d = ((-1.51 - rot + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; rot += Et(0, d, 2.2, Bt ? 1 : dt); } else rot += dt * .18; globo.rotation.y = rot;
      if (!Bt) rollos.forEach(r => { r.rotation.z -= dt * (viaje ? 3 : .9); });
      agujas.forEach((a, i) => { a.n -= dt; if (a.n < 0) { a.n = .3 + Math.random() * .7; a.t = .6 - Math.random() * (viaje ? 1.25 : .8); } a.a = Et(a.a, Bt ? .2 : a.t, 5, dt); a.g.rotation.z = a.a; });
      if (viaje) {
        viaje.t += dt / viaje.d; const u = qi(Math.min(1, viaje.t)); cap.position.copy(viaje.c.getPoint(u)); cap.quaternion.setFromUnitVectors(eL, viaje.c.getTangent(u)); pasos.unshift(cap.position.clone()); if (pasos.length > 12) pasos.pop(); if (viaje.t >= 1) viaje = null;
      } else if (pasos.length) pasos.pop();
      cola.forEach((m, i) => { const v = pasos[i]; m.visible = !!v && cap.visible; if (v) m.position.copy(v); });
      for (let i = ondas.length - 1; i >= 0; i--) { const o = ondas[i]; o.t += dt / 1.1; if (o.t >= 1) { all.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); ondas.splice(i, 1); continue; } o.m.scale.setScalar(1 + jt(o.t) * .35); o.m.material.opacity = (1 - o.t) * .8; }
    };
  });
}
