// Fondo de la web: la sala de servidores renderizada con Blender (tools/blender/sala.py), en vez de dibujarla con fórmulas.
// Es una imagen filtrada con mipmaps, así que no tiene líneas de menos de un píxel que parpadeen al moverse.
function Fx() {
  const scene = new p.Scene(), cam = new p.OrthographicCamera(-1, 1, 1, -1, 0, 1), base = Ht ? "sala-m" : "sala-d";
  const asp = Ht ? 1000 / 1900 : 2048 / 1152, vp = Ht ? [.5, .55] : [.5, .58];           // proporción y punto de fuga del render
  const u = {
    uImg: { value: null }, uZ: { value: null }, uFit: { value: new p.Vector4(1, 1, 0, 0) }, uVp: { value: new p.Vector2(...vp) }, uPar: { value: new p.Vector2 },
    uGo: { value: 0 }, uOn: { value: 0 }, uT: { value: 0 }, uPulse: { value: 99 }, uDoor: { value: 0 }, uAcc: { value: Xc(Br[0][1]) },
  };
  const quad = new p.Mesh(new p.PlaneGeometry(2, 2), new p.ShaderMaterial({
    uniforms: u, depthWrite: false, depthTest: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `uniform sampler2D uImg, uZ; uniform vec4 uFit; uniform vec2 uVp, uPar; uniform float uGo, uOn, uT, uPulse, uDoor; uniform vec3 uAcc; varying vec2 vUv;
      void main(){
        vec2 q = clamp((vUv - .5) * uFit.xy + uFit.zw, .002, .998);
        float n = texture2D(uZ, q).r;                                   // cercanía: 1 delante, 0 al fondo
        q = uVp + (q - uVp) * (1. - uGo * n) + uPar * n;                // avanzar y asomarse, más cuanto más cerca
        vec3 c = texture2D(uImg, clamp(q, .002, .998)).rgb;
        float z = 5.2 / max(texture2D(uZ, q).r, .06);
        float blue = smoothstep(.12, .5, c.b - c.r);                    // tiras de luz azul
        float w = z - (84. - mod(uT * 9., 110.)), k = z - uPulse * 34.;
        c += uAcc * blue * (exp(-w * w * .05) * .35 + exp(-k * k * .02) * exp(-uPulse * 1.1) * .8);
        vec2 d = (q - uVp) * vec2(${asp.toFixed(3)}, 1.);
        c += uAcc * uDoor * exp(-dot(d, d) * 60.) * .5;
        c *= mix(.12, 1., smoothstep(0., 1., uOn * 1.5 - z * .035)) * min(1., uOn * 2.);
        c *= .5 / (1. + .55 * max(c.r, max(c.g, c.b)));                    // más baja en las luces, para que el texto se lea encima
        float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        gl_FragColor = vec4(mix(vec3(.027, .031, .035), c, min(1., uOn * 2.)) + (g - .5) / 255., 1.);
      }`,
  }));
  quad.frustumCulled = false; quad.visible = false; scene.add(quad);
  const ld = new p.TextureLoader(); let got = 0, t0 = 0;
  const load = (name, key, mip) => ld.load("vendor/" + name + ".webp?v=SALA_V", t => {
    t.generateMipmaps = mip; t.minFilter = mip ? p.LinearMipmapLinearFilter : p.LinearFilter; t.colorSpace = p.NoColorSpace;
    u[key].value = t; Mt.initTexture(t); if (++got === 2) { quad.visible = true; t0 = 0; }
  });
  load(base, "uImg", true); load(base + "-z", "uZ", false);
  // sección visible: cambia el acento y lanza una onda de luz por las tiras
  const secs = Br.map(([id, c]) => [document.getElementById(id), c, id]), root = document.documentElement;
  let cur = -1, mx = 0, my = 0, door = 0, go = 0, pulse = -99, long = 1, beat = 0;
  Ht || addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const section = now => {
    if (!__hd && ++__hn % 60) return;
    __hd = 0; let n = 0;
    for (let i = 1; i < secs.length; i++) { const el = secs[i][0]; if (el && el.getBoundingClientRect().top < innerHeight * .5) n = i; }
    if (n !== cur) { if (cur >= 0) pulse = now; cur = n; root.style.setProperty("--acc", secs[n][1]); root.dataset.sec = secs[n][2]; }
  };
  const ease = (a, b, k) => Math.abs(b - a) < 1e-4 ? b : a + (b - a) * k;                  // se para del todo al llegar
  return (dt, now) => {
    section(now);
    if (beat++ % 90 === 0) long = Math.max(1, root.scrollHeight - innerHeight);              // medir la página cada fotograma obligaría a recolocarla
    const W = __iw, H = Ht ? __ch : __ih, view = W / __ih, k = 1 - Math.exp(-dt * 3), f = u.uFit.value;
    // en el móvil el lienzo es más alto que la pantalla (margen para el scroll) y la sala se queda quieta en ella
    const m = Ht ? __ih / __ch : 1, fx = m * (view > asp ? 1 : view / asp), fy = m * (view > asp ? asp / view : 1);
    f.set(fx, fy * H / __ih, .5, .5 + (Ht ? fy * (__oy + (__ih - __ch) / 2) / __ih : 0));
    go = ease(go, Bt ? 0 : Math.min(1, __sy / long) * .24, 1 - Math.exp(-dt * 4));
    u.uGo.value = go;
    u.uPar.value.set(ease(u.uPar.value.x, Bt ? 0 : mx * .022, k), ease(u.uPar.value.y, Bt ? 0 : -my * .012, k));
    door = ease(door, Br[cur][0] === "contacto" ? 1 : 0, k); u.uDoor.value = door;
    u.uT.value = now % 1e4; u.uPulse.value = Bt ? 99 : Math.min(99, now - pulse);
    if (quad.visible) { t0 = Bt ? 9 : Math.min(9, t0 + dt); u.uOn.value = t0; }
    Mt.setScissorTest(false); Mt.setViewport(0, 0, W, H); Mt.render(scene, cam);
  };
}
