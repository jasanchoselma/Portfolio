"""Escena de Auditoría: una sala con dos paredes donde cada objeto es una comprobación de la web.

Uso:  pip install bpy pillow numpy
      python tools/blender/auditoria.py [muestras] [texturas]      →  vendor/3d/auditoria.bin y vendor/3d/auditoria-*.webp
Los sitios de SITIO son los mismos que los de tools/auditoria.js.
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
random.seed(7); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d")
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
JUNTA = mat("#46301F", .7); ESM, ESM2, CAM, MADERA = mat("#24524F", .36), mat("#1B3E3C", .42), mat("#A9A190", .85), [mat(c, .5) for c in ("#573621", "#5F3D25", "#502F1A", "#664229", "#5A3822")]


def poli(pts):                                                      # contorno cualquiera; el bisel mete cada vértice hacia dentro
    a = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1])); P = [Vector(q) for q in (pts if a > 0 else pts[::-1])]; n = len(P)

    def f(i, hole=False):
        k, q = -i if hole else i, []
        for j in range(n):
            u, v = (P[j] - P[j - 1]).normalized(), (P[(j + 1) % n] - P[j]).normalized(); a, b = Vector((-u.y, u.x)), Vector((-v.y, v.x)); q.append(tuple(P[j] + (a + b) * (k / max(.35, 1 + a.dot(b)))))
        return q[::-1] if hole else q
    return f


def letrero(p, w, h, x=0, y=0, z=0, m=STEEL):                       # marco fino para un rótulo que dibuja la web
    with p.at(x, y, z): p.plate(rrect(w + .05, h + .05, .012), .012, m, .004, [rrect(w, h, .004)], seg=1); p.box(w + .01, h + .01, .004, SAND, 0, 0, -.007, .001)


def mesa(p, w=1.6, d=.8, cajones=1):
    with p.at(0, .76, 0, rx=-pi / 2): p.plate(rrect(w, d, .07, seg=5), .045, WOOD, .012, seg=3, bb=.01)
    p.box(w - .16, .05, d - .16, GRAPH, 0, .69, 0, .008)
    for s in (-1, 1):
        if s == cajones: continue
        x = s * (w / 2 - .1); p.tube([(x, .69, -d / 2 + .12), (x, .05, -d / 2 + .1), (x, .017, -d / 2 + .14), (x, .017, d / 2 - .14), (x, .05, d / 2 - .1), (x, .69, d / 2 - .12)], .017, CHROME, 9, 4)
    if cajones:
        with p.at(cajones * (w / 2 - .27), 0, 0):
            p.box(.42, .58, d - .14, CREAM, 0, .37, 0, .014, seg=2); p.box(.36, .08, d - .2, INK, 0, .045, 0, .006)
            for i in range(3):
                with p.at(0, .56 - i * .18, d / 2 - .068): p.plate(rrect(.37, .16, .012), .012, BEIGE, .005, seg=2); p.box(.12, .018, .024, CHROME, 0, .02, .014, .005); p.box(.09, .028, .004, PAPER, 0, -.035, .001, .001)
            for i, m in enumerate(SIX): p.box(.006, .013, d - .3, m, cajones * .212, .58 - i * .013, 0, .001)


# ------------------------------------------------------------------ 0 · TLS: caja fuerte
def caja(p):
    p.box(1.26, .1, 1.06, INK, 0, .05, 0, .012)
    with p.at(0, .72, .44): p.plate(rrect(1.2, 1.24, .06, seg=4), .92, ESM, .004, [rrect(.94, .96, .03)], seg=2, bb=.04)
    with p.at(0, .72, .5): p.plate(rrect(1.2, 1.24, .06, seg=4), .06, ESM, .018, [rrect(.9, .92, .03)], seg=3)
    with p.at(0, .72, .503): p.plate(rrect(1.1, 1.14, .035, seg=4), .008, BRASS, .003, [rrect(1.075, 1.115, .03, seg=4)], seg=1)
    p.box(.96, .98, .03, INK, 0, .72, -.42, .002); p.box(.94, .02, .74, STEEL, 0, .6, -.03, .004); p.box(.94, .02, .8, SOFT, 0, .25, 0, .002)
    for i in range(5): p.box(.09, .06, .26, GOLD, -.3 + (i % 3) * .1 + (i // 3) * .05, .295 + (i // 3) * .062, .15, .012)
    for i, m in enumerate((BLUE, SAND, RED, SAND)): p.box(.05, .26 - i % 2 * .04, .3, m, .12 + i * .056, .39 - i % 2 * .02, .1, .006)
    for y in (.36, 1.08): p.cyl(.028, .2, CHROME, -.53, y, .54, Y, 16); p.cyl(.034, .02, BRASS, -.53, y, .54, Y, 16)
    with p.at(0, 1.341, .06, rx=-pi / 2): p.plate(rrect(.5, .2, .02), .008, BRASS, .003, seg=1); p.box(.42, .02, .004, ESM2, 0, .03, .001, .001); p.box(.3, .02, .004, ESM2, 0, -.03, .001, .001)


def pcaja(p):                                                       # puerta, con la bisagra en x = 0
    with p.at(.49, 0, .1):
        p.plate(rrect(.96, .98, .04, seg=4), .1, ESM, .016, seg=3, bb=.006)
        with p.at(0, 0, .005): p.plate(rrect(.84, .86, .03, seg=4), .008, BRASS, .002, [rrect(.815, .835, .025, seg=4)], seg=1)
        letrero(p, .34, .09, 0, .3, .008, BRASS); [screw(p, x * .38, y * .39, .002, .014, BRASS) for x in (-1, 1) for y in (-1, 1)]
        with p.at(-.2, -.04, 0): p.lathe([(.125, 0), (.125, .006), (.115, .012), (0, .012)], CHROME, 32)
        with p.at(.2, -.04, 0): p.lathe([(.06, 0), (.06, .02), (.03, .03), (.026, .05), (0, .05)], CHROME, 24)
    with p.at(.49, 0, -.014, ry=pi): p.plate(rrect(.8, .82, .03), .02, ESM2, .008, seg=2); [p.box(.62, .03, .02, STEEL, 0, y, .006, .004) for y in (-.2, .2)]; p.cyl(.11, .03, STEEL, 0, 0, .012, Z, 24)
    for y in (-.3, 0, .3): p.cyl(.026, .1, CHROME, .97, y, .045, X, 14)


def volante(p):
    p.ring(.15, .015, CHROME, 40, 9)
    for k in range(5):
        a = k * 2 * pi / 5; p.tube([(0, 0, 0), (.15 * math.cos(a), .15 * math.sin(a), 0)], .011, CHROME, 8, 0)
        with p.at(.15 * math.cos(a), .15 * math.sin(a), 0): p.cyl(.02, .04, BRASS, 0, 0, .012, Z, 12)
    p.lathe([(.04, -.03), (.04, .015), (.028, .028), (0, .028)], BRASS, 22)


def dial(p):
    p.lathe([(.105, 0), (.1, .02), (.086, .03), (.05, .03), (.045, .055), (.036, .06), (0, .06)], GRAPH, 40)
    for k in range(20):
        a = k * pi / 10; l = .022 if k % 5 == 0 else .012
        with p.at(math.cos(a) * (.095 - l / 2), math.sin(a) * (.095 - l / 2), .0305, rz=a): p.box(l, .004, .003, CREAM, bevel=.0005)
    p.box(.008, .034, .004, RED, 0, .018, .061, .001)


# ------------------------------------------------------------------ 1 · DNS: archivador de fichas
CX, CY = [-.54, -.18, .18, .54], [1.06, .8, .54, .28]


def archivador(p):
    for sx in (-1, 1):
        for sz in (-1, 1):
            with p.at(sx * .64, .0, sz * .18, rx=pi / 2): p.lathe([(.03, -.17), (.018, 0), (0, 0)], WOOD2, 12)
    p.box(1.5, 1.1, .52, WOOD2, 0, .7, 0, .014, seg=2); p.box(1.56, .045, .6, WOOD, 0, 1.27, .01, .014, seg=2); p.box(1.52, .03, .54, WOOD, 0, .155, 0, .008)
    for i, y in enumerate(CY):
        for j, x in enumerate(CX):
            if (i, j) == (1, 1): p.box(.34, .24, .012, INK, x, y, .256, .001); continue
            frente(p, x, y, .26)
    # encima: tarro de galletas vacío (el cristal lo pone la web), libros y una lámpara verde
    with p.at(-.46, 1.292, .04, rx=-pi / 2): p.lathe([(.15, 0), (.15, .012), (.14, .02), (0, .02)], BRASS, 30)
    with p.at(-.46, 1.62, .04, rx=-pi / 2): p.lathe([(.125, -.02), (.135, -.012), (.135, .02), (.12, .035), (.04, .042), (.02, .05), (.03, .068), (.022, .085), (0, .088)], RED, 30)
    for i, (m, w) in enumerate(((BLUE, .4), (CREAM, .36), (AMBER, .38))):
        with p.at(.42, 1.315 + i * .046, .02, ry=.1 - i * .13): p.box(w, .042, .27, m, bevel=.006); p.box(w - .014, .032, .262, PAPER, .0, 0, .008, .002)


def frente(p, x=0, y=0, z=0):
    with p.at(x, y, z):
        p.box(.342, .242, .03, WOOD, 0, 0, .0, .008, seg=2)
        with p.at(0, .035, .022): p.plate(rrect(.2, .085, .01), .009, BRASS, .003, [rrect(.172, .058, .004)], seg=1)
        with p.at(0, -.062, .015): p.lathe([(.022, 0), (.012, .006), (.012, .016), (.024, .026), (.02, .036), (0, .038)], BRASS, 16)


def cajon(p):
    frente(p); L = .46
    for s in (-1, 1): p.box(.012, .17, L, WOOD2, s * .155, -.02, -L / 2, .003)
    p.box(.31, .012, L, WOOD2, 0, -.1, -L / 2, .002); p.box(.31, .17, .012, WOOD2, 0, -.02, -L, .003)
    for i in range(17):
        with p.at(0, -.015 + random.uniform(-.004, .004), -.05 - i * .023, rx=-.12): p.box(.28, .15, .006, PAPER, bevel=.001); i % 3 == 0 and p.box(.06, .026, .0095, [RED, BLUE, GREEN, AMBER][i // 3 % 4], -.1 + (i // 3 % 4) * .066, .084, 0, .001)


# ------------------------------------------------------------------ 2 · security.txt: teléfono de aviso
def telefono(p):
    p.box(.8, 1.1, .05, WOOD, 0, 0, .025, .016, seg=2)
    with p.at(0, 0, .058): p.plate(rrect(.7, 1, .03, seg=4), .012, GRAPH, .005, seg=1)
    letrero(p, .54, .1, 0, -.4, .07, BRASS)
    with p.at(.06, .06, .06):
        with p.at(0, 0, .13): p.plate(rrect(.4, .62, .07, seg=5), .13, RED, .03, seg=4, bb=.004)
        with p.at(0, -.06, .13): p.lathe([(.14, 0), (.14, .012), (.13, .018), (0, .018)], CHROME, 40); p.lathe([(.122, .018), (.118, .026), (0, .026)], CREAM, 40); p.lathe([(.04, .026), (.036, .034), (0, .034)], RED, 24)
        for k in range(10): a = .7 + k * .53; p.cyl(.015, .003, INK, .085 * math.cos(a), -.06 + .085 * math.sin(a), .157, Z, 14)
        for i in range(4): p.box(.16, .01, .004, INK, 0, .15 + i * .024, .131, .002)
        for s in (-1, 1):
            with p.at(s * .1, .37, .06): p.lathe([(.082, -.03), (.08, 0), (.062, .032), (.03, .048), (0, .05)], BRASS, 26); p.cyl(.012, .02, CHROME, 0, 0, .055, Z, 10)
        p.box(.03, .07, .03, CHROME, 0, .35, .06, .006)
        for y in (.2, -.1): p.box(.1, .05, .06, SOFT, -.23, y, .06, .012)
    q = []
    for k in range(150): t = k / 149; a = t * 2 * pi * 15; x = -.17 + .2 * t; y = -.2 - math.sin(t * pi) * .11; q.append((x + math.cos(a) * .02, y + math.sin(a) * .02, .1 + .02 * math.cos(a)))
    p.tube(q, .0075, INK, 5, 0)


def auricular(p):                                                   # vertical, con el centro en el asa
    p.tube([(0, .2, 0), (0, .15, .045), (0, 0, .062), (0, -.15, .045), (0, -.2, 0)], .032, RED, 12, 5)
    for s in (-1, 1):
        with p.at(0, s * .2, -.012, rx=pi): p.lathe([(.058, -.034), (.066, -.02), (.066, .012), (.056, .022), (0, .022)], RED, 24)
    p.cyl(.012, .05, INK, 0, -.25, 0, Y, 10)


# ------------------------------------------------------------------ 3 · cabeceras: robot con escudo
def robot(p):
    for s in (-1, 1):
        with p.at(s * .17, 0, 0):
            p.box(.24, .13, .38, GRAPH, 0, .07, .03, .035, seg=3); p.box(.18, .03, .05, AMBER, 0, .05, .215, .008)
            for i in range(6): p.ring(.066, .02, SOFT, 22, 8, 0, .16 + i * .045, 0, rx=pi / 2)
    p.box(.5, .14, .3, GRAPH, 0, .5, 0, .04, seg=3)
    with p.at(0, .9, .22): p.plate(rrect(.7, .68, .12, seg=6), .44, CREAM, .05, seg=5, bb=.05)
    with p.at(0, .93, .224): p.plate(rrect(.5, .4, .04, seg=4), .012, GRAPH, .006, [circ(.075, -.13, .07, 26), rrect(.18, .1, .01, .11, .1)], seg=1)
    with p.at(-.13, 1.0, .214): p.lathe([(.08, 0), (0, 0)], CREAM, 26); [p.box(.004, .016, .002, INK, .058 * math.cos(a), .058 * math.sin(a), .001, .0005, rz=a - pi / 2) for a in [pi * .15 + k * pi * .175 for k in range(5)]]; p.box(.005, .055, .003, RED, -.012, .02, .003, .0005, rz=.5)
    p.box(.2, .12, .004, INK, .11, 1.03, .212, .001)
    for i in range(3): p.box(.05, .028, .014, [CREAM, CREAM, RED][i], .04 + i * .07, .93, .23, .006)
    for i in range(6): p.box(.4, .009, .004, INK, 0, .85 - i * .02, .2245, .001)
    for i, m in enumerate(SIX): p.box(.12, .009, .004, m, -.22, .655 - i * .009, .2205, .001)
    p.cyl(.1, .08, GRAPH, 0, 1.27, 0, Y, 26); p.ring(.1, .014, CHROME, 28, 7, 0, 1.25, 0, rx=pi / 2)
    for s in (-1, 1): p.cyl(.09, .08, GRAPH, s * .375, 1.09, 0, X, 26)


def cabeza(p):                                                      # apoyada en el cuello
    with p.at(0, .2, .2): p.plate(rrect(.54, .36, .1, seg=6), .4, CREAM, .045, seg=5, bb=.045)
    with p.at(0, .22, .206): p.plate(rrect(.44, .19, .07, seg=5), .014, GRAPH, .006, [rrect(.38, .13, .05, seg=5)], seg=1)
    p.box(.4, .15, .004, INK, 0, .22, .192, .001); [p.box(.02, .035, .006, SHADE, -.075 + i * .03, .07, .201, .002) for i in range(6)]
    for s in (-1, 1): p.cyl(.07, .05, AMBER, s * .285, .21, 0, X, 24); p.cyl(.04, .03, GRAPH, s * .315, .21, 0, X, 18)
    p.cyl(.05, .03, GRAPH, 0, .39, 0, Y, 20); p.cyl(.011, .16, CHROME, 0, .47, 0, Y, 10); p.cyl(.036, .06, RED, 0, .57, 0, Y, 20, .02)


def mano(p, y):
    p.cyl(.05, .05, GRAPH, 0, y, 0, Y, 18)
    for k in range(3):
        a = k * 2 * pi / 3 + .5; x, z = math.sin(a), math.cos(a); p.tube([(x * .03, y - .02, z * .03), (x * .065, y - .07, z * .065), (x * .03, y - .13, z * .03)], .014, CHROME, 8, 4)


def brazo(p):                                                       # cuelga del hombro
    p.cyl(.1, .05, CREAM, 0, 0, 0, X, 26); [p.ring(.05, .017, SOFT, 18, 7, 0, -.1 - i * .036, 0, rx=pi / 2) for i in range(5)]
    p.cyl(.07, .2, CREAM, 0, -.38, 0, Y, 24, .016); mano(p, -.5)


def escudo(p):                                                      # brazo doblado hacia delante con el escudo
    p.cyl(.1, .05, CREAM, 0, 0, 0, X, 26); [p.ring(.05, .017, SOFT, 18, 7, 0, -.09 - i * .034, .008 * i, rx=pi / 2 - i * .12) for i in range(5)]
    p.tube([(0, -.24, .04), (0, -.3, .1), (0, -.31, .26)], .062, CREAM, 16, 4)
    E = [(0, .4), (.1, .375), (.2, .35), (.31, .345), (.32, .2), (.315, .05), (.28, -.12), (.2, -.27), (.1, -.37), (0, -.43)]; E = E + [(-x, y) for x, y in E[-2:0:-1]]; k = lambda q: poli([(x * q, y * q) for x, y in E])
    with p.at(0, -.2, .36):
        p.plate(k(1), .05, CHROME, .016, [k(.87)], seg=3, bb=.01); p.plate(k(.9), .04, BLUE, .004, seg=1)
        with p.at(0, .0, .012):
            p.box(.2, .16, .03, BRASS, 0, -.05, 0, .014, seg=2); p.tube([(-.06, .02, 0), (-.06, .09, 0)] + [(-.06 * math.cos(a), .09 + .06 * math.sin(a), 0) for a in [pi * i / 8 for i in range(1, 8)]] + [(.06, .09, 0), (.06, .02, 0)], .016, STEEL, 9, 0)
            p.cyl(.016, .006, INK, 0, -.035, .017, Z, 12); p.box(.012, .04, .005, INK, 0, -.062, .016, .001)


# ------------------------------------------------------------------ 4 · OWASP: cinta con escáner
def escaner(p):
    p.box(2.3, .2, .62, CREAM, 0, .52, 0, .03, seg=3); p.box(2.1, .06, .5, GRAPH, 0, .4, 0, .01)
    for s in (-1, 1):
        for z in (-1, 1): p.cyl(.028, .38, CHROME, s * .95, .21, z * .2, Y, 14); p.cyl(.05, .03, RUBBER, s * .95, .016, z * .2, Y, 16)
        p.box(.03, .03, .4, STEEL, s * .95, .12, 0, .006); p.cyl(.052, .44, STEEL, s * 1.14, .625, 0, Z, 18)
    p.box(2.28, .03, .42, INK, 0, .663, 0, .012)
    for z in (-1, 1): p.box(2.3, .075, .035, ALU, 0, .665, z * .245, .012, seg=2); [screw(p, -1 + i * .5, .665, .2625, .01) for i in range(5) if z > 0 and i != 2]
    with p.at(.42, .96, 0, ry=pi / 2): p.plate(rrect(.7, .72, .12, seg=6), .84, CREAM, .03, [rrect(.44, .34, .03, 0, -.1)], seg=3, bb=.03)
    for s in (-1, 1): [p.box(.008, .26, .062, INK, s * .4, .9, -.17 + i * .068, .002) for i in range(6)]
    with p.at(0, 1.08, .368): p.plate(rrect(.6, .34, .04, seg=4), .02, GRAPH, .006, [rrect(.5, .24, .03, seg=4)], seg=2)
    for i in range(3): p.box(.06, .035, .016, [GREEN, CREAM, RED][i], .16 + i * .085 - .08, .84, .353, .006)
    p.box(.16, .035, .006, STEEL, -.17, .84, .351, .002)
    for i in range(14):                                             # franja de aviso del canto
        with p.at(-.39 + i * .06, .73, .3505, rz=-.5): p.box(.03, .055, .004, INK if i % 2 else AMBER, bevel=.0005)
    # cubo de lo que se retira
    with p.at(0, 0, .62):
        with p.at(0, .36, 0, rx=-pi / 2): p.plate(rrect(.5, .4, .05, seg=4), .34, RED, .01, [rrect(.45, .35, .04, seg=4)], seg=2, bb=.02)
        p.box(.46, .02, .36, INK, 0, .04, 0, .002); p.box(.34, .12, .005, CREAM, 0, .18, .2, .002)
        for i, (x, z, a) in enumerate(((-.12, .05, .3), (.06, -.05, -.5), (.13, .1, .9), (-.05, -.1, .1))):
            with p.at(x, .29 + i % 2 * .05, z, ry=a, rx=.3 * (i % 2)): p.box(.15, .15, .15, mat("#8E2B22", .5), bevel=.018, seg=2)


# ------------------------------------------------------------------ 5 · 404: puerta
def marco(p):
    with p.at(0, 0, .1): p.plate(rrect(1.24, 2.24, .02, 0, 1.12), .1, WOOD, .012, [rrect(1.0, 2.06, .004, 0, 1.06)], seg=2)
    p.box(1.02, 2.08, .01, INK, 0, 1.05, .006, .001); p.box(1.0, .03, .14, STEEL, 0, .016, .07, .004)
    p.box(.74, .27, .14, GRAPH, 0, 2.42, .07, .02, seg=2)
    with p.at(0, 2.42, .146): p.plate(rrect(.7, .23, .02), .01, STEEL, .004, [rrect(.63, .165, .01)], seg=1)


def puerta(p):                                                      # bisagra en x = 0 y la hoja hacia -x
    V = rrect(.62, .7, .02, -.48, 1.42)
    with p.at(0, 0, .05): p.plate(rrect(.96, 2.0, .008, -.48, 1.03), .05, WOOD2, .006, [V], seg=2, bb=.004)
    with p.at(0, 0, .062): p.plate(rrect(.69, .77, .02, -.48, 1.42), .014, BRASS, .004, [V], seg=1)
    with p.at(0, 0, .056): p.plate(rrect(.7, .46, .02, -.48, .68), .008, WOOD, .003, [rrect(.6, .36, .01, -.48, .68)], seg=1); p.plate(rrect(.86, .2, .006, -.48, .16), .008, BRASS, .003, seg=1)
    with p.at(0, 0, -.004, ry=pi): p.plate(rrect(.7, .46, .02, .48, .68), .01, WOOD, .003, [rrect(.6, .36, .01, .48, .68)], seg=1)
    for z in (.05, .0):
        with p.at(-.88, 1.0, z, ry=0 if z else pi): p.lathe([(.045, 0), (.045, .006), (.018, .012), (.018, .04), (.042, .056), (.044, .076), (.03, .092), (0, .096)], BRASS, 24)
    for y in (.3, 1.03, 1.76): p.cyl(.016, .12, BRASS, .0, y, .058, Y, 12)


# ------------------------------------------------------------------ 6 · humans.txt: máquina de escribir, y un robot de hojalata por robots.txt
def escritorio(p):
    mesa(p, 1.7, .82, -1)
    with p.at(.1, .76, .02):
        with p.at(0, 0, .0): p.box(.62, .07, .56, ESM, 0, .05, .0, .03, seg=3); [p.cyl(.03, .02, RUBBER, x * .24, .01, z * .2, Y, 12) for x in (-1, 1) for z in (-1, 1)]
        with p.at(0, .15, -.14): p.box(.62, .15, .26, ESM, 0, 0, 0, .045, seg=4)
        with p.at(0, .1, .13, rx=.34): p.box(.54, .02, .28, INK, 0, -.0, 0, .006)
        for r in range(4):
            for c in range(11 - r % 2):
                with p.at(-.225 + c * .045 + r % 2 * .022, .142 - r * .022, .03 + r * .057, rx=-pi / 2 + .12): p.lathe([(.0165, -.02), (.0185, -.002), (.0185, .003), (.015, .006), (0, .005)], CREAM if 0 < c < 10 - r % 2 else RED, 14)
        p.box(.24, .014, .03, CREAM, 0, .07, .262, .006); p.box(.3, .012, .03, CHROME, 0, .228, -.02, .004)
        for s in (-1, 1): p.cyl(.05, .02, INK, s * .17, .232, -.12, Y, 24); p.cyl(.02, .03, CHROME, s * .17, .236, -.12, Y, 14)
        letrero(p, .18, .035, 0, .15, -.004, BRASS)
    p.box(.24, .03, .32, PAPER, .62, .776, .06, .003, ry=-.15); p.box(.23, .006, .31, CREAM, .625, .793, .065, .001, ry=-.05); p.tube([(.56, .803, .0), (.68, .803, .14)], .008, AMBER, 7, 0)
    with p.at(-.6, .76, .1, ry=.35):                                 # robot de juguete, con su llave de cuerda
        for s in (-1, 1): p.box(.06, .1, .09, RED, s * .045, .05, .01, .01, seg=2); p.cyl(.02, .13, STEEL, s * .115, .2, 0, Y, 12); p.cyl(.026, .03, RED, s * .115, .125, 0, Y, 12)
        p.box(.18, .17, .12, STEEL, 0, .19, 0, .016, seg=2); p.box(.12, .08, .006, RED, 0, .2, .062, .003); [p.cyl(.013, .008, [AMBER, CREAM, GREEN][i], -.036 + i * .036, .205, .067, Z, 12) for i in range(3)]
        p.cyl(.03, .02, INK, 0, .285, 0, Y, 14); p.box(.13, .11, .11, STEEL, 0, .35, 0, .02, seg=3); [p.cyl(.02, .012, AMBER, s * .03, .36, .058, Z, 14) for s in (-1, 1)]; p.box(.06, .012, .006, INK, 0, .32, .056, .002); p.cyl(.006, .06, CHROME, 0, .43, 0, Y, 8); p.cyl(.013, .024, RED, 0, .46, 0, Y, 12)
    with p.at(-.42, 0, .86, ry=-2.6): silla(p)


def carro(p):                                                       # rodillo y sujetapapeles; se mueve a los lados al escribir
    p.cyl(.036, .56, INK, 0, 0, 0, X, 24); p.box(.62, .03, .06, STEEL, 0, -.045, -.01, .008)
    for s in (-1, 1): p.cyl(.042, .03, SOFT, s * .32, 0, 0, X, 20); p.box(.02, .06, .08, STEEL, s * .29, -.02, -.01, .006)
    p.tube([(-.31, .0, .03), (-.36, .02, .08), (-.4, .035, .15)], .009, CHROME, 8, 4); p.box(.03, .012, .05, CHROME, -.405, .037, .165, .005)
    p.box(.5, .01, .012, CHROME, 0, .03, .034, .003); [p.cyl(.012, .02, RUBBER, x, .03, .036, X, 12) for x in (-.16, .16)]


# ------------------------------------------------------------------ 7 · CLI: consola de tres monitores
def consola(p):
    C = [(-.42, 0), (.5, 0), (.5, .6), (.96, .7), (.96, .77), (.36, .95), (.3, 1.0), (.18, 1.86), (.1, 1.94), (-.34, 1.94), (-.42, 1.86)]
    for s in (-1, 1):
        with p.at(s * 1.7 + .03, 0, 0, ry=pi / 2): p.plate(poli([(-z, y) for z, y in C]), .06, WOOD, .012, seg=2, bb=.01)
    p.box(3.36, .1, .8, INK, 0, .05, -.0, .006); p.box(3.34, .56, .84, GRAPH, 0, .38, .04, .01)
    for i in range(4):
        with p.at(-1.25 + i * .833, .37, .47):
            p.plate(rrect(.78, .46, .02), .014, BEIGE, .006, seg=2)
            if i % 2: [p.box(.6, .018, .005, SHADE, 0, -.14 + k * .04, 0, .002) for k in range(7)]
            else: p.box(.14, .02, .026, CHROME, .0, .13, .012, .006); p.box(.12, .034, .004, PAPER, -.26, .15, .001, .001)
    with p.at(0, .82, .66, rx=-(pi / 2 - .29)):                       # tablero inclinado
        p.plate(rrect(3.34, .63, .02), .05, CREAM, .012, seg=2, bb=.01)
        for x in (-1.1, 1.1):
            with p.at(x, 0, .006):
                p.plate(rrect(.96, .46, .03), .006, GRAPH, .003, seg=1)
                for r in range(3):
                    for c in range(7):
                        if x < 0: p.box(.07, .055, .02, [CREAM, CREAM, SAND, SAND, AMBER, CREAM, RED][c] if r else CREAM, -.36 + c * .09, -.13 + r * .085, .006, .008, seg=2)
                if x < 0: [p.box(.16, .05, .004, INK, -.3 + i * .2, .165, .0, .001) for i in range(4)]
                else:
                    for i in range(6): p.box(.012, .3, .003, INK, -.36 + i * .085, -.02, 0, .001); p.box(.05, .03, .026, [CREAM, CREAM, RED, CREAM, AMBER, CREAM][i], -.36 + i * .085, -.12 + (i * 37 % 7) * .03, .008, .008, seg=2)
                    for i in range(4):
                        with p.at(.2 + i % 2 * .15, .1 - i // 2 * .17, 0): p.lathe([(.055, 0), (.055, .004), (.045, .006)], SHADE, 22); p.lathe([(.044, .004), (.04, .036), (.034, .042), (0, .042)], CREAM, 24); p.box(.006, .032, .004, INK, 0, .02, .043, .001)
        with p.at(0, -.09, .012, rx=pi / 2 - .0): teclado(p)
    p.box(3.34, .9, .5, BEIGE, 0, 1.43, -.12, .012)
    for x in (-1.1, 0, 1.1):
        with p.at(x, 1.42, .275, rx=-.139):
            p.plate(rrect(1.07, .84, .05, seg=4), .16, CREAM, .018, [rrect(.86, .66, .06, 0, .035, seg=5)], seg=3)
            with p.at(0, .035, -.014): p.plate(rrect(.88, .68, .05), .05, GRAPH, .001, [rrect(.79, .59, .07, seg=6)], seg=1)
            p.box(.2, .014, .006, INK, .32, -.365, 0, .002); p.box(.04, .022, .014, SAND, -.42, -.365, .004, .004); [p.box(.014, .034, .004, SHADE, -.3 + i * .035, -.365, 0, .001) for i in range(5)]
    with p.at(1.35, 1.88, -.12, rx=-pi / 2): p.lathe([(.13, 0), (.13, .02), (.11, .035), (0, .035)], GRAPH, 28)      # base del aviso luminoso
    with p.at(-1.2, 1.88, -.1, ry=.2): p.box(.42, .06, .28, CREAM, 0, .03, 0, .01); p.box(.36, .05, .26, BLUE, .02, .085, 0, .008)
    with p.at(-.35, 1.88, -.12, rx=-pi / 2): p.lathe([(.075, 0), (.095, .12), (.1, .13), (.088, .13), (.08, .1), (0, .1)], mat("#A85A36", .7), 24)
    for k in range(9):                                               # planta de la consola
        a = k * 2.4; r = .1 + k % 3 * .05; q = [(-.35, 1.97, -.12), (-.35 + math.cos(a) * r * .5, 2.12 + k % 3 * .04, -.12 + math.sin(a) * r * .5), (-.35 + math.cos(a) * r * 1.5, 2.14 + k % 4 * .05, -.12 + math.sin(a) * r * 1.3)]; hoja(p, q, .036)


def hoja(p, pts, w, m=None):                                        # hoja con nervio: dos tiras que se abren y se cierran
    m = m or [mat("#3F7A41", .55), mat("#2F6637", .55), mat("#55904B", .55)][int(abs(pts[-1][0] * 97)) % 3]; P = []; A = [Vector(q) for q in pts]; n = 7
    for k in range(n + 1): t = k / n; P.append((A[0] * (1 - t) ** 2 + A[1] * 2 * t * (1 - t) + A[2] * t * t, w * math.sin(pi * min(1, .12 + t * .88)) + .002))
    V, T = [], []
    for k, (c, r) in enumerate(P):
        d = (P[min(k + 1, n)][0] - P[max(k - 1, 0)][0]).normalized(); s = d.cross(Vector((0, 1, 0)));  s = (s if s.length > .05 else Vector((1, 0, 0))).normalized(); u = s.cross(d); V += [tuple(c - s * r + u * r * .35), tuple(c), tuple(c + s * r + u * r * .35)]
    for k in range(n):
        for j in (0, 1): a = k * 3 + j; T += [(a, a + 1, a + 4), (a, a + 4, a + 3), (a, a + 4, a + 1), (a, a + 3, a + 4)]
    V2 = V + [tuple(Vector(v) - Vector((0, .0015, 0))) for v in V]; nv = len(V); T2 = []
    for i, t in enumerate(T): T2.append(t if i % 4 < 2 else tuple(q + nv for q in t))
    p.tris(V2, T2, m, 80)


# ------------------------------------------------------------------ 8 · i18n: panel de paletas
def paletas(p):
    with p.at(0, 0, .16): p.plate(rrect(1.6, .86, .07, seg=5), .16, GRAPH, .02, [rrect(.56, .52, .02, -.32, .08), rrect(.56, .52, .02, .32, .08), rrect(1.2, .13, .02, 0, -.3)], seg=3)
    p.box(1.5, .78, .01, INK, 0, 0, .04, .001)
    for x in (-.32, .32):
        with p.at(x, .08, .166): p.plate(rrect(.61, .57, .03), .01, SOFT, .004, [rrect(.55, .51, .02)], seg=1)
        for s in (-1, 1): p.cyl(.022, .02, CHROME, x + s * .27, .08, .12, X, 14)
    [screw(p, x * .75, y * .37, .16, .014) for x in (-1, 1) for y in (-1, 1)]


# ------------------------------------------------------------------ 9 · a11y: placa en relieve
def placa(p):
    with p.at(0, 0, .06): p.plate(rrect(.86, .86, .13, seg=7), .06, CREAM, .014, [rrect(.77, .77, .1, seg=7)], seg=3); p.plate(rrect(.78, .78, .1, seg=6), .01, BLUE, .0, seg=1)
    with p.at(0, 0, .062):
        with p.at(0, .235, 0): p.lathe([(.066, 0), (.066, .02), (.056, .03), (0, .034)], CREAM, 28)
        p.tube([(-.23, .11, .008), (-.1, .13, .008), (.1, .13, .008), (.23, .11, .008)], .034, CREAM, 12, 4)
        p.box(.12, .22, .05, CREAM, 0, .03, .0, .022, seg=3)
        for s in (-1, 1): p.tube([(s * .035, -.05, .008), (s * .07, -.16, .008), (s * .125, -.29, .008)], .036, CREAM, 12, 4)


# ------------------------------------------------------------------ 10 · privacidad: cámara con la tapa puesta
def soporte(p):                                                     # sale de la esquina hacia +z
    with p.at(0, 0, .03): p.plate(rrect(.2, .26, .03), .03, SOFT, .008, seg=2); [screw(p, x * .07, y * .09, 0, .01) for x in (-1, 1) for y in (-1, 1)]
    p.tube([(0, 0, .02), (0, -.02, .16), (0, .06, .3), (0, .13, .32)], .026, CHROME, 12, 5); p.cyl(.05, .04, GRAPH, 0, .14, .32, Y, 20)


def camara(p):                                                      # gira sobre su apoyo
    p.box(.24, .2, .52, CAM, 0, .12, .06, .04, seg=4); p.box(.3, .02, .62, CAM, 0, .245, .1, .009, seg=2); p.box(.18, .14, .03, GRAPH, 0, .12, -.2, .01)
    with p.at(0, .12, .32): p.lathe([(.095, -.03), (.095, .05), (.085, .06), (.075, .05), (.07, .02), (0, .02)], GRAPH, 30); p.lathe([(.05, .02), (.04, .034), (0, .04)], mat("#1C2B45", .08), 26)
    for s in (-1, 1): [p.box(.004, .012, .2, SHADE, s * .1205, .08 + i * .03, .0, .001) for i in range(3)]


def tapa(p):                                                        # bisagra arriba; cerrada, tapa el objetivo
    with p.at(0, -.1, 0): p.lathe([(.108, -.03), (.108, .012), (.098, .022), (0, .024)], RED, 32); p.box(.13, .022, .008, CREAM, 0, 0, .025, .003, rz=.785); p.ring(.07, .007, CREAM, 28, 6, 0, 0, .024)
    p.cyl(.014, .12, CHROME, 0, .01, 0, X, 12)


# ------------------------------------------------------------------ 11 · F12: portátil
def banco(p):
    mesa(p, 1.6, .8, 1)
    with p.at(-.08, .76, .04):
        p.box(.78, .075, .54, CREAM, 0, .045, 0, .018, seg=3); p.box(.7, .006, .27, GRAPH, 0, .083, -.05, .002)
        for r in range(5):
            for c in range(14): p.box(.042, .012, .04, SAND if c in (0, 13) or r == 0 else CREAM, -.312 + c * .048, .09, -.155 + r * .052, .004)
        p.cyl(.04, .02, AMBER, 0, .085, .17, Y, 24, .009); [p.box(.09, .01, .05, SAND, s * .1, .085, .17, .004) for s in (-1, 1)]
        for s in (-1, 1): p.cyl(.022, .1, GRAPH, s * .27, .088, -.25, X, 14)
        for i, m in enumerate(SIX): p.box(.05, .006, .004, m, -.33, .063 - i * .006, .27, .0005)
    with p.at(.56, .76, .16): taza(p)
    with p.at(-.64, .775, .1, ry=.4):                                # lupa
        p.ring(.095, .012, CHROME, 36, 8, 0, .0, 0, rx=pi / 2); p.tube([(0, 0, .1), (0, 0, .27)], .016, INK, 10, 0); p.cyl(.02, .03, BRASS, 0, 0, .115, Z, 14)
    for i, m in enumerate((RED, CREAM)):
        with p.at(.52, .782 + i * .04, -.2, ry=.2 - i * .35): p.box(.32, .036, .24, m, bevel=.005); p.box(.31, .028, .234, PAPER, 0, 0, .006, .002)


def pantalla(p):                                                    # tapa del portátil, bisagra abajo
    with p.at(0, .27, .0): p.plate(rrect(.78, .52, .03, seg=4), .045, CREAM, .012, [rrect(.68, .42, .02)], seg=3, bb=.012, back=True)
    with p.at(0, .27, -.006): p.plate(rrect(.69, .43, .02), .01, GRAPH, .001, [rrect(.63, .37, .02)], seg=1)
    p.box(.7, .44, .012, INK, 0, .27, -.03, .002)


# ------------------------------------------------------------------ impresora del informe y planta de suelo
def impresora(p):
    mesa(p, 1.1, .72, 0); p.box(.86, .02, .5, SOFT, 0, .24, 0, .006); p.box(.4, .12, .4, PAPER, 0, .31, 0, .004); [p.box(.402, .003, .402, SAND, 0, .27 + i * .02, 0, .0005) for i in range(5)]
    with p.at(0, .76, -.04):
        p.box(.9, .16, .48, BEIGE, 0, .095, 0, .035, seg=4); p.box(.9, .07, .24, CREAM, 0, .2, -.1, .025, seg=3); p.box(.74, .03, .16, INK, 0, .176, .1, .004)
        p.cyl(.038, .72, INK, 0, .2, .09, X, 22); [p.cyl(.048, .03, SOFT, s * .45, .2, .09, X, 20) for s in (-1, 1)]
        p.box(.72, .012, .02, CHROME, 0, .222, .14, .004); p.box(.09, .05, .06, GRAPH, -.12, .215, .14, .01)
        for i in range(3): p.box(.055, .012, .03, [CREAM, CREAM, GREEN][i], .24 + i * .07, .178, .2, .004)
        for i in range(7): p.box(.02, .06, .006, SHADE, -.36 + i * .032, .1, .239, .002)
        letrero(p, .2, .035, .02, .1, .242, STEEL)


def planta(p):
    with p.at(0, 0, 0, rx=-pi / 2): p.lathe([(.17, 0), (.24, .34), (.255, .36), (.255, .42), (.235, .42), (.225, .38), (0, .38)], CREAM, 40); [p.lathe([(.1936 + i * .00453, .1 + i * .022), (.1981 + i * .00453, .122 + i * .022)], m, 40) for i, m in enumerate(SIX)]
    for k in range(17):
        a = k * 2.4; r = .1 + k % 4 * .07; h = 1.15 - k % 5 * .1; hoja(p, [(math.cos(a) * .04, .38, math.sin(a) * .04), (math.cos(a) * r * .6, .38 + h * .75, math.sin(a) * r * .6), (math.cos(a) * r * 2.1, .38 + h * .8 - r * .5, math.sin(a) * r * 2.1)], .062)


# ------------------------------------------------------------------ sala: suelo y paredes
PA = dict(caja=(3.7, 0, -2.75, 0), archivador=(-3.45, 0, -3.5, 0), telefono=(1.95, 1.3, -3.84, 0), robot=(3.9, 0, 1.25, .35), escaner=(-.9, 0, 2.35, 0), marco=(-4.84, 0, -.3, pi / 2), escritorio=(-2.05, 0, -.75, 0), consola=(-.6, 0, -3.25, 0), paletas=(3.7, 2.14, -3.84, 0),
          placa=(-4.84, 1.7, -2.5, pi / 2), soporte=(-4.8, 2.28, -3.8, pi / 4), banco=(1.6, 0, -.75, 0), impresora=(-4.1, 0, 2.35, .5), planta=(4.45, 0, -1.2, 0))


def suelo(p):
    with p.at(0, 0, 0, rx=-pi / 2):
        with p.at(0, 0, -.002): p.plate(rrect(10, 8, .12, seg=6), .2, mat("#8E8A81", .5, .05), 0, seg=1)
        p.plate(rrect(10.24, 8.24, .22, seg=8), .26, mat("#B7B3A8", .42, .6), .02, [rrect(9.94, 7.94, .1, seg=6)], seg=2)


def muros(p):
    H = 2.72
    for largo, sitio in ((10, dict(x=0, z=-3.86)), (8, dict(x=-4.86, z=0, ry=pi / 2))):
        with p.at(**sitio):
            p.box(largo + .2, H, .1, JUNTA, 0, H / 2, -.057, .01); n = round(largo / .5)
            for i in range(n):
                w = largo / n; x = -largo / 2 + w * (i + .5); m = MADERA[(i * 7 + i // 3) % 5]
                with p.at(x, 1.86, 0): p.plate(rrect(w - .016, 1.6, .003), .03, m, .003, seg=1)
                with p.at(x, .46, 0): p.plate(rrect(w - .016, .72, .003), .03, MADERA[(i * 3 + 2) % 5], .003, seg=1)
            for i, m in enumerate(SIX): p.box(largo, .036, .02, m, 0, 1.03 - i * .036, .002, .002)      # la franja de color, de lado a lado
            p.box(largo, .12, .035, INK, 0, .06, .01, .008); c = .29 if largo < 10 else 0; p.box(largo + .2 - c, .06, .2, SHADE, -c / 2, H, -.05, .014, seg=2)      # el del lado corto acaba donde empieza el otro
    for x, z in ((5.02, -3.92), (-4.92, 4.02)): p.box(.12 if z < 0 else .22, H + .03, .22 if z < 0 else .12, SHADE, x, H / 2, z, .014, seg=2)
    with p.at(1.95, 2.3, -3.85):                                     # reloj: las agujas las pone la web
        p.lathe([(.27, 0), (.27, .05), (.255, .065), (.24, .05)], GRAPH, 48); p.lathe([(.242, .04), (0, .04)], CREAM, 48)
        for k in range(12):
            a = k * pi / 6; l = .05 if k % 3 == 0 else .028
            with p.at(math.sin(a) * (.225 - l / 2), math.cos(a) * (.225 - l / 2), .041, rz=-a): p.box(.012 if k % 3 == 0 else .007, l, .003, INK, bevel=.0005)
    with p.at(-4.85, 1.62, 1.0, ry=pi / 2): p.box(.56, .74, .03, CREAM, 0, 0, .015, .006); p.box(.6, .05, .045, RED, 0, .37, .02, .01); [p.ring(.018, .005, CHROME, 14, 6, -.2 + i * .08, .385, .04, ry=pi / 2) for i in range(6)]      # calendario
    with p.at(-4.85, 1.72, 2.0, ry=pi / 2): p.box(.8, 1.12, .012, INK, 0, 0, .012, .001)      # cartel
    with p.at(-4.85, 1.72, 2.0, ry=pi / 2):
        with p.at(0, 0, .04): p.plate(rrect(.84, 1.16, .01), .04, GRAPH, .006, [rrect(.76, 1.08, .004)], seg=1)
    p.tube([(1.62, .78, -3.83), (1.62, .3, -3.83), (1.5, .2, -3.8), (1.2, .16, -3.75)], .02, CHROME, 8, 4)


def bulto(nombre):                                                  # todo lo de la sala en su sitio, solo para que haga sombra al hornear
    q = Part(nombre)
    for n, (x, y, z, a) in PA.items():
        with q.at(x, y, z, ry=a): globals()[n](q)
    with q.at(3.7 - .47, .72, -2.24): pcaja(q)
    with q.at(-4.78, 0, -.78, ry=pi / 2): puerta(q)
    V = np.array(q.v); me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(v) for v in V], [], [(i, i + 1, i + 2) for i in range(0, len(V), 3)]); ob = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(ob); return ob


# ------------------------------------------------------------------ montaje
want = lambda k: not ONLY or k in ONLY
def ver(*obs):
    for o in bpy.context.scene.objects: o.hide_render = o not in obs


F = lambda *ns: {n: globals()[n] for n in ns}
fijos = F("caja", "archivador", "telefono", "robot", "escaner", "marco", "escritorio", "consola", "paletas", "placa", "soporte", "banco", "impresora", "planta")
movil = F("pcaja", "volante", "dial", "cajon", "auricular", "cabeza", "brazo", "escudo", "puerta", "carro", "camara", "tapa", "pantalla")
A = grupo("fijos", fijos, 2048 if want("fijos") else 0, f"{OUT}/auditoria-fijos.webp", paso=5, fuera=((0, 0, -1), (0, -1, 0)), dist=.28, spp=SPP, edge=.009)
B = grupo("moviles", movil, 1024 if want("moviles") else 0, f"{OUT}/auditoria-moviles.webp", paso=4, dist=.16, spp=SPP, edge=.008)
mu, fl = Part("muros"), Part("suelo"); mu.fuera = np.array(((0, 0, -1), (-1, 0, 0), (0, -1, 0)), float); muros(mu); mu.build(); suelo(fl); fl.build().planar(5.2); som = bulto("bulto") if want("muros") or want("suelo") else None
for q, k, d, e in ((mu, "muros", .4, .006), (fl, "suelo", .8, .006)):
    if want(k): ver(q.ob, som, mu.ob if q is fl else fl.ob); q.bake(1024, f"{OUT}/auditoria-{k}.webp", d, SPP, e)
save(A + B + [mu, fl], f"{OUT}/auditoria.bin")
