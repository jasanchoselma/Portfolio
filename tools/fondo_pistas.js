// Fondo de la web: pistas de circuito a 45° por las que viajan paquetes de luz.
// Las pistas se dibujan una sola vez en una textura fija a la pantalla (rojo = tinta, verde = recorrido, azul = qué pista es);
// en cada fotograma solo cambia el brillo, nunca la posición, y así no hay líneas que tiemblen.
function Fx() {
  const scene = new p.Scene(), cam = new p.OrthographicCamera(-1, 1, 1, -1, 0, 1), root = document.documentElement;
  const G = 26, MAR = Ht ? 96 : 0;                                                       // rejilla y margen que el lienzo del móvil deja para el scroll
  const u = {
    uTex: { value: null }, uSize: { value: new p.Vector2(1, 1) }, uView: { value: new p.Vector4() }, uMouse: { value: new p.Vector2(-9e3, -9e3) }, uFrom: { value: new p.Vector2() },
    uFlow: { value: 0 }, uOn: { value: 0 }, uWave: { value: 99 }, uEnd: { value: 0 }, uAcc: { value: Xc(Br[0][1]) },
  };
  const quad = new p.Mesh(new p.PlaneGeometry(2, 2), new p.ShaderMaterial({
    uniforms: u, depthWrite: false, depthTest: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `uniform sampler2D uTex; uniform vec2 uSize, uMouse, uFrom; uniform vec4 uView; uniform float uFlow, uOn, uWave, uEnd; uniform vec3 uAcc; varying vec2 vUv;
      float h(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
      void main(){
        vec2 P = vec2(vUv.x * uView.x, (1. - vUv.y) * uView.y - uView.z), v = P / uView.xw - .5;      // píxeles de pantalla, desde arriba
        vec3 s = texture2D(uTex, (P + vec2(0., ${MAR}.)) / uSize).rgb;
        float a = s.r, k = a > .02 ? min(1., s.g / a) : 0., id = a > .02 ? floor(s.b / a * 40.) : 0.;
        a *= smoothstep(0., .12, uOn * .55 - k);                                                      // al entrar, cada pista se dibuja de principio a fin
        float ph = fract(k - uFlow * (.045 + .05 * h(vec2(id, 2.))) + h(vec2(id, 5.)));
        float pk = (exp((ph - 1.) * 15.) + exp(-ph * 110.)) * step(.22 - uEnd * .22, h(vec2(id, 8.)));
        float d = distance(P, uMouse), near = exp(-d * d / 26000.), w = distance(P, uFrom) - uWave * 900., wave = exp(-w * w / 9000.) * exp(-uWave * 1.5);
        vec3 col = h(vec2(id, 1.)) > .7 ? vec3(1., .66, .25) : uAcc;
        vec3 c = vec3(.10, .13, .17) + col * (.10 + .08 * uEnd + .32 * near + .5 * wave) + mix(col, vec3(.91, .88, .8), .35 * smoothstep(.93, 1., ph)) * pk;
        c *= a * mix(.58, 1., smoothstep(.2, .47, abs(v.x))) * (1. - dot(v, v) * .5);                // algo más suave detrás del texto
        gl_FragColor = vec4(vec3(.027, .031, .035) + c + (h(gl_FragCoord.xy) - .5) / 255., 1.);
      }`,
  }));
  quad.frustumCulled = false; scene.add(quad);

  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  function draw(W, H) {
    const D = Math.min(Mt.getPixelRatio(), 3072 / W), cv = document.createElement("canvas"), g = cv.getContext("2d"), nx = Math.ceil(W / G) + 2, ny = Math.ceil(H / G) + 2;
    const used = new Set(), key = (x, y) => x * 1e3 + y, busy = (x, y) => used.has(key(x, y)); let seed = 11, id = 0;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height); g.scale(D, D); g.lineCap = "round";
    for (let n = 0, tries = Math.min(4000, nx * ny * .45); n < tries; n++) {
      let x = Math.floor(rnd() * nx), y = Math.floor(rnd() * ny), d = Math.floor(rnd() * 4) * 2, run = 0; if (busy(x, y)) continue;
      const pts = [[x, y]], len = 14 + rnd() * 46; used.add(key(x, y));
      while (pts.length < len) {
        if (run > 3 && rnd() < .3) { d = (d + (rnd() < .5 ? 1 : 7)) % 8; run = 0; }
        const e = [d, (d + 1) % 8, (d + 7) % 8].find(e => { const X = x + dirs[e][0], Y = y + dirs[e][1]; return X >= -1 && Y >= -1 && X <= nx && Y <= ny && !busy(X, Y) && !(e % 2 && busy(X, y) && busy(x, Y)); });
        if (e === undefined) break;
        d = e; x += dirs[e][0]; y += dirs[e][1]; run++; used.add(key(x, y)); pts.push([x, y]);
      }
      if (pts.length < 9) continue;
      id = (id + 1) % 40; const N = pts.length - 1, span = Math.min(1, N / 60), ink = f => `rgb(255,${Math.round(f * span * 255)},${Math.round((id + .5) / 40 * 255)})`;
      g.lineWidth = 1.8;
      for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) {
        const [a, b] = [pts[i], pts[i + 1]], at = t => [(a[0] + (b[0] - a[0]) * t) * G, (a[1] + (b[1] - a[1]) * t) * G];
        g.strokeStyle = ink((i + q / 4) / N); g.beginPath(); g.moveTo(...at(q / 4)); g.lineTo(...at((q + 1) / 4)); g.stroke();
      }
      g.lineWidth = 2;
      for (const [q, f] of [[pts[0], 0], [pts[N], 1]]) { g.strokeStyle = ink(f); g.fillStyle = "#000"; g.beginPath(); g.arc(q[0] * G, q[1] * G, 4.5, 0, 7); g.fill(); g.stroke(); }
    }
    const t = new p.CanvasTexture(cv); t.generateMipmaps = false; t.minFilter = p.LinearFilter; t.colorSpace = p.NoColorSpace; t.wrapS = t.wrapT = p.ClampToEdgeWrapping;
    t.onUpdate = () => { cv.width = cv.height = 1; };                                       // ya está en la gráfica: suelta la copia
    if (u.uTex.value) u.uTex.value.dispose(); u.uTex.value = t; u.uSize.value.set(W, H);
  }

  // sección visible: cambia el acento y lanza una onda de luz por las pistas
  const secs = Br.map(([id, c]) => [document.getElementById(id), c, id]);
  let cur = -1, mx = -9e3, my = -9e3, pulse = -99, lastY = __sy, push = 0, tw = 0, th = 0, wait = 0;
  Ht || addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const section = now => {
    if (!__hd && ++__hn % 60) return;
    __hd = 0; let n = 0;
    for (let i = 1; i < secs.length; i++) { const el = secs[i][0]; if (el && el.getBoundingClientRect().top < innerHeight * .5) n = i; }
    if (n === cur) return;
    if (cur >= 0) { pulse = now; u.uFrom.value.set(__iw / 2, __ih / 2); }
    cur = n; root.style.setProperty("--acc", secs[n][1]); root.dataset.sec = secs[n][2];
  };
  return (dt, now) => {
    section(now);
    const W = __iw, H = Ht ? __ch : __ih, TH = __ih + 2 * MAR, m = u.uMouse.value, k = 1 - Math.exp(-dt * 8);
    if (tw !== W || th !== TH) { if (!tw || (wait += dt) > .25) { draw(W, TH); tw = W; th = TH; wait = 0; } }  // al cambiar el tamaño, espera a que termine
    u.uView.value.set(W, H, Ht ? __oy : 0, __ih);
    if (m.x < -5e3) m.set(mx, my); else { m.x += (mx - m.x) * k; m.y += (my - m.y) * k; }
    push += (Math.min(5, Math.abs(__sy - lastY) / Math.max(dt, .008) / 500) - push) * (1 - Math.exp(-dt * 3)); lastY = __sy;       // el scroll acelera los paquetes
    if (!Bt) u.uFlow.value += dt * (1 + push);
    u.uOn.value = Bt ? 9 : Math.min(9, u.uOn.value + dt); u.uWave.value = Bt ? 99 : Math.min(99, now - pulse);
    u.uEnd.value += ((Br[cur][0] === "contacto" ? 1 : 0) - u.uEnd.value) * (1 - Math.exp(-dt * 3));
    Mt.setScissorTest(false); Mt.setViewport(0, 0, W, H); Mt.render(scene, cam);
  };
}
