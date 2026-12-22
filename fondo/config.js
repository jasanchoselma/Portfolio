// Ajustes del fondo de la web, «La bobina». Es el único archivo que hace falta tocar.
// Se guarda, se sube y ya está: no hay que compilar nada.
export default {
  // Colores. Pocos a propósito: grafito, crema, la cinta y un solo acento.
  colores: {
    base: "#070809",      // el negro del fondo
    grafito: "#5C6067",   // metal de los carretes, rodillos y cabezal
    crema: "#CFC6B0",     // plástico del centro de los carretes y marcas de la cinta
    cinta: "#2A211C",     // óxido de la cinta
    acento: "#52A5FF",    // la única luz de color: el cabezal y los bloques ya leídos
  },

  // Intensidad de la luz.
  intensidad: {
    escena: 1,            // 0 = apagado · 1 = normal · 1.5 = fuerte
    brillo: 0.34,         // tope de brillo donde no hay texto (0 a 1)
    trasTexto: 0.021,     // tope de brillo detrás de los textos. Por encima de 0.024 deja de cumplir el contraste AA
    borde: 150,           // píxeles que tarda en apagarse alrededor de un texto
  },

  // Movimiento.
  velocidad: {
    inercia: 9,           // cuánto tarda la escena en alcanzar al scroll: 5 = perezosa · 9 = normal · 18 = inmediata
    vueltas: 3.2,         // vueltas que da un carrete lleno de arriba abajo de la página
    marcha: 0.32,         // giro propio cuando no se toca nada (0 = quieto)
    reposo: 9,            // segundos sin tocar nada hasta que el motor se para y deja de dibujar
    raton: 0.5,           // cuánto se asoma la cámara siguiendo al ratón (0 = nada)
    entrada: 1.6,         // segundos que tarda en encenderse al cargar
  },

  // Calidad. Empieza a un píxel por punto. Si el equipo va sobrado sube hasta estos topes; si no llega, baja hasta «minima».
  calidad: {
    dpr: 1.5,             // máximo de píxeles por punto en ordenador
    dprMovil: 1.5,        // en móvil
    dprJusto: 1,          // y en equipos con 4 núcleos o 4 GB de memoria, o menos
    minima: 0.55,         // hasta qué fracción de esa resolución puede bajar
    fpsBajos: 50,         // por debajo de estos fotogramas por segundo, baja un escalón
    fpsReposo: 30,        // fotogramas por segundo cuando solo gira despacio
  },
};
