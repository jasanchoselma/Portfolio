// Escena de Auditoría: una sala donde cada objeto es una comprobación de la web (mismo orden que AUDIT en index.html).
// Los muebles, las paredes y el suelo vienen de Blender (tools/blender/auditoria.py); aquí va lo que se mueve, los rótulos y las pantallas.
function Ix(s) {
  return Yn(s, e => {
    const { scene } = e, mono = '"Courier New", monospace', helv = "Helvetica, Arial, sans-serif", PI = Math.PI, FZ = -3.84, FX = -4.84, uno = x => Math.min(1, Math.max(0, x));
    e.horneada = true;                                                                       // la oclusión viene de Blender: sin GTAO y con antialias de 4 muestras
    qn(scene, { size: 8, key: 1.2 }); pi(scene, { x: .5, y: 4.4, z: 1, i: 3, dist: 16 });
    e.rig = new Dn(e.camera, { target: [.4, .72, .2], r: 19, th: .62, ph: 1, sway: .08 });
    const all = new p.Group(); all.visible = false; scene.add(all);                         // nada a la vista hasta que el modelo está entero
    let ready = false, start = null;
    const papel = (tex, x = {}) => new p.MeshStandardMaterial({ map: tex, color: "#D0D0D0", roughness: .85, metalness: 0, envMapIntensity: .5, ...x }), luz = tex => new p.MeshBasicMaterial({ map: tex, toneMapped: false });
    const plano = (w, h, mat, x, y, z, a) => { const m = new p.Mesh(new p.PlaneGeometry(w, h), mat); m.position.set(x, y, z); a.add(m); return m; }, grupo = (a, x = 0, y = 0, z = 0, ry = 0) => { const g = new p.Group(); g.position.set(x, y, z); g.rotation.y = ry; a.add(g); return g; };
    const bola = new p.SphereGeometry(.5, 14, 10), suelto = o => { o.onBeforeRender = () => {}; return o; },     // suelto: que __merge no la junte con otras, porque se mueve sola
      brillo = (a, c, t, x, y, z) => { const b = bt(c, t, 0); b.position.set(x, y, z); a.add(b); return b; };

    // --- las doce comprobaciones: sitio, giro, alto de la etiqueta, caja para el ratón [ancho, alto, fondo, y] y cámara al elegirla ---
    const m = [
      ["caja", 3.7, 0, -2.75, 0, 1.52, [1.3, 1.36, 1.2, .7], .42], ["archivador", -3.45, 0, -3.5, 0, 1.86, [1.6, 1.8, .8, .9], .4], ["telefono", 1.95, 1.3, FZ, 0, .5, [.86, 1.16, .4, 0], .42], ["robot", 3.9, 0, 1.25, .35, 2, [1.2, 1.95, .8, .98], .5],
      ["escaner", -.9, 0, 2.35, 0, 1.4, [2.4, 1.3, 1.1, .65], .5], ["marco", FX, 0, -.3, PI / 2, 2.62, [1.3, 2.56, .4, 1.28], 1], ["escritorio", -2.05, 0, -.75, 0, 1.52, [1.8, 1.5, 1.1, .75], .55], ["consola", -.6, 0, -3.25, 0, 2.12, [3.5, 2.1, 1.3, 1.05], .4],
      ["paletas", 3.7, 2.14, FZ, 0, .84, [1.64, .9, .4, 0], .42], ["placa", FX, 1.7, -2.5, PI / 2, .82, [.9, .9, .3, 0], 1], ["soporte", -4.8, 2.28, -3.8, PI / 4, .5, [.5, .6, 1, .2], .75], ["banco", 1.6, 0, -.75, 0, 1.46, [1.7, 1.4, 1, .7], .5]
    ].map(([n, x, y, z, ry, lab, [w, h, d, cy], th], i) => {
      const g = grupo(all, x, y, z, ry), hit = new p.Mesh(new p.BoxGeometry(w, h, d)); hit.visible = false; hit.position.set(0, cy, n === "soporte" ? .4 : 0); hit.userData.pick = i; g.add(hit); e.pickables.push(hit);
      return { n, g, lab, th, act: 0, gAct: 0, flash: 0, fail: false, ok: brillo(g, je.ok, 2.4, 0, Math.max(.3, cy), .7), mal: brillo(g, je.alert, 2.6, 0, Math.max(.3, cy), .7) };
    }), [CA, AR, TE, RO, ES, MA, EM, CO, PA, PL, SO, BA] = m;

    // 0 · caja fuerte
    CA.p = grupo(CA.g, -.49, .72, .5); CA.v = grupo(CA.p, .69, -.04, .152); CA.d = grupo(CA.p, .29, -.04, .112); CA.luz = brillo(CA.g, je.ok, 1.9, 0, .8, .4);
    plano(.34, .09, papel(ct(340, 90, (c, w, h) => { c.fillStyle = "#EDE6D4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1F1D19"; c.font = "700 58px " + helv; c.textAlign = "center"; c.fillText("TLS 1.3", w / 2, 66); }).tex), .49, .3, .104, CA.p);
    const cert = plano(.5, .36, papel(ct(500, 360, (c, w, h) => {
      c.fillStyle = "#EFE6CC"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2F6A5E"; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 2; c.strokeRect(30, 30, w - 60, h - 60); c.textAlign = "center"; c.fillStyle = "#1F1D19"; c.font = "700 58px Georgia, serif"; c.fillText("jasancho.com", w / 2, 130);
      c.font = "700 32px " + mono; c.fillText("HTTPS · HSTS", w / 2, 188); c.fillStyle = "#B5382C"; c.beginPath(); c.arc(w / 2, 268, 40, 0, 7); c.fill(); c.strokeStyle = "#EFE6CC"; c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2 - 18, 268); c.lineTo(w / 2 - 4, 283); c.lineTo(w / 2 + 20, 252); c.stroke();
    }).tex), -.02, .81, .12, CA.g); cert.rotation.x = -.12;

    // 1 · archivador de fichas: cada cajón, un tipo de registro; encima, el tarro con cero galletas
    const DN = ["A", "AAAA", "CNAME", "MX", "TXT", "www", "NS", "SOA", "SPF", "DKIM", "DMARC", "CAA", "SRV", "PTR", "DS", "HTTPS"], cx = [-.54, -.18, .18, .54], cy = [1.06, .8, .54, .28];
    const eti = papel(ct(704, 240, c => DN.forEach((t, i) => { const x = i % 4 * 176, y = (i >> 2) * 60; c.fillStyle = "#EFE8D6"; c.fillRect(x, y, 176, 60); c.fillStyle = "#1F1D19"; c.font = "700 40px " + mono; c.textAlign = "center"; c.fillText(t, x + 88, y + 43); })).tex);
    const qd = (i, x, y, z) => [x, y, z, .172, .058, i % 4 / 4, (i >> 2) / 4, (i % 4 + 1) / 4, ((i >> 2) + 1) / 4];
    AR.g.add(new p.Mesh(__m3quads(DN.map((_, i) => i).filter(i => i !== 5).map(i => qd(i, cx[i % 4], cy[i >> 2] + .035, .2765))), eti)); AR.c = grupo(AR.g, -.18, .8, .26); AR.c.add(new p.Mesh(__m3quads([qd(5, 0, .035, .0165)]), eti));
    const vaso = new p.Mesh(new p.CylinderGeometry(.13, .13, .3, 32, 1, true), new p.MeshStandardMaterial({ color: "#DCEFF2", roughness: .06, metalness: .1, transparent: true, opacity: .22, depthWrite: false, envMapIntensity: 1.6 })); vaso.position.set(-.46, 1.46, .04); vaso.renderOrder = 4; AR.g.add(vaso);
    const gal = new p.Mesh(new p.CylinderGeometry(.132, .132, .1, 14, 1, true, -.7, 1.4), papel(ct(340, 170, (c, w, h) => { c.fillStyle = "#EFE8D6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#B5382C"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#1F1D19"; c.textAlign = "center"; c.font = "700 72px " + helv; c.fillText("0", w / 2, 84); c.font = "700 44px " + helv; c.fillText("cookies", w / 2, 138); }).tex)); gal.position.set(-.46, 1.45, .04); gal.rotation.y = .5; AR.g.add(gal);

    // 2 · teléfono rojo
    TE.a = grupo(TE.g, -.17, .11, .195); TE.luz = brillo(TE.g, "#FF6A4A", 1.7, 0, .1, .4);
    plano(.54, .1, papel(ct(540, 100, (c, w, h) => { c.fillStyle = "#EFE8D6"; c.fillRect(0, 0, w, h); c.fillStyle = "#B5382C"; c.font = "700 62px " + mono; c.textAlign = "center"; c.fillText("security.txt", w / 2, 68); }).tex), 0, -.4, .067, TE.g);

    // 3 · robot
    RO.c = grupo(RO.g, 0, 1.29, 0); RO.b = grupo(RO.g, .46, 1.09, 0); RO.e = grupo(RO.g, -.46, 1.09, 0); RO.luz = brillo(RO.g, "#6FB4FF", 1.7, -.46, .9, .6);
    const ojos = [-.1, .1].map(x => { const o = new p.Mesh(Re(.12, .06, .012, .026), dt(Ne.AMBER)); o.position.set(x, .22, .204); RO.c.add(o); return suelto(o); });

    // 4 · cinta con escáner: los símbolos entran, pero no salen
    const TX = ["E", "<", "m", "p", ">", "r", "e", "'", "s", "a"], letras = papel(ct(1280, 128, c => TX.forEach((t, i) => { const mal = /[<>']/.test(t); c.fillStyle = mal ? "#B5382C" : "#E6DDC6"; c.fillRect(i * 128, 0, 128, 128); c.strokeStyle = mal ? "#7E241C" : "#B9AE92"; c.lineWidth = 7; c.strokeRect(i * 128 + 4, 4, 120, 120); c.fillStyle = mal ? "#F4EAD2" : "#1F1D19"; c.font = "700 88px " + helv; c.textAlign = "center"; c.fillText(t, i * 128 + 64, 95); })).tex, { roughness: .5 });
    const cubos = TX.map((t, i) => { const g = new p.BoxGeometry(.165, .165, .165), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setX(k, (i + u.getX(k)) / TX.length); const b = suelto(new p.Mesh(g, letras)); b.receiveShadow = true; ES.g.add(b); return { b, x: (i / TX.length - .5) * 2.5, mal: /[<>']/.test(t) }; });
    plano(.5, .24, luz(ct(500, 240, (c, w, h) => { c.fillStyle = "#04130B"; c.fillRect(0, 0, w, h); c.font = "700 46px " + mono; c.shadowBlur = 9; c.shadowColor = c.fillStyle = "#FF8A6A"; c.fillText("> <script>", 26, 66); c.shadowColor = c.fillStyle = Ne.GREEN; c.fillText("= script", 26, 134); c.fillText("  XSS: 0", 26, 202); cs(c, w, h); }).tex), 0, 1.08, .353, ES.g);
    ES.luz = brillo(ES.g, "#7CFFA8", .9, .46, .86, 0);

    // 5 · puerta del 404
    MA.p = grupo(MA.g, .48, 0, .045); MA.luz = brillo(MA.g, "#FF5A4A", 2, 0, 2.42, .4);
    plano(.63, .165, luz(ct(420, 110, (c, w, h) => { c.fillStyle = "#1A0705"; c.fillRect(0, 0, w, h); c.shadowColor = c.fillStyle = "#FF5A4A"; c.shadowBlur = 14; c.font = "700 92px " + helv; c.textAlign = "center"; c.fillText("404", w / 2, 88); }).tex), 0, 2.42, .142, MA.g);
    plano(.62, .7, papel(ct(310, 350, (c, w, h) => { c.fillStyle = "#D5DEDC"; c.fillRect(0, 0, w, h); c.fillStyle = "#22302E"; c.textAlign = "center"; c.font = "700 118px Georgia, serif"; c.fillText("404", w / 2, 180); c.font = "italic 40px Georgia, serif"; c.fillText("Not Found", w / 2, 240); }).tex, { side: p.DoubleSide, roughness: .35, emissive: "#8FA5A0", emissiveIntensity: .12 }), -.48, 1.42, .03, MA.p);
    plano(1, 2.04, luz(ct(500, 1020, (c, w, h) => { c.fillStyle = "#030806"; c.fillRect(0, 0, w, h); c.shadowColor = c.fillStyle = Ne.GREEN; c.shadowBlur = 8; c.font = "700 32px " + mono; ["$ traceroute", "", " 1  router   1 ms", " 2  isp      8 ms", " 3  * * *", " 4  * * *", "", "Destination", "host", "unreachable"].forEach((t, i) => c.fillText(t, 60, 250 + i * 56)); cs(c, w, h); }).tex), 0, 1.05, .014, MA.g);

    // 6 · máquina de escribir
    EM.c = grupo(EM.g, .1, 1.036, -.11);
    const hoja = plano(.4, .5, papel(ct(400, 500, (c, w, h) => { c.fillStyle = "#F2EBDA"; c.fillRect(0, 0, w, h); c.fillStyle = "#26231E"; c.font = "700 34px " + mono; ["/* humans.txt */", "", "TEAM", " José Antonio", " Sancho Selma", "", "SITE", " hecho a mano"].forEach((t, i) => c.fillText(t, 34, 70 + i * 48)); }).tex, { side: p.DoubleSide }), 0, .27, -.075, EM.c); hoja.rotation.x = -.22;
    const nota = plano(.24, .075, papel(ct(320, 100, (c, w, h) => { c.fillStyle = "#EFE8D6"; c.fillRect(0, 0, w, h); c.fillStyle = "#1F1D19"; c.font = "700 46px " + mono; c.textAlign = "center"; c.fillText("robots.txt", w / 2, 65); }).tex), -.5, .795, .33, EM.g); nota.rotation.set(-.35, .2, 0);

    // 7 · consola: servicios, registro y tráfico en un solo dibujo
    const LOG = ["teleport: session.start", "nft: drop input", "caddy: 200 GET /", "wazuh: agent active", "incident: s3-backup", "minio: restarted", "healthcheck: ok", "MTTR 5 s", "sshd: key accepted", "fail2ban: ban 1", "samba: kinit ok", "certbot: not due"], SV = PROJECTS.slice(0, 7).map(q => q.host);
    const mon = ct(1536, 384, (c, w, h, k = 0) => {
      c.fillStyle = "#03140A"; c.fillRect(0, 0, w, h); c.shadowColor = c.fillStyle = Ne.GREEN; c.shadowBlur = 8; c.font = "700 30px " + mono;
      c.fillText("$ status", 34, 56); SV.forEach((t, i) => c.fillText(`${t.padEnd(12)}active`, 34, 104 + i * 38));
      c.fillText("$ journalctl -f", 546, 56); for (let i = 0; i < 7; i++) { const t = LOG[(k + i) % LOG.length]; c.shadowColor = c.fillStyle = t.startsWith("incident") ? "#FF8A6A" : Ne.GREEN; c.fillText(t, 546, 104 + i * 38); }
      c.shadowColor = c.fillStyle = Ne.AMBER; c.fillText("rx / tx", 1058, 56); for (let i = 0; i < 20; i++) { const a = 40 + 170 * Math.abs(Math.sin((i + k) * .55) * Math.cos((i + k) * .21 + 1)); c.fillRect(1060 + i * 21, 340 - a, 14, a); } cs(c, w, h);
    });
    [-1.1, 0, 1.1].forEach((x, i) => { const g = Fs(.8, .6, .03), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setX(k, (i + u.getX(k)) / 3); const f = grupo(CO.g, x, 1.42, .275), q = new p.Mesh(g, luz(mon.tex)); f.rotation.x = -.139; q.position.set(0, .035, -.035); f.add(q); });
    CO.luz = brillo(CO.g, "#4CFF8A", 3.4, 0, 1.45, .7); const tab = grupo(CO.g, 0, .82, .66); tab.rotation.x = -(PI / 2 - .29);
    const leds = new Hi(tab, 16); leds.mesh.geometry = bola; for (let i = 0; i < 16; i++) leds.add(new p.Vector3(-1.1 - .354 + (i >> 2) * .2 + i % 4 * .036, .165, .01), [.02, .02, .014], [je.ok, je.ok, Ne.AMBER, "#FF7A5A"][i % 4], .06 + i % 5 * .04);
    const faro = grupo(CO.g, 1.35, 1.915, -.12), cupula = L(new p.SphereGeometry(.1, 24, 12, 0, 6.2832, 0, PI / 2), new p.MeshStandardMaterial({ color: "#7E1F18", roughness: .2, emissive: "#FF3B30", emissiveIntensity: 0 }), 0, 0, 0, faro), alarma = brillo(faro, je.alert, 1.8, 0, .1, .1);

    // 8 · panel de paletas: la hoja de arriba cae y deja ver la siguiente letra
    const GL = "ESN", PW = .56, PH = .26, letra = luz(ct(840, 260, c => [...GL].forEach((t, i) => { const x = i * 280, l = c.createLinearGradient(0, 0, 0, 260); l.addColorStop(0, "#34322C"); l.addColorStop(.5, "#24221E"); l.addColorStop(.5, "#2E2C27"); l.addColorStop(1, "#1C1A17"); c.fillStyle = l; c.fillRect(x, 0, 280, 260); c.fillStyle = "#F2EAD3"; c.font = "700 230px " + helv; c.textAlign = "center"; c.fillText(t, x + 140, 212); c.fillStyle = "#0A0908"; c.fillRect(x, 127, 280, 5); })).tex);
    const media = (arriba, dorso, a) => {                                                    // media paleta; dorso: la cara de atrás de la que cae
      const g = new p.BufferGeometry(), y0 = arriba || dorso ? 0 : -PH, y1 = y0 + PH, P = [[-1, y0], [1, y0], [1, y1], [-1, y1]]; g.setAttribute("position", new p.Float32BufferAttribute(P.flatMap(([x, y]) => [x * PW / 2, y, 0]), 3)); g.setAttribute("uv", new p.Float32BufferAttribute(8, 2)); g.setIndex(dorso ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
      const q = new p.Mesh(g, letra); a.add(q); return { q, pon: k => { P.forEach(([x, y], j) => g.attributes.uv.setXY(j, (k + (x + 1) / 2) / 3, .5 + (dorso ? -y : y) / PH / 2)); g.attributes.uv.needsUpdate = true; } };
    };
    PA.c = [-.32, .32].map((x, i) => { const g = grupo(PA.g, x, .08, .115), f = grupo(g, 0, 0, .004), o = { a: media(1, 0, g), b: media(0, 0, g), f, c: media(1, 0, f), d: media(0, 1, f), k: i, t: 1 }; o.a.pon(i); o.b.pon(i); f.visible = false; return o; });
    const gira = (o, k) => { o.a.pon(k); o.c.pon(o.k); o.d.pon(k); o.b.pon(o.k); o.k = k; o.t = 0; o.f.visible = true; }; PA.t = 0; PA.luz = brillo(PA.g, Ne.AMBER, 2, 0, 0, .5);
    plano(1.2, .13, luz(ct(720, 78, (c, w, h) => { c.fillStyle = "#120A02"; c.fillRect(0, 0, w, h); c.shadowColor = c.fillStyle = Ne.AMBER; c.shadowBlur = 9; c.font = "700 50px " + mono; c.textAlign = "center"; c.fillText("ES ⇄ EN", w / 2, 56); }).tex), 0, -.3, .06, PA.g);

    // 9 · placa, 10 · cámara con tapa, 11 · portátil
    PL.luz = brillo(PL.g, "#5AA8FF", 2, 0, 0, .4);
    SO.c = grupo(SO.g, 0, .16, .32); SO.c.rotation.x = .22; SO.t = grupo(SO.c, 0, .22, .41);
    BA.t = grupo(BA.g, -.08, .848, -.21); plano(.63, .37, luz(ct(630, 370, (c, w, h) => { c.fillStyle = "#A3AF8B"; c.fillRect(0, 0, w, h); c.fillStyle = "#232B1C"; c.fillRect(0, 0, w, 46); c.fillStyle = "#A3AF8B"; c.font = "700 27px " + mono; c.fillText("Elements  Console  Network", 18, 32); c.fillStyle = "#232B1C"; c.font = "700 29px " + mono; ["<!-- jasancho -->", "<main>", "  <h1>hola</h1>", "</main>", "", "> console.log('F12')"].forEach((t, i) => c.fillText(t, 22, 92 + i * 47)); cs(c, w, h, false); }).tex), 0, .27, -.018, BA.t);

    // --- lo que decora la sala: impresora del informe, planta, reloj, calendario y cartel ---
    const IM = grupo(all, -4.1, 0, 2.35, .5), plan = grupo(all, 4.45, 0, -1.2), tira = (c, w, h) => { c.fillStyle = "#EDE6D4"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(110,175,125,.26)"; for (let y = 0; y < h; y += 36) c.fillRect(20, y, w - 40, 18); c.fillStyle = "#B8B09B"; for (let y = 9; y < h; y += 18) { c.beginPath(); c.arc(9, y, 3.2, 0, 7); c.arc(w - 9, y, 3.2, 0, 7); c.fill(); } };
    plano(.62, .34, papel(ct(256, 140, tira).tex, { side: p.DoubleSide }), 0, 1.13, .0, IM).rotation.x = -.3;
    const inf = ct(512, 1060, (c, w, h, A = null) => {
      c.save(); c.scale(2, 2); tira(c, w / 2, h / 2); if (A) {
        c.fillStyle = "#1D1B17"; c.font = "700 15px " + mono; c.fillText(A.title, 26, 32); c.font = "700 12px " + mono; c.fillText(A.site, 26, 52); c.fillText(A.date, 26, 68); c.fillText("-".repeat(28), 26, 84);
        A.rows.forEach((r, i) => { c.fillStyle = r[1] === "PASS" ? "#1D1B17" : "#A23A24"; c.fillText((r[0] + " ").padEnd(18, ".") + " " + r[1], 26, 104 + i * 19); }); const y = 104 + A.rows.length * 19 + 8; c.fillStyle = "#1D1B17"; c.fillText("-".repeat(28), 26, y);
        c.font = "700 62px " + mono; c.fillText(A.grade, 26, y + 66); c.font = "700 15px " + mono; c.fillText(A.score, 120, y + 46); c.font = "700 11px " + mono; c.fillText(A.foot, 26, y + 100);
      } c.restore();
    });
    const rollo = grupo(IM, 0, .955, .16), fin = new p.Object3D(), tg = new p.PlaneGeometry(.66, 1.02); tg.translate(0, -.51, 0); rollo.rotation.x = -.62; const papelInf = new p.Mesh(tg, papel(inf.tex, { side: p.DoubleSide })); papelInf.scale.y = .001; papelInf.visible = false; rollo.add(papelInf); fin.position.y = -1.02; papelInf.add(fin); let impT = -1, enlace = null, tRep = 0;
    const pil = L(bola, dt(je.ok), .38, .955, .18, IM); pil.scale.setScalar(.03); pil.castShadow = false;
    const pared = grupo(all, FX, 0, 0, PI / 2);
    plano(.76, 1.08, papel(ct(380, 540, (c, w, h) => { c.fillStyle = "#1E2A33"; c.fillRect(0, 0, w, h); ["#5FA944", "#E9B42C", "#E07E28", "#C93C36", "#84408F", "#1E8FC6"].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(w / 2, 384, 150 - i * 21, PI, 0); c.fill(); }); c.fillStyle = "#1E2A33"; c.beginPath(); c.arc(w / 2, 384, 24, PI, 0); c.fill(); c.fillStyle = "#F2EAD3"; c.textAlign = "center"; c.font = "700 70px " + helv; c.fillText("SYS", w / 2, 108); c.fillText("ADMIN", w / 2, 176); c.font = "700 25px " + mono; c.fillText("ASIR · Valencia", w / 2, 462); }).tex), -2, 1.72, .02, pared);
    const cal = ct(256, 330, (c, w, h) => { const D = new Date(), en = typeof LANG < "u" && LANG === "en", f = o => D.toLocaleDateString(en ? "en-GB" : "es-ES", { ...o, timeZone: "Europe/Madrid" }); c.fillStyle = "#F4EFE2"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.fillStyle = "#B5382C"; c.font = "700 32px " + helv; c.fillText(f({ month: "long" }).toUpperCase(), w / 2, 62); c.fillStyle = "#1D1B17"; c.font = "700 160px " + helv; c.fillText(f({ day: "numeric" }), w / 2, 224); c.fillStyle = "#6E685C"; c.font = "700 27px " + helv; c.fillText(f({ weekday: "long" }), w / 2, 286); });
    plano(.52, .67, papel(cal.tex), -1, 1.6, .024, pared);
    const reloj = grupo(all, 1.95, 2.3, FZ + .035), aguja = (w, h) => { const g = new p.BoxGeometry(w, h, .006); g.translate(0, h / 2 - .02, 0); const q = new p.Mesh(g, ae("#1A1A18", .5)); reloj.add(q); return suelto(q); }, hh = aguja(.02, .15), mh = aguja(.013, .22); mh.position.z = .008; L(bola, ae("#B5382C", .4), 0, 0, .012, reloj).scale.setScalar(.03);

    // --- barrido del escaneo ---
    const haz = grupo(all), bg = new p.PlaneGeometry(7.6, 2.6), cort = new p.Mesh(bg, new p.MeshBasicMaterial({ map: ct(32, 256, (c, w, h) => { const l = c.createLinearGradient(0, h, 0, 0); l.addColorStop(0, "rgba(255,255,255,.9)"); l.addColorStop(.4, "rgba(255,255,255,.28)"); l.addColorStop(1, "rgba(255,255,255,.05)"); c.fillStyle = l; c.fillRect(0, 0, w, h); }).tex, color: je.ok, transparent: true, opacity: .4, blending: p.AdditiveBlending, side: p.DoubleSide, depthWrite: false, toneMapped: false }));
    haz.visible = false; cort.rotation.y = PI / 2; cort.position.y = 1.31; haz.add(cort); for (const y of [.03, 2.62]) L(new p.BoxGeometry(.035, .035, 7.7), dt(je.ok), 0, y, 0, haz).castShadow = false;
    let hx = -5.4, hq = -5.4; const ondas = [], aro = new p.RingGeometry(.86, 1, 64);

    // luz bajo el tablero, como en las otras escenas
    { const Q = [], a = 5.06, b = 4.06, r = .24; [[a - r, b - r, 0], [-a + r, b - r, 1], [-a + r, -b + r, 2], [a - r, -b + r, 3]].forEach(([x, z, k]) => { for (let i = 0; i <= 6; i++) { const t = (k + i / 6) * PI / 2; Q.push(new p.Vector3(x + Math.cos(t) * r, -.25, z + Math.sin(t) * r)); } }); all.add(new p.Mesh(new p.TubeGeometry(new p.CatmullRomCurve3(Q, true, "centripetal"), 220, .02, 6, true), dt(je.vio, .9))); }

    // --- piezas de Blender ---
    const quieta = ["cabeza", "brazo", "auricular", "carro", "camara", "tapa"];                                    // se mueven poco y siempre: su sombra no se recalcula en cada fotograma
    __m3load(e, "auditoria", { fijos: [...m.map(o => o.n), "impresora", "planta"], moviles: ["pcaja", "volante", "dial", "cajon", "auricular", "cabeza", "brazo", "escudo", "puerta", "carro", "camara", "tapa", "pantalla"], muros: ["muros"], suelo: ["suelo"] }, { suelo: __m3suelo(10.4, 5, 2 / 3, [4.96, 3.96, .1], 99, .5, 1.6) }).then(M => {
      quieta.forEach(k => { M[k].userData.still = true; }); M.suelo.castShadow = false; all.add(M.suelo, M.muros); m.forEach(o => o.g.add(M[o.n])); IM.add(M.impresora); plan.add(M.planta);
      for (const [k, a] of [["pcaja", CA.p], ["volante", CA.v], ["dial", CA.d], ["cajon", AR.c], ["auricular", TE.a], ["cabeza", RO.c], ["brazo", RO.b], ["escudo", RO.e], ["puerta", MA.p], ["carro", EM.c], ["camara", SO.c], ["tapa", SO.t], ["pantalla", BA.t]]) a.add(M[k]);
      return [M.caja, M.pcaja, M.muros, M.suelo].reduce((q, o) => q.then(() => { Mt.initTexture(o.material.map); return new Promise(r => setTimeout(r, 30)); }), Promise.resolve()).then(() => Mt.compileAsync(scene, e.camera)).catch(() => {});      // texturas y sombreadores listos antes de enseñarla
    }).catch(err => {                                                                        // sin modelo (red caída o navegador viejo): volúmenes sencillos
      console.warn("[modelos]", err); const ma = ae("#8A5A34", .5), pe = ae("#6A4227", .6), X = (w, h, d, mat, y, a, z = 0) => L(Re(w, h, d, .03), mat, 0, y, z, a);
      L(Re(10.2, .24, 8.2, .1), ae("#8C887E", .7), 0, -.12, 0, all); L(new p.BoxGeometry(10, 2.7, .12), pe, 0, 1.35, FZ - .08, all); L(new p.BoxGeometry(.12, 2.7, 8), pe, FX - .08, 1.35, 0, all);
      X(1.2, 1.3, 1, ae("#24524F", .4), .65, CA.g, -.02); X(1.5, 1.26, .5, ma, .63, AR.g); X(.7, 1, .06, ae("#B5382C", .5), 0, TE.g, .03); X(.7, 1.2, .42, pt(), .65, RO.g); X(.5, .36, .38, pt(), .2, RO.c); X(2.3, .25, .6, pt(), .53, ES.g); X(.8, .3, .6, pt(), 1.08, ES.g, .04); X(.94, 2, .04, ma, 1.02, MA.p).position.x = -.48; X(1.7, .06, .8, ma, .74, EM.g);
      X(3.3, .7, .9, pt(), .35, CO.g); X(3.3, .9, .4, pt(), 1.4, CO.g, .02); X(1.6, .86, .08, ae("#33322F", .5), 0, PA.g, .04); X(.8, .8, .04, ae("#3269AE", .5), 0, PL.g, .02); X(.24, .2, .5, pt(), .12, SO.c); X(1.6, .06, .8, ma, .74, BA.g); X(.74, .46, .02, pt(), .27, BA.t, -.04); X(1, .9, .6, pt(), .45, IM);
    }).finally(() => { ready = e.ready = all.visible = true; e.__cl = null; e.__ch2 = NaN; __go(1200); });

    // --- lo que usa la página ---
    e.tags = m.map(o => _n(e, "", o.g, "au-l", o.lab)); e.setTag = (i, h) => { e.tags[i].el.innerHTML = h; }; e.objX = () => m.map(o => o.g.position.x); e.beam = (x, on = true) => { haz.visible = on; hq = x; };
    e.flash = i => { const o = m[i]; if (!o) return; o.flash = 1; if (Bt) return; const w = o.g.getWorldPosition(new p.Vector3()), r = new p.Mesh(aro, new p.MeshBasicMaterial({ color: je.ok, transparent: true, opacity: .9, side: p.DoubleSide, depthWrite: false, toneMapped: false })); r.rotation.x = -PI / 2; r.position.set(w.x, .03, w.z); all.add(r); ondas.push({ m: r, t: 0 }); };
    e.fail = (i, f) => { if (m[i]) m[i].fail = !!f; };
    e.report = (A, href) => {
      inf.redraw(A); papelInf.visible = true; papelInf.scale.y = .001; impT = Bt ? 1 : 0; if (!enlace) enlace = _n(e, "", fin, "au-rep", -.05); enlace.el.innerHTML = `<a href="${href}" target="_blank" rel="noopener">${A.cta}</a>`; enlace.el.classList.remove("show"); clearTimeout(tRep);
      tRep = setTimeout(() => { impT = 1; papelInf.scale.y = 1; enlace.el.classList.add("show"); }, Bt ? 0 : 2900);
    };
    let sel = 0, hov = null; const marca = () => e.outline([hov != null ? m[hov].g : null, m[sel].g]);
    e.select = (i, vuela = true) => {
      sel = i; marca(); m.forEach((o, k) => { o.gAct = k === i ? 1 : 0; e.tags[k].el.classList.toggle("on", k === i); });
      if (vuela) { const o = m[i], g = o.g.position; e.rig.go({ target: [g.x * .84, Math.min(1.5, Math.max(.9, g.y + .1)), g.z * .84], r: 8.4, th: o.th, ph: 1.1, k: 2 }); }
    };
    e.home = () => e.rig.goHome(1.6); e.onHover = i => { hov = i; marca(); e.tags.forEach((t, k) => t.el.classList.toggle("hv", k === i)); }; e.onPick = i => { window.auShow && window.auShow(i); }; e.onEnter = () => {};
    let min = -1, reg = 0, paso = 0;
    e.update = (dt, now, q) => {
      if (!ready) { e.labels.forEach(l => { l.hidden = true; }); return; }
      if (start === null) start = q;
      let algo = false;
      m.forEach((o, i) => {
        const k = Bt ? 1 : jt(uno((q - start - i * .05) / .7)); o.act = Et(o.act, o.gAct, 2.6, dt); o.flash = Et(o.flash, 0, 2.2, dt); o.g.scale.setScalar(Math.max(.001, k) * (1 + o.flash * .05)); e.tags[i].hidden = k < .9;
        o.ok.material.opacity = o.flash * .5; o.mal.material.opacity = o.fail ? .5 + Math.sin(now * 4) * .25 : 0; algo = algo || o.fail; if (o.luz) o.luz.material.opacity = o.act * (o === RO ? .07 : .16) + (o === CO ? .06 : o === MA ? .1 : 0);
      });
      if (enlace) enlace.hidden = false;
      const mv = Bt ? 0 : 1, a = CA.act; CA.v.rotation.z = -qi(uno(a * 2)) * 5; CA.d.rotation.z = qi(uno(a * 2)) * 3; CA.p.rotation.y = -qi(uno(a * 1.6 - .6)) * 1.95; CA.luz.material.opacity = uno(a * 1.6 - .6) * .2;
      AR.c.position.z = .26 + qi(uno(AR.act)) * .36;
      TE.a.position.set(-.17 - .1 * TE.act, .11, .195 + .16 * TE.act); TE.a.rotation.z = TE.act * (.25 + mv * Math.sin(now * 22) * .05 * uno(Math.sin(now * 2.2) * 3));
      RO.c.rotation.y = mv * Math.sin(now * .7) * .45 * (1 - RO.act) + .25 * RO.act; RO.e.rotation.x = -qi(uno(RO.act)) * .5; RO.b.rotation.x = mv * Math.sin(now * 1.1) * .05; const ab = mv && now % 4.3 < .13 ? .12 : 1; ojos.forEach(o => { o.scale.y = ab; });
      const v = .24 + ES.act * .3; cubos.forEach(c => { if (mv) c.x += dt * v; if (c.x > 1.25) c.x -= 2.5; const f = uno((1.14 - Math.abs(c.x)) / .12); c.b.visible = f > .02 && !(c.mal && c.x > 0); c.b.position.set(c.x, .678 + .0825 * f, 0); c.b.scale.setScalar(Math.max(.02, f)); });
      MA.p.rotation.y = qi(uno(MA.act)) * 1.55;
      if (mv) { paso = (paso + dt * (.16 + EM.act * .3)) % 1; EM.c.position.x = .1 + (paso < .9 ? .11 - Math.floor(paso / .9 * 18) / 18 * .22 : -.11 + qi((paso - .9) / .1) * .22); reg += dt * (1 + CO.act * 2); if (reg > 1.1) { reg = 0; mon.redraw(mon.k = (mon.k || 0) + 1); } leds.tick(dt); PA.t += dt * (1 + PA.act); if (PA.t > 3) { PA.t = 0; gira(PA.c[1], PA.c[1].k === 1 ? 2 : 1); } }
      PA.c.forEach(o => { if (o.t >= 1) return; o.t = Math.min(1, o.t + dt / .42); o.f.rotation.x = o.t * o.t * PI; if (o.t >= 1) { o.b.pon(o.k); o.f.visible = false; } });
      SO.c.rotation.y = mv * Math.sin(now * .45) * .45; SO.t.rotation.x = -Math.sin(PI * uno(SO.act)) * 1.9; BA.t.rotation.x = -.12 - qi(uno(BA.act)) * .3;
      const d = new Date(), mi = d.getHours() * 60 + d.getMinutes(); if (mi !== min) { if (min >= 0 && !mi) cal.redraw(); min = mi; mh.rotation.z = -(mi % 60) / 30 * PI; hh.rotation.z = -(mi % 720) / 360 * PI; }
      if (impT >= 0 && impT < 1) { impT = Math.min(1, impT + dt / 2.6); papelInf.scale.y = Math.max(.001, Math.floor(impT * 28) / 28); pil.material.color.set(Math.floor(impT * 20) % 2 ? je.warn : "#3A2A10"); if (impT >= 1) { pil.material.color.set(je.ok); enlace.el.classList.add("show"); } }
      cupula.material.emissiveIntensity = algo ? 1.2 + Math.sin(now * 5) * .8 : 0; alarma.material.opacity = algo ? .5 + Math.sin(now * 5) * .4 : 0;
      hx = Et(hx, hq, 7, dt); haz.position.x = hx;
      for (let i = ondas.length - 1; i >= 0; i--) { const o = ondas[i]; o.t += dt / .9; if (o.t >= 1) { all.remove(o.m); o.m.material.dispose(); ondas.splice(i, 1); continue; } o.m.scale.setScalar(.3 + jt(o.t) * .85); o.m.material.opacity = .9 * (1 - o.t); }
    };
  });
}
