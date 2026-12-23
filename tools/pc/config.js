// El recorrido por dentro del ordenador (#pc): todo lo que se puede retocar está aquí.
// Unidades: 1 = 10 cm. x: trasera (-) → frontal (+) · y: arriba · z: de la placa hacia el cristal lateral (+).
/* global PC_V */
export const RUTA = "/vendor/3d/pc/", V = typeof PC_V === "undefined" ? "dev" : PC_V;       // PC_V lo pone tools/build_pc.py

export const COLOR = { hielo: "#8CC6FF", frio: "#3F9BFF", calor: "#FF7A2E", energia: "#FFB25C", blanco: "#EAF3FF" };

export const LARGO = { escritorio: 11, movil: 8.5 };                       // pantallas de scroll que dura el recorrido
export const MARCO = { lado: .27, arriba: .17, cabecera: -.045 };                         // cuánto se aparta el ordenador para dejar sitio al texto (escritorio: a un lado; móvil: hacia arriba)
export const SUAVE = .7;                                                    // segundos que tarda la escena en alcanzar al scroll

// calidad: 0 = móvil o equipo justo, 1 = normal, 2 = todo
export const CALIDAD = [
  { dpr: 1, msaa: 2, refl: 0, dof: 0, aire: 70, polvo: 0, tex: "-m" },
  { dpr: 1.25, msaa: 4, refl: .33, dof: 1, aire: 130, polvo: 40, tex: "" },
  { dpr: 1.75, msaa: 4, refl: .5, dof: 1, aire: 190, polvo: 70, tex: "" },
];

// medidas compartidas con tools/blender/pc_piezas.py
export const PLACA = { x: -2.2, y: 4.30, z: .10, w: 2.44, h: 3.05 };
export const CPU = [-1.18, 3.50, .146], BLOQUE = [-1.18, 3.50, .215], SSD = [-1.22, 2.83, .10], GPU = [-.66, 2.47, .20];
export const RAM = [0, 1, 2, 3].map(k => [-.60 + k * .096, 3.40, .17]);
const Q = Math.PI / 2;
export const VENT = [[2.03, 4.20, .93, 0, Q, 0], [2.03, 2.95, .93, 0, Q, 0], [2.03, 1.70, .93, 0, Q, 0], [-1.27, 4.50, 1.02, Q, 0, 1], [-.05, 4.50, 1.02, Q, 0, 1], [1.17, 4.50, 1.02, Q, 0, 1], [-2.20, 3.80, 1.17, 0, Q, 1]];   // …giro x, giro y, grupo
export const VENT_G = [-1.08, 0, 1.08];
export const TUBOS = [
  [[-.78, 3.63, .66], [-.52, 3.66, .80], [.10, 3.96, 1.10], [.95, 4.02, 1.34], [1.62, 4.16, 1.20], [1.86, 4.46, .92], [1.90, 4.72, .82]],            // sale caliente del bloque
  [[-.78, 3.37, .66], [-.48, 3.34, .86], [.14, 3.56, 1.30], [1.02, 3.66, 1.62], [1.70, 3.98, 1.62], [1.89, 4.40, 1.36], [1.90, 4.72, 1.22]]];           // vuelve frío del radiador
// por dónde va de verdad la corriente: de la fuente, por detrás de la bandeja, a la placa, al procesador y a la gráfica
export const CABLES = [
  [[-.72, .72, .55], [-.35, .80, .12], [-.2, 1.24, -.10], [.05, 2.0, -.2], [.34, 2.9, -.16], [.40, 3.24, .02], [.36, 3.26, .30], [.17, 3.26, .44]],
  [[-.72, .72, .75], [-.35, .84, .10], [-.25, 1.26, -.12], [-.6, 2.6, -.22], [-1.3, 4.0, -.22], [-1.6, 4.5, -.10], [-1.6, 4.50, .22], [-1.66, 4.28, .34]],
  [[-.72, .72, 1.1], [0, .74, 1.3], [.55, .82, 1.36], [.70, 1.12, 1.36], [.52, 1.36, 1.40], [0, 1.66, 1.64], [-.24, 1.98, 1.78], [-.34, 2.16, 1.70]]];

// recorrido de cámara: [momento 0-100, posición, a dónde mira, apertura vertical en grados, alejamiento extra en vertical (móvil)]
export const CAMARA = [
  [0, [8.6, 2.0, 12.6], [.2, 2.55, .6], 27],
  [4, [7.2, 2.7, 10.6], [.3, 2.6, .7], 27],
  [7, [4.5, 6.5, 4.9], [1.6, 4.95, 1.35], 27],
  [11, [3.9, 4.0, 8.9], [.15, 2.75, .8], 30],
  [15, [1.7, 3.05, 3.5], [-.6, 2.95, .5], 40],
  [17.6, [.85, 2.98, 2.35], [-.85, 2.98, .2], 48],
  [22.4, [.3, 2.9, 7.6], [-.1, 2.75, .5], 37],
  [27, [1.2, 2.6, 9.6], [.1, 2.3, 3.2], 33],
  [31, [4.3, 3.4, 11.6], [-.05, 2.25, 4.7], 33],
  [34.4, [3.5, 2.9, 7.7], [.35, 2.25, 4.0], 29],
  [38, [.6, 2.9, 8.0], [-.3, 2.8, 1.0], 34],
  [42, [.75, 2.35, 2.9], [-1.02, 3.42, .55], 38],
  [47, [.05, 2.45, 2.2], [-1.12, 3.50, .45], 38],
  [51, [-.1, 3.25, 3.3], [-1.0, 3.62, .5], 34],
  [55, [2.3, 2.9, 4.4], [.35, 4.05, 1.1], 38],
  [59, [1.1, 2.35, 5.4], [-.05, 4.45, .95], 36],
  [64, [6.4, 3.7, 10.4], [.1, 3.0, .8], 32],
  [70, [3.6, 3.3, 11.6], [-.1, 3.05, .8], 32],
  [75.3, [.95, 2.62, 2.35], [-.40, 3.22, .32], 33],
  [78, [-.35, 3.05, 2.5], [-1.12, 2.86, .22], 25],
  [79.8, [.75, 2.15, 3.7], [-.45, 2.30, .2], 31],
  [82, [1.55, 1.36, 2.75], [.02, 1.80, .2], 33],
  [86, [2.2, 2.5, 8.6], [-.05, 2.55, .5], 35],
  [92, [4.6, 2.7, 9.8], [.05, 2.6, .7], 31],
  [100, [6.9, 3.1, 11.0], [.15, 2.62, .75], 28],
];

// etiquetas que siguen a su pieza: [id, punto, desde, hasta, lado, solo por ese lado]
export const ETIQUETAS = [
  ["placa", [.12, 1.40, .12], 19.5, 23.5, 1], ["cpu", [-1.52, 3.44, .62], 19.5, 23.5, -1, true], ["ram", [-.45, 4.02, .52], 19.5, 23.5, 1], ["gpu", [.5, 2.47, 1.62], 19.5, 23.5, 1], ["fuente", [-1.35, .75, 1.9], 19.5, 23.5, 1], ["radiador", [-1.2, 4.82, 1.63], 19.5, 23.5, -1],
  ["frio", [.55, 3.63, 1.52], 53, 58, 1], ["caliente", [.55, 4.02, 1.28], 53, 58, 1],
  ["entra", [3.0, 2.95, .93], 63, 72, 1], ["sale", [-.05, 5.7, 1.02], 63, 72, 1], ["detras", [-3.2, 3.8, 1.1], 63, 72, -1],
  ["ddr5", [-.40, 3.75, .55], 73.5, 76.2, 1], ["nvme", [-1.0, 2.83, .30], 76.6, 79.6, 1], ["chipset", [-.08, 1.74, .26], 79.8, 83.4, 1], ["sata", [.2, 1.5, .24], 79.8, 83.4, 1],
];
