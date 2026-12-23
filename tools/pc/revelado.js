// El revelado: la escena se dibuja en HDR con antialias y aquí se le añade el halo de las luces, el desenfoque de fondo, el tono de cine y un viñeteado.
export const ZONAS = 18;                                                              // rectángulos de texto a la vez
export function revelado(T, rend, cal) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry(), esc = new T.Scene(); tri.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new T.Mesh(tri); m.frustumCulled = false; esc.add(m);
  const VS = "varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }", mat = (fs, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false }), t = () => ({ value: null }), px = () => ({ value: new T.Vector2() });
  const baja = mat(`uniform sampler2D a; uniform vec2 p; uniform float corte; varying vec2 u; vec3 s(vec2 d){ return min(texture2D(a, u + d * p).rgb, vec3(24.)); }
    void main(){ vec3 c = s(vec2(0.)) * 4. + s(vec2(-1., -1.)) * 2. + s(vec2(1., -1.)) * 2. + s(vec2(-1., 1.)) * 2. + s(vec2(1.)) * 2. + s(vec2(2., 0.)) + s(vec2(-2., 0.)) + s(vec2(0., 2.)) + s(vec2(0., -2.)); c /= 16.; if (corte > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(corte * .6, corte * 1.8, l); } gl_FragColor = vec4(c, 1.); }`, { a: t(), p: px(), corte: { value: 0 } });
  const sube = mat(`uniform sampler2D a, b; uniform vec2 p; varying vec2 u; void main(){ vec3 c = texture2D(a, u).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 d = vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.); c += texture2D(a, u + d * p).rgb * 2. + texture2D(a, u + (i < 2 ? vec2(d.x * 1.4, 0.) * float(1 - 2 * (i / 2)) * (i == 0 ? 1. : -1.) : vec2(0., d.y * 1.4)) * p).rgb; } gl_FragColor = vec4(c / 16. * .85 + texture2D(b, u).rgb, 1.); }`, { a: t(), b: t(), p: px() });
  const fin = mat(`uniform sampler2D a, h, z, d1; uniform float halo, dof, foco, velo, cerca, lejos, asp; uniform vec4 tx[${ZONAS}]; uniform float pes[${ZONAS}]; uniform int nz; uniform vec3 luz; uniform vec2 esc; uniform float porta, fuera; varying vec2 u;
    const vec3 TINTA = vec3(13., 14., 16.) / 255.;                                     // el negro de la página: así la escena no tiene bordes
    vec3 tono(vec3 x){ x *= .92; vec3 a = x * (x + .0245786) - .000090537, b = x * (.983729 * x + .4329510) + .238081; return clamp(a / b, 0., 1.); }
    void main(){ vec3 c = texture2D(a, u).rgb;
      #ifdef DOF
        if (dof > .01) { float zz = texture2D(z, u).r, d = cerca * lejos / (lejos - zz * (lejos - cerca)), k = clamp(abs(d - foco) / foco * 2.4 - .42, 0., 1.) * dof; vec3 b = vec3(0.); float w = 0.;
          for (int i = 0; i < 22; i++) { float r = sqrt((float(i) + .5) / 22.), an = float(i) * 2.39996; vec2 o = vec2(cos(an) / asp, sin(an)) * r * .0125 * k; b += min(texture2D(d1, u + o).rgb, vec3(6.)); w += 1.; } c = mix(c, b / w, smoothstep(.02, .22, k)); }
      #endif
      c += texture2D(h, u).rgb * halo; vec2 q = (u - .5) * vec2(min(asp, 1.6) / 1.6, 1.); c *= 1. - .55 * smoothstep(.28, .92, length(q)); c = tono(c) * (1. - velo);
      vec2 pp = vec2(gl_FragCoord.x / esc.x, esc.y - gl_FragCoord.y / esc.x); float lib = 1.; for (int i = 0; i < nz; i++) { float d = length(max(abs(pp - tx[i].xy) - tx[i].zw, 0.)); lib *= 1. - pes[i] * (1. - smoothstep(0., luz.z, d)); }
      float t = exp(mix(log(luz.y), log(luz.x), lib * porta)); c *= mix(fuera, 1., porta) * t / (t + dot(c, vec3(.2126, .7152, .0722)));                    // detrás de un texto la luz tiene un tope: el contraste está asegurado
      c = pow(pow(TINTA, vec3(2.2)) + c, vec3(1. / 2.2));
      c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, { a: t(), h: t(), z: t(), d1: t(), halo: { value: .16 }, dof: { value: 0 }, foco: { value: 8 }, velo: { value: 0 }, cerca: { value: .05 }, lejos: { value: 60 }, asp: { value: 1 }, tx: { value: Array.from({ length: ZONAS }, () => new T.Vector4()) }, pes: { value: new Array(ZONAS).fill(0) }, nz: { value: 0 }, luz: { value: new T.Vector3(1.2, .02, 170) }, esc: { value: new T.Vector2(1, 1) }, porta: { value: 1 }, fuera: { value: .3 } });
  if (cal.dof) fin.defines = { DOF: 1 };
  let rt, D = null, B = [], S = []; const hdr = { type: T.HalfFloatType, depthBuffer: false }, pase = (mm, a) => { m.material = mm; rend.setRenderTarget(a); rend.render(esc, cam); };
  const limpia = () => { rt?.depthTexture?.dispose(); [rt, D, ...B, ...S].forEach(q => q?.dispose()); B = []; S = []; };
  return {
    zonas: fin.uniforms,
    tam(w, h) { limpia(); rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: cal.msaa }); if (cal.dof) rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); if (cal.dof) D = new T.WebGLRenderTarget(w >> 1, h >> 1, hdr); let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); B.push(new T.WebGLRenderTarget(a, b, hdr)); if (i < 4) S.push(new T.WebGLRenderTarget(a, b, hdr)); } fin.uniforms.asp.value = w / h; },
    dibuja(escena, camara, e) {
      rend.setRenderTarget(rt); rend.render(escena, camara); const f = fin.uniforms;
      if (D && e.dof > .01) { baja.uniforms.a.value = rt.texture; baja.uniforms.p.value.set(1 / rt.width, 1 / rt.height); baja.uniforms.corte.value = 0; pase(baja, D); }
      B.forEach((q, i) => { const s = i ? B[i - 1] : rt; baja.uniforms.a.value = s.texture; baja.uniforms.p.value.set(1 / s.width, 1 / s.height); baja.uniforms.corte.value = i ? 0 : 1.05; pase(baja, q); });
      let up = B[4]; for (let i = 3; i >= 0; i--) { sube.uniforms.a.value = up.texture; sube.uniforms.b.value = B[i].texture; sube.uniforms.p.value.set(1 / up.width, 1 / up.height); pase(sube, S[i]); up = S[i]; }
      f.a.value = rt.texture; f.h.value = up.texture; f.z.value = rt.depthTexture || null; f.d1.value = D?.texture || null; f.dof.value = e.dof; f.foco.value = Math.hypot(e.cam.x - e.mira.x, e.cam.y - e.mira.y, e.cam.z - e.mira.z); f.velo.value = e.velo; pase(fin, null);
    },
    fuera() { limpia(); [baja, sube, fin].forEach(q => q.dispose()); tri.dispose(); },
  };
}
