// Escena de Trayectoria: un archivo de seis cajones, uno por etapa (TIMELINE en index.html, de la más antigua a la más nueva).
// Mueble, cajones, objetos, pared y suelo vienen de Blender (tools/blender/trayectoria.py); aquí va lo que se mueve, los textos y las luces.
function Bx(s) {
  return Yn(s, e => {
    const { scene } = e, mono = '"Courier New", monospace', helv = "Helvetica, Arial, sans-serif", PI = Math.PI, CX = [-.865, .865], CY = [2.5, 1.55, .6], FZ = .73, WZ = -1, TOPE = 3.2, uno = x => Math.min(1, Math.max(0, x)), en = () => LANG === "en";
    const SELLO = { next: { es: "RESERVADO", en: "RESERVED" }, now: { es: "EN CURSO", en: "IN PROGRESS" }, cert: { es: "EN LINKEDIN", en: "ON LINKEDIN" }, work: { es: "EXPERIENCIA", en: "EXPERIENCE" }, edu: { es: "FORMACIÓN", en: "EDUCATION" } };
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y con antialias de 4 muestras
    qn(scene, { size: 8, key: 1.05 }); pi(scene, { x: .5, y: 5.4, z: 3.4, i: 2.6, dist: 18 });
    e.rig = new Dn(e.camera, Ht ? { target: [0, 1.95, .3], r: 19.5, th: .2, ph: 1.18, sway: .06 } : { target: [.1, 1.95, .3], r: 16, th: .3, ph: 1.2, sway: .08 });
    const all = new p.Group(); all.visible = false; scene.add(all);                         // nada a la vista hasta que el modelo está entero
    let ready = false, start = null, sel = -1, hov = null;
    const papel = (tex, x = {}) => new p.MeshStandardMaterial({ map: tex, color: "#D0D0D0", roughness: .85, metalness: 0, envMapIntensity: .5, ...x }), luz = (tex, x = {}) => new p.MeshBasicMaterial({ map: tex, toneMapped: false, ...x });
    const plano = (w, h, mat, x, y, z, a) => { const m = new p.Mesh(new p.PlaneGeometry(w, h), mat); m.position.set(x, y, z); a.add(m); return m; }, grupo = (a, x = 0, y = 0, z = 0, ry = 0) => { const g = new p.Group(); g.position.set(x, y, z); g.rotation.y = ry; a.add(g); return g; };
    const suelto = o => { o.onBeforeRender = () => {}; return o; };                         // suelto: que __merge no la junte con otras, porque se mueve sola
    const parte = (c, t, x, y, w, alto) => { let l = ""; for (const q of String(t).split(" ")) { const a = l ? l + " " + q : q; if (l && c.measureText(a).width > w) { c.fillText(l, x, y); y += alto; l = q; } else l = a; } c.fillText(l, x, y); return y; };

    // --- textos: todas las hojas en una textura y todas las tarjetas en otra ---
    const T = TIMELINE.map((q, i) => ({ q, i })).reverse(), n = T.length, filas = Math.ceil(n / 2), HW = 640, HH = 560, TW = 510, TH = 165, m = Ht ? .6 : 1;
    const celda = (g, k, W, H) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, 1 - ((k >> 1) + 1 - u.getY(i)) / filas); return g; };
    const hojas = ct(HW * 2 * m, HH * filas * m, c => {
      c.save(); c.scale(m, m); T.forEach(({ q }, k) => {
        const col = TL_COLORS[q.type], fut = q.type === "next"; c.save(); c.translate(k % 2 * HW, (k >> 1) * HH); c.beginPath(); c.rect(0, 0, HW, HH); c.clip();
        if (fut) { c.fillStyle = "rgba(24,18,8,.97)"; c.fillRect(12, 12, HW - 24, HH - 24); c.strokeStyle = col; c.lineWidth = 6; c.setLineDash([24, 14]); c.strokeRect(12, 12, HW - 24, HH - 24); c.setLineDash([]); }
        else { c.fillStyle = "#E4DCC8"; c.fillRect(0, 0, HW, HH); c.fillStyle = "rgba(70,100,150,.16)"; for (let y = 150; y < HH - 10; y += 42) c.fillRect(0, y, HW, 2); c.fillStyle = "rgba(190,70,60,.3)"; c.fillRect(62, 0, 3, HH); }
        c.fillStyle = fut ? col : "#22211E"; c.font = "700 29px " + mono; c.fillText(String(tx(q.date)).toUpperCase(), 84, 66); c.font = "700 46px " + helv; const y = parte(c, tx(q.title), 84, 134, HW - 124, 50);
        c.font = "700 27px " + mono; c.fillStyle = fut ? col : "#3E3B35"; parte(c, tx(q.sub), 84, y + 50, HW - 124, 36);
        c.translate(HW - 132, 52); c.rotate(.06); c.strokeStyle = c.fillStyle = fut ? col : "#A2392C"; c.globalAlpha = .85; c.font = "800 22px " + mono; c.textAlign = "center"; const t = SELLO[q.type][LANG], w = c.measureText(t).width + 26; c.lineWidth = 4; c.strokeRect(-w / 2, -22, w, 40); c.fillText(t, 0, 6); c.restore();
      }); c.restore();
    });
    const tarjetas = ct(TW * 2, TH * filas, c => T.forEach(({ q }, k) => {
      const x = k % 2 * TW, y = (k >> 1) * TH, fut = q.type === "next", col = TL_COLORS[q.type], f = String(tx(q.date)); c.fillStyle = fut ? "#211E18" : "#E9E1CD"; c.fillRect(x, y, TW, TH); c.fillStyle = col; c.fillRect(x, y, 18, TH);
      c.fillStyle = fut ? col : "#22211E"; c.font = "700 74px " + helv; c.fillText(f.match(/\d{4}/g)?.slice(-1)[0] || f, x + 42, y + 80); c.font = "700 32px " + mono; c.fillStyle = fut ? col : "#5A564C"; c.fillText(TL_LABEL[q.type][LANG], x + 42, y + 132);
      c.textAlign = "right"; c.font = "700 40px " + mono; c.fillText(String(k + 1).padStart(2, "0"), x + TW - 24, y + 54); c.textAlign = "left";
    }));

    // --- mueble: rótulo, terminal con el índice, reloj con los días que faltan y lámpara ---
    const rot = ct(980, 100, (c, w, h) => { c.fillStyle = "#D9D6CE"; c.fillRect(0, 0, w, h); c.fillStyle = "#1C1D20"; c.font = "700 58px " + helv; c.fillText("JASANCHO", 28, 70); c.font = "700 46px " + mono; c.textAlign = "right"; c.fillStyle = "#5E594D"; c.fillText(en() ? "ARCHIVE/87" : "ARCHIVO/87", w - 26, 68); });
    plano(.98, .1, papel(rot.tex), -1.2, 3.02, .708, all);
    const TE = grupo(all, -1.05, TOPE, -.12, .16), indice = ct(620, 456, (c, w, h) => {
      c.fillStyle = "#03140A"; c.fillRect(0, 0, w, h); c.shadowBlur = 8; c.font = "700 31px " + mono; c.shadowColor = c.fillStyle = Ne.AMBER; c.fillText(en() ? "$ ls ~/background" : "$ ls ~/trayectoria", 30, 62);
      T.forEach(({ q, i }, k) => { const y = 122 + k * 50, on = i === sel; if (on) { c.shadowColor = c.fillStyle = Ne.GREEN; c.fillRect(22, y - 33, w - 44, 45); c.shadowBlur = 0; c.fillStyle = "#03140A"; } else { c.shadowBlur = 8; c.shadowColor = c.fillStyle = Ne.GREEN; } const f = String(tx(q.date)); c.fillText(`${String(k + 1).padStart(2, "0")} ${(f.match(/\d{4}/g)?.slice(-1)[0] || "····")} ${TL_LABEL[q.type][LANG]}`, 34, y); }); cs(c, w, h);
    });
    { const q = new p.Mesh(Fs(.63, .47, .035), luz(indice.tex)); q.position.set(0, .469, .286); TE.add(q); }
    const falta = TIMELINE.find(q => q.countdown), dias = () => falta ? Math.ceil((new Date(falta.countdown + "T00:00:00") - Date.now()) / 864e5) : 0; let visto = "";
    const paletas = ct(860, 240, (c, w, h) => {
      const d = dias(), D = new Date(), cifras = d > 0 ? String(d).padStart(3, "0") : [D.getHours(), D.getMinutes()].map(x => String(x).padStart(2, "0")).join(""), an = d > 0 ? 176 : 196; c.fillStyle = "#121211"; c.fillRect(0, 0, w, h);
      [...cifras].forEach((t, i) => { const x = 20 + i * (an + 10) + (d > 0 || i < 2 ? 0 : 16), l = c.createLinearGradient(0, 16, 0, h - 16); l.addColorStop(0, "#3A3832"); l.addColorStop(.5, "#26241F"); l.addColorStop(.5, "#312F29"); l.addColorStop(1, "#1D1B17"); c.fillStyle = l; c.fillRect(x, 16, an, h - 32); c.fillStyle = "#F4ECD6"; c.font = "700 200px " + helv; c.textAlign = "center"; c.fillText(t, x + an / 2, 192); c.fillStyle = "#0B0A09"; c.fillRect(x, h / 2 - 3, an, 6); });
      c.textAlign = "left"; if (d > 0) { c.fillStyle = Ne.AMBER; c.font = "700 54px " + helv; (en() ? ["days", "to my", "FCT"] : ["días", "para la", "FCT"]).forEach((t, i) => c.fillText(t, 596, 82 + i * 62)); }
    });
    plano(.86, .24, papel(paletas.tex, { emissive: "#ffffff", emissiveMap: paletas.tex, emissiveIntensity: .25 }), .22, TOPE + .27, .02 + .187, all);
    const LA = grupo(all, 1.36, TOPE, -.1), bombilla = new p.PointLight("#FFB46A", 1.5, 4.4, 1.5); bombilla.position.set(0, .4, .34); LA.add(bombilla); { const q = new p.Mesh(new p.CircleGeometry(.36, 32), dt("#FFE3B8")); q.rotation.x = PI / 2; q.position.y = .515; LA.add(q); }
    const halo = bt("#FFB46A", 1.7, .13); halo.position.set(0, .42, .1); LA.add(halo);

    // --- pared: banderín del ciclo y tablón con idiomas y carnet; cajas con su etiqueta ---
    const ahora = TIMELINE.find(q => q.type === "now"), band = ct(360, 420, (c, w) => { c.fillStyle = "#F1E6CC"; c.textAlign = "center"; c.font = "700 118px " + helv; c.fillText("ASIR", w / 2, 150); c.font = "700 38px " + mono; c.fillText(ahora ? String(tx(ahora.date)).replace(/\s/g, "") : "", w / 2, 216); ["#5FA944", "#E9B42C", "#E07E28", "#C93C36", "#84408F", "#1E8FC6"].forEach((k, i) => { c.fillStyle = k; c.fillRect(w / 2 - 78 + i * 26, 250, 26, 22); }); });
    plano(.62, .72, papel(band.tex, { transparent: true, depthWrite: false }), -2.42, 3.26, WZ + .036, all);
    const notas = ct(430, 520, c => {
      [["#EFE6CF", 30, 26, 220, 126, -.05], ["#E8C766", 176, 186, 224, 126, .06], ["#A9CBD0", 34, 352, 230, 126, -.03]].forEach(([k, x, y, w, h, a], i) => { const [t, u] = (en() ? [["Valencian", "C1"], ["English", "B2"], ["Driving", "licence B"]] : [["Valenciano", "C1"], ["Inglés", "B2"], ["Carnet", "B"]])[i];
        c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); c.fillStyle = k; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = "#24221E"; c.textAlign = "center"; c.font = "700 32px " + helv; c.fillText(t, 0, 2); c.font = "700 40px " + helv; c.fillText(u, 0, 46); c.fillStyle = "#B5382C"; c.beginPath(); c.arc(0, -h / 2 + 17, 10, 0, 7); c.fill(); c.restore(); });
    });
    plano(.86, 1.04, papel(notas.tex, { transparent: true, depthWrite: false }), 2.42, 3.2, WZ + .04, all);
    const CA = grupo(all, 3.05, 0, .95, -.32), eti = ct(420, 320, c => (en() ? ["NOTES", "CABLES"] : ["APUNTES", "CABLES"]).forEach((t, i) => { c.fillStyle = "#E6DDC8"; c.fillRect(0, i * 160, 420, 160); c.fillStyle = "#24221E"; c.font = "700 66px " + mono; c.textAlign = "center"; c.fillText(t, 210, i * 160 + 102); })), etm = papel(eti.tex);
    [[CA, .72, .84, 0], [grupo(CA, .06, .74, -.02, .22), .62, .74, 1]].forEach(([a, h, d, k]) => { const q = plano(.4, .15, etm, 0, h * .24, d / 2 + .006, a), u = q.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, (1 - k + u.getY(i)) / 2); });

    // --- cajones ---
    const luzG = new p.SphereGeometry(.03, 14, 10), hojaM = papel(hojas.tex, { side: p.DoubleSide }), tarjM = papel(tarjetas.tex), BASE = { edu: "salud", cert: "titulos", now: "sistemas", next: "proyector" };
    const fecha = q => `<b><i style="background:${TL_COLORS[q.type]}"></i>${esc(tx(q.date))}</b>`, C = T.map(({ q, i }, k) => {
      const col = TL_COLORS[q.type], fut = q.type === "next", x = CX[k % 2], y = CY[k >> 1], g = grupo(all, x, y, FZ), den = grupo(g), ex = grupo(den, 0, -.78, -.66), re = grupo(den, 0, -.37, -.3);
      plano(.74, .25, tarjM, 0, .15, .0125, g); celda(g.children[g.children.length - 1].geometry, k);
      const led = suelto(new p.Mesh(luzG, dt(col))); led.position.set(.7, -.3, .012); g.add(led); const br = bt(col, 1.5, 0); br.position.set(0, .5, .15); g.add(br);
      const hit = new p.Mesh(new p.BoxGeometry(1.66, .86, 1.3)); hit.visible = false; hit.position.z = -.62; hit.userData.pick = i; g.add(hit); e.pickables.push(hit);
      const o = { q, i, k, x, y, g, den, ex, re, led, br, fut, col: new p.Color(col), out: 0, sube: 0, pulso: 0, lb: _n(e, fecha(q), g, "hn ar", .5), pieza: fut ? BASE.next : q.type === "work" ? (k ? "tienda" : "profesor") : BASE[q.type] }; den.visible = false;
      const geo = celda(new p.PlaneGeometry(1.2, 1.05), k);
      if (fut) {                                                                             // el sexto está vacío: una hoja de luz sobre su proyector
        o.holo = new p.Mesh(geo, new p.MeshBasicMaterial({ map: hojas.tex, transparent: true, opacity: 0, side: p.DoubleSide, depthWrite: false, toneMapped: false })); o.holo.renderOrder = 6; o.holo.position.set(0, .86, -.05); re.add(o.holo);
        const cono = new p.CylinderGeometry(.56, .13, .34, 40, 1, true), gr = ct(8, 128, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(1, "rgba(255,255,255,.7)"); c.fillStyle = l; c.fillRect(0, 0, w, h); });
        o.cono = new p.Mesh(cono, new p.MeshBasicMaterial({ map: gr.tex, color: col, transparent: true, opacity: 0, side: p.DoubleSide, depthWrite: false, blending: p.AdditiveBlending, toneMapped: false })); o.cono.position.set(0, .22, 0); o.cono.renderOrder = 5; re.add(o.cono);
      } else { const h = new p.Mesh(geo, hojaM); h.position.set(0, .54, .016); h.receiveShadow = true; ex.add(h); }
      return o;
    });

    // luz bajo el tablero, como en las otras escenas
    { const Q = [], a = 4.26, b = 2.36, r = .24; [[a - r, b - r, 0], [-a + r, b - r, 1], [-a + r, -b + r, 2], [a - r, -b + r, 3]].forEach(([x, z, k]) => { for (let i = 0; i <= 6; i++) { const t = (k + i / 6) * PI / 2; Q.push(new p.Vector3(x + Math.cos(t) * r, -.27, .85 + z + Math.sin(t) * r)); } }); all.add(new p.Mesh(new p.TubeGeometry(new p.CatmullRomCurve3(Q, true, "centripetal"), 220, .02, 6, true), dt(je.vio, .9))); }

    // --- piezas de Blender. El suelo lleva las tablas calculadas por píxel, con su cobertura exacta: nada más fino que un píxel puede parpadear ---
    const tablas = `
    { vec2 P = vec2(vMapUv.x - .5, .5 - vMapUv.y) * 8.8; float an = .3, fz = P.y / an, r = floor(fz), wz = fwidth(fz) + 1e-5; float lx = (P.x + fract(sin(r * 12.99) * 437.5) * 2.4) / 2.4, c = floor(lx), wx = fwidth(lx) + 1e-5;
      float dz = min(fract(fz), 1. - fract(fz)), dx = min(fract(lx), 1. - fract(lx)); float j = max(clamp((.02 - dz) / wz + .5, 0., 1.) * min(1., .04 / wz), clamp((.0025 - dx) / wx + .5, 0., 1.) * min(1., .005 / wx));
      float tono = fract(sin(dot(vec2(c, r), vec2(12.9898, 78.233))) * 43758.5), veta = sin(P.y * 95. + sin(P.x * 1.7 + tono * 40.) * 5. + tono * 60.) * smoothstep(.02, .005, fwidth(P.y));
      float dentro = step(abs(P.x), 4.15) * step(abs(P.y), 2.25) * step(1.705, length(P - vec2(0., .51))); diffuseColor.rgb *= mix(1., (.8 + .42 * tono + .05 * veta) * (1. - .62 * j), dentro); }`;
    const G = { fijos: ["mueble", "terminalito", "flip", "seta", "sillon", "cajas", "maceton"], cajones: ["cajon", "carpetas", "expediente", "proyector"], recuerdos: ["profesor", "salud", "tienda", "titulos", "sistemas"], muro: ["muro"], suelo: ["suelo"] };
    __m3load(e, "trayectoria", G, { suelo: tablas }).then(M => {
      const copia = o => { const c = new p.Mesh(o.geometry, o.material); c.castShadow = c.receiveShadow = true; return suelto(c); };
      M.suelo.castShadow = false; all.add(M.suelo, M.muro, M.mueble); TE.add(M.terminalito); M.flip.position.set(.22, TOPE, .02); M.sillon.position.set(-3.02, 0, .55); M.sillon.rotation.y = 2.5; M.maceton.position.set(3.3, 0, -.32); all.add(M.flip, M.sillon, M.maceton); LA.add(M.seta); CA.add(M.cajas);
      C.forEach(o => { o.g.add(copia(M.cajon)); o.re.add(suelto(M[o.pieza])); if (!o.fut) { o.den.add(copia(M.carpetas)); o.ex.add(copia(M.expediente)); } });
      return [M.mueble, M.cajon, M.salud, M.muro, M.suelo].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});      // texturas y sombreadores listos antes de enseñarla
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err); const cr = ae("#8F8671", .7), os = ae("#2A2926", .6), ma = ae("#5E3C22", .8);
      L(Re(8.6, .28, 4.8, .1), ma, 0, -.14, .85, all); L(Re(8.3, 5, .16, .06), ae("#25484F", .8), 0, 2.5, WZ - .08, all); L(new p.BoxGeometry(3.72, 3.1, 1.4), os, 0, 1.55, 0, all); L(Re(3.88, .1, 1.6, .03), ma, 0, 3.15, -.02, all); L(Re(.9, .74, .5, .05), cr, 0, .37, 0, TE); L(Re(1.1, .46, .4, .08), ae("#C2551F", .4), .22, TOPE + .27, -.02, all);
      C.forEach(o => { L(Re(1.64, .84, .05, .02), cr, 0, 0, -.026, o.g); L(new p.BoxGeometry(1.4, .06, .46), ma, 0, -.03, 0, o.re); if (!o.fut) L(new p.BoxGeometry(1.3, 1.1, .014), ae("#BE9A5E", .8), 0, .55, 0, o.ex); });
    }).finally(() => { ready = e.ready = all.visible = true; e.__cl = null; e.__ch2 = NaN; __go(1200); });

    // --- lo que usa la página ---
    const de = i => C.find(o => o.i === i), marca = () => e.outline([hov != null && hov !== sel && de(hov) ? de(hov).g : null, de(sel) ? de(sel).g : null]);
    e.select = (i, vuela = true) => { sel = i; indice.redraw(); marca(); const o = de(i); if (o && vuela) e.rig.go({ target: [o.x * .62, o.y + .5, 1], r: Ht ? 9.4 : 7.8, th: .2 + o.x * .1, ph: 1.12, k: 1.8 }); };
    e.home = () => e.rig.goHome(1.5); e.onHover = i => { hov = i; marca(); C.forEach(o => o.lb.el.classList.toggle("hv", o.i === i && i !== sel)); }; e.onPick = i => { window.tlPick && window.tlPick(i); }; e.onEnter = () => {};
    e.relabel = () => { [hojas, tarjetas, rot, indice, paletas, band, notas, eti].forEach(c => c.redraw()); C.forEach(o => { o.lb.el.innerHTML = fecha(o.q); }); };
    const salta = x => 1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2);                // sube, se pasa un poco y se asienta
    let ritmo = 0;
    e.update = (dt, now, q) => {
      if (!ready) return; if (start === null) start = q;
      const mv = Bt ? 0 : 1, d = dias(), v = d > 0 ? String(d) : new Date().getHours() + ":" + new Date().getMinutes(); if (v !== visto) { if (visto) paletas.redraw(); visto = v; }
      ritmo += dt * mv; const paso = Math.floor(ritmo / .55) % (n + 5);
      C.forEach((o, k) => {
        const on = sel === o.i, X = Bt ? 1 : jt(uno((q - start - .1 - k * .09) / .6)); if (paso === k && mv) o.pulso = 1; o.pulso = Et(o.pulso, 0, 3, dt);
        o.out = Bt ? +on : Et(o.out, on || o.sube > .02 ? 1 : hov === o.i ? .13 : 0, 4.4, dt); o.sube = Bt ? +on : uno(o.sube + (on && o.out > .8 ? dt / 1.05 : -dt / .45)); o.g.position.z = FZ + (1 - X) * .5 + o.out * 1.05;
        o.den.visible = o.out > .2; const a = uno(o.sube * 1.25), b = uno(o.sube * 1.25 - .25); o.ex.position.y = -.78 + 1.0 * (on ? salta(a) : qi(a)); o.ex.rotation.x = -.1 * a; o.re.position.y = -.37 + .7 * (on ? salta(b) : qi(b));
        o.led.material.color.copy(o.col).multiplyScalar(.5 + o.pulso * 1.5 + o.sube * .8); o.br.material.opacity = o.sube * .16 + o.pulso * .08;
        if (o.holo) { o.holo.material.opacity = b * (.96 + mv * Math.sin(now * 2) * .02); o.holo.position.y = .9 + mv * Math.sin(now * 1.3) * .025; o.cono.material.opacity = b * .4; }
      });
    };
  });
}
