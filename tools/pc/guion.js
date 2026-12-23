// El director: una sola línea de tiempo de GSAP, de 0 a 100, con un módulo por fase. No sabe nada de three.js:
// mueve números de un «estado» y la escena los dibuja. Así el scroll se puede parar, invertir o arrastrar y siempre sale el mismo fotograma.
import { CAMARA } from "./config.js";

export const estado = () => ({
  t: 0,
  cam: { x: 0, y: 0, z: 0 }, mira: { x: 0, y: 0, z: 0 }, fov: 30,
  luz: { cielo: 0, clave: 0, entorno: .5, giro: -1.1, borde: .4, fondo: .6, foco: 0, boton: 0, vf: 0, vt: 0, comp: 0, gpu: 0 },
  foco: { x: 0, y: 3, z: .5 },
  marco: { x: 0, y: 0 }, rpm: 0, cristal: 1, suelo: 1, dof: 0, velo: .45,
  gpu: { x: 0, z: 0, y: 0, rx: 0, ry: 0, abre: 0, cable: 0, datos: 0 },
  bloque: 0, calor: 0, ssd: 0, agua: 0, aire: 0, corriente: 0, polvo: 0,
  datos: { ram: 0, gpu: 0, ssd: 0, chip: 0 },
});

/** Curva suave por una lista de puntos [x, …valores], con velocidad continua y sin pasarse de largo. ini = velocidad al empezar (0 = parada). */
export function curva(N, ini = 0) {
  const n = N.length, V = N.map(k => k.slice(1)), D = V.map((k, i) => k.map((v, j) => {
    if (!i) return ini * (V[1][j] - v) / (N[1][0] - N[0][0]); if (i === n - 1) return 0;
    const h0 = N[i][0] - N[i - 1][0], h1 = N[i + 1][0] - N[i][0], d0 = (v - V[i - 1][j]) / h0, d1 = (V[i + 1][j] - v) / h1;
    return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  }));
  return x => {
    let i = 0; while (i < n - 2 && x > N[i + 1][0]) i++;
    const h = N[i + 1][0] - N[i][0], s = Math.min(1, Math.max(0, (x - N[i][0]) / h)), s2 = s * s, s3 = s2 * s;
    return V[i].map((v, j) => (2 * s3 - 3 * s2 + 1) * v + (s3 - 2 * s2 + s) * h * D[i][j] + (3 * s2 - 2 * s3) * V[i + 1][j] + (s3 - s2) * h * D[i + 1][j]);
  };
}
/** Trayectoria de la cámara: arranca y termina parada, y no atraviesa piezas. */
export function camara(K = CAMARA) {
  const f = curva(K.map(([t, p, m, a]) => [t, ...p, ...m, a]));
  return (t, e) => { const r = f(t); e.cam.x = r[0]; e.cam.y = r[1]; e.cam.z = r[2]; e.mira.x = r[3]; e.mira.y = r[4]; e.mira.z = r[5]; e.fov = r[6]; };
}

const FASES = {
  // 1 · la torre aparece por sus reflejos, se enciende el botón, arrancan los ventiladores y sube la luz
  despertar: (g, e) => g.timeline()
    .to(e, { velo: 0, duration: 3, ease: "sine.out" }, 0)
    .to(e.luz, { entorno: 1.6, duration: 4 }, 0).to(e.luz, { borde: 1, duration: 3.4 }, .4).to(e.luz, { fondo: 1, duration: 6 }, 1).to(e.luz, { borde: .12, duration: 5 }, 7).to(e.luz, { giro: .35, duration: 11, ease: "sine.inOut" }, 0)
    .to(e.luz, { boton: 1, duration: .8, ease: "power2.in" }, 6.2)
    .to(e, { rpm: 1, duration: 4.5, ease: "power1.in" }, 7)
    .to(e.luz, { vf: 1, duration: 3 }, 7.6).to(e.luz, { vt: 1, duration: 3 }, 8.8).to(e.luz, { comp: 1, duration: 2.6 }, 10).to(e.luz, { gpu: 1, duration: 2 }, 10.8)
    .to(e.luz, { entorno: 1.25, clave: 1, cielo: .34, duration: 5 }, 7)
    .to(e, { polvo: 1, duration: 4 }, 8),
  // 2 · se atraviesa el cristal y se ve el conjunto
  arquitectura: (g, e) => g.timeline()
    .to(e, { cristal: 0, duration: 3.4 }, 0).to(e.luz, { fondo: .45, duration: 4 }, 0).to(e, { suelo: 0, duration: 2 }, 2)
    .to(e.luz, { foco: .8, duration: 3 }, 1).to(e.luz, { clave: 1.5, cielo: .5, duration: 4 }, 5)
    .to(e, { dof: .5, duration: 2 }, 1.6).to(e, { dof: 0, duration: 2 }, 6),
  // 3 · la gráfica sale de su ranura, gira, se abre y enseña los datos entre memoria y chip
  grafica: (g, e) => g.timeline()
    .to(e.gpu, { cable: 1, duration: 1.4, ease: "sine.in" }, 0)
    .to(e.gpu, { z: 1, duration: 4 }, .5).to(e.gpu, { rx: 1, duration: 4.2 }, 1.8).to(e.gpu, { ry: .55, x: 1, duration: 3.6 }, 2.4).to(e.gpu, { ry: -.62, duration: 5 }, 5.8)
    .to(e.foco, { x: .3, y: 2.3, z: 4.4, duration: 3 }, 1).to(e.luz, { foco: 1.3, clave: 1.1, duration: 3 }, 1)
    .to(e, { dof: .75, duration: 3 }, 2)
    .to(e.gpu, { abre: 1, duration: 4 }, 5).to(e.gpu, { datos: 1, duration: 1.6 }, 8)
    .to(e.gpu, { datos: 0, duration: 1.2 }, 11.2).to(e.gpu, { abre: 0, duration: 2.6 }, 11)
    .to(e.gpu, { ry: 0, x: 0, duration: 2.8 }, 11.6).to(e.gpu, { rx: 0, duration: 2.8 }, 12).to(e.gpu, { z: 0, duration: 2.8 }, 13).to(e.gpu, { cable: 0, duration: 1.2, ease: "sine.out" }, 15.4)
    .to(e, { dof: 0, duration: 2 }, 12),
  // 4 · el bloque se levanta y deja ver el procesador: calor hacia arriba, datos hacia los lados
  procesador: (g, e) => g.timeline()
    .to(e, { bloque: 1, duration: 3.4 }, .6).to(e.foco, { x: -1.1, y: 3.4, z: .4, duration: 2 }, 0).to(e.luz, { foco: 1.3, clave: 1.3, duration: 2 }, 0)
    .to(e, { dof: .7, duration: 2 }, 1.5)
    .to(e.datos, { ram: 1, duration: 1.4 }, 3).to(e.datos, { gpu: 1, ssd: 1, duration: 1.4 }, 3.8).to(e.datos, { chip: 1, duration: 1.4 }, 4.4)
    .to(e, { calor: 1, duration: 2 }, 4.6)
    .to(e, { bloque: 0, duration: 2.6 }, 8.6).to(e.datos, { ram: 0, gpu: 0, ssd: 0, chip: 0, duration: 1.8 }, 8.6),
  // 5 · el líquido: caliente del bloque al radiador, frío de vuelta
  liquida: (g, e) => g.timeline()
    .to(e, { agua: 1, duration: 2.4 }, 0).to(e, { calor: .35, duration: 2 }, 1)
    .to(e.foco, { x: .6, y: 4, z: 1, duration: 3 }, 1.4).to(e.luz, { foco: .8, duration: 2 }, 1)
    .to(e, { dof: .25, duration: 2 }, 1).to(e, { dof: 0, duration: 2 }, 7)
    .to(e, { agua: .3, calor: 0, duration: 3 }, 9.6),
  // 6 · el aire: entra por delante, enfría y sale por arriba y por detrás
  aire: (g, e) => g.timeline()
    .to(e, { aire: 1, duration: 3 }, 0).to(e, { suelo: 1, duration: 1.4 }, .4).to(e.luz, { fondo: 1, duration: 3 }, 0).to(e.luz, { foco: .5, clave: 1.2, duration: 2 }, 0).to(e.luz, { giro: .1, duration: 10 }, 0)
    .to(e, { rpm: 1.6, duration: 3 }, 0).to(e, { agua: 0, duration: 2 }, 9.6).to(e, { rpm: 1, duration: 2.4 }, 10).to(e, { aire: 0, duration: 2 }, 10.4).to(e, { suelo: 0, duration: 1 }, 11),
  // 7 · la placa de cerca: memoria, SSD, chipset y alimentación, cada uno con su luz
  placa: (g, e) => g.timeline()
    .to(e, { dof: .6, duration: 1.6 }, .6).to(e.luz, { fondo: .4, duration: 2 }, 0).to(e.luz, { foco: 1.5, clave: 1.2, duration: 1.6 }, 0)
    .to(e.foco, { x: -.42, y: 3.45, z: .35, duration: 1.6 }, 0).to(e.datos, { ram: 1, duration: 1 }, 1.4).to(e.datos, { ram: 0, duration: 1 }, 4)
    .to(e.foco, { x: -1.1, y: 2.84, z: .2, duration: 1.6 }, 3).to(e, { ssd: 1, duration: 1.8 }, 3.2).to(e.datos, { ssd: 1, duration: 1 }, 4.4).to(e, { ssd: 0, duration: 1.4 }, 6.6).to(e.datos, { ssd: 0, duration: 1 }, 6.8)
    .to(e.foco, { x: .25, y: 1.75, z: .45, duration: 2 }, 6.6).to(e.datos, { chip: 1, duration: 1.2 }, 7.2)
    .to(e, { dof: 0, duration: 2 }, 9),
  // 8 · todo trabajando a la vez
  energia: (g, e) => g.timeline()
    .to(e, { corriente: 1, duration: 2.4 }, 0).to(e.luz, { fondo: 1, duration: 4 }, 0).to(e.datos, { ram: 1, gpu: 1, ssd: 1, chip: 1, duration: 2.4 }, .8).to(e, { agua: .9, duration: 2 }, 1).to(e, { aire: .35, duration: 2 }, 1.4)
    .to(e.luz, { foco: .6, clave: 1, duration: 2 }, 0).to(e.foco, { x: -.4, y: 2.8, z: .5, duration: 2 }, 0)
    .to(e, { suelo: 1, duration: 1.4 }, 3).to(e.luz, { giro: .7, duration: 14, ease: "sine.inOut" }, 1),
  // 9 · la torre entera, encendida
  final: (g, e) => g.timeline()
    .to(e, { corriente: 0, aire: 0, duration: 3 }, 0).to(e, { agua: 0, duration: 3 }, 0).to(e.datos, { ram: .3, gpu: .3, ssd: .3, chip: .3, duration: 3 }, 0)
    .to(e, { cristal: 1, duration: 3.4 }, .6).to(e.luz, { foco: .3, cielo: .4, clave: 1.2, duration: 3 }, 0)
    .to(e.luz, { vf: 1.25, vt: 1.25, comp: 1.15, gpu: 1.2, duration: 4 }, 1),
};
export const INICIO = { despertar: 0, arquitectura: 12, grafica: 23.5, procesador: 39, liquida: 49, aire: 61, placa: 72.6, energia: 83, final: 91.5 };

export function guion(gsap, e) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } }), cam = camara();
  tl.to(e, { t: 100, duration: 100, ease: "none" }, 0); tl.camara = () => cam(e.t, e);                      // la cámara recorre su curva según e.t; se pide al dibujar, así nunca se queda atrás
  for (const f in FASES) tl.addLabel(f, INICIO[f]).add(FASES[f](gsap, e), INICIO[f]);
  cam(0, e); return tl;
}
