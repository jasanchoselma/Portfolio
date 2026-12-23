// El fondo de la web, un viaje por dentro del ordenador: todo lo que se puede retocar está aquí.
// Unidades: 1 = 10 cm. x: trasera (-) → frontal (+) · y: arriba · z: de la placa hacia el cristal lateral (+).
/* global PC_V */
export const RUTA = "/vendor/3d/pc/", V = typeof PC_V === "undefined" ? "dev" : PC_V;       // PC_V lo pone tools/build_pc.py

export const COLOR = { hielo: "#8CC6FF", frio: "#3F9BFF", calor: "#FF7A2E", energia: "#FFB25C", blanco: "#EAF3FF" };

// el viaje: cada sección se abre con una portada (.pt) y la película solo avanza mientras hay una a la vista. Momentos (0-100) al empezar a asomar,
// con la portada llenando la pantalla y al irse. Mientras manda el contenido, la escena espera apagada en el momento en el que quedó. fija = imagen sin 3D
export const VIAJE = [
  { id: "", entra: 12.4, cima: 12.4, sale: 23.5, fija: 1 },          // inicio: la torre se enciende sola al abrir la web y al bajar se entra en ella
  { id: "proyectos", entra: 23.5, cima: 31, sale: 38.5, fija: 2 },   // gráfica
  { id: "despliegue", entra: 38.5, cima: 45, sale: 49, fija: 3 },    // procesador
  { id: "auditoria", entra: 49, cima: 55, sale: 60.5, fija: 4 },     // refrigeración líquida
  { id: "stack", entra: 60.5, cima: 66.5, sale: 72.5, fija: 5 },     // aire
  { id: "trayectoria", entra: 72.5, cima: 85.4, sale: 90, fija: 6 },   // placa y energía
  { id: "contacto", entra: 90, cima: 96, sale: 100, fija: 7, luz: .4 },       // la torre entera, a media luz: aquí no hay portada, el formulario manda desde el principio
];
export const SUAVE = .7;                           // segundos que tarda la escena en alcanzar al scroll
export const ENCIENDE = 3.6;                       // segundos del encendido, al abrir la web por la portada
export const REPOSO = 9;                           // segundos sin tocar nada hasta que los ventiladores se paran y deja de dibujar
export const MARCO = { lado: .34, arriba: .2, cabecera: -.03 };   // cuánto se aparta la torre del centro (escritorio: a la derecha; móvil: hacia arriba)
// luz: libre = tope de brillo en las portadas · trasTexto = tope detrás de los textos (más de 0.024 deja de cumplir el contraste AA) · borde = píxeles que tarda en apagarse alrededor (mínimo, máximo) · fuera = cuánta luz queda mientras manda el contenido
export const LUZ = { libre: 1.2, trasTexto: .016, borde: [64, 124], fuera: .16 };

// calidad: 0 = móvil o equipo justo, 1 = normal, 2 = todo
export const CALIDAD = [
  { dpr: 1, px: 1.0e6, msaa: 2, refl: 0, dof: 0, aire: 7, polvo: 0, tex: "-m" },
  { dpr: 1, px: 2.1e6, msaa: 4, refl: .33, dof: 1, aire: 10, polvo: 40, tex: "" },
  { dpr: 1.5, px: 3.0e6, msaa: 4, refl: .5, dof: 1, aire: 10, polvo: 70, tex: "" },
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

// por dónde pasa el aire: entra por los tres ventiladores de delante y sale por arriba (el de arriba) y por detrás (el del medio, rodeando el procesador); el de abajo alimenta la gráfica.
// Una línea por hilo, sin cruces; los equipos justos dibujan solo las primeras. sale = cuánto se templa al final
const arriba = (y, z, x) => ({ sale: 1, via: [[4.7, y, z], [2.03, y, z], [x + .66, y + .03, z], [x + .06, 4.78, z], [x - .62, 6.3, z]] });
const detras = (y, z, medio, fin) => ({ sale: 1, via: [[4.7, y, z], [2.03, y, z], [.05, y + (medio - y) * .42, z], [-1.2, medio, z], [-4.3, fin, z]] });
const grafica = (y, z, x) => ({ sale: 0, via: [[4.7, y, z], [2.03, y, z], [x + .95, y - .10, z], [x + .26, y, z], [x, 2.12, z]] });
export const AIRE = [
  arriba(4.46, 1.02, 1.17), detras(3.14, 1.10, 4.00, 4.08), grafica(1.84, 1.08, .42), arriba(4.32, 1.02, -.05), detras(2.80, 1.10, 2.94, 3.56), grafica(1.66, 1.08, -.66), arriba(4.18, 1.02, -1.27),
  detras(3.03, 1.10, 3.86, 3.92), detras(2.90, 1.10, 3.09, 3.72), grafica(1.48, 1.08, -1.74),
];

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
