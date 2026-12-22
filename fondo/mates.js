// Lo justo de matrices para una cámara. Nada de aquí crea objetos: todo escribe en el destino que se le da.
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** Proyección × vista. `sx` y `sy` desplazan la imagen sin deformar la perspectiva, como la lente descentrable de una cámara. */
export function camara(o, ex, ey, ez, tx, ty, tz, giro, fov, asp, sx, sy) {
  let fx = ex - tx, fy = ey - ty, fz = ez - tz, l = 1 / Math.hypot(fx, fy, fz); fx *= l; fy *= l; fz *= l;
  const ux0 = Math.sin(giro), uy0 = Math.cos(giro);                                     // arriba, inclinado
  let rx = uy0 * fz, ry = -ux0 * fz, rz = ux0 * fy - uy0 * fx; l = 1 / Math.hypot(rx, ry, rz); rx *= l; ry *= l; rz *= l;
  const ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx;
  const h = 1 / Math.tan(fov / 2), w = h / asp, n = .3, f = 90, a = (f + n) / (n - f), b = 2 * f * n / (n - f);
  const dr = -(rx * ex + ry * ey + rz * ez), du = -(ux * ex + uy * ey + uz * ez), df = -(fx * ex + fy * ey + fz * ez);
  o[0] = w * rx - sx * fx; o[4] = w * ry - sx * fy; o[8] = w * rz - sx * fz; o[12] = w * dr - sx * df;
  o[1] = h * ux - sy * fx; o[5] = h * uy - sy * fy; o[9] = h * uz - sy * fz; o[13] = h * du - sy * df;
  o[2] = a * fx; o[6] = a * fy; o[10] = a * fz; o[14] = a * df + b;
  o[3] = -fx; o[7] = -fy; o[11] = -fz; o[15] = -df;
}

/** «#rrggbb» a luz lineal, en `o` desde la posición `i`. */
export function color(o, i, hex) {
  const n = parseInt(hex.slice(1), 16);
  for (let k = 0; k < 3; k++) { const c = (n >> (16 - k * 8) & 255) / 255; o[i + k] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
}
