/* Mapa 3D de la portada: una isla por bloque de prácticas, sus máquinas y una tecla por práctica.
   Datos: LAB_MAP, LAB_LINKS y PRAC (index.html). Usa las utilidades internas de vendor/lab3d.js:
   Yn escena · Dn cámara · L malla · Re caja redondeada · ct textura de canvas · Hi pilotos · Wi haz de luz · _n etiqueta.
   Después de editar: python3 -I tools/build_hero.py */
function Sx(s) {
  return Yn(s, e => {
    const { scene } = e, V = (x, y, z) => new p.Vector3(x, y, z), K = .62, PITCH = .66;
    qn(scene, { size: 8, key: 1.15 });
    pi(scene, { x: -1, y: 5.5, z: 1, i: 3.4, dist: 20 });
    scene.add(Xi(10));
    const world = new p.Group(); world.scale.setScalar(K); scene.add(world);
    const flat = (m, y) => { m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

    /* ---- piezas compartidas ---- */
    const rrect = (w, d, r) => { const q = new p.Shape, x = -w / 2, y = -d / 2;
      q.moveTo(x + r, y); q.lineTo(x + w - r, y); q.quadraticCurveTo(x + w, y, x + w, y + r); q.lineTo(x + w, y + d - r); q.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
      q.lineTo(x + r, y + d); q.quadraticCurveTo(x, y + d, x, y + d - r); q.lineTo(x, y + r); q.quadraticCurveTo(x, y, x + r, y); return q; };
    const loop = (w, d, r, y) => { const a = rrect(w, d, r).getSpacedPoints(90).map(v => V(v.x, y, -v.y)); a.pop(); return new p.CatmullRomCurve3(a, true, "centripetal"); };
    const tile = ct(1024, 1024, (g, w, h) => { const n = 20, c = w / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = `hsl(220,6%,${24 + Math.random() * 4}%)`; g.fillRect(x * c, y * c, c, c);
        if ((y * 5 + x * 7) % 9 === 0) { g.fillStyle = "rgba(8,9,11,.5)"; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x * c + 9 + i * 8.3, y * c + 9 + j * 8.3, 1.8, 0, 7); g.fill(); } } }
      g.strokeStyle = "rgba(6,7,9,.85)"; g.lineWidth = 2.5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, h); g.moveTo(0, i * c); g.lineTo(w, i * c); g.stroke(); } });
    tile.tex.wrapS = tile.tex.wrapT = p.RepeatWrapping; tile.tex.repeat.set(.1, .1); tile.tex.anisotropy = 8;
    const topMat = new p.MeshStandardMaterial({ map: tile.tex, roughness: .5, metalness: .25, envMapIntensity: .6 });
    /* aplana un grupo y funde sus mallas por material: cada isla queda en unas pocas llamadas de dibujo */
    const bake = g => { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), all = [];
      g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.children.length) all.push(o); });
      all.forEach(o => { const m = inv.clone().multiply(o.matrixWorld); g.add(o); m.decompose(o.position, o.quaternion, o.scale); });
      __merge(g, __snap(g)); };

    /* ---- islas ---- */
    /* en pantallas estrechas las islas se colocan en vertical para que no queden diminutas */
    const TALL = innerWidth <= 700, HUB = TALL ? V(0, 0, -.6) : V(0, 0, 0);
    const POS = TALL ? { aws: [3.7, 1, -9.6], samba: [-3.5, 0, -5], wazuh: [4, 0, -4.7], sri: [-3.7, 0, 2.9], pfsense: [3.6, 0, 3.3], docker: [0, 0, 8.3] } : { sri: [-7.9, 0, 3.5], samba: [-7.7, 0, -2.6], docker: [0, 0, 5], aws: [4.1, 1.3, -6.4], pfsense: [7.7, 0, 4], wazuh: [8.6, 0, -1.5] };
    const COLS = { sri: 6, samba: 7, docker: 8, aws: 6, pfsense: 5, wazuh: 6 };
    const zones = {}, ids = Object.keys(LAB_MAP), keys = [], proxies = [];
    const en = () => LANG === "en", tr = v => Array.isArray(v) ? v[en() ? 1 : 0] : v || "";
    const zoneHTML = id => { const c = prColor(P(id)); return `<b style="--zc:${c}">${LOGO(PLOGO[id])}${esc(P(id).host)}<em>${labCodes(id).length}</em></b>`; };
    const crate = (color, x, y, z, g) => { L(new p.BoxGeometry(.56, .22, .26), ae(color, .6), x, y, z, g); for (let i = 0; i < 4; i++) L(new p.BoxGeometry(.034, .17, .275), ae("#15171B", .7), x - .195 + i * .13, y, z, g); };

    ids.forEach((id, zi) => {
      const Z = LAB_MAP[id], pr = P(id), col = prColor(pr), codes = Object.keys(Z.k), cols = COLS[id], rows = Math.ceil(codes.length / cols);
      const w = Math.max(cols * PITCH + .9, Z.m.length * 1.3 + .6), d = 2.15 + rows * PITCH + .3, g = new p.Group();
      g.position.set(...POS[id]); world.add(g);
      const body = new p.Group(); g.add(body);
      /* plataforma */
      const slab = new p.Mesh(new p.ExtrudeGeometry(rrect(w, d, .42), { depth: .24, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 10 }), ae("#16171A", .55));
      flat(slab, -.28); slab.castShadow = slab.receiveShadow = true; body.add(slab);
      const top = flat(new p.Mesh(new p.ShapeGeometry(rrect(w, d, .42), 10), topMat), .002); top.receiveShadow = true; body.add(top);
      body.add(new p.Mesh(new p.TubeGeometry(loop(w + .02, d + .02, .43, 0), 140, .034, 8, true), fa()));
      const edge = dt(col, .95), ring = new p.Mesh(new p.TubeGeometry(loop(w - .14, d - .14, .36, .012), 140, .028, 6, true), edge); g.add(ring);
      const glow = Mx(col, w * 1.35, d * 1.5, .13); glow.position.y = -.3; g.add(glow);
      /* máquinas del enunciado */
      const stripe = dt(col), leds = new Hi(g, 130), mz = -d / 2 + .8, mach = [];
      Z.m.forEach(([kind, name, svc], i) => {
        const x = (i - (Z.m.length - 1) / 2) * 1.3, m = new p.Group(); m.position.set(x, 0, mz); body.add(m);
        const lm = (sc, y) => new p.Matrix4().compose(V(x, y, mz), new p.Quaternion(), V(sc, sc, sc));
        const led = (sc, y) => ({ add: (v, q, c, r) => leds.add(v, q, c, r, lm(sc, y)) });
        L(Re(1.12, .06, 1.12, .025), ae("#2B2D31", .35), 0, .03, .02, m);
        let h = 1.3, model, sc = 1.2;
        if (kind === "pc") { sc = .98; h = 1; model = _x(col, led(sc, .06), [name, "> login ok", "> _"]); model.g.position.z = -.12; }
        else if (kind === "ct") { ["#3D7BD9", "#C9C1AC", "#D9902E"].forEach((c, j) => crate(c, 0, .18 + j * .24, 0, m)); h = .95; }
        else if (kind === "fw") { sc = .82; h = .95; model = U2(col, led(sc, .06)); const f2 = U2(col, led(sc, .32)); f2.g.scale.setScalar(sc); f2.g.position.y = .32; m.add(f2.g); f2.stripe.material = stripe; }
        else model = B2(col, led(sc, .06));
        if (model) { model.g.scale.setScalar(sc); model.g.position.y = .06; model.stripe.material = stripe; m.add(model.g); }
        if (id === "docker" && i === 1) [["#3D7BD9", 0], ["#6FA8FF", .23]].forEach(([c, y]) => { crate(c, 0, 1.28 + y, 0, m); h = 1.7; });
        const at = new p.Object3D(); at.position.set(x, h + (i % 2 ? .7 : .12), mz); g.add(at);
        const lb = _n(e, "", at, "hn mk", 0); lb.hidden = true; mach.push({ lb, name, svc, x });
        if (i) { const a = V(x - 1.3 + .5, .03, mz + .5), b = V(x - .5, .03, mz + .5); L(new p.BoxGeometry(b.x - a.x, .03, .05), ae("#3F4C63", .55), (a.x + b.x) / 2, .02, a.z, body); }
      });
      /* bandeja del teclado */
      const kz = d / 2 - .28 - rows * PITCH / 2;
      L(Re(cols * PITCH + .3, .07, rows * PITCH + .16, .03), ae("#0C0D0F", .6), 0, .03, kz, body);
      codes.forEach((code, i) => { const r = Math.floor(i / cols), n = Math.min(cols, codes.length - r * cols), c = i % cols;
        keys.push({ code, zone: id, glyph: Z.k[code], x: g.position.x + (c - (n - 1) / 2) * PITCH, y: g.position.y + .2, z: g.position.z + kz + (r - (rows - 1) / 2) * PITCH, zi, i, lift: 0, press: 0, on: 0, seen: -1 }); });
      if (g.position.y > .1) { const beam = new p.Mesh(new p.CylinderGeometry(.6, 1.5, g.position.y, 24, 1, true), new p.MeshBasicMaterial({ color: col, transparent: true, opacity: .06, blending: p.AdditiveBlending, depthWrite: false, side: p.DoubleSide, toneMapped: false })); beam.position.y = -g.position.y / 2 - .3; g.add(beam); }
      bake(body);
      /* zona de pulsación: suelo de la isla y fila de máquinas (por debajo de las teclas, que tienen la suya) */
      [[.36, d, -.13, 0], [1.6, 1.3, .8, mz]].forEach(([h, q, y, z]) => { const px = new p.Mesh(new p.BoxGeometry(w, h, q), new p.MeshBasicMaterial()); px.visible = false; px.position.set(0, y, z); px.userData.pick = id; g.add(px); proxies.push(px); });
      const at = new p.Object3D(); at.position.set(0, .1, d / 2 + .15); g.add(at);
      const lb = _n(e, zoneHTML(id), at, "hn mzl", 0);
        zones[id] = { g, w, d, col, edge, stripe, leds, glow, lb, mach, hot: 0, anchor: V(g.position.x, g.position.y + .6, g.position.z - d / 2 + .8) };
    });

    /* ---- teclas: cuerpo, cara con logo y código, todo instanciado ---- */
    const N = keys.length, capGeo = Re(.57, .3, .57, .07, 3), cp = capGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) { const f = 1 - .2 * (cp.getY(i) / .3 + .5); cp.setX(i, cp.getX(i) * f); cp.setZ(i, cp.getZ(i) * f); }
    capGeo.computeVertexNormals();
    const caps = new p.InstancedMesh(capGeo, new p.MeshStandardMaterial({ roughness: .7, metalness: 0, envMapIntensity: .3 }), N);
    caps.castShadow = caps.receiveShadow = true; caps.frustumCulled = false; caps.userData = { still: 1, picks: keys.map(k => "k:" + k.code) }; world.add(caps);
    const AC = 9, AR = Math.ceil(N / AC), CS = Ht ? 112 : 160;
    const atlas = ct(AC * CS, AR * CS, () => {}); atlas.tex.anisotropy = 8;
    const faceGeo = new p.PlaneGeometry(.44, .44); faceGeo.rotateX(-Math.PI / 2);
    const uvo = new Float32Array(N * 2); keys.forEach((k, i) => { uvo[i * 2] = i % AC / AC; uvo[i * 2 + 1] = 1 - (Math.floor(i / AC) + 1) / AR; });
    faceGeo.setAttribute("aCell", new p.InstancedBufferAttribute(uvo, 2));
    const faceMat = new p.MeshBasicMaterial({ map: atlas.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    faceMat.onBeforeCompile = sh => { sh.vertexShader = "attribute vec2 aCell;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>\n vMapUv = uv * vec2(${(1 / AC).toFixed(6)}, ${(1 / AR).toFixed(6)}) + aCell;`); };
    const faces = new p.InstancedMesh(faceGeo, faceMat, N); faces.frustumCulled = false; faces.renderOrder = 2; world.add(faces);
    const CREAM = new p.Color("#A79F8C"), STAR = new p.Color("#C48A2E"), tmpC = new p.Color(), M4 = new p.Matrix4();
    const base = k => PRAC[k.code] && PRAC[k.code][3] ? STAR : CREAM;
    const cell = (i, img) => { const g = atlas.g, k = keys[i], x = i % AC * CS, y = Math.floor(i / AC) * CS, u = CS / 160;
      g.clearRect(x, y, CS, CS); g.textAlign = "center"; g.fillStyle = "#1D1C19";
      if (img) { const bw = 104 * u, bh = 88 * u, r = Math.min(bw / img.width, bh / img.height), w = img.width * r, h = img.height * r; g.drawImage(img, x + (CS - w) / 2, y + 14 * u + (bh - h) / 2, w, h); }
      else { const txt = k.glyph; let f = 44; do { g.font = `700 ${f * u}px "Helvetica Neue", Helvetica, Arial, sans-serif`; f -= 2; } while (g.measureText(txt).width > 142 * u); g.fillText(txt, x + CS / 2, y + 74 * u); }
      g.font = `700 ${32 * u}px "Courier New", monospace`; g.fillStyle = "rgba(20,19,17,.95)"; g.fillText(k.code, x + CS / 2, y + 144 * u); };
    keys.forEach((k, i) => LOGOSET.has(k.glyph) || cell(i)); atlas.tex.needsUpdate = true;
    /* los logos salen del mismo sprite que usa el resto de la web */
    fetch(`/vendor/logos.svg?v=${LOGO_V}`).then(r => r.text()).then(async txt => {
      const doc = new DOMParser().parseFromString(txt, "image/svg+xml"), got = {}, xs = new XMLSerializer();
      await Promise.all([...new Set(keys.map(k => k.glyph))].map(async n => { const y = LOGOSET.has(n) && doc.getElementById(n); if (!y) return;
        const [, , vw, vh] = y.getAttribute("viewBox").split(/[ ,]+/).map(Number), z = 200 / Math.max(vw, vh);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${vw * z}" height="${vh * z}" viewBox="${y.getAttribute("viewBox")}">${[...y.childNodes].map(c => xs.serializeToString(c)).join("")}</svg>`;
        const im = new Image; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); try { await im.decode(); got[n] = im; } catch (_) {} }));
      keys.forEach((k, i) => { if (LOGOSET.has(k.glyph)) cell(i, got[k.glyph]); }); atlas.tex.needsUpdate = true;
    }).catch(() => { keys.forEach((k, i) => cell(i)); atlas.tex.needsUpdate = true; });

    /* ---- núcleo: Internet, Cloudflare y router WAN ---- */
    const inetAt = TALL ? V(-3.6, 3, -10.6) : V(-2.6, 3.5, -6.6), cloud = new p.Group(); cloud.position.copy(inetAt); world.add(cloud);
    { const m = new p.MeshStandardMaterial({ color: "#9DA2AC", emissive: "#9CC4FF", emissiveIntensity: .02, roughness: 1 }), c = new p.Group(); c.scale.set(1.35, 1.05, 1.2); cloud.add(c);
      [[0, .05, 0, .56], [.5, -.06, .08, .44], [-.52, -.08, .02, .42], [.22, .3, -.06, .42], [-.24, .24, .12, .38], [.86, -.14, 0, .3], [-.86, -.16, .04, .28], [0, -.16, .32, .36]].forEach(([x, y, z, r]) => L(new p.SphereGeometry(r, 28, 18), m, x, y, z, c)); bake(c); }
    cloud.traverse(o => { o.userData = { still: 1 }; });
    const orbit = new p.Mesh(new p.TorusGeometry(1.8, .016, 6, 100), dt(je.cyan, .34)); orbit.rotation.x = Math.PI / 2 - .25; cloud.add(orbit);
    const sats = [0, 1, 2].map(i => ({ a: i * 2.1 }));
    const inetLb = _n(e, "<b>internet</b>", cloud, "hn", 1.05);
    const cfAt = TALL ? V(-.4, 2.6, -9.8) : V(1, 3.1, -7.2), cf = new p.Group(); cf.position.copy(cfAt); world.add(cf);
    L(new p.TorusGeometry(.62, .07, 12, 48), ae("#C9C6BD", .45), 0, 0, 0, cf); const cfRing = new p.Mesh(new p.TorusGeometry(.5, .022, 8, 48), dt("#F6821F")); cf.add(cfRing);
    cf.rotation.y = Math.PI / 2 - .55;
    const cfLb = _n(e, `<b>${LOGO("cloudflare")}cloudflare</b>`, cf, "hn", .5);
    const hub = new p.Group(); hub.position.copy(HUB); world.add(hub);
    { const b = new p.Group(); hub.add(b); L(new p.CylinderGeometry(1.5, 1.56, .24, 48), ae("#16171A", .55), 0, -.13, 0, b); const f = flat(new p.Mesh(new p.CircleGeometry(1.46, 48), topMat), .002); f.receiveShadow = true; b.add(f);
      const q = new p.Mesh(new p.TorusGeometry(1.5, .034, 8, 96), fa()); q.rotation.x = Math.PI / 2; b.add(q); hub.leds = new Hi(hub, 60);
      const m = U2(Ne.AMBER, { add: (v, z, c, r) => hub.leds.add(v, z, c, r, new p.Matrix4().makeScale(1.25, 1.25, 1.25)) }); m.g.scale.setScalar(1.25); b.add(m.g); bake(b); }
    const hubLb = _n(e, "<b>router · WAN</b>", V(0, 1.25 * K, HUB.z * K), "hn", 0), hubAt = HUB.clone().add(V(0, .5, 0));

    /* ---- enlaces ---- */
    const at = k => k === "inet" ? inetAt.clone().add(V(0, -.5, 0)) : k === "cf" ? cfAt : k === "wan" ? hubAt : zones[k].anchor;
    const links = LAB_LINKS.map(([a, b, wan]) => { const A = at(a), B = at(b), m = A.clone().lerp(B, .5); m.y += .5 + A.distanceTo(B) * .1; const curve = new p.QuadraticBezierCurve3(A.clone(), m, B.clone());
      const color = wan ? je.cyan : zones[b] ? zones[b].col : je.vio, tube = Wi(curve, color, .026, .35 + Math.random() * .2); world.add(tube); return { a, b, curve, tube, color }; });
    { const trays = new p.Group(); trays.position.copy(HUB); world.add(trays); ids.forEach(id => { const q = zones[id].g.position; if (q.y > .1) return; const x = q.x - HUB.x, z = q.z - HUB.z, len = Math.hypot(x, z), t = new p.Group(); t.rotation.y = Math.atan2(x, z); trays.add(t);
        L(new p.BoxGeometry(.5, .05, len), ae("#1B1C1F", .6), 0, -.2, len / 2, t); [["#2E3035", 0], ["#3F4C63", .12], ["#24262A", -.12]].forEach(([c, x]) => L(new p.CylinderGeometry(.035, .035, len, 6), ae(c, .55), x, -.15, len / 2, t).rotation.x = Math.PI / 2); }); bake(trays); }

    /* ---- cúpula del cortafuegos y radar del SIEM ---- */
    const fwZ = zones.pfsense, shield = new p.Group(); shield.position.copy(fwZ.g.position).add(V(fwZ.mach[0].x, .35, -fwZ.d / 2 + .8)); world.add(shield);
    const ico = new p.IcosahedronGeometry(1.05, 2), shWire = new p.LineSegments(new p.EdgesGeometry(ico), new p.LineBasicMaterial({ color: je.cyan, transparent: true, opacity: .16, blending: p.AdditiveBlending, depthWrite: false, toneMapped: false })),
      shSkin = new p.Mesh(ico, new p.MeshBasicMaterial({ color: je.cyan, transparent: true, opacity: .035, blending: p.AdditiveBlending, depthWrite: false, side: p.DoubleSide, toneMapped: false })); shield.add(shWire, shSkin);
    const radar = new p.Group(); radar.position.set(0, .02, -zones.wazuh.d / 2 + 1); zones.wazuh.g.add(radar);
    const sweep = (() => { const q = ct(256, 256, g => { if (!g.createConicGradient) return; const c = g.createConicGradient(0, 128, 128); c.addColorStop(0, "rgba(255,110,140,.42)"); c.addColorStop(.14, "rgba(255,110,140,0)"); c.addColorStop(1, "rgba(255,110,140,0)"); g.fillStyle = c; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); });
      const m = flat(new p.Mesh(new p.CircleGeometry(.9, 48), new p.MeshBasicMaterial({ map: q.tex, transparent: true, blending: p.AdditiveBlending, depthWrite: false, toneMapped: false })), 0); radar.add(m); [.45, .9].forEach(r => radar.add(flat(new p.Mesh(new p.RingGeometry(r - .012, r + .012, 56), dt(zones.wazuh.col, .35)), 0))); return m; })();

    /* ---- cámara ---- */
    const BASE = TALL ? 21.6 : 19.4, FIT = TALL ? .8 : 1.47, HOME = TALL ? { target: [0, .2, .45], th: .06, ph: .68 } : { target: [.15, .2, -.15], th: .12, ph: .84 };
    e.rig = new Dn(e.camera, { ...HOME, r: BASE, sway: .1 });
    let focus = null, hover = null, spin = 0;
    const fit = () => { const a = e.camera.aspect;
      if (focus) { const z = zones[focus], q = z.g.position, w = z.w * K, r = Math.max(w * 1.95 / Math.min(1.35, a), 6.4); e.rig.go({ target: [q.x * K, q.y * K + .1, q.z * K + .1], r, th: .1 + spin, ph: .82, k: 3.2 }); }
      else e.rig.go({ target: HOME.target, r: BASE * Math.max(1, FIT / a) * (TALL ? 1.08 : 1), th: HOME.th + spin, ph: HOME.ph, k: 2.8 }); };
    const show = () => { ids.forEach(id => { const z = zones[id], on = focus === id; z.lb.hidden = !!focus; z.mach.forEach(m => m.lb.hidden = !on); }); inetLb.hidden = cfLb.hidden = hubLb.hidden = !!focus; };
    e.focus = id => { focus = zones[id] ? id : null; spin = 0; show(); __go(1800); };
    const tag = _n(e, "", V(0, 0, 0), "hn kt", 0); tag.hidden = true;
    let lit = null;
    const light = code => { lit = code ? keys.find(k => k.code === code) : null; tag.hidden = !lit; ids.forEach(id => { zones[id].lb.hidden = !!focus || !!(lit && lit.zone === id); });
      if (lit) { const z = zones[lit.zone]; tag.obj.set(z.g.position.x * K, z.g.position.y * K, (z.g.position.z + z.d / 2 + .2) * K); tag.el.innerHTML = `<b style="--zc:${zones[lit.zone].col}"><i>${esc(code)}</i>${esc(pracT(code))}</b>`; } };
    e.light = light;
    /* arrastrar gira el mapa; con el dedo solo en pantalla completa, donde no compite con el desplazamiento */
    const full = () => document.documentElement.classList.contains("map-full");
    let drag = null, moved = false;
    s.addEventListener("pointerdown", v => { if (v.pointerType === "mouse" ? v.button === 0 : full()) { drag = [v.clientX, spin]; moved = false; } });
    addEventListener("pointermove", v => { if (!drag) return; const dx = v.clientX - drag[0]; if (Math.abs(dx) > 5) moved = true; if (moved) spin = Math.max(-.75, Math.min(.75, drag[1] - dx * .004)); }, { passive: true });
    ["pointerup", "pointercancel"].forEach(k => addEventListener(k, () => { drag = null; }, { passive: true }));
    s.addEventListener("click", v => { if (moved) { moved = false; v.stopImmediatePropagation(); } }, true);

    e.pickables.push(caps, ...proxies);
    e.onHover = N => { const code = N && N.startsWith("k:") ? N.slice(2) : null; hover = code ? PRAC[code] && keys.find(k => k.code === code).zone : N; light(code); window.onMapKey && window.onMapKey(code); };
    e.onPick = N => { const code = N.startsWith("k:") ? N.slice(2) : null, z = code ? keys.find(k => k.code === code).zone : N; if (focus !== z) window.mapFocus && window.mapFocus(z); else if (code) location.href = pracUrl(code); };

    /* ---- paquetes, ataques, ondas e incidentes ---- */
    /* paquetes, ataques y satélites comparten una nube de puntos: una sola llamada de dibujo y nada que crear al vuelo */
    const GN = 128, gPos = new Float32Array(GN * 3), gCol = new Float32Array(GN * 4), gSize = new Float32Array(GN), gGeo = new p.BufferGeometry();
    gGeo.setAttribute("position", new p.BufferAttribute(gPos, 3)); gGeo.setAttribute("aCol", new p.BufferAttribute(gCol, 4)); gGeo.setAttribute("aSize", new p.BufferAttribute(gSize, 1));
    const gMat = new p.ShaderMaterial({ uniforms: { uPx: { value: 400 } }, transparent: true, depthWrite: false, blending: p.AdditiveBlending, toneMapped: false,
      vertexShader: "attribute vec4 aCol; attribute float aSize; uniform float uPx; varying vec4 vC; void main(){ vC = aCol; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = aSize * uPx * projectionMatrix[1][1] / -q.z; }",
      fragmentShader: "varying vec4 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - r), 2.2) * .75 + smoothstep(.26, .16, r) * vC.a; gl_FragColor = vec4(vC.rgb * a, a); #include <colorspace_fragment>\n }".replace("#include", "\n#include") });
    const glow = new p.Points(gGeo, gMat); glow.frustumCulled = false; glow.renderOrder = 5; world.add(glow);
    const rgb = {}, tint = c => rgb[c] || (rgb[c] = new p.Color(c).multiplyScalar(1.5)); let gn = 0;
    const spark = (v, c, size, k = 1, core = 1) => { if (gn >= GN) return; const q = tint(c); gPos[gn * 3] = v.x; gPos[gn * 3 + 1] = v.y; gPos[gn * 3 + 2] = v.z; gCol[gn * 4] = q.r * k; gCol[gn * 4 + 1] = q.g * k; gCol[gn * 4 + 2] = q.b * k; gCol[gn * 4 + 3] = core; gSize[gn++] = size * K; };
    const pk = [], atk = [], waves = [], tmp = V(0, 0, 0);
    const pool = Array.from({ length: 8 }, () => { const m = flat(new p.Mesh(new p.RingGeometry(.94, 1, 56), dt("#fff", .9)), 0); m.visible = false; world.add(m); return m; });
    const wave = (v, c, r1 = 1.6, dur = 1) => { const m = pool.pop() || waves.shift().m; m.visible = true; m.position.copy(v); m.material.color.set(c).multiplyScalar(1.7); m.scale.setScalar(.2); waves.push({ m, t: 0, dur, r1 }); };
    const send = () => { const l = links[Math.floor(Math.random() * links.length)]; if (down && (l.a === down || l.b === down)) return; pk.push({ l, rev: Math.random() < .4, t: 0, v: .35 + Math.random() * .35 }); };
    const hit = () => { const n = V(Math.random() * 2 - .6, Math.random() * .7 + .25, Math.random() * 2 - .8).normalize(); atk.push({ a: shield.position.clone().addScaledVector(n, 7), b: shield.position.clone().addScaledVector(n, 1.05), t: 0, v: .5 + Math.random() * .3 }); };
    const tap = id => { const a = keys.filter(k => k.zone === id), k = a[Math.floor(Math.random() * a.length)]; k.press = 1; };
    let down = null, alarmT = 0, flash = 0;
    const beam = new p.Mesh(new p.CylinderGeometry(.4, 1.1, 5, 24, 1, true), new p.MeshBasicMaterial({ color: je.alert, transparent: true, opacity: 0, blending: p.AdditiveBlending, depthWrite: false, side: p.DoubleSide, toneMapped: false })); world.add(beam);
    const paint = (m, c) => m.color.set(c).multiplyScalar(1.7);
    const prev = window.onIncident;
    window.onIncident = (k, on) => { prev && prev(k, on); const z = zones[k]; if (!z) return; const c = on ? je.alert : z.col; down = on ? k : null; alarmT = 0; paint(z.edge, c); paint(z.stripe, c); z.glow.material.color.set(c); z.lb.el.classList.toggle("bad", on);
      links.forEach(l => { if (l.a === k || l.b === k) l.tube.setColor(on ? je.alert : l.color); }); const q = z.g.position.clone(); q.y += .03; if (on) { beam.position.copy(q); beam.position.y += 2.5; } wave(q, on ? je.alert : je.ok, on ? 2.6 : 3, 1.3); };

    let stageH = 0; const size = () => { stageH = s.clientHeight + 2 * e.bleed; }; size(); new ResizeObserver(size).observe(s);

    /* ---- bucle ---- */
    let tp = 0, ta = 0, na = 1.2, tk = 0;
    e.onEnter = () => { if (!Bt) ids.forEach(id => zones[id].g.scale.setScalar(.001)); };
    e.update = (dt_, T, age) => {
      fit();
      ids.forEach((id, i) => { const z = zones[id], q = Bt ? 1 : jt(Math.min(1, Math.max(0, (age - .1 - i * .12) / .7))); z.g.scale.setScalar(Math.max(.001, q)); z.leds.tick(dt_);
        z.hot = Et(z.hot, hover === id || focus === id ? 1 : 0, 8, dt_); z.edge.opacity = .55 + z.hot * .45; z.glow.material.opacity = .1 + z.hot * .22 + (down === id ? .15 : 0); });
      hub.leds.tick(dt_); links.forEach(l => l.tube.tick(dt_));
      cloud.position.y = inetAt.y + Math.sin(T * .8) * .1; gn = 0; sats.forEach(o => { const a = o.a + T * .6; tmp.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0).applyEuler(orbit.rotation).add(cloud.position); spark(tmp, je.cyan, .5, .8); }); spark(cfAt, "#F6821F", 1.7, .25, 0);
      sweep.rotation.z = -T * .9; shield.rotation.y = T * .15; cfRing.rotation.z = T;
      /* teclas: solo se reescribe la matriz de las que se mueven */
      let mv = false, cc = false;
      keys.forEach((k, i) => { const q = Bt ? 1 : jt(Math.min(1, Math.max(0, (age - .55 - k.zi * .12 - k.i * .03) / .45))), on = k === lit ? 1 : 0;
        k.press = Math.max(0, k.press - dt_ * 3.2); k.on = Et(k.on, on, 14, dt_); const y = k.on * .1 - Math.sin(k.press * Math.PI) * .09, sig = q * 1000 + y;
        if (Math.abs(sig - k.seen) > .0004) { k.seen = sig; mv = true; const u = Math.max(.001, q), h = k.y + y + (1 - q) * 1.2; M4.makeScale(u, u, u).setPosition(k.x, h, k.z); caps.setMatrixAt(i, M4); M4.setPosition(k.x, h + .153 * u, k.z); faces.setMatrixAt(i, M4); }
        const g = Math.max(k.on, k.press * .7), cs = Math.round(g * 40) + (down === k.zone ? 100 : 0); if (cs !== k.cs) { k.cs = cs; cc = true; tmpC.copy(base(k)).lerp(tmpC2.set(down === k.zone ? je.alert : zones[k.zone].col), down === k.zone ? .45 : g * .55); caps.setColorAt(i, tmpC); } });
      if (mv) { caps.instanceMatrix.needsUpdate = faces.instanceMatrix.needsUpdate = true; caps.boundingSphere = null; }
      if (cc && caps.instanceColor) caps.instanceColor.needsUpdate = true;
      if (!Bt) {
        if (T - tp > .3) { tp = T; send(); } if (T - tk > .45) { tk = T; tap(ids[Math.floor(Math.random() * ids.length)]); } if (T - ta > na) { ta = T; na = .8 + Math.random() * 1.8; hit(); }
        for (let i = pk.length - 1; i >= 0; i--) { const o = pk[i], f = t => o.l.curve.getPoint(o.rev ? 1 - t : t, tmp); o.t += dt_ * o.v;
          if (o.t >= 1) { const z = o.rev ? o.l.a : o.l.b; zones[z] && tap(z); pk.splice(i, 1); continue; }
          spark(f(o.t), o.l.color, .85); for (let j = 1; j < 4; j++) spark(f(Math.max(0, o.t - j * .03)), o.l.color, .5 - j * .1, .55 - j * .13, 0); }
        for (let i = atk.length - 1; i >= 0; i--) { const o = atk[i]; o.t += dt_ * o.v; if (o.t >= 1) { atk.splice(i, 1); flash = 1; window.onShieldHit && window.onShieldHit(); continue; } spark(tmp.lerpVectors(o.a, o.b, jt(o.t) * .3 + o.t * .7), je.alert, .9); }
        flash = Et(flash, 0, 4, dt_); shWire.material.opacity = .13 + flash * .5; shSkin.material.opacity = .03 + flash * .12; shWire.material.color.set(flash > .3 ? je.alert : je.cyan);
        for (let i = waves.length - 1; i >= 0; i--) { const o = waves[i]; o.t += dt_ / o.dur; if (o.t >= 1) { o.m.visible = false; pool.push(o.m); waves.splice(i, 1); continue; } o.m.scale.setScalar(.2 + jt(o.t) * o.r1); o.m.material.opacity = (1 - o.t) * .9; }
      }
      gGeo.setDrawRange(0, gn); Object.values(gGeo.attributes).forEach(a => { a.needsUpdate = true; }); gMat.uniforms.uPx.value = (stageH) * .5 * Mt.getPixelRatio();
      alarmT += dt_; beam.material.opacity = down ? .1 + Math.sin(alarmT * 8) * .05 : Et(beam.material.opacity, 0, 5, dt_);
    };
    const tmpC2 = new p.Color(); keys.forEach((k, i) => caps.setColorAt(i, base(k)));
    e.relabel = () => { ids.forEach(id => { const z = zones[id]; z.lb.el.innerHTML = zoneHTML(id); z.mach.forEach(m => { m.lb.el.innerHTML = `<b>${esc(tr(m.name))}<small>${esc(tr(m.svc))}</small></b>`; }); }); lit && light(lit.code); };
    e.relabel(); show();
  });
}
