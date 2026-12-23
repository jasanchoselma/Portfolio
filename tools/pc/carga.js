// Lectura de los modelos (.bin de tools/blender/kit.py) y de las texturas.
import { V, RUTA } from "./config.js";
const url = f => `${RUTA}${f}?v=${V}`;

export async function modelos(T, nombre) {
  const r = await fetch(url(nombre + ".bin")); if (!r.ok) throw Error(nombre + " " + r.status);
  const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), hl = b[0] | b[1] << 8 | b[2] << 16, out = {}; let o = 4 + hl;
  const u16 = (n, k) => { const a = new Uint16Array(n * k), s = n * k; for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < n; i++) { v = v + b[o + c * n + i] + (b[o + s + c * n + i] << 8) & 65535; a[i * k + c] = v; } o += 2 * s; return a; };
  for (const h of JSON.parse(new TextDecoder().decode(b.subarray(4, o)))) {
    const n = h.v, P = u16(n, 3), U = u16(n, 2), pos = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), m = h.i, I = new (n > 65535 ? Uint32Array : Uint16Array)(m), g = new T.BufferGeometry();
    for (let i = 0; i < n * 3; i++) pos[i] = P[i] / 65535 * h.s + h.o[i % 3];
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) N[i * 4 + c] = b[o++] << 24 >> 24;
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) C[i * 4 + c] = b[o++];
    for (let i = 0; i < n; i++) C[i * 4 + 3] = (b[o + i] >> 1) + (b[o + n + i] > 127 ? 128 : 0); o += 2 * n;
    for (let i = 0, v = 0; i < m; i++) { const z = b[o + i] | b[o + m + i] << 8 | b[o + 2 * m + i] << 16; v += z & 1 ? -(z + 1 >> 1) : z >> 1; I[i] = v; } o += 3 * m;
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 4, true)); g.setAttribute("uv", new T.BufferAttribute(U, 2, true)); g.setAttribute("c4", new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); out[h.n] = g;
    await new Promise(r => setTimeout(r));                                        // un respiro entre piezas: la página no se bloquea
  }
  return out;
}

export async function textura(T, nombre, anis = 4) {
  const b = await (await fetch(url(nombre + ".webp"))).blob(), im = await createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }), t = new T.Texture(im);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = anis; t.needsUpdate = true; return t;
}
