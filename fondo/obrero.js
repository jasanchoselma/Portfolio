// Web Worker: recibe el lienzo y dibuja aquí, para que la página no tenga que esperar nunca al fondo.
import { motor } from "./motor.js";
let m;
onmessage = ({ data: d }) => {
  if (typeof d === "number") m?.scroll(d);                                               // lo que más llega: la posición del scroll
  else if (d.lienzo) m = motor(d.lienzo, (estado, datos) => postMessage({ estado, datos }), d.opciones);
  else if (d.cierra) { m?.cierra(); close(); }
  else m?.[d.hace](...d.con);
};
