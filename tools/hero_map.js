/* Mapa 3D de la portada: una maqueta por bloque de prácticas, sus máquinas y una tecla por práctica.
   Las maquetas, las máquinas y las teclas vienen de Blender (tools/blender/portada.py); aquí va su sitio, lo que se mueve, los rótulos y las luces.
   Datos: LAB_MAP, LAB_LINKS y PRAC (index.html). Usa las utilidades internas de vendor/lab3d.js:
   Yn escena · Dn cámara · L malla · Re caja redondeada · ct textura de canvas · Hi pilotos · _n etiqueta · __m3… modelos.
   Después de editar: python3 -I tools/build_hero.py */
function Sx(s) {
  return Yn(s, e => {
    const { scene } = e, V = (x, y, z) => new p.Vector3(x, y, z), K = .62, PITCH = .66, TILT = .17, PI = Math.PI, uno = x => Math.min(1, Math.max(0, x)), mono = '"Courier New", monospace';
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y con antialias de 4 muestras
    qn(scene, { size: 8, key: 1 }); pi(scene, { x: -1, y: 5.5, z: 1, i: 3.4, dist: 20 });
    const world = new p.Group(); world.scale.setScalar(K); world.visible = false; scene.add(world);      // nada a la vista hasta que el modelo está entero
    const flat = (m, y) => { m.rotation.x = -PI / 2; m.position.y = y; return m; }, M4 = new p.Matrix4();
    const suelto = o => { o.onBeforeRender = () => {}; o.castShadow = false; o.userData.still = true; return o; };                  // se mueve sola y siempre: ni se funde con otras ni obliga a recalcular la sombra
    const grupo = (a, x = 0, y = 0, z = 0, ry = 0) => { const g = new p.Group(); g.position.set(x, y, z); g.rotation.y = ry; a.add(g); return g; };
    const mx = (x, y, z, ry = 0, k = 1, rx = 0) => new p.Matrix4().compose(V(x, y, z), new p.Quaternion().setFromEuler(new p.Euler(rx, ry, 0, "YXZ")), V(k, k, k));
    const rrect = (w, d, r) => { const q = new p.Shape, x = -w / 2, y = -d / 2;
      q.moveTo(x + r, y); q.lineTo(x + w - r, y); q.quadraticCurveTo(x + w, y, x + w, y + r); q.lineTo(x + w, y + d - r); q.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
      q.lineTo(x + r, y + d); q.quadraticCurveTo(x, y + d, x, y + d - r); q.lineTo(x, y + r); q.quadraticCurveTo(x, y, x + r, y); return q; };

    /* ---- maquetas: ancho, fondo, columnas y filas de teclas, y máquinas en el orden de LAB_MAP [pieza, x, z, giro]. Mismos números que en portada.py ---- */
    const ISLA = { sri: [5.6, 3.9, 6, 1], samba: [7.4, 4.5, 7, 2], docker: [7.6, 4.6, 8, 2], aws: [5.4, 4.4, 6, 2], pfsense: [5.6, 4.5, 5, 2], wazuh: [5.6, 4.5, 6, 2] };
    const MAQ = {
      sri: [["servidor", -.95, -.9, .06], ["puestoa", .5, -.85, .05], ["puestob", 1.95, -.85, -.08]],
      samba: [["cortafuegos", -3.05, -1.2, .05], ["servidor", -2, -1.2, 0], ["servidor", -1.12, -1.2, 0], ["puestoa", 1.3, -1, .04], ["puestob", 2.75, -1, -.06]],
      docker: [["cortafuegos", -3.05, -1.3, .05], ["servidor", -2.05, -1.3, .03], ["ballena", -.21, -1.12, 0], ["puestoa", 1.85, -1.1, .04], ["puestob", 3.02, -1.1, -.05]],
      aws: [["servidor", -1.35, -1, .1], ["pila", .42, -1, 0]],
      pfsense: [["cortafuegos", -1.45, -1, .12], ["servidor", .25, -1.1, 0], ["servidor", 1.62, -1.1, -.08]],
      wazuh: [["puestoa", -1.8, -.95, .1], ["servidor", 0, -.62, 0], ["puestob", 1.8, -.95, -.1]] };
    const ALTO = { servidor: 1.2, cortafuegos: .95, puestoa: 1.12, puestob: 1.12, ballena: 1.05, pila: 1.25 };
    const CAJAS = { aws: [[.42, 0, -1.25, .04, "#3D7BD9"], [.42, 0, -.78, -.02, "#D9902E"], [.5, .4, -1.02, .02, "#F1EADB"], [1.62, 0, -1.4, 1.5, "#4C9A62"], [.42, .8, -1, .1, "#C4473A"]] };
    /* en pantallas estrechas se colocan en vertical para que no queden diminutas */
    const TALL = innerWidth <= 700, HUB = TALL ? V(0, 0, -.7) : V(0, 0, 0);
    const POS = TALL ? { aws: [3.7, 1.2, -11.6], samba: [-3.8, 0, -5.4], wazuh: [4, 0, -4.9], sri: [-3.8, 0, 3.2], pfsense: [3.8, 0, 3.6], docker: [0, 0, 9.6] } : { sri: [-7.8, 0, 4.9], samba: [-7.9, 0, -2.5], docker: [0, 0, 6], aws: [4.3, 1.4, -7.4], pfsense: [7.8, 0, 5.2], wazuh: [8.6, 0, -2.1] };
    const zones = {}, ids = Object.keys(LAB_MAP), keys = [], proxies = [];
    const en = () => LANG === "en", tr = v => Array.isArray(v) ? v[en() ? 1 : 0] : v || "";
    const zoneHTML = id => { const c = prColor(P(id)); return `<b style="--zc:${c}">${LOGO(PLOGO[id])}${esc(P(id).host)}<em>${labCodes(id).length}</em></b>`; };

    /* pantallas de los ordenadores: una hoja con ocho y cada maqueta coge las suyas */
    const PAN = [], pant = ct(1024, 512, () => {}); pant.tex.anisotropy = 4;
    const pinta = (i, win, name) => { const g = pant.g, w = 256, h = 256, x = i % 4 * w, y = (i >> 2) * h; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
      if (win) { g.fillStyle = "#12616B"; g.fillRect(0, 0, w, h); g.fillStyle = "#C9C5B8"; g.fillRect(26, 30, 184, 150); g.fillStyle = "#1D3F86"; g.fillRect(32, 36, 172, 28); g.fillStyle = "#EFEBDD"; g.font = "700 19px Helvetica, Arial, sans-serif"; g.fillText(name, 40, 57); g.fillStyle = "#F4F1E6"; g.fillRect(32, 70, 172, 104);
        ["#C4473A", "#4C9A62", "#3D7BD9", "#E2A93B"].forEach((c, k) => { g.fillStyle = c; g.fillRect(84 + k % 2 * 36, 84 + (k >> 1) * 36, 32, 32); }); g.fillStyle = "#C9C5B8"; g.fillRect(0, 222, w, 34); g.fillStyle = "#8E8A7E"; g.fillRect(8, 229, 62, 20); }
      else { g.fillStyle = "#1A0714"; g.fillRect(0, 0, w, h); g.fillStyle = "#E2683A"; g.fillRect(0, 0, w, 26); g.fillStyle = "#FBEFE4"; g.font = "700 19px " + mono; g.fillText(name, 12, 19); g.font = "700 25px " + mono; ["$ ssh soc", "login: ok", "$ systemctl", " 0 failed", "$ _"].forEach((t, k) => { g.fillStyle = k % 2 ? "#8BE0A4" : "#F3DCCB"; g.fillText(t, 14, 64 + k * 40); }); }
      cs(g, w, h); g.restore(); };
    const luz = tex => new p.MeshBasicMaterial({ map: tex, toneMapped: false }), panMat = luz(pant.tex);

    const luces = new Hi(world, 160), LV = (m, x, y, z) => V(x, y, z).applyMatrix4(m), partes = {};
    ids.forEach((id, zi) => {
      const [W, D, cols, rows] = ISLA[id], codes = Object.keys(LAB_MAP[id].k), col = prColor(P(id)), g = grupo(world, ...POS[id]);
      /* línea de luz en el borde */
      const sh = rrect(W - .29, D - .29, .38); sh.holes.push(new p.Path(rrect(W - .54, D - .54, .28).getPoints(10).reverse()));
      const edge = dt(col, .95), ring = flat(new p.Mesh(new p.ShapeGeometry(sh, 10), edge), .022); g.add(ring);
      const glow = Mx(col, W * 1.5, D * 1.7, .13); glow.position.y = -.75; g.add(glow);
      /* máquinas: rótulo, pilotos y pantalla */
      const quads = [], mach = LAB_MAP[id].m.map(([, name, svc], i) => {
        const [pz, x, z, ry] = MAQ[id][i], m = mx(x, 0, z, ry), h = ALTO[pz], at = grupo(g, x, h + (i % 2 ? .62 : .1), z);
        const lb = _n(e, "", at, "hn mk", 0); lb.hidden = true;
        const w = mx(...POS[id]).multiply(m), led = (x, y, z, c, r, k = .026) => luces.add(LV(w, x, y, z), [k, k, .01], c, r);
        if (pz === "servidor") [je.ok, je.warn, col].forEach((c, j) => led(-.02 + j * .055, .69, .412, c, [.08, .35, .6][j]));
        if (pz === "cortafuegos") [.2, .455, .71].forEach((y, r) => { for (let j = 0; j < 4; j++) led(.245 + j * .036, y + (r % 2 ? .02 : -.02), .305, j === 3 ? je.ok : col, .5, .02); });
        if (/^puesto/.test(pz)) { const a = pz === "puestoa", k = PAN.length; PAN.push(1); pinta(k, a, tr(name)); quads.push([m, ...(a ? [-.12, .91, .052, .302, .228] : [-.1, .895, .002, .318, .238]), k % 4 / 4 + .01, (k >> 2) / 2 + .02, (k % 4 + 1) / 4 - .01, ((k >> 2) + 1) / 2 - .02]); }
        return { lb, name, svc, x };
      });
      if (quads.length) { const G = quads.map(([m, ...q]) => __m3quads([q]).applyMatrix4(m)); G.forEach(q => g.add(new p.Mesh(q, panMat))); __merge(g, __snap(g)); }
      /* teclas, en el plano inclinado del teclado */
      const kz = D / 2 - .36 - (rows * PITCH + .42) / 2, kb = mx(...POS[id]).multiply(mx(0, rows > 1 ? .3 : .24, kz, 0, 1, TILT));
      codes.forEach((code, i) => { const r = Math.floor(i / cols), n = Math.min(cols, codes.length - r * cols), c = i % cols;
        keys.push({ code, zone: id, glyph: LAB_MAP[id].k[code], m: kb.clone().multiply(mx((c - (n - 1) / 2) * PITCH, -.1, (r - (rows - 1) / 2) * PITCH)), zi, i, press: 0, on: 0, seen: -1 }); });
      /* zona de pulsación: la maqueta y la fila de máquinas (por debajo de las teclas, que tienen la suya) */
      [[W, .4, D, 0, -.18, 0], [W, 1.5, 1.7, 0, .75, -D / 2 + 1]].forEach(([a, b, c, x, y, z]) => { const px = new p.Mesh(new p.BoxGeometry(a, b, c), new p.MeshBasicMaterial()); px.visible = false; px.position.set(x, y, z); px.userData.pick = id; g.add(px); proxies.push(px); });
      const lb = _n(e, zoneHTML(id), grupo(g, 0, -.1, D / 2 + .12), "hn mzl", 0);
      zones[id] = { g, w: W, d: D, col, edge, glow, lb, mach, hot: 0 };
    });
    pant.tex.needsUpdate = true;

    /* ---- teclas: cuerpo de Blender y cara con logo y código, todo instanciado ---- */
    const N = keys.length, AC = 9, AR = Math.ceil(N / AC), CS = Ht ? 112 : 160;
    const atlas = ct(AC * CS, AR * CS, () => {}); atlas.tex.anisotropy = 8;
    const faceGeo = new p.PlaneGeometry(.41, .41); faceGeo.rotateX(-PI / 2);
    const uvo = new Float32Array(N * 2); keys.forEach((k, i) => { uvo[i * 2] = i % AC / AC; uvo[i * 2 + 1] = 1 - (Math.floor(i / AC) + 1) / AR; });
    faceGeo.setAttribute("aCell", new p.InstancedBufferAttribute(uvo, 2));
    const faceMat = new p.MeshBasicMaterial({ map: atlas.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    faceMat.onBeforeCompile = sh => { sh.vertexShader = "attribute vec2 aCell;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>\n vMapUv = uv * vec2(${(1 / AC).toFixed(6)}, ${(1 / AR).toFixed(6)}) + aCell;`); };
    const faces = new p.InstancedMesh(faceGeo, faceMat, N); faces.frustumCulled = false; faces.renderOrder = 2; world.add(faces);
    let caps = null;
    const CREAM = new p.Color("#E9E3D4"), STAR = new p.Color("#E8A93C"), tmpC = new p.Color(), tmpC2 = new p.Color();
    const base = k => PRAC[k.code] && PRAC[k.code][3] ? STAR : CREAM;
    const teclas = geo => { caps = new p.InstancedMesh(geo.geometry, geo.material, N); caps.castShadow = caps.receiveShadow = true; caps.frustumCulled = false; caps.userData = { still: 1, picks: keys.map(k => "k:" + k.code) }; keys.forEach((k, i) => caps.setColorAt(i, base(k))); world.add(caps); e.pickables.push(caps); };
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

    /* ---- centro y aire: router, Internet (globo) y Cloudflare (nube) ---- */
    const hub = grupo(world, HUB.x, HUB.y, HUB.z), hubLb = _n(e, "<b>router · WAN</b>", TALL ? V(0, 0, (HUB.z + 1.3) * K) : V(0, 2.1 * K, (HUB.z - .3) * K), "hn", 0);
    { const w = mx(HUB.x, HUB.y, HUB.z); for (let i = 0; i < 9; i++) luces.add(LV(w, -.46 + i * .115, .24, .438), [.05, .05, .012], i % 3 ? je.ok : Ne.AMBER, .6); }
    const inetAt = TALL ? V(-4, 3.2, -11.6) : V(-2.9, 3.5, -7.2), cloud = grupo(world, inetAt.x, inetAt.y, inetAt.z), gira = grupo(cloud); gira.rotation.set(.12, 0, -.35);
    const inetLb = _n(e, "<b>internet</b>", cloud, "hn", TALL ? 1.2 : 1.06);
    const cfAt = TALL ? V(-.9, 2.6, -11.4) : V(.7, 3.1, -7.8), cf = grupo(world, cfAt.x, cfAt.y, cfAt.z, .1), cfLb = _n(e, `<b>${LOGO("cloudflare")}cloudflare</b>`, cf, "hn", TALL ? 1.05 : .9);
    const orb = grupo(cloud); orb.rotation.x = .3; const sats = [0, PI].map(a => { const g = grupo(orb); g.a = a; return g; });

    /* ---- enlaces: cintas de seis colores entre maquetas y haces de luz por el aire ---- */
    const lado = (id, o) => { const q = zones[id], c = q.g.position, dx = o.x - c.x, dz = o.z - c.z, h = Math.abs(dx) / q.w > Math.abs(dz) / q.d, n = h ? V(Math.sign(dx), 0, 0) : V(0, 0, Math.sign(dz)); return { n, v: V(c.x + (h ? n.x * (q.w / 2 + .1) : Math.max(-1, Math.min(1, dx * .3))), c.y - .3, c.z + (h ? Math.max(-.9, Math.min(.9, dz * .3)) : n.z * (q.d / 2 + .1))) }; };
    const punta = [], aire = k => k === "inet" ? inetAt.clone() : k === "cf" ? cfAt.clone() : k === "wan" ? HUB.clone().add(V(0, 1.1, -.5)) : zones[k].g.position.clone().add(V(0, .9, -.6));
    const links = LAB_LINKS.map(([a, b, wan], i) => { let curve;
      if (wan) { const A = aire(a), B = aire(b), m = A.clone().lerp(B, .5); m.y += .3 + A.distanceTo(B) * .1; curve = new p.QuadraticBezierCurve3(A, m, B); }
      else { const B = lado(b, a === "wan" ? HUB : zones[a].g.position), n = B.v.clone().sub(HUB).setY(0).normalize(), A = a === "wan" ? { n, v: HUB.clone().addScaledVector(n, 1.8).setY(-.3) } : lado(a, zones[b].g.position), d = A.v.distanceTo(B.v), t = d * .4; punta.push(A, B);
        curve = new p.CubicBezierCurve3(A.v, A.v.clone().addScaledVector(A.n, t).setY(-.3 - d * .1), B.v.clone().addScaledVector(B.n, t).setY(-.3 - d * .1), B.v); }
      return { a, b, i, wan, curve, color: wan ? je.cyan : zones[b].col }; });
    const lc = links.map(l => new p.Color(l.color)), uT = { value: 0 }, uC = { value: lc }, NL = links.length;
    { /* cintas: seis hilos redondeados por enlace; un pulso de luz las recorre */
      const Pz = [], C = [], T = [], I = [], S6 = ["#5FA944", "#E9B42C", "#E07E28", "#C93C36", "#84408F", "#1E8FC6"].map(c => new p.Color(c).multiplyScalar(.8)), n = 30, f = .085, ac = [[-.5, 0], [-.3, .028], [0, .04], [.3, .028], [.5, 0]];
      links.filter(l => !l.wan).forEach(l => { const L0 = l.curve.getLength(), o = Pz.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, v = l.curve.getPoint(t), q = l.curve.getTangent(t), s = V(-q.z, 0, q.x).normalize(), u = s.clone().cross(q).multiplyScalar(-1); if (u.y < 0) u.multiplyScalar(-1);
          for (let k = 0; k < 6; k++) for (const [a, h] of ac) { const w = (k - 2.5 + a) * f; Pz.push(v.x + s.x * w + u.x * h, v.y + u.y * h, v.z + s.z * w + u.z * h); C.push(S6[k].r, S6[k].g, S6[k].b); T.push(t * L0, l.i); } }
        for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) { const a = o + i * 30 + k * 5 + j, b = a + 30; I.push(a, b, a + 1, a + 1, b, b + 1); } });
      const g = new p.BufferGeometry(); g.setAttribute("position", new p.Float32BufferAttribute(Pz, 3)); g.setAttribute("color", new p.Float32BufferAttribute(C, 3)); g.setAttribute("aL", new p.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
      const m = new p.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: p.DoubleSide }); m.onBeforeCompile = q => { Object.assign(q.uniforms, { uT, uC }); q.vertexShader = "attribute vec2 aL; varying vec2 vL;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvL = aL;");
        q.fragmentShader = `uniform float uT; uniform vec3 uC[${NL}]; varying vec2 vL;\n` + q.fragmentShader.replace("#include <emissivemap_fragment>", `{ float d = abs(fract(vL.x * .3 - uT * .32 + vL.y * .37) - .5); totalEmissiveRadiance += (uC[int(vL.y + .5)] * .9 + vColor.rgb * .6) * smoothstep(.16, 0., d); }`); };
      const c = new p.Mesh(g, m); c.receiveShadow = true; c.castShadow = false; partes.cintas = grupo(world); partes.cintas.add(c);
      /* haces: tubo de borde suave, para que no parpadee aunque sea fino */
      const gs = links.filter(l => l.wan).map(l => { const t = new p.TubeGeometry(l.curve, 48, .05, 8), k = t.attributes.uv, L0 = l.curve.getLength(); for (let i = 0; i < k.count; i++) k.setXY(i, k.getX(i) * L0, l.i); return t; }), hm = new p.ShaderMaterial({ uniforms: { uT, uC }, transparent: true, depthWrite: false, blending: p.AdditiveBlending,
        vertexShader: "varying vec2 vL; varying float vF; void main(){ vL = uv; vec4 q = modelViewMatrix * vec4(position, 1.); vF = abs(dot(normalize(normalMatrix * normal), normalize(-q.xyz))); gl_Position = projectionMatrix * q; }",
        fragmentShader: `uniform float uT; uniform vec3 uC[${NL}]; varying vec2 vL; varying float vF; void main(){ float d = abs(fract(vL.x * .4 - uT * .5) - .5), a = vF * vF * (.2 + .7 * smoothstep(.2, 0., d)); gl_FragColor = vec4(uC[int(vL.y + .5)] * 1.5 * a, a);\n#include <colorspace_fragment>\n}` });
      gs.forEach(t => partes.cintas.add(new p.Mesh(t, hm))); partes.haces = hm; }
    const pintaEnlace = (l, c) => lc[l.i].set(c);

    /* ---- suelo: penumbra que se pierde hacia fuera y mancha de sombra de cada maqueta ---- */
    { const f = flat(new p.Mesh(new p.PlaneGeometry(TALL ? 26 : 36, TALL ? 38 : 32), new p.MeshBasicMaterial({ map: ct(256, 256, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, "rgba(27,44,70,.9)"); q.addColorStop(.45, "rgba(17,24,36,.82)"); q.addColorStop(.75, "rgba(13,15,19,.42)"); q.addColorStop(1, "rgba(13,14,16,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }).tex, transparent: true, depthWrite: false })), -1.7); f.position.z = -.4; f.renderOrder = -3; world.add(f);
      const mancha = ct(128, 128, (g, w) => { g.filter = "blur(12px)"; g.fillStyle = "rgba(4,5,8,.9)"; g.beginPath(); g.roundRect ? g.roundRect(28, 28, w - 56, w - 56, 14) : g.rect(28, 28, w - 56, w - 56); g.fill(); }).tex, mm = new p.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false }), gm = grupo(world);
      [...ids.map(id => [POS[id][0], POS[id][2], ISLA[id][0], ISLA[id][1]]), [HUB.x, HUB.z, 3.4, 3.4]].forEach(([x, z, w, d]) => { const q = flat(new p.Mesh(new p.PlaneGeometry(w * 1.75, d * 1.75), mm), -1.65); q.position.x = x - .7; q.position.z = z - .5; q.renderOrder = -2; gm.add(q); }); }

    /* ---- cúpula del cortafuegos y radar del SIEM ---- */
    const PF = MAQ.pfsense[0], shield = grupo(world, POS.pfsense[0] + PF[1], POS.pfsense[1] + .05, POS.pfsense[2] + PF[2]), uH = { value: 0 }, uHC = { value: new p.Color(je.cyan) };
    const cupula = new p.Mesh(new p.SphereGeometry(1.12, 48, 24, 0, PI * 2, 0, PI * .5), new p.ShaderMaterial({ uniforms: { uT, uH, uHC }, transparent: true, depthWrite: false, blending: p.AdditiveBlending,
      vertexShader: "varying vec3 vP; varying float vF; void main(){ vP = position; vec4 q = modelViewMatrix * vec4(position, 1.); vF = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-q.xyz))); gl_Position = projectionMatrix * q; }",
      fragmentShader: `uniform float uT, uH; uniform vec3 uHC; varying vec3 vP; varying float vF;
        float hx(vec2 q){ vec2 r = vec2(1., 1.732), h = r * .5, a = mod(q, r) - h, b = mod(q - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); return .5 - max(dot(g, vec2(.5, .866)), g.x); }
        void main(){ vec3 n = normalize(vP); vec2 q = vec2(atan(n.x, n.z) * 3.82, asin(n.y) * 4.6); float d = hx(q), w = fwidth(d) * 1.4, l = (1. - smoothstep(.02, .035 + w, d)) * smoothstep(1., .82, n.y) * min(1., .05 / w);
          float a = pow(vF, 2.2) * .5 + l * (.12 + uH * .5) + .025 + uH * .1 + .08 * smoothstep(.12, 0., abs(n.y - fract(uT * .18) * 1.2)); gl_FragColor = vec4(uHC * 1.3 * a, a);\n#include <colorspace_fragment>\n}` })); cupula.renderOrder = 4; shield.add(suelto(cupula));
    const radar = grupo(zones.wazuh.g, 0, .03, MAQ.wazuh[1][2]);
    const sweep = (() => { const q = ct(256, 256, g => { if (!g.createConicGradient) return; const c = g.createConicGradient(0, 128, 128); c.addColorStop(0, "rgba(255,110,140,.5)"); c.addColorStop(.16, "rgba(255,110,140,0)"); c.addColorStop(1, "rgba(255,110,140,0)"); g.fillStyle = c; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); });
      const m = flat(new p.Mesh(new p.CircleGeometry(.95, 48), new p.MeshBasicMaterial({ map: q.tex, transparent: true, blending: p.AdditiveBlending, depthWrite: false, toneMapped: false })), 0); radar.add(suelto(m)); [.5, .95].forEach(r => radar.add(flat(new p.Mesh(new p.RingGeometry(r - .02, r + .02, 56), dt(zones.wazuh.col, .4)), 0))); return m; })();
    /* paneles del SIEM: nivel de alertas y agentes */
    const siem = [0, 1].map(k => { const w = 492, h = 252, t = ct(w, h, () => {}), dib = () => { const g = t.g; g.fillStyle = "#050D12"; g.fillRect(0, 0, w, h); g.font = "700 24px " + mono; g.fillStyle = "#FF8FA6"; g.fillText(k ? "agents" : "alerts/min", 18, 34); g.fillStyle = "#5BE3D0"; g.fillText(k ? "4/4 ok" : "wazuh", w - 120, 34);
        if (!k) { for (let i = 0; i < 26; i++) { const v = .18 + .5 * Math.abs(Math.sin(i * .7 + dib.n * .6)) * (.5 + Math.random() * .5) + (i % 9 === 4 ? .22 : 0); g.fillStyle = v > .62 ? "#FF5C7A" : "#3FB8C9"; g.fillRect(18 + i * 17.6, h - 20 - v * 170, 12, v * 170); } }
        else ["linux", "windows", "suricata", "fim"].forEach((n, i) => { const y = 78 + i * 44; g.fillStyle = "#D7E6EA"; g.fillText(n, 18, y + 6); g.fillStyle = "#12313A"; g.fillRect(170, y - 14, 300, 22); g.fillStyle = ["#5BE3D0", "#6FA8FF", "#F1B84B", "#FF8FA6"][i]; g.fillRect(170, y - 14, 300 * (.35 + .6 * Math.abs(Math.sin(i * 1.7 + dib.n * .35))), 22); });
        t.tex.needsUpdate = true; }; dib.n = k; dib(); const sg = k ? 1 : -1, q = new p.Mesh(new p.PlaneGeometry(1.64, .84), luz(t.tex)), g = grupo(zones.wazuh.g, sg * 1.62, 0, -1.72, -sg * .14); q.position.set(0, 1.14, .078); g.add(q); return dib; });

    /* ---- lo que se mueve en cada maqueta ---- */
    const DK = zones.docker.g, SR = zones.sri.g, PG = zones.pfsense.g, bal = grupo(DK, MAQ.docker[2][1] + .1, -.09, MAQ.docker[2][2] + .12, -.3), carro = grupo(DK, -.6, 2.06, -1.62), plato = grupo(zones.wazuh.g, 0, 1.2, -1.62), barr = grupo(PG, .92, .46, -.13), band = [-1, 1].map(k => grupo(PG, k * 2.28, 2.03, -1.74));
    const faro = suelto(new p.Mesh(new p.SphereGeometry(.06, 14, 10), dt(je.alert))); faro.position.set(-2.08, 2.95, -1.2); SR.add(faro); const faroL = bt(je.alert, 1.3, .3); faroL.position.copy(faro.position); SR.add(faroL);
    const radio = [0, 1, 2].map(i => { const m = suelto(flat(new p.Mesh(new p.RingGeometry(.88, 1, 48), dt("#FFC27A", .4)), 2.6)); m.position.x = -2.08; m.position.z = -1.2; m.t = i / 3; SR.add(m); return m; });

    /* ---- cámara ---- */
    const BASE = TALL ? 23.6 : 21, FIT = TALL ? .8 : 1.47, HOME = TALL ? { target: [0, .2, .3], th: .06, ph: .74 } : { target: [.1, .1, -.1], th: .12, ph: .86 };
    e.rig = new Dn(e.camera, { ...HOME, r: BASE, sway: .1 });
    let focus = null, hover = null, spin = 0, ready = false, start = null;
    const fit = () => { const a = e.camera.aspect;
      if (focus) { const z = zones[focus], q = z.g.position, r = Math.max(z.w * K * 1.95 / Math.min(1.35, a), 6.8); e.rig.go({ target: [q.x * K, q.y * K + .22, q.z * K], r, th: .1 + spin, ph: .9, k: 3.2 }); }
      else e.rig.go({ target: HOME.target, r: BASE * Math.max(1, FIT / a) * (TALL ? 1.08 : 1), th: HOME.th + spin, ph: HOME.ph, k: 2.8 }); };
    const show = () => { ids.forEach(id => { const z = zones[id], on = focus === id; z.lb.hidden = !ready || !!focus; z.mach.forEach(m => m.lb.hidden = !ready || !on); }); inetLb.hidden = cfLb.hidden = hubLb.hidden = !ready || !!focus; };
    e.focus = id => { focus = zones[id] ? id : null; spin = 0; show(); __go(1800); };
    const tag = _n(e, "", V(0, 0, 0), "hn kt", 0); tag.hidden = true;
    let lit = null;
    const light = code => { if (!ready) return; lit = code ? keys.find(k => k.code === code) : null; tag.hidden = !lit; ids.forEach(id => { zones[id].lb.hidden = !!focus || !!(lit && lit.zone === id); });
      if (lit) { const z = zones[lit.zone]; tag.obj.set(z.g.position.x * K, (z.g.position.y - .1) * K, (z.g.position.z + z.d / 2 + .2) * K); tag.el.innerHTML = `<b style="--zc:${z.col}"><i>${esc(code)}</i>${esc(pracT(code))}</b>`; } };
    e.light = light;
    /* arrastrar gira el mapa; con el dedo solo en pantalla completa, donde no compite con el desplazamiento */
    const full = () => document.documentElement.classList.contains("map-full");
    let drag = null, moved = false;
    s.addEventListener("pointerdown", v => { if (v.pointerType === "mouse" ? v.button === 0 : full()) { drag = [v.clientX, spin]; moved = false; } });
    addEventListener("pointermove", v => { if (!drag) return; const dx = v.clientX - drag[0]; if (Math.abs(dx) > 5) moved = true; if (moved) spin = Math.max(-.75, Math.min(.75, drag[1] - dx * .004)); }, { passive: true });
    ["pointerup", "pointercancel"].forEach(k => addEventListener(k, () => { drag = null; }, { passive: true }));
    s.addEventListener("click", v => { if (moved) { moved = false; v.stopImmediatePropagation(); } }, true);

    e.pickables.push(...proxies);
    e.onHover = N => { const code = N && N.startsWith("k:") ? N.slice(2) : null; hover = code ? PRAC[code] && keys.find(k => k.code === code).zone : N; light(code); window.onMapKey && window.onMapKey(code); };
    e.onPick = N => { const code = N.startsWith("k:") ? N.slice(2) : null, z = code ? keys.find(k => k.code === code).zone : N; if (focus !== z) window.mapFocus && window.mapFocus(z); else if (code) location.href = pracUrl(code); };

    /* ---- paquetes, ataques, ondas e incidentes ---- */
    /* paquetes y ataques comparten una nube de puntos: una sola llamada de dibujo y nada que crear al vuelo */
    const GN = 128, gPos = new Float32Array(GN * 3), gCol = new Float32Array(GN * 4), gSize = new Float32Array(GN), gGeo = new p.BufferGeometry();
    gGeo.setAttribute("position", new p.BufferAttribute(gPos, 3)); gGeo.setAttribute("aCol", new p.BufferAttribute(gCol, 4)); gGeo.setAttribute("aSize", new p.BufferAttribute(gSize, 1));
    const gMat = new p.ShaderMaterial({ uniforms: { uPx: { value: 400 } }, transparent: true, depthWrite: false, blending: p.AdditiveBlending, toneMapped: false,
      vertexShader: "attribute vec4 aCol; attribute float aSize; uniform float uPx; varying vec4 vC; void main(){ vC = aCol; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = aSize * uPx * projectionMatrix[1][1] / -q.z; }",
      fragmentShader: "varying vec4 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - r), 2.2) * .75 + smoothstep(.26, .16, r) * vC.a; gl_FragColor = vec4(vC.rgb * a, a);\n#include <colorspace_fragment>\n}" });
    const glow = new p.Points(gGeo, gMat); glow.frustumCulled = false; glow.renderOrder = 5; world.add(glow);
    const rgb = {}, tint = c => rgb[c] || (rgb[c] = new p.Color(c).multiplyScalar(1.5)); let gn = 0;
    const spark = (v, c, size, k = 1, core = 1) => { if (gn >= GN) return; const q = tint(c); gPos[gn * 3] = v.x; gPos[gn * 3 + 1] = v.y; gPos[gn * 3 + 2] = v.z; gCol[gn * 4] = q.r * k; gCol[gn * 4 + 1] = q.g * k; gCol[gn * 4 + 2] = q.b * k; gCol[gn * 4 + 3] = core; gSize[gn++] = size * K; };
    const pk = [], atk = [], waves = [], tmp = V(0, 0, 0);
    const pool = Array.from({ length: 8 }, () => { const m = suelto(flat(new p.Mesh(new p.RingGeometry(.94, 1, 56), dt("#fff", .9)), 0)); m.visible = false; world.add(m); return m; });
    const wave = (v, c, r1 = 1.6, dur = 1) => { const m = pool.pop() || waves.shift().m; m.visible = true; m.position.copy(v); m.material.color.set(c).multiplyScalar(1.7); m.scale.setScalar(.2); waves.push({ m, t: 0, dur, r1 }); };
    let down = null, alarmT = 0, flash = 0, paso = 0, abre = 0;
    const send = () => { const l = links[Math.floor(Math.random() * links.length)]; if (down && (l.a === down || l.b === down)) return; pk.push({ l, rev: Math.random() < .4, t: 0, v: .35 + Math.random() * .35 }); };
    const hit = () => { const n = V(Math.random() * 1.6 - .5, Math.random() * .7 + .35, Math.random() * 1.2 - .3).normalize(), c = shield.position; atk.push({ a: c.clone().addScaledVector(n, 7), b: c.clone().addScaledVector(n, 1.12), t: 0, v: .5 + Math.random() * .3 }); };
    const tap = id => { const a = keys.filter(k => k.zone === id), k = a[Math.floor(Math.random() * a.length)]; k.press = 1; if (id === "pfsense") paso = 1.6; };
    const beam = suelto(new p.Mesh(new p.CylinderGeometry(.4, 1.1, 5, 24, 1, true), new p.MeshBasicMaterial({ color: je.alert, transparent: true, opacity: 0, blending: p.AdditiveBlending, depthWrite: false, side: p.DoubleSide, toneMapped: false }))); world.add(beam);
    const prev = window.onIncident;
    window.onIncident = (k, on) => { prev && prev(k, on); const z = zones[k]; if (!z) return; const c = on ? je.alert : z.col; down = on ? k : null; alarmT = 0; z.edge.color.set(c).multiplyScalar(1.7); z.glow.material.color.set(c); z.lb.el.classList.toggle("bad", on);
      links.forEach(l => { if (l.a === k || l.b === k) pintaEnlace(l, on ? je.alert : l.color); }); if (!ready) return; const q = z.g.position.clone(); q.y += .03; if (on) { beam.position.copy(q); beam.position.y += 2.5; } wave(q, on ? je.alert : je.ok, on ? 2.6 : 3, 1.3); };

    let stageH = 0; const size = () => { stageH = s.clientHeight + 2 * e.bleed; }; size(); new ResizeObserver(size).observe(s);

    /* ---- piezas de Blender ---- */
    const TX = { maquinas: ["servidor", "cortafuegos", "puestoa", "puestob", "contenedor", "conector", "carrito", "percha", "tecla"], islas: [...ids, "router"], moviles: ["ballena", "plato", "barrera", "bandera", "satelite", "aro", "nubecf"], suelos: [...ids, "router"].map(k => "suelo-" + k) };
    const monta = M => {
      ids.forEach(id => { const g = zones[id].g; M["suelo-" + id].castShadow = false; g.add(M[id], M["suelo-" + id]);
        const ps = MAQ[id].filter(([k]) => M[k] && k !== "ballena").map(([k, x, z, ry]) => [M[k], mx(x, 0, z, ry)]); (CAJAS[id] || []).forEach(([x, y, z, ry, c]) => ps.push([M.contenedor, mx(x, y, z, ry), c])); g.add(__m3junta(ps)); });
      M["suelo-router"].castShadow = false; hub.add(M.router, M["suelo-router"]);
      partes.cintas.add(__m3junta(punta.map(({ n, v }) => [M.conector, mx(v.x, v.y, v.z, Math.atan2(n.x, n.z))])));
      bal.add(suelto(M.ballena)); plato.add(suelto(M.plato)); barr.add(suelto(M.barrera)); band.forEach((b, i) => b.add(suelto(i ? M.bandera.clone() : M.bandera))); sats.forEach((b, i) => b.add(suelto(i ? M.satelite.clone() : M.satelite)));
      carro.add(suelto(__m3junta([[M.carrito, mx(0, 0, 0)], [M.percha, mx(0, -.62, 0)], [M.contenedor, mx(0, -.84, 0, 0, .5), "#C4473A"]])));
      cf.add(suelto(M.nubecf)); cf.scale.setScalar(1.25); const aro = suelto(M.aro), bola = suelto(new p.Mesh(new p.SphereGeometry(1, 48, 32), new p.MeshStandardMaterial({ map: M.globo, roughness: .42, metalness: 0 }))); gira.add(aro, bola); gira.scale.setScalar(.92); partes.bola = bola; teclas({ geometry: M.tecla.geometry, material: __m3mat(M.tecla.material.map) });
    };
    const lista = () => { ready = e.ready = true; show(); if (lit) light(lit.code); __go(2500); };
    Promise.all([__m3load(e, "portada", TX, { suelos: __m3suelo(16.5, 8.25, .66, [9, 9, .1], 99, .5, 1.6) }), __m3near(e.el).then(() => __m3tex("despliegue-globo"))]).then(([M, globo]) => {
      globo.colorSpace = p.SRGBColorSpace; globo.flipY = true; M.globo = globo; monta(M);
      return [M.sri, M.servidor, M["suelo-sri"], M.ballena].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});      // texturas y sombreadores listos antes de enseñarla
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err); const cr = ae("#8F8671", .7), gr = ae("#3E4043", .8), os = ae("#2A2926", .6), G = (m, x, y, z, a, w, h, d) => L(Re(w, h, d, .03), m, x, y, z, a);
      ids.forEach(id => { const z = zones[id], [W, D, cols, rows] = ISLA[id]; G(cr, 0, -.28, 0, z.g, W, .5, D); G(gr, 0, -.02, 0, z.g, W - .3, .05, D - .3); G(cr, 0, .12, D / 2 - .36 - (rows * PITCH + .42) / 2, z.g, cols * PITCH + .4, .24, rows * PITCH + .4); MAQ[id].forEach(([k, x, q]) => G(k === "cortafuegos" ? os : cr, x, ALTO[k] / 2, q, z.g, .66, ALTO[k], .6)); });
      L(new p.CylinderGeometry(1.7, 1.7, .5, 48), cr, 0, -.25, 0, hub); G(cr, 0, .24, -.08, hub, 1.8, .3, 1); L(new p.SphereGeometry(.9, 32, 20), ae("#4E8790", .5), 0, 0, 0, gira); L(new p.SphereGeometry(.45, 24, 16), ae("#D9742A", .5), 0, 0, 0, cf); teclas({ geometry: Re(.56, .28, .56, .06, 2).translate(0, .12, 0), material: new p.MeshStandardMaterial({ color: "#9A9A9A", roughness: .8 }) });
    }).then(lista);

    /* ---- bucle ---- */
    let tp = 0, ta = 0, na = 1.2, tk = 0, ts = 0;
    e.onEnter = () => {};
    e.update = (dt_, T, q0) => {
      fit(); if (!ready) { e.labels.forEach(l => { l.hidden = true; }); return; }
      if (start === null) { start = q0; world.visible = true; show(); }
      const age = q0 - start; uT.value = Bt ? 0 : T;
      ids.forEach((id, i) => { const z = zones[id], q = Bt ? 1 : jt(uno((age - .1 - i * .12) / .7)); z.g.scale.setScalar(Math.max(.001, q));
        z.hot = Et(z.hot, hover === id || focus === id ? 1 : 0, 8, dt_); z.edge.opacity = .55 + z.hot * .45; z.glow.material.opacity = .1 + z.hot * .22 + (down === id ? .15 : 0); });
      const q1 = Bt ? 1 : uno((age - .9) / .5); partes.cintas.visible = luces.mesh.visible = q1 > .5; if (!Bt) luces.tick(dt_); shield.scale.setScalar(Math.max(.001, q1));
      gn = 0; const mv = Bt ? 0 : 1; cloud.position.y = inetAt.y + mv * Math.sin(T * .8) * .08; cf.position.y = cfAt.y + mv * Math.sin(T * .7 + 2) * .07; if (partes.bola) partes.bola.rotation.y = T * .12 * mv + 2.4; sats.forEach(o => { const a = o.a + T * .4 * mv; o.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); o.rotation.y = -a; });
      /* maquetas */
      bal.position.y = -.09 + mv * Math.sin(T * 1.1) * .035; bal.rotation.z = mv * Math.sin(T * .9 + 1) * .03; bal.rotation.y = -.3 + mv * Math.sin(T * .35) * .12; carro.position.x = -.21 + (mv ? Math.sin(T * .32) * .85 : -.5); plato.rotation.y = mv ? Math.sin(T * .35) * 1.15 : .3; band.forEach((b, i) => { b.rotation.y = -.25 + mv * Math.sin(T * 1.7 + i * 1.3) * .22; });
      paso = Math.max(0, paso - dt_); abre = Et(abre, paso > 0 ? 1 : 0, 5, dt_); barr.rotation.z = abre * 1.15; faro.material.color.set(je.alert).multiplyScalar(.4 + 1.6 * (mv ? Math.pow(Math.max(0, Math.sin(T * 2.4)), 3) : .5)); faroL.material.opacity = mv ? .1 + .4 * Math.pow(Math.max(0, Math.sin(T * 2.4)), 3) : .2;
      radio.forEach(o => { o.t = (o.t + dt_ * .28 * mv) % 1; o.scale.setScalar(.12 + o.t * 1.15); o.material.opacity = mv ? .36 * Math.sin(PI * o.t) * (1 - o.t) : .1; }); sweep.rotation.z = -T * .9 * mv; if (mv && T - ts > 1.6) { ts = T; siem.forEach(d => { d.n++; d(); }); }
      /* teclas: solo se reescribe la matriz de las que se mueven */
      let mm = false, cc = false;
      keys.forEach((k, i) => { const q = Bt ? 1 : jt(uno((age - .55 - k.zi * .12 - k.i * .03) / .45)), on = k === lit ? 1 : 0;
        k.press = Math.max(0, k.press - dt_ * 3.2); k.on = Et(k.on, on, 14, dt_); const y = k.on * .1 - Math.sin(k.press * PI) * .07, sig = q * 1000 + y;
        if (Math.abs(sig - k.seen) > .0004) { k.seen = sig; mm = true; const u = Math.max(.001, q); M4.makeScale(u, u, u).setPosition(0, y + (1 - q) * 1.2, 0).premultiply(k.m); caps.setMatrixAt(i, M4); M4.makeScale(u, u, u).setPosition(0, y + (1 - q) * 1.2 + .263 * u, 0).premultiply(k.m); faces.setMatrixAt(i, M4); }
        const g = Math.max(k.on, k.press * .7), cs = Math.round(g * 40) + (down === k.zone ? 100 : 0); if (cs !== k.cs) { k.cs = cs; cc = true; tmpC.copy(base(k)).lerp(tmpC2.set(down === k.zone ? je.alert : zones[k.zone].col), down === k.zone ? .45 : g * .55); caps.setColorAt(i, tmpC); } });
      if (mm) { caps.instanceMatrix.needsUpdate = faces.instanceMatrix.needsUpdate = true; caps.boundingSphere = null; }
      if (cc) caps.instanceColor.needsUpdate = true;
      if (!Bt) {
        if (T - tp > .3) { tp = T; send(); } if (T - tk > .45) { tk = T; tap(ids[Math.floor(Math.random() * ids.length)]); } if (T - ta > na) { ta = T; na = .8 + Math.random() * 1.8; hit(); }
        for (let i = pk.length - 1; i >= 0; i--) { const o = pk[i], f = t => { o.l.curve.getPoint(o.rev ? 1 - t : t, tmp); if (!o.l.wan) tmp.y += .1; return tmp; }; o.t += dt_ * o.v;
          if (o.t >= 1) { const z = o.rev ? o.l.a : o.l.b; zones[z] && tap(z); pk.splice(i, 1); continue; }
          spark(f(o.t), o.l.color, .55); for (let j = 1; j < 4; j++) spark(f(Math.max(0, o.t - j * .025)), o.l.color, .42 - j * .08, .55 - j * .13, 0); }
        for (let i = atk.length - 1; i >= 0; i--) { const o = atk[i]; o.t += dt_ * o.v; if (o.t >= 1) { atk.splice(i, 1); flash = 1; window.onShieldHit && window.onShieldHit(); continue; } spark(tmp.lerpVectors(o.a, o.b, jt(o.t) * .3 + o.t * .7), je.alert, .55); }
        flash = Et(flash, 0, 4, dt_); uH.value = flash; uHC.value.set(je.cyan).lerp(tmpC2.set(je.alert), uno(flash * 1.6));
        for (let i = waves.length - 1; i >= 0; i--) { const o = waves[i]; o.t += dt_ / o.dur; if (o.t >= 1) { o.m.visible = false; pool.push(o.m); waves.splice(i, 1); continue; } o.m.scale.setScalar(.2 + jt(o.t) * o.r1); o.m.material.opacity = (1 - o.t) * .9; }
      }
      gGeo.setDrawRange(0, gn); Object.values(gGeo.attributes).forEach(a => { a.needsUpdate = true; }); gMat.uniforms.uPx.value = stageH * .5 * Mt.getPixelRatio();
      alarmT += dt_; beam.material.opacity = down ? .1 + Math.sin(alarmT * 8) * .05 : Et(beam.material.opacity, 0, 5, dt_);
    };
    e.relabel = () => { ids.forEach(id => { const z = zones[id]; z.lb.el.innerHTML = zoneHTML(id); z.mach.forEach(m => { m.lb.el.innerHTML = `<b>${esc(tr(m.name))}<small>${esc(tr(m.svc))}</small></b>`; }); }); lit && light(lit.code); };
    e.relabel(); show();
  });
}
