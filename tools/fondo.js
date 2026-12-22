// Fondo de la web: arcos anchos de los setenta, en relieve, con los seis colores de la franja. Cada pocos segundos los recorre un ping de luz;
// también sale uno al cambiar de sección y donde se pulsa. Se dibuja a menos resolución y se amplía: son formas anchas y suaves, así que no se nota y cuesta mucho menos.
function Fx() {
  const cam = new p.OrthographicCamera(-1, 1, 1, -1, 0, 1), root = document.documentElement, rt = new p.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const u = { uView: { value: new p.Vector4() }, uMouse: { value: new p.Vector2(-9e3, -9e3) }, uFrom: { value: new p.Vector2(-9e3, -9e3) }, uT: { value: 40 }, uS: { value: 0 }, uPx: { value: 1 }, uOn: { value: 0 }, uWave: { value: 99 }, uEnd: { value: 0 } };
  const pase = (uniforms, fragmentShader) => { const s = new p.Scene(), m = new p.Mesh(new p.PlaneGeometry(2, 2), new p.ShaderMaterial({ uniforms, depthWrite: false, depthTest: false, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader })); m.frustumCulled = false; s.add(m); return s; };
  const dibujo = pase(u, `uniform vec4 uView; uniform vec2 uMouse, uFrom; uniform float uT, uS, uPx, uOn, uWave, uEnd; varying vec2 vUv;
      vec3 C(float i){ return i < .5 ? vec3(.373, .663, .267) : i < 1.5 ? vec3(.914, .706, .173) : i < 2.5 ? vec3(.878, .494, .157) : i < 3.5 ? vec3(.788, .235, .212) : i < 4.5 ? vec3(.518, .251, .561) : vec3(.118, .561, .776); }
      void main(){
        vec2 R = uView.xw, P = vec2(vUv.x * uView.x, (1. - vUv.y) * uView.y - uView.z), v = P / R - .5;              // píxeles de pantalla, desde arriba
        float H = min(R.y, R.x * 1.3); vec2 O = vec2(R.x * (.5 + .62 * cos(uS * .75)), R.y * (1.16 - .1 * sin(uS * .9)));   // centro de los arcos: se mueve con el scroll
        float r = distance(P, O) / H, an = .105, b = r / an - uT * .035, i = floor(b), f = fract(b), px = 1.6 * uPx / H / an, n = mod(i, 12.), n2 = mod(i + 1., 12.);
        vec3 k = C(n < 6. ? n : 11. - n), k2 = C(n2 < 6. ? n2 : 11. - n2), c = mix(vec3(.05, .12, .15), k, .42) * (.34 + .5 * f) * (1. - .62 * exp(-f * 7.)) * .6;
        c += k * smoothstep(1. - px * 3., 1. - px * 1.6, f) * .16;                                                  // canto iluminado
        float a = (r - mod(uT * .17, 1.9) + .15) * 9., q = (distance(P, uFrom) / H - uWave * .8) * 11., d = distance(P, uMouse) / H;
        c += k * exp(-a * a) * (.3 + .5 * f) * .6 + k * exp(-q * q) * exp(-uWave * 1.6) * .4 + k * exp(-d * d * 26.) * .2;
        c = mix(c, mix(vec3(.05, .12, .15), k2, .42) * .078, smoothstep(1. - px, 1., f));                            // paso suave al arco siguiente
        c *= smoothstep(2.15, .55, r) * smoothstep(0., .5, uOn * 1.4 - r) * (1. + .35 * uEnd);
        float z = smoothstep(0., 1., (abs(v.x) * R.x - min(.44 * R.x, 600.)) / (.05 * R.x)), t = mix(.17, .6, z);      // detrás del contenido el brillo tiene un tope, para que el texto se lea siempre
        c *= 1.3 * t / (t + dot(c, vec3(.3, .59, .11)));
        gl_FragColor = vec4(sqrt(vec3(.027, .031, .035) + c), 1.);                                                  // raíz: más precisión en los tonos oscuros
      }`);
  const salida = pase({ uTex: { value: rt.texture } }, `uniform sampler2D uTex; varying vec2 vUv;
      float h(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
      void main(){ vec3 c = texture2D(uTex, vUv).rgb; gl_FragColor = vec4(c * c + (h(gl_FragCoord.xy) - .5) / 200., 1.); }`);

  // sección visible: cambia el acento y lanza un ping
  const secs = Br.map(([id, c]) => [document.getElementById(id), c, id]);
  let cur = -1, mx = -9e3, my = -9e3, pulse = -99, now0 = 0;
  const ping = (x, y) => { pulse = now0; u.uFrom.value.set(x, y); };
  Ht || (addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true }), addEventListener("pointerdown", e => ping(e.clientX, e.clientY), { passive: true }));
  const section = () => {
    if (!__hd && ++__hn % 60) return;
    __hd = 0; let n = 0;
    for (let i = 1; i < secs.length; i++) { const el = secs[i][0]; if (el && el.getBoundingClientRect().top < innerHeight * .5) n = i; }
    if (n === cur) return;
    if (cur >= 0) ping(__iw / 2, __ih / 2);
    cur = n; root.style.setProperty("--acc", secs[n][1]); root.dataset.sec = secs[n][2];
  };
  return (dt, now) => {
    now0 = now; section();
    const W = __iw, H = Ht ? __ch : __ih, D = Math.max(.7, Mt.getPixelRatio() / 2), w = Math.ceil(W * D), h = Math.ceil(H * D), m = u.uMouse.value, k = 1 - Math.exp(-dt * 8), s = __sy / Math.max(1, __ih);
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    u.uView.value.set(W, H, Ht ? __oy : 0, __ih); u.uPx.value = 1 / D;
    if (m.x < -5e3) m.set(mx, my); else { m.x += (mx - m.x) * k; m.y += (my - m.y) * k; }
    if (!Bt) u.uT.value += dt;
    u.uS.value = Bt || !u.uOn.value ? s : u.uS.value + (s - u.uS.value) * (1 - Math.exp(-dt * 5));
    u.uOn.value = Bt ? 9 : Math.min(9, u.uOn.value + dt); u.uWave.value = Bt ? 99 : Math.min(99, now - pulse);
    u.uEnd.value += ((Br[cur][0] === "contacto" ? 1 : 0) - u.uEnd.value) * (1 - Math.exp(-dt * 3));
    Mt.setScissorTest(false); Mt.setRenderTarget(rt); Mt.render(dibujo, cam);
    Mt.setRenderTarget(null); Mt.setViewport(0, 0, W, H); Mt.render(salida, cam);
  };
}
