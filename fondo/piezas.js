// Geometría. Se calcula una vez al empezar; por punto: posición, normal y material (0 grafito, 1 crema, 2 luz).
const nuevo = () => ({ v: [], i: [] });
const cierra = (g) => ({ v: new Float32Array(g.v), i: new Uint16Array(g.i) });

/** Pieza de torno alrededor del eje z. `perfil` son tramos [radio, z, radio, z, material]; cada uno con su canto vivo. */
function torno(g, perfil, seg) {
  for (const [ra, za, rb, zb, m] of perfil) {
    const b = g.v.length / 7, l = Math.hypot(rb - ra, zb - za), nr = (za - zb) / l, nz = (rb - ra) / l;
    for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); g.v.push(ra * c, ra * s, za, nr * c, nr * s, nz, m, rb * c, rb * s, zb, nr * c, nr * s, nz, m); }
    for (let k = 0; k < seg; k++) { const j = b + k * 2; g.i.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
  }
}
/** Caja con los cantos achaflanados. */
function caja(g, w, h, p, x, y, z, m, c = .06) {
  const X = w / 2, Y = h / 2, Z = p / 2, cara = (P, n) => { const b = g.v.length / 7; for (const q of P) g.v.push(q[0] + x, q[1] + y, q[2] + z, ...n, m); for (let k = 2; k < P.length; k++) g.i.push(b, b + k - 1, b + k); }, D = Math.SQRT1_2;
  for (const s of [-1, 1]) {
    cara([[s * X, -Y + c, -Z + c], [s * X, Y - c, -Z + c], [s * X, Y - c, Z - c], [s * X, -Y + c, Z - c]], [s, 0, 0]);
    cara([[-X + c, s * Y, -Z + c], [X - c, s * Y, -Z + c], [X - c, s * Y, Z - c], [-X + c, s * Y, Z - c]], [0, s, 0]);
    cara([[-X + c, -Y + c, s * Z], [X - c, -Y + c, s * Z], [X - c, Y - c, s * Z], [-X + c, Y - c, s * Z]], [0, 0, s]);
    for (const t of [-1, 1]) {
      cara([[s * X, t * (Y - c), -Z + c], [s * (X - c), t * Y, -Z + c], [s * (X - c), t * Y, Z - c], [s * X, t * (Y - c), Z - c]], [s * D, t * D, 0]);
      cara([[-X + c, s * Y, t * (Z - c)], [-X + c, s * (Y - c), t * Z], [X - c, s * (Y - c), t * Z], [X - c, s * Y, t * (Z - c)]], [0, s * D, t * D]);
      cara([[s * X, -Y + c, t * (Z - c)], [s * (X - c), -Y + c, t * Z], [s * (X - c), Y - c, t * Z], [s * X, Y - c, t * (Z - c)]], [s * D, 0, t * D]);
    }
  }
}

export function piezas() {
  const nucleo = nuevo(), rodillo = nuevo(), cabezal = nuevo(), paquete = nuevo(), lata = nuevo();
  torno(nucleo, [[1.72, -.8, 1.72, .84, 1], [1.72, .84, 1.64, .92, 1], [1.64, .92, .66, .92, 1], [.66, .92, .6, .8, 1], [.6, .8, .36, .8, 0], [.36, .8, .36, 1.12, 0], [.36, 1.12, .3, 1.18, 0], [.3, 1.18, .0001, 1.18, 0]], 72);
  for (const z of [-.62, .62]) torno(nucleo, [[5, z - .06, 5.03, z - .03, 0], [5.03, z - .03, 5.03, z + .03, 0], [5.03, z + .03, 5, z + .06, 0]], 96);                    // canto de las dos chapas
  torno(lata, [[4.55, -.72, 4.6, -.66, 0], [4.6, -.66, 4.6, .16, 0], [4.6, .16, 4.7, .18, 0], [4.7, .18, 4.72, .62, 0], [4.72, .62, 4.62, .72, 0], [4.62, .72, 4.3, .72, 0], [4.3, .72, 4.2, .64, 0], [4.2, .64, .9, .64, 0], [.9, .64, .8, .7, 0], [.8, .7, .0001, .7, 0]], 96);
  torno(rodillo, [[.98, -.86, .98, -.66, 0], [.98, -.66, .8, -.62, 0], [.8, -.62, .8, .62, 0], [.8, .62, .98, .66, 0], [.98, .66, .98, .82, 0], [.98, .82, .92, .88, 0], [.92, .88, .7, .88, 1], [.7, .88, .66, .8, 1], [.66, .8, .3, .8, 0], [.3, .8, .26, .98, 0], [.26, .98, .0001, .98, 0]], 48);
  caja(cabezal, 1.9, .86, 1.9, 0, .74, -.02, 0, .1); caja(cabezal, 1.96, .1, 1.96, 0, .98, -.02, 1, .03); caja(cabezal, .5, .26, 1.5, 0, .2, -.02, 0, .04); caja(cabezal, .07, .05, 1.36, 0, .06, 0, 2, .01);
  for (const s of [-1, 1]) caja(cabezal, .16, 1.5, .16, s * .62, .3, -1.02, 0, .03);
  const disco = nuevo(); for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; disco.v.push(Math.cos(a), Math.sin(a), 0, 0, 0, 1, 0); if (k > 1) disco.i.push(0, k - 1, k); }
  // cinta enrollada: el lateral y la cara de delante, con radio 1; el sombreador la escala
  const S = 128;
  for (let k = 0; k <= S; k++) { const a = k / S * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); paquete.v.push(c, s, 0, c, s, 0, 0, c, s, 1, c, s, 0, 0, c, s, 1, 0, 0, 1, 0, c * .5, s * .5, 1, 0, 0, 1, 0); }
  for (let k = 0; k < S; k++) { const j = k * 4; paquete.i.push(j, j + 4, j + 1, j + 1, j + 4, j + 5, j + 2, j + 6, j + 3, j + 3, j + 6, j + 7); }
  return { nucleo: cierra(nucleo), rodillo: cierra(rodillo), cabezal: cierra(cabezal), paquete: cierra(paquete), lata: cierra(lata), disco: cierra(disco), plano: { v: new Float32Array([-1, -1, 0, 0, 0, 1, 0, 1, -1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, -1, 1, 0, 0, 0, 1, 0]), i: new Uint16Array([0, 1, 2, 0, 2, 3]) } };
}
