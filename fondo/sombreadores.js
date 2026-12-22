// Materiales. Todos comparten el bloque «E», que se escribe una sola vez por fotograma.
export const TEXTOS = 16;

const COMUN = `#version 300 es
precision highp float;
layout(std140) uniform E {
  mat4 VP;
  vec4 cam;       // posición de la cámara · intensidad
  vec4 luz;       // dirección de la luz principal · tope de brillo
  vec4 vista;     // ancho y alto en puntos · píxeles por punto · tope detrás de los textos
  vec4 estado;    // borde de los textos · desplazamiento de la cinta · radio del que da · radio del que recoge
  vec4 grafito, crema, cinta, acento, base;
  vec4 giro;      // ángulo del que da y del que recoge · destello del cabezal · textos a la vista
  vec4 rumbo;     // coseno y seno del giro de cada carrete
  vec4 marcas[4]; // radio al que empieza cada sección en el carrete que da y en el que recoge; el último número, dónde empiezan los bloques
  vec4 tx[${TEXTOS}];   // textos: centro y mitad del tamaño
  vec4 pes[${TEXTOS / 4}];  // y cuánto pesa cada uno, para que ninguno aparezca de golpe
};
const float R0 = 1.75, LLENO = 4.6, AREA = LLENO * LLENO - R0 * R0;
`;

const LUZ = `
float h1(float n){ n = fract(n * .1031); n *= n + 33.33; n *= n + n; return fract(n); }
float ruido(float x){ float i = floor(x), f = x - i; f *= f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
const vec3 L2 = vec3(.862, -.152, .483), L3 = vec3(-.33, -.77, .546);      // relleno frío por la derecha y rebote por abajo
const vec3 K1 = vec3(1., .95, .87), K2 = vec3(.62, .74, .9), K3 = vec3(.5, .46, .42);

// lo que se vería reflejado: un estudio a oscuras con una ventana de luz grande y otra estrecha
float ventana(vec3 r, vec3 d, vec2 t, float b){
  vec3 x = normalize(vec3(d.z, 0., -d.x)), y = cross(d, x); float k = dot(r, d); if (k <= 0.) return 0.;
  vec2 q = abs(vec2(dot(r, x), dot(r, y)) / k) - t; return smoothstep(b, -b, max(q.x, q.y));
}
vec3 estudio(vec3 r, float b){ return K1 * ventana(r, luz.xyz, vec2(.75, .2), b) * 1.5 + K2 * ventana(r, L2, vec2(.12, .9), b) * .55 + vec3(.05, .055, .065) * (.6 + .4 * r.y); }

float ggx(vec3 n, vec3 v, vec3 l, float a){
  vec3 h = normalize(l + v); float nl = max(dot(n, l), 0.), nh = max(dot(n, h), 0.), nv = max(dot(n, v), .05), d = nh * nh * (a * a - 1.) + 1.;
  return nl * a * a / (3.14 * d * d) / (4. * mix(max(nl, .05), 1., .5) * mix(nv, 1., .5) + .01);
}
// plástico o pintura
vec3 mate(vec3 n, vec3 v, vec3 col, float a){
  vec3 d = K1 * max(dot(n, luz.xyz), 0.) * 1.15 + K2 * max(dot(n, L2), 0.) * .3 + K3 * max(dot(n, L3), 0.) * .16 + .035;
  float f = .04 + .5 * pow(1. - max(dot(n, v), 0.), 5.);
  return col * d + (K1 * ggx(n, v, luz.xyz, a) + K2 * ggx(n, v, L2, a) * .5) * .16 + estudio(reflect(-v, n), .35) * f;
}
// metal torneado: el brillo se abre en abanico siguiendo las rayas del torno, y no gira con la pieza. ancho = 1 para la cinta enrollada, más mate
float seno2(vec3 t, vec3 l, vec3 v){ float k = dot(t, normalize(l + v)); return max(0., 1. - k * k); }
vec3 torneado(vec3 n, vec3 t, vec3 v, vec3 col, float ancho){
  float x = seno2(t, luz.xyz, v), y = seno2(t, L2, v), x2 = x * x, x4 = x2 * x2, x8 = x4 * x4, y2 = y * y, y4 = y2 * y2, y8 = y4 * y4;
  vec2 k = mix(vec2(x8 * x8 * x8 * x8 * x2, x4 * x), vec2(x8 * x4, x2), ancho); float h = mix(y8 * y8 * y8, y8 * y2, ancho);
  vec3 s = K1 * (k.x * 2.4 + k.y * .3) * smoothstep(-.1, .5, dot(n, luz.xyz)) + K2 * h * smoothstep(-.1, .5, dot(n, L2)) * .3;
  return col * (s + .036);
}

// salida común: enciende la escena, la apaga detrás de los textos y reparte el degradado para que no haga bandas
out vec4 sale;
void salida(vec3 c, float a){
  vec2 p = vec2(gl_FragCoord.x, 0.) / vista.z; p.y = vista.y - gl_FragCoord.y / vista.z; float z = 0.;
  for (int i = 0; i < int(giro.w); i++){ vec2 q = max(abs(p - tx[i].xy) - tx[i].zw, 0.); z = max(z, (1. - smoothstep(0., estado.x, length(q))) * pes[i >> 2][i & 3]); }
  float l = dot(c, vec3(.2126, .7152, .0722)), t = mix(luz.w, vista.w, z);
  c = base.rgb + c * cam.w * t / (t + l * cam.w);
  vec3 r1 = sqrt(c), r2 = sqrt(r1), r3 = sqrt(r2); c = .662002687 * r1 + .68412206 * r2 - .323583601 * r3 - .022541147 * c;             // luz lineal a sRGB, sin potencias
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  sale = vec4(c * a, a);
}
`;

// chapa del carrete vista de frente: negativo dentro del metal
const CHAPA = `
float chapa(vec2 p){
  float r = length(p); p.y = abs(p.y); p -= 2. * max(dot(p, vec2(-.8660254, .5)), 0.) * vec2(-.8660254, .5);                         // los tres huecos son el mismo, doblando el plano
  vec2 q = vec2(abs(p.y) * .7712 - p.x * .6366, abs(r - 3.27) - 1.12) + .3; float v = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .3;
  return max(r - 5., -v);
}
vec2 gira(vec2 p, vec2 g){ return vec2(g.x * p.x + g.y * p.y, g.x * p.y - g.y * p.x); }                            // g = coseno y seno del giro del carrete
`;

const INST = `
layout(location = 0) in vec3 pos; layout(location = 1) in vec3 nor; layout(location = 2) in float mat;
layout(location = 3) in vec3 iPos; layout(location = 4) in vec4 iDat;   // sitio · tumbado (1) o de pie (0), ángulo, radio de cinta, cuál es
vec3 pie(vec3 q){ return iDat.x > .5 ? vec3(q.x, q.z, -q.y) : q; }
`;

const CHAPA_FS = (borde) => [`${COMUN}
layout(location = 0) in vec3 pos; layout(location = 3) in vec3 iPos; layout(location = 4) in vec4 iDat;
out vec2 p; out vec3 w; flat out vec4 d; flat out vec2 g0;
vec3 pie(vec3 q){ return iDat.x > .5 ? vec3(q.x, q.z, -q.y) : q; }
void main(){ p = pos.xy * 5.06; d = iDat; g0 = vec2(cos(d.y), sin(d.y)); w = iPos + pie(vec3(p, iDat.w > 0. ? iDat.w + .06 : iDat.w - .06)); gl_Position = VP * vec4(w, 1.); }`,
  `${COMUN}${LUZ}${CHAPA}
in vec2 p; in vec3 w; flat in vec4 d; flat in vec2 g0;
vec3 pie(vec3 q){ return d.x > .5 ? vec3(q.x, q.z, -q.y) : q; }
void main(){
  vec3 v = normalize(cam.xyz - w), vl = d.x > .5 ? vec3(v.x, -v.z, v.y) : v; if (vl.z < .02) discard;
  float e = chapa(gira(p, g0)), px = max(length(vec2(dFdx(e), dFdy(e))), 1e-4), a = clamp(.5 - e / px, 0., 1.), pared = 0.;
  vec2 lado = vl.xy / vl.z * .13; if (e > length(lado) + px) discard;
  if (${borde ? "a >= 1." : "a < 1."}) discard;
  if (a < 1.) pared = clamp(.5 - chapa(gira(p - lado, g0)) / px, 0., 1.) * (1. - a);                   // el grueso del metal, que asoma por los huecos
  if (a + pared < .01) discard;
  float r = length(p), b = d.w < 0. ? 0. : smoothstep(-.1, -.01, e); vec3 tg = pie(vec3(-p.y, p.x, 0.) / max(r, .01)), N = pie(vec3(0., 0., 1.)), brillo = vec3(0.), canto = grafito.rgb * .12;
  if (b > 0.){                                                                                         // el canto redondeado: solo aquí hace falta saber hacia dónde mira
    vec2 g = vec2(chapa(gira(p + vec2(.02, 0.), g0)), chapa(gira(p + vec2(0., .02), g0))) - e; g /= max(length(g), 1e-4);
    N = normalize(mix(N, pie(vec3(g, .55)), b)); brillo = b * estudio(reflect(-v, N), .2) * .5; canto = grafito.rgb * (.1 + .5 * max(dot(pie(vec3(g, .1)), luz.xyz), 0.));
  }
  float raya = .88 + .24 * mix(.5, ruido(r * 9.), clamp(.055 / px, 0., 1.));
  salida(mix(canto, torneado(N, tg, v, grafito.rgb * raya, 0.) + brillo, a / max(a + pared, 1e-4)), a + pared);
}`];

export const PROGRAMAS = {
  // tablero que hay detrás de los carretes: solo recoge su sombra y un charco de luz
  tablero: [`${COMUN}
layout(location = 0) in vec3 pos; out vec3 w;
void main(){ w = pos * vec3(60., 60., 1.) + vec3(0., -8., -1.7); gl_Position = VP * vec4(w, 1.); }`,
  `${COMUN}${LUZ}${CHAPA}
in vec3 w;
void main(){
  vec3 v = normalize(cam.xyz - w), n = vec3(0., 0., 1.); vec2 o = luz.xy / luz.z * 1.6; float s = 1.;
  for (int i = 0; i < 2; i++){
    vec2 p = w.xy + o - vec2(i == 0 ? -6.6 : 6.6, 3.2); float r = i == 0 ? estado.z : estado.w;
    if (dot(p, p) < 31.) s *= 1. - .8 * max(smoothstep(.5, -.6, chapa(gira(p, i == 0 ? rumbo.xy : rumbo.zw))), smoothstep(r + .7, r - .7, length(p)));
  }
  float e = length(max(vec2(abs(w.x) - 11.2, abs(w.y + .6) - 6.7), 0.)) - 1.2;     // la placa de la máquina, con las esquinas redondas
  float dentro = smoothstep(.03, -.03, e), canto = smoothstep(.14, .0, abs(e + .05));
  float mancha = exp(-dot(w.xy - luz.xy * 11., w.xy - luz.xy * 11.) / 130.);
  vec3 c = grafito.rgb * (.03 + .4 * mancha) * s * mix(.1, .36, dentro) + K1 * canto * .02 * mancha; float f = smoothstep(-12.5, -7., w.y) * smoothstep(30., 12., length(w.xy)); if (f <= 0.) discard;
  salida(c * f, 1.);
}`],

  // chapa: un disco; la forma, el bisel y el grueso del metal se calculan en cada píxel. Va en dos pasadas: primero lo macizo, que tapa lo de detrás
  // y ahorra dibujarlo, y al final solo los bordes, suavizados
  chapa: CHAPA_FS(false),
  bordes: CHAPA_FS(true),

  // cinta enrollada
  paquete: [`${COMUN}${INST}
out vec3 q, w, n; flat out vec4 d; flat out vec2 g0;
void main(){ d = iDat; g0 = vec2(cos(d.y), sin(d.y)); q = vec3(pos.xy * (pos.z > .5 && length(pos.xy) < .9 ? 1.5 : iDat.z), (pos.z - .5) * 1.04); n = pie(nor); w = iPos + pie(q); gl_Position = VP * vec4(w, 1.); }`,
  `${COMUN}${LUZ}${CHAPA}
in vec3 q, w, n; flat in vec4 d; flat in vec2 g0;
vec3 pie(vec3 k){ return d.x > .5 ? vec3(k.x, k.z, -k.y) : k; }
void main(){
  vec3 v = normalize(cam.xyz - w), N = normalize(n); float r = length(q.xy); vec3 tg = pie(vec3(-q.y, q.x, 0.) / max(r, .01)), c;
  if (abs(dot(N, pie(vec3(0., 0., 1.)))) > .5){                                                 // de frente: vueltas de cinta y una marca clara donde empieza cada sección
    float px = max(length(vec2(dFdx(r), dFdy(r))), 1e-4), f = clamp(.4 / (px * 14.), 0., 1.), m = 0.;
    float x = .85 + .3 * mix(.5, ruido(r * 14. + d.w * 3.), f);
    if (d.w < 2.){ int i = int(d.w) * 2; vec4 x1 = abs(r - marcas[i]); vec3 x2 = abs(r - marcas[i + 1].xyz); x1.xy = min(x1.xy, x1.zw); m = clamp((.02 - min(min(x1.x, x1.y), min(x2.x, min(x2.y, x2.z)))) / px + .5, 0., 1.); }
    vec3 L = d.x > .5 ? vec3(luz.x, -luz.z, luz.y) : luz.xyz; vec2 s = q.xy + L.xy / max(L.z, .25) * .2;
    float som = 1. - .72 * smoothstep(.14, -.16, chapa(gira(s, g0))), hondo = 1. - .5 * smoothstep(-.02, -.3, r - d.z) * smoothstep(R0 + .5, R0, r);
    c = torneado(N, tg, v, cinta.rgb * x, 1.) + cinta.rgb * .1;
    c = mix(c, crema.rgb * (.04 + .22 * max(dot(N, luz.xyz), 0.)), m * .5) * som * hondo;
  } else {
    float b = abs(q.z) / .52, z = ruido(q.z * 9. + d.w * 5.);                                   // de canto: la cinta de fuera, tensa y brillante
    c = cinta.rgb * (.25 + .8 * max(dot(N, luz.xyz), 0.)) * (.8 + .3 * z) + estudio(reflect(-v, N), .12) * (.13 + .5 * pow(1. - max(dot(N, v), 0.), 4.)); c *= 1. - .75 * smoothstep(.45, 1., b);
  }
  salida(c, 1.);
}`],

  // piezas torneadas y cajas: núcleo, rodillos, cabezal
  pieza: [`${COMUN}${INST}
out vec3 q, w, n; flat out float m; flat out vec4 d;
void main(){ float a = iDat.y, c = cos(a), s = sin(a); mat3 g = mat3(c, s, 0., -s, c, 0., 0., 0., 1.); m = mat; d = iDat; q = pos; w = iPos + pie(g * pos); n = pie(g * nor); gl_Position = VP * vec4(w, 1.); }`,
  `${COMUN}${LUZ}
in vec3 q, w, n; flat in float m; flat in vec4 d;
void main(){
  vec3 v = normalize(cam.xyz - w), N = normalize(n), c; float r = length(q.xy);
  if (m > 1.5) c = acento.rgb * (.2 + 1.6 * giro.z);
  else if (m > .5){ c = mate(N, v, crema.rgb * .78, .42);
    if (d.w > 8.5 && N.z > .5 && r > .55){ float a = atan(q.y, q.x); a = mod(a + 1.0472, 2.0944) - 1.0472; vec2 k = abs(vec2(a * r, r - 1.2)) - vec2(.1, .26); c *= mix(.12, 1., smoothstep(-.01, .03, max(k.x, k.y))); } }      // tres ranuras del núcleo
  else c = mate(N, v, grafito.rgb * .42, .3) + estudio(reflect(-v, N), .22) * .1;
  if (d.w < 8.5) c += acento.rgb * giro.z * .3 * exp(-dot(w - vec3(0., -3.25, .3), w - vec3(0., -3.25, .3)) * 3.);
  salida(c, 1.);
}`],

  // lata de archivo: aluminio torneado con su etiqueta
  lata: [`${COMUN}${INST}
out vec3 q, w, n; flat out vec4 d;
void main(){ float a = iDat.y, c = cos(a), s = sin(a); mat3 g = mat3(c, s, 0., -s, c, 0., 0., 0., 1.); d = iDat; q = pos; w = iPos + pie(g * pos); n = pie(g * nor); gl_Position = VP * vec4(w, 1.); }`,
  `${COMUN}${LUZ}
in vec3 q, w, n; flat in vec4 d;
void main(){
  vec3 v = normalize(cam.xyz - w), N = normalize(n), tg = normalize(vec3(w.z, 0., -w.x) + vec3(1e-4, 0., 0.)); float r = length(q.xy), lado = 1. - smoothstep(.5, .8, abs(N.y));
  float raya = .86 + .2 * ruido(mix(r, q.z, lado) * 17.), borde = 1. - max(dot(N, v), 0.); vec2 R = normalize(reflect(-v, N).xz);
  vec3 c = vec3(.0016, .0018, .0021) * (1. + 5. * borde * borde * borde) + grafito.rgb * raya * .012 * lado; if (lado < 1.) c += torneado(N, tg, v, grafito.rgb * raya, 0.) * (1. - lado);
  if (lado > 0.) c += grafito.rgb * raya * lado * (K2 * smoothstep(.9, 1., dot(R, vec2(.872, .489))) * .75 + K1 * smoothstep(.94, 1., dot(R, normalize(luz.xz + vec2(-.35, 0.)))) * .7 + .06 * max(dot(N, luz.xyz), 0.));     // dos ventanas reflejadas de arriba abajo
  if (lado > 0. && q.y < 0. && abs(q.x) < 1.6){
    vec2 k = abs(vec2(q.x, q.z + .3)) - vec2(1.25, .24); float e = length(max(k, 0.)) - .05, px = max(fwidth(e), 1e-4), et = clamp(.5 - e / px, 0., 1.) * lado;
    float ren = step(abs(fract((q.z + .3) * 6.) - .5), .2) * step(abs(q.z + .3), .16) * step(-1.1, q.x) * step(q.x, -.1 + .9 * h1(floor(q.z * 6.) + d.w));
    c = mix(c, crema.rgb * (.05 + .6 * max(dot(N, luz.xyz), 0.) + .28 * max(dot(N, L2), 0.)) * (1. - .55 * ren * clamp(.03 / px, 0., 1.)), et);
  }
  salida(c, 1.);
}`],

  // cinta tensa: seis pistas, con tantos bloques de datos por vuelta como prácticas tiene cada bloque del curso
  cinta: [`${COMUN}
layout(location = 0) in vec4 a; layout(location = 1) in float s; out vec3 w, n; out vec2 u;
void main(){                                                                                    // dos tiras: la cara, y el canto para que de perfil no se quede en un hilo
  float k = gl_VertexID % 2 == 0 ? -1. : 1.; bool canto = gl_InstanceID == 1;
  w = canto ? vec3(a.xy + a.zw * k * .035, .52) : vec3(a.xy, k * .52); n = canto ? vec3(0., 0., 1.) : vec3(a.zw, 0.); u = vec2(s, canto ? 9. : k); gl_Position = VP * vec4(w, 1.);
}`,
  `${COMUN}${LUZ}
in vec3 w, n; in vec2 u;
const float N[6] = float[6](6., 13., 16., 10., 9., 11.);
void main(){
  vec3 v = normalize(cam.xyz - w), k = normalize(n); if (u.y > 5.){ salida(cinta.rgb * (.5 + .7 * luz.z), 1.); return; }
  if (dot(k, v) < 0.) k = -k;
  float s = u.x - estado.y, px = max(length(vec2(dFdx(u.x), dFdy(u.x))), 1e-4), py = max(length(vec2(dFdx(u.y), dFdy(u.y))), 1e-4);
  float y = (u.y * .92 + 1.) * 3., pista = clamp(floor(y), 0., 5.), f = abs(fract(y) - .5), n6 = N[int(pista)], paso = 9. / n6, i = floor(s / paso), x = s - i * paso, an = paso * (.35 + .5 * h1(i + pista * 17.));
  float dato = clamp((an * .5 - abs(x - paso * .5)) / px + .5, 0., 1.) * clamp((.37 - f) / (py * 3.) + .5, 0., 1.) * step(abs(u.y), .985), vis = clamp(.5 / (px * 2.2), 0., 1.);
  vec3 r = reflect(-v, k), c = cinta.rgb * (.3 + .9 * max(dot(k, luz.xyz), 0.) + .3 * max(dot(k, L2), 0.)) + estudio(r, .16) * (.1 + .6 * pow(1. - max(dot(k, v), 0.), 4.));
  c = mix(c, crema.rgb * (.03 + .32 * max(dot(k, luz.xyz), 0.) + .1 * max(dot(k, L2), 0.)), dato * mix(.18, .6, h1(i * 3. + pista)) * vis);
  float b = (s - marcas[3].w) / .94, j = floor(b);                                             // doce comprobaciones: se encienden al pasar por el cabezal; dos se quedan sin luz
  if (j >= 0. && j < 12.){
    vec2 q = abs(vec2(fract(b) - .5, u.y * .5)) - vec2(.4, .36); float e = max(q.x * .94, q.y * 1.04), pe = max(length(vec2(dFdx(e), dFdy(e))), 1e-4), cerca = smoothstep(-10., -6., u.x), lleno = clamp(.5 - e / pe, 0., 1.) * cerca, filo = clamp((.022 - abs(e + .022)) / pe + .5, 0., 1.);
    bool mal = j == 7. || j == 2.; float leido = smoothstep(-.05, .25, u.x);
    vec3 z = cinta.rgb * .22; z = mix(z, acento.rgb * .24, mal ? 0. : leido * .9); z = mix(z, mix(crema.rgb * .22, acento.rgb * .6, mal ? 0. : leido), filo); c = mix(c * mix(1., .55, cerca), z, lleno);
  }
  c += acento.rgb * giro.z * exp(-u.x * u.x * 5.) * .6;
  salida(c * (1. - .55 * smoothstep(.93, 1., abs(u.y))), 1.);
}`],
};
