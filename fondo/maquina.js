// La máquina de cinta: medidas, recorrido de la cinta y dónde se pone la cámara en cada sección.
import { lerp, clamp, suave } from "./mates.js";

export const R = 5, R0 = 1.75, LLENO = 4.6, ANCHO = .52;                                // carrete, núcleo, cinta con el carrete lleno y mitad del ancho de la cinta
export const S = [-6.6, 3.2], T = [6.6, 3.2];                                           // carrete que da y carrete que recoge
export const RODILLOS = [[-10.35, -5.3, .8], [-6.2, -4, .8], [6.2, -4, .8], [10.35, -5.3, .8]];
export const CABEZAL = [0, -3.2];                                                       // donde el cabezal toca la cinta
export const PILA = [0, -27.5, 0], PISO = 1.5, LATAS = 6;                                 // el archivo, bajo la máquina: seis latas y un carrete encima, una pieza por servidor
const AREA = LLENO * LLENO - R0 * R0;

/** Radio de cinta en un carrete con la fracción `q` enrollada: la superficie de cinta se conserva. */
export const radio = (q) => Math.sqrt(R0 * R0 + AREA * q);
/** Cinta que pasa de un carrete a otro en toda la página para que den `v` vueltas, y ángulo de un carrete con radio `r`. */
export const largo = (v) => Math.PI * v * AREA / (LLENO - R0);
export const angulo = (L, r) => 2 * L / AREA * r;

// ------------------------------------------------------------------ recorrido de la cinta
const ARCO = 16, C = [[S[0], S[1], 1], ...RODILLOS.map(([x, y, r], i) => [x, y, i === 1 || i === 2 ? -r : r]), [T[0], T[1], 1]];
export const PUNTOS = 2 + RODILLOS.length * (ARCO + 1);
const ang = new Float32Array(C.length - 1);

/** Escribe en `o` la cinta tensa entre los carretes: x, y, nx, ny y distancia al cabezal por cada punto. */
export function cinta(o, rs, rt) {
  C[0][2] = rs; C[C.length - 1][2] = rt;
  for (let i = 0; i < C.length - 1; i++) {                                              // rectas tangentes: el radio con signo dice por qué lado pasa
    const a = C[i], b = C[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; ang[i] = Math.atan2(dy, dx) + Math.asin((a[2] - b[2]) / Math.hypot(dx, dy));
  }
  let k = 0, s = 0, px = 0, py = 0, cero = 0;
  const pon = (c, a) => {
    const nx = -Math.sin(a), ny = Math.cos(a), x = c[0] - c[2] * nx, y = c[1] - c[2] * ny; if (k) s += Math.hypot(x - px, y - py);
    if (c === C[2]) cero = s + (CABEZAL[0] - x);                                        // la última vez es a la salida del segundo rodillo
    o[k++] = px = x; o[k++] = py = y; o[k++] = nx; o[k++] = ny; o[k++] = s;
  };
  pon(C[0], ang[0]);
  for (let i = 1; i < C.length - 1; i++) { let d = ang[i] - ang[i - 1]; d = Math.atan2(Math.sin(d), Math.cos(d)); for (let j = 0; j <= ARCO; j++) pon(C[i], ang[i - 1] + d * j / ARCO); }
  pon(C[C.length - 1], ang[ang.length - 1]);
  for (let i = 4; i < k; i += 5) o[i] -= cero;
}

// ------------------------------------------------------------------ una vista por sección
// ojo, punto al que mira, inclinación, campo de visión, desplazamiento de la imagen y ángulo de la luz
const v = (...a) => Float32Array.from(a);
export const VISTAS = [
  v(-9.4, 4.6, 17.5, -6.6, 2.7, 0, 0, 34, .46, -.12, 2.3),                             // inicio: el carrete lleno
  v(-16.6, -4.6, 5.2, -10.6, -1.3, 0, -.5, 40, .1, .12, 2.75),                         // proyectos: la cinta de cerca, con sus seis pistas
  v(-2.7, -6.8, 14.2, 0, -3.4, 0, .03, 38, .02, .19, 1.9),                                // despliegue: los cuatro rodillos
  v(-3.6, 3.2, 8.2, .6, -3.3, 0, -.1, 40, .1, .34, 1.35),                              // auditoría: el cabezal lee los doce bloques
  v(-6.5, -15.5, 16, 0, -23.3, 0, .07, 40, .5, -.02, 2.2),                                // stack: el archivo, siete piezas apiladas
  v(3.4, 4.8, 15.5, 6.6, 2.4, 0, .05, 40, .3, -.02, .95),                               // trayectoria: el carrete que recoge, con una marca por sección
  v(-1.2, 1.4, 21, 0, 2.2, 0, 0, 40, 0, .2, 1.5),                                      // contacto: la máquina entera, con la cinta ya pasada
];
export const VISTAS_MOVIL = [
  v(-9.4, 5, 24, -6.6, 2.7, 0, 0, 40, .5, .3, 2.3),
  v(-16.6, -4.6, 6.4, -10.6, -1.3, 0, -.5, 46, .1, .3, 2.75),
  v(-7.5, -7.6, 15, -6.4, -3.8, 0, .03, 44, .1, .3, 1.9),
  v(-2.6, 3.4, 9.6, .4, -3.3, 0, -.1, 46, .1, .4, 1.35),
  v(-5, -15.5, 25, 0, -25.1, 0, .06, 44, 0, .1, 2.2),
  v(4, 4.8, 23, 6.6, 2.4, 0, .05, 42, .2, .3, .95),
  v(3, 2, 24, 6.6, 2.2, 0, 0, 42, .3, .3, 1.5),
];

const APARTA = [3, 4, 3, 12, 13, 4];
/** Mezcla dos vistas. A mitad de camino la cámara se aparta, para que el viaje sea un arco y no una línea: mucho al bajar al archivo y al volver. */
export function vista(o, V, p) {
  const n = V.length - 1, i = Math.min(n - 1, Math.floor(p)), t = clamp(p - i), a = V[i], b = V[i + 1];
  for (let k = 0; k < 11; k++) o[k] = lerp(a[k], b[k], t);
  o[2] += Math.sin(t * Math.PI) * APARTA[i];
}

/** De posición de scroll a posición en la escena: cada sección tiene su estado y el cambio ocurre mientras entra la siguiente. */
export function tramo(y, ys, vh) {
  let i = ys.length - 1; while (i > 0 && y < ys[i]) i--;
  if (i === ys.length - 1) return i;
  const a = ys[i], b = ys[i + 1], c = Math.max(a, b - vh * .95), d = b - vh * .05, DER = .1;     // dentro de la sección solo hay una deriva pequeña
  return i + (y < c ? DER * (y - a) / Math.max(1, c - a) : lerp(DER, 1, suave(clamp((y - c) / Math.max(1, d - c)))));
}
