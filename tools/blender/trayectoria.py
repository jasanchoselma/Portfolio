"""Escena de Trayectoria: un archivo de seis cajones; en cada uno, el expediente de una etapa y los objetos que la recuerdan.

Uso:  pip install bpy pillow numpy
      python tools/blender/trayectoria.py [muestras] [texturas]      →  vendor/3d/trayectoria.bin y vendor/3d/trayectoria-*.webp
Las medidas de CX, CY, FZ y los sitios de SITIO son los mismos que los de tools/trayectoria.js.
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
random.seed(11); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d")
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
CX, CY, FZ, WZ = (-.865, .865), (2.5, 1.55, .6), .7, -1.                # centros de los cajones, frente del mueble y cara de la pared
PETROL, MANILA, MANILA2, NAVY, NAVY2, CARTON = mat("#25484F", .8), mat("#BE9A5E", .8), mat("#A98650", .82), mat("#24405F", .7), mat("#1A2F47", .75), mat("#9C7448", .85)
FRENTE, MUEBLE, TIRADOR = mat("#B3A88E", .5), mat("#A2977C", .52), mat("#6F7274", .34)
NARANJA, VIDRIO, HOJAV = mat("#C2551F", .24), mat("#A9C2C4", .12), mat("#4C8A44", .55)


# ------------------------------------------------------------------ el mueble
def mueble(p):
    p.box(3.5, .16, 1.34, INK, 0, .08, -.06, .01)
    with p.at(0, 1.62, FZ): p.plate(rrect(3.72, 2.96, .06, seg=4), 1.44, MUEBLE, .018, [rrect(1.59, .8, .02, x, y - 1.62) for x in CX for y in CY], seg=3, bb=.01)
    p.box(3.6, 2.8, .02, INK, 0, 1.62, -.72, .001)
    with p.at(0, 3.2, -.02, rx=-pi / 2): p.plate(rrect(3.88, 1.6, .08, seg=5), .1, WOOD, .02, seg=3, bb=.014)
    letrero(p, .98, .1, -1.2, 3.02, FZ + .001, STEEL)
    with p.at(1.62, 3.02, FZ): p.lathe([(.05, 0), (.05, .012), (.042, .02), (0, .02)], CHROME, 26); p.box(.012, .04, .006, INK, 0, 0, .02, .001)
    for s in (-1, 1):
        for i, m in enumerate(SIX): p.box(.012, .05, 1.3, m, s * 1.862, 2.9 - i * .05, -.02, 0)


def terminalito(p):                                                 # índice del archivo, encima del mueble
    with p.escala(1.36): terminal(p)
    with p.at(.02, 0, .56), p.escala(1.36): teclado(p)


def flip(p):                                                        # reloj de paletas con los días que faltan. La web dibuja la ventana en (0, .27, .19)
    for s in (-1, 1): p.box(.09, .05, .3, INK, s * .36, .025, 0, .01)
    with p.at(0, .27, .21): p.plate(rrect(1.1, .46, .14, seg=7), .42, NARANJA, .05, [rrect(.9, .28, .05, seg=4)], seg=5, bb=.06)
    p.box(.94, .32, .02, INK, 0, .27, .165, .002)
    with p.at(0, .27, .202): p.plate(rrect(.92, .3, .06, seg=4), .02, GRAPH, .006, [rrect(.86, .24, .03, seg=3)], seg=1)
    for s in (-1, 1): p.cyl(.05, .05, CREAM, s * .565, .27, 0, X, 22)


def seta(p):                                                        # lámpara de mesa. La luz la pone la web, bajo la pantalla (0, .5, 0)
    with p.at(rx=-pi / 2):
        p.lathe([(.23, 0), (.235, .02), (.2, .045), (.09, .06), (.065, .1), (.06, .5), (0, .5)], SAND, 40)
        p.lathe([(.4, .47), (.41, .485), (.395, .56), (.34, .66), (.24, .735), (.12, .775), (0, .785)], NARANJA, 48, 50); p.lathe([(.4, .47), (.385, .5), (.33, .6), (.2, .68), (0, .7)][::-1], CREAM, 48, 60)
        p.lathe([(.03, .78), (.03, .8), (0, .806)], CHROME, 18)


# ------------------------------------------------------------------ alrededor: silla con mochila, cajas y planta
def mochila(p):                                                     # apoyada en y=0, mirando a +z
    with p.at(0, .3, .13): p.plate(rrect(.44, .58, .17, seg=7), .24, NAVY, .07, seg=5, bb=.07)
    with p.at(0, .19, .2): p.plate(rrect(.36, .28, .09, seg=6), .1, NAVY2, .045, seg=4, bb=.01)
    with p.at(0, .43, .172): p.plate(rrect(.3, .1, .05, seg=5), .05, NAVY2, .018, seg=3)
    p.box(.24, .016, .014, BRASS, 0, .268, .2, .005); p.box(.03, .05, .012, AMBER, .09, .245, .207, .004)
    with p.at(0, .15, .201): p.plate(circ(.062, seg=26), .012, CREAM, .004, seg=1); [p.box(.076, .013, .004, m, 0, .032 - i * .013, .001, .001) for i, m in enumerate(SIX)]
    p.tube([(-.07, .56, .0), (-.06, .65, .0), (.06, .65, .0), (.07, .56, .0)], .016, INK, 9, 6)
    for s in (-1, 1): p.tube([(s * .13, .52, -.1), (s * .16, .5, -.2), (s * .17, .25, -.2), (s * .17, .06, -.1)], .022, NAVY2, 8, 5); p.box(.06, .14, .12, NAVY2, s * .225, .13, .02, .03, seg=2)


def sillon(p):
    with p.escala(1.9): silla(p)
    with p.at(0, 0, 0, ry=pi), p.escala(1.72):
        with p.at(-.02, .54, .0, rx=-.14): mochila(p)


def caja(p, w, h, d, m=CARTON):                                     # caja de archivo con su tapa y el hueco de la mano
    with p.at(0, 0, d / 2): p.plate(rrect(w, h, .012, 0, h / 2), d, m, .008, seg=1, bb=.008)
    with p.at(0, 0, d / 2 + .022): p.plate(rrect(w + .044, .14, .012, 0, h - .05), d + .044, MANILA2, .008, seg=1, bb=.008)
    p.box(.26, .075, .004, INK, 0, h * .5 + .0, d / 2 + .001, .001, r=.036); p.box(.42, .16, .004, PAPER, 0, h * .24, d / 2 + .001, .001)


def cajas(p):
    caja(p, 1.16, .72, .84)
    with p.at(.06, .74, -.02, ry=.22): caja(p, 1.02, .62, .74)
    with p.at(.06, 1.375, -.02, ry=.22):                              # encima, una regla de cálculo y un rollo de planos
        p.cyl(.055, .8, PAPER, .0, .055, .12, X, 22); p.ring(.057, .009, RED, 22, 6, .02, .055, .12, ry=pi / 2)
        p.box(.62, .035, .13, CREAM, -.02, .018, -.14, .006, ry=.12)


def maceton(p):
    with p.escala(1.75): planta(p)


# ------------------------------------------------------------------ lo que se mueve: cajón, carpetas y expediente
def cajon(p):                                                       # frente centrado en el origen; el cajón va hacia -z
    p.plate(rrect(1.64, .84, .05, seg=5), .05, FRENTE, .02, seg=3, bb=.004)
    with p.at(0, .15, .016): p.plate(rrect(.82, .33, .025), .015, STEEL, .005, [rrect(.74, .25, .01)], seg=2); p.box(.76, .27, .003, SAND, 0, 0, -.014, 0)
    p.tube([(-.3, -.2, -.01), (-.3, -.2, .085), (-.27, -.2, .11), (.27, -.2, .11), (.3, -.2, .085), (.3, -.2, -.01)], .03, TIRADOR, 12, 3)
    for s in (-1, 1): p.box(.022, .62, 1.26, MUEBLE, s * .775, -.08, -.68, .006); p.box(.012, .055, 1.2, STEEL, s * .797, -.1, -.68, .004)
    p.box(1.55, .02, 1.26, SAND, 0, -.38, -.68, .003); p.box(1.55, .62, .02, MUEBLE, 0, -.08, -1.3, .004)


def carpetas(p):
    for i, m in enumerate((BLUE, AMBER, GREEN, RED, MANILA)):
        with p.at(0, -.07, -1.2 + i * .1, rx=.03 - i * .012): p.box(1.44, .54, .014, MANILA if i % 2 else MANILA2, 0, 0, 0, .004); p.box(.26, .085, .016, m, -.5 + (i * 2 % 5) * .25, .3, 0, .006)


def expediente(p):                                                  # origen abajo, en el centro; la hoja la dibuja la web en z = .016
    p.box(1.3, 1.1, .014, MANILA, 0, .55, 0, .006, r=.03); p.box(.4, .12, .01, MANILA2, -.4, 1.13, 0, .004, r=.03)
    p.box(.16, .05, .012, STEEL, .42, 1.07, .018, .004); p.box(.11, .07, .01, STEEL, .42, 1.11, .012, .004)


# ------------------------------------------------------------------ recuerdos de cada etapa, sobre una bandeja que sube (1,42 × 0,46)
def bandeja(p): p.box(1.42, .05, .46, WOOD, 0, -.025, 0, .014, seg=2)


def lapiz(p, a, b, m, r=.016):
    A, B = Vector(a), Vector(b); d = (B - A).normalized(); p.tube([a, tuple(B - d * .07)], r, m, 6, 0); p.tube([tuple(B - d * .07), tuple(B - d * .02)], r * .82, PAPER, 6, 0); p.tube([tuple(B - d * .02), b], r * .4, INK, 6, 0)


def profesor(p):                                                    # libros con una manzana, matraz, lápices y escuadra
    bandeja(p)
    for i, (m, w, a) in enumerate(((BLUE, .5, .1), (AMBER, .46, -.08), (RED, .43, .16))):
        with p.at(-.42, .045 + i * .085, -.02, ry=a): p.box(w, .08, .32, m, bevel=.01, seg=2); p.box(w - .02, .056, .312, PAPER, .008, 0, .008, .002)
    with p.at(-.42, .255, 0, rx=-pi / 2):
        p.lathe([(0, .02), (.04, .004), (.08, .01), (.115, .06), (.122, .11), (.1, .165), (.06, .185), (.025, .172), (0, .16)], mat("#A92E25", .22), 30, 80); p.tube([(0, 0, .165), (.012, 0, .21), (.03, 0, .235)], .009, WOOD2, 6, 3)
    with p.at(-.42, .255, 0): hoja(p, [(.012, .19, 0), (.06, .25, .0), (.12, .235, .02)], .024, HOJAV)
    with p.at(.44, 0, -.02, rx=-pi / 2):
        p.lathe([(0, .0), (.16, 0), (.178, .016), (.175, .04), (.118, .19)], mat("#2B8C86", .12), 36, 60); p.lathe([(.118, .19), (.056, .35), (.05, .38), (.05, .47), (.064, .48), (.064, .5), (.05, .505), (.042, .5), (.042, .47)], VIDRIO, 36, 60)
    with p.at(.08, 0, .02):
        p.cyl(.075, .17, GRAPH, 0, .085, 0, Y, 26, .006); p.cyl(.066, .004, INK, 0, .172, 0, Y, 22, .001)
        for x, z, m, h in ((-.03, .02, AMBER, .42), (.03, .02, GREEN, .38), (.0, -.03, BLUE, .45)): lapiz(p, (x * .6, .12, z * .6), (x * 2, h, z * 2), m)
    with p.at(.08, .012, .17, rx=-pi / 2, rz=.12): p.plate(poli([(-.2, -.05), (.2, -.05), (-.2, .1)]), .014, CREAM, .003, [poli([(-.165, -.022), (.05, -.022), (-.165, .055)])], seg=1)


def salud(p):                                                       # microscopio y una hélice de ADN
    bandeja(p)
    with p.at(.4, 0, 0, ry=-.45), p.escala(1.12):
        p.box(.3, .045, .36, GRAPH, 0, .023, .0, .016, seg=3); p.box(.12, .06, .1, GRAPH, 0, .06, -.12, .014, seg=2)
        p.tube([(0, .06, -.13), (0, .16, -.17), (0, .3, -.165), (0, .42, -.09), (0, .47, -.02)], .038, CREAM, 14, 6)
        p.box(.2, .022, .2, INK, 0, .185, .03, .006); p.box(.05, .03, .1, GRAPH, 0, .18, -.1, .006); p.box(.13, .005, .045, VIDRIO, 0, .199, .035, .001); [p.box(.012, .008, .07, CHROME, s * .06, .203, .03, .002) for s in (-1, 1)]
        with p.at(0, .075, .035, rx=-pi / 2): p.lathe([(.045, -.03), (.045, .03), (.034, .036), (0, .036)], CHROME, 22)
        with p.at(0, .4, .02, rx=-pi / 2 + .42):
            p.lathe([(.022, -.15), (.026, -.09), (.034, -.085), (.036, -.02), (.052, 0), (.05, .13), (.036, .14), (.034, .24), (0, .24)], CREAM, 26); p.lathe([(.04, .2), (.044, .21), (.044, .27), (.036, .28), (.02, .27), (0, .27)], INK, 24); p.lathe([(.0525, .03), (.0525, .06)], AMBER, 26)
        for s in (-1, 1): p.cyl(.045, .03, CHROME, s * .058, .27, -.165, X, 24)
    with p.at(-.4, 0, 0):
        with p.at(rx=-pi / 2): p.lathe([(.17, 0), (.172, .02), (.15, .036), (.02, .044), (0, .044)], GRAPH, 34)
        p.cyl(.01, .72, CHROME, 0, .38, 0, Y, 8); N = 26; q = lambda t, s: (math.cos(t * 7.6 + s) * .13, .11 + t * .6, math.sin(t * 7.6 + s) * .13)
        for s, m in ((0, BLUE), (pi * .86, RED)): p.tube([q(i / N, s) for i in range(N + 1)], .026, m, 9, 0)
        for i in range(9):
            t = (i + .5) / 9; a, b = Vector(q(t, 0)), Vector(q(t, pi * .86)); c = (a + b) / 2; m1, m2 = ((AMBER, GREEN), (CREAM, AMBER), (GREEN, CREAM))[i % 3]; p.tube([tuple(a), tuple(c)], .014, m1, 7, 0); p.tube([tuple(c), tuple(b)], .014, m2, 7, 0)
        with p.at(0, .74, 0, rx=-pi / 2): p.lathe([(0, -.02), (.02, -.012), (.024, .005), (.012, .022), (0, .024)], CHROME, 16)


def tienda(p):                                                      # cesta de la compra y timbre de atención
    bandeja(p); W, D, H = .74, .4, .3
    with p.at(-.24, 0, 0):
        p.box(W - .1, .03, D - .08, ORANGE2, 0, .02, 0, .012)
        for y, k in ((.05, .0), (.13, .02), (.21, .04)):
            w, d = W - .08 + k, D - .06 + k
            for s in (-1, 1): p.box(w, .04, .02, NARANJA, 0, y + .02, s * d / 2, .006); p.box(.02, .04, d, NARANJA, s * w / 2, y + .02, 0, .006)
        for s in (-1, 1):
            for i in range(6): p.box(.036, .27, .016, NARANJA, -.27 + i * .108, .15, s * (D - .03) / 2, .005)
            for i in range(3): p.box(.016, .27, .036, NARANJA, s * (W - .05) / 2, .15, -.11 + i * .11, .005)
        with p.at(0, H, 0, rx=-pi / 2): p.plate(rrect(W + .03, D + .03, .06, seg=4), .04, NARANJA, .012, [rrect(W - .05, D - .05, .04, seg=4)], seg=2, bb=.01)
        p.tube([(-.36, .29, .02), (-.33, .52, .05), (-.2, .56, .055), (.2, .56, .055), (.33, .52, .05), (.36, .29, .02)], .016, INK, 9, 5)
        p.box(.3, .14, .25, PAPER, -.1, .1, 0, .01)                      # fondo, para que no se vea vacía
        with p.at(-.2, .13, -.05, ry=.25):                             # cartón de leche
            p.box(.15, .3, .15, CREAM, 0, .15, 0, .008); p.box(.152, .1, .152, BLUE, 0, .1, 0, .006); V = [(-.075, .3, .075), (.075, .3, .075), (.075, .3, -.075), (-.075, .3, -.075), (-.075, .38, 0), (.075, .38, 0)]; p.tris(V, [(0, 1, 5), (0, 5, 4), (2, 3, 4), (2, 4, 5), (1, 2, 5), (3, 0, 4)], CREAM, 20); p.box(.15, .04, .012, BLUE, 0, .392, 0, .003)
        for k, (x, z, a) in enumerate(((.03, -.09, -.5), (.12, -.04, -.62))):      # barras de pan
            with p.at(x, .2, z, rz=a): p.lathe_y([(0, 0), (.035, .012), (.052, .06), (.054, .3), (.04, .39), (0, .42)], mat("#B87A3C", .7)); [p.box(.06, .014, .02, mat("#D9AE72", .8), 0, .1 + i * .075, .046, .005, rz=.5) for i in range(4)]
        for x, y, z in ((.12, .24, .09), (.25, .23, .02), (.02, .23, .1), (.2, .32, .06), (-.08, .22, .11)): p.bola(.062, x, y, z, mat("#D9771F", .5))
    with p.at(.46, 0, .04):                                           # timbre
        with p.at(rx=-pi / 2): p.lathe([(.15, 0), (.152, .02), (.14, .034), (0, .034)], INK, 36); p.lathe([(.135, .05), (.138, .06), (.128, .1), (.1, .145), (.055, .17), (0, .176)], CHROME, 40, 60); p.lathe([(.02, .17), (.02, .2), (.034, .205), (.034, .216), (.02, .224), (0, .225)], RED, 20)
    with p.at(.46, .0, -.16, rx=-.14): p.box(.3, .24, .012, PAPER, 0, .12, 0, .004); [p.box(.22 - i * .05, .02, .004, [GREEN, SHADE, SHADE][i], -.02 * i, .19 - i * .05, .007, .001) for i in range(3)]


def titulos(p):                                                     # diploma enmarcado, copa y pergamino
    bandeja(p)
    with p.at(-.3, .0, -.08, rx=-.16, ry=.12):
        with p.at(0, .29, 0): p.plate(rrect(.72, .54, .012), .04, WOOD2, .012, [rrect(.6, .42, .004)], seg=2); p.box(.64, .46, .006, PAPER, 0, 0, -.022, .001)
        with p.at(0, .29, -.0145): p.plate(rrect(.54, .36, .006), .004, mat("#2F6A5E", .7), .0005, [rrect(.52, .34, .004)], seg=1); p.box(.3, .034, .003, GRAPH, 0, .1, 0, .001); [p.box(.4 - i * .06, .016, .003, SHADE, 0, .04 - i * .04, 0, .001) for i in range(3)]
        with p.at(.18, .19, -.012): p.lathe([(.046, 0), (.046, .005), (.036, .01), (0, .01)], GOLD, 24); [p.box(.024, .08, .004, RED, s * .018, -.06, -.002, .001, rz=s * .25) for s in (-1, 1)]
    with p.at(.42, 0, -.02):
        p.box(.24, .1, .24, WOOD2, 0, .05, 0, .012, seg=2); p.box(.15, .04, .004, BRASS, 0, .052, .121, .001)
        with p.at(0, .1, 0, rx=-pi / 2): p.lathe([(.075, 0), (.075, .012), (.03, .03), (.02, .08), (.03, .1), (.024, .13), (.07, .17), (.115, .25), (.13, .36), (.138, .37), (.132, .378), (.12, .36), (.1, .25), (0, .2)], GOLD, 40, 40)
        for s in (-1, 1): p.tube([(s * .122, .43, 0), (s * .2, .435, 0), (s * .205, .36, 0), (s * .15, .3, 0), (s * .1, .295, 0)], .013, GOLD, 9, 5)
    with p.at(.02, .055, .13, ry=.18): p.cyl(.046, .5, PAPER, 0, 0, 0, X, 24, .003); p.cyl(.05, .05, RED, 0, 0, 0, X, 24, .003); [p.box(.05, .09, .006, RED, s * .03, -.01, .055, .002, rz=s * .6) for s in (-1, 1)]


def sistemas(p):                                                    # servidor, dos conmutadores y sus latiguillos
    bandeja(p)
    with p.at(-.46, 0, .0), p.escala(.74):
        p.box(.32, .03, .38, INK, 0, .015, 0, .006)
        with p.at(0, .35, .19): p.plate(rrect(.34, .64, .03, seg=4), .38, CREAM, .014, [rrect(.25, .075, .01, 0, .23), rrect(.25, .075, .01, 0, .13)], seg=2, bb=.012); p.box(.27, .2, .01, GRAPH, 0, .18, -.03, .001); [p.box(.23, .055, .02, SAND, 0, y, -.012, .005) for y in (.23, .13)]
        with p.at(0, .35, .19): p.box(.25, .07, .008, GRAPH, 0, .02, .001, .008); [p.box(.26, .03, .01, SHADE, 0, -.08 - i * .052, .0, .004) for i in range(4)]; [p.box(.07, .01, .004, m, -.07, .045 - i * .01, .006, .001) for i, m in enumerate(SIX)]
    for k, (y, m) in enumerate(((.0, BEIGE), (.17, CREAM))):
        with p.at(.3, y + .085, .0, ry=-.06 * k):
            p.box(.74, .15, .34, m, 0, 0, 0, .014, seg=2)
            with p.at(0, 0, .172): p.plate(rrect(.66, .09, .012), .006, GRAPH, .002, seg=1); [p.box(.056, .05, .006, INK, -.2 + i * .075, -.004, .001, .003) for i in range(7)]; p.box(.05, .03, .008, SIX[5], -.28, 0, .001, .003)
    for a, b, m in ((-.2, .1, AMBER), (-.05, .25, BLUE), (.1, -.05, RED), (.25, .175, GREEN)):
        x0, x1 = .3 + a, .3 + b; [p.box(.046, .04, .05, m, x, y, .19, .006) for x, y in ((x0, .081), (x1, .251))]; p.tube([(x0, .081, .21), (x0, .07, .27), ((x0 + x1) / 2, .15, .3), (x1, .24, .27), (x1, .251, .21)], .016, m, 8, 6)
    with p.at(.32, .345, -.02): [p.ring(.1 - i * .001, .015, GRAPH, 30, 7, 0, .015 + i * .024, 0, rx=pi / 2) for i in range(3)]      # cable enrollado


def proyector(p):                                                   # el sexto cajón, vacío: base que proyecta el holograma
    bandeja(p)
    with p.at(rx=-pi / 2): p.lathe([(.2, 0), (.205, .03), (.18, .05), (.13, .055), (.12, .045), (0, .045)], GRAPH, 44); p.lathe([(.182, .05), (.186, .056), (.166, .06), (.16, .055)], CHROME, 44)
    for k in range(3): a = k * 2 * pi / 3 + .5; p.cyl(.016, .01, AMBER, math.sin(a) * .15, .058, math.cos(a) * .15, Y, 14)


# ------------------------------------------------------------------ pared con la franja de colores, y suelo
XC, YC, RC, AN = 3.3, 4.3, .8, .12                                     # franja: distancia al centro, altura, radio de la curva y ancho de cada color


def franja(p):                                                      # sale del suelo por delante, sube por la pared, pasa por encima del mueble y vuelve
    def linea(d):
        o = [(-(XC + d), .022, 3.0), (-(XC + d), .022, WZ + .022)]; n = 14; c, r = XC - RC, RC + d
        o += [(-c - r * math.cos(a), YC - RC + r * math.sin(a), WZ + .022) for a in [pi / 2 * k / n for k in range(n + 1)]]
        return o + [(-x, y, z) for x, y, z in o[::-1]]
    L = [linea((i - 3) * AN) for i in range(7)]; n = len(L[0])
    for i, m in enumerate(SIX):
        V = L[5 - i + 1] + L[5 - i]; p.tris(V, [t for k in range(n - 1) for t in ((k, k + n, k + n + 1), (k, k + n + 1, k + 1))], m, 30)
    for q, s in ((L[0], 1), (L[6], -1)):                              # canto de la franja
        b = [(x, max(0, y - .022) if k in (0, 1, n - 1, n - 2) else y, z if k in (0, 1, n - 1, n - 2) else z - .024) for k, (x, y, z) in enumerate(q)]; T = [t for k in range(n - 1) for t in ((k, k + 1, k + n + 1), (k, k + n + 1, k + n))]; p.tris(q + b, T if s < 0 else [t[::-1] for t in T], SIX[5] if s > 0 else SIX[0], 30)


def muro(p):
    A, H, r, n = 4.15, 5.05, 1.0, 10; arc = [(A - r + r * math.cos(a), H - r + r * math.sin(a)) for a in [pi / 2 * k / n for k in range(n + 1)]]
    with p.at(0, 0, WZ): p.plate(poli([(-A, 0), (A, 0)] + arc + [(-x, y) for x, y in arc[::-1]]), .16, PETROL, .03, seg=3, bb=.02)
    for x0, x1 in ((-A + .02, -XC - 3 * AN - .01), (-XC + 3 * AN + .01, XC - 3 * AN - .01), (XC + 3 * AN + .01, A - .02)): p.box(x1 - x0, .24, .05, WOOD, (x0 + x1) / 2, .12, WZ + .025, .012, seg=2)
    franja(p)
    with p.at(-2.42, 3.25, WZ + .03):                                  # banderín
        p.cyl(.022, .86, BRASS, 0, .4, .02, X, 12); [p.bola(.036, s * .44, .4, .02, BRASS) for s in (-1, 1)]; p.plate(poli([(-.36, .39), (-.36, -.32), (0, -.56), (.36, -.32), (.36, .39)]), .014, ORANGE, .004, seg=1)
        p.tube([(-.4, .41, .02), (0, .62, .0), (.4, .41, .02)], .014, mat("#8C6A3A", .7), 6, 0)
    with p.at(2.42, 3.2, WZ + .06):                                    # tablón de corcho
        p.plate(rrect(.98, 1.16, .03), .06, WOOD, .014, [rrect(.86, 1.04, .01)], seg=2); p.box(.9, 1.08, .02, mat("#A5764A", .95), 0, 0, -.035, .001)


FC = .85                                                             # centro del suelo en z
def suelo(p):
    with p.at(0, 0, FC, rx=-pi / 2):
        with p.at(0, 0, -.002): p.plate(rrect(8.36, 4.56, .16, seg=6), .2, mat("#8A5B36", .42), 0, seg=1)
        p.plate(rrect(8.6, 4.8, .26, seg=8), .28, mat("#4A3020", .6), .024, [rrect(8.3, 4.5, .14, seg=6)], seg=3)
    with p.at(0, 0, 1.36, rx=-pi / 2):                                 # alfombra: anillos seguidos, a la misma altura
        R = [(0, .32, ORANGE), (.32, .62, AMBER), (.62, .95, mat("#C9BC9C", .95)), (.95, 1.22, ORANGE), (1.22, 1.4, mat("#C9BC9C", .95)), (1.4, 1.68, mat("#2C5A60", .9))]
        for a, b, m in R: p.lathe([(b, .03), (a, .03)] if b < 1.68 else [(1.7, 0), (1.7, .02), (1.68, .03), (a, .03)], (*m[:3], 240, 0), 72)


SITIO = dict(mueble=(0, 0, 0, 0, 1), terminalito=(-1.05, 3.2, -.12, .16, 1), flip=(.22, 3.2, .02, 0, 1), seta=(1.36, 3.2, -.1, 0, 1), sillon=(-3.02, 0, .55, 2.5, 1), cajas=(3.05, 0, .95, -.32, 1), maceton=(3.3, 0, -.32, 0, 1))


def lathe_y(self, prof, m, seg=18):
    with self.at(rx=-pi / 2): self.lathe(prof, m, seg, 60)
def bola(self, r, x, y, z, m, seg=18):
    with self.at(x, y, z, rx=-pi / 2): self.lathe([(r * math.cos(a), r * math.sin(a)) for a in [-pi / 2 + pi * k / 9 for k in range(10)]], m, seg, 80)
Part.lathe_y, Part.bola = lathe_y, bola


def bulto(nombre):                                                  # todo en su sitio, solo para que haga sombra al hornear la pared y el suelo
    q = Part(nombre)
    for n, (x, y, z, a, _) in SITIO.items():
        with q.at(x, y, z, ry=a): globals()[n](q)
    V = np.array(q.v); me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(v) for v in V], [], [(i, i + 1, i + 2) for i in range(0, len(V), 3)]); ob = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(ob); return ob


# ------------------------------------------------------------------ montaje
want = lambda k: not ONLY or k in ONLY
def ver(*obs):
    for o in bpy.context.scene.objects: o.hide_render = o not in obs


F = lambda *ns: {n: globals()[n] for n in ns}; NOVE = ((0, 0, -1), (0, -1, 0))
A = grupo("fijos", F("mueble", "terminalito", "flip", "seta", "sillon", "cajas", "maceton"), 2048 if want("fijos") else 0, f"{OUT}/trayectoria-fijos.webp", paso=6, dist=.4, spp=SPP, edge=.012, quality=52)
B = grupo("cajones", F("cajon", "carpetas", "expediente", "proyector"), 1024 if want("cajones") else 0, f"{OUT}/trayectoria-cajones.webp", paso=4, fuera=NOVE, dist=.35, spp=SPP, edge=.01)
C = grupo("recuerdos", F("profesor", "salud", "tienda", "titulos", "sistemas"), 1024 if want("recuerdos") else 0, f"{OUT}/trayectoria-recuerdos.webp", paso=3, fuera=NOVE, dist=.16, spp=SPP, edge=.006)
mu, fl = Part("muro"), Part("suelo"); mu.fuera = fl.fuera = np.array(NOVE, float); muro(mu); mu.build(); suelo(fl); fl.build().planar(4.4, FC); som = bulto("bulto") if want("muro") or want("suelo") else None
for q, k, d in ((mu, "muro", .7), (fl, "suelo", .9)):
    if want(k): ver(q.ob, som, mu.ob if q is fl else fl.ob); q.bake(1024, f"{OUT}/trayectoria-{k}.webp", d, SPP, .008)
save(A + B + C + [mu, fl], f"{OUT}/trayectoria.bin")
