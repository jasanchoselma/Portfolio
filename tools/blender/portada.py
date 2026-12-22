"""Mapa de la portada: una maqueta por bloque de prácticas, el router del centro y lo que va por el aire.

Uso:  pip install bpy pillow numpy
      python tools/blender/portada.py [muestras] [maquinas,islas,moviles,suelos|none]   →  vendor/3d/portada.bin y vendor/3d/portada-*.webp
El sitio de cada máquina (MAQ) y las medidas de cada maqueta (ISLA) están también en tools/hero_map.js.
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
random.seed(7); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d")
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)

# ancho, fondo, columnas y filas de teclas
ISLA = dict(sri=(5.6, 3.9, 6, 1), samba=(7.4, 4.5, 7, 2), docker=(7.6, 4.6, 8, 2), aws=(5.4, 4.4, 6, 2), pfsense=(5.6, 4.5, 5, 2), wazuh=(5.6, 4.5, 6, 2))
# máquinas en el orden de LAB_MAP: pieza, x, z, giro
MAQ = dict(
    sri=[("servidor", -.95, -.9, .06), ("puestoa", .5, -.85, .05), ("puestob", 1.95, -.85, -.08)],
    samba=[("cortafuegos", -3.05, -1.2, .05), ("servidor", -2.0, -1.2, 0), ("servidor", -1.12, -1.2, 0), ("puestoa", 1.3, -1.0, .04), ("puestob", 2.75, -1.0, -.06)],
    docker=[("cortafuegos", -3.05, -1.3, .05), ("servidor", -2.05, -1.3, .03), None, ("puestoa", 1.85, -1.1, .04), ("puestob", 3.02, -1.1, -.05)],
    aws=[("servidor", -1.35, -1.0, .1), None],
    pfsense=[("cortafuegos", -1.45, -1.0, .12), ("servidor", .25, -1.1, 0), ("servidor", 1.62, -1.1, -.08)],
    wazuh=[("puestoa", -1.8, -.95, .1), ("servidor", 0, -.62, 0), ("puestob", 1.8, -.95, -.1)])
NT = dict(sri=6, samba=13, docker=16, aws=11, pfsense=9, wazuh=11)     # teclas de cada maqueta
BORDE = mat("#B9AD92", .5)
NIEBLA = mat('#AEB5C2', .95), mat('#5F6C88', .95)                      # nube: arriba y abajo
PASO, TILT, TEAL = .66, .17, mat("#3E7F86", .42)
BRICK = [mat(c, .82) for c in ("#8E4630", "#9C5038", "#7F3D2B", "#A65A3E")]; MORT, PIEDRA = mat("#B7A992", .85), mat("#C3B79F", .7)


_caja = Part.box
def caja(self, w, h, d, m, x=0, y=0, z=0, bevel=.008, r=None, seg=1, **k):      # los detalles diminutos, sin cantos: doce triángulos
    if bevel > .003 or r is not None: return _caja(self, w, h, d, m, x, y, z, bevel, r, seg, **k)
    a, b, c = w / 2, h / 2, d / 2; V = [(sx * a, sy * b, sz * c) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    with self.at(x, y, z, **k): self.tris(V, [(4, 5, 7), (4, 7, 6), (1, 0, 2), (1, 2, 3), (5, 1, 3), (5, 3, 7), (0, 4, 6), (0, 6, 2), (6, 7, 3), (6, 3, 2), (0, 1, 5), (0, 5, 4)], m)
Part.box = caja


def ladrillo(p, w, h, m, e=.018, b=.006):                           # cara biselada de un ladrillo: sale e del muro
    a, c = w / 2, h / 2; V = [(-a, -c, 0), (a, -c, 0), (a, c, 0), (-a, c, 0), (-a + b, -c + b, e), (a - b, -c + b, e), (a - b, c - b, e), (-a + b, c - b, e)]
    p.tris(V, [(4, 5, 6), (4, 6, 7)] + [t for k in range(4) for t in ((k, (k + 1) % 4, (k + 1) % 4 + 4), (k, (k + 1) % 4 + 4, k + 4))], m)


def cinto(p, W, D, r, y0, y1, m, seg=6):                            # franja que da la vuelta a un rectángulo redondeado
    pts = rrect(W, D, r, seg=seg)(0); n = len(pts); V = [(x, y0, -y) for x, y in pts] + [(x, y1, -y) for x, y in pts]; T = []
    for k in range(n): a, b = k, (k + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
    p.tris(V, T, m, 50)


def fila(cols, n, i): r = i // cols; k = min(cols, n - r * cols); return (i % cols - (k - 1) / 2) * PASO, r


def teclas_z(D, rows): return D / 2 - .36 - (rows * PASO + .42) / 2


def base(p, k, cuerpo=BEIGE, falda=True):                           # peana, borde claro, franja de colores y caja del teclado
    W, D, cols, rows = ISLA[k]
    with p.at(0, .03, 0, rx=-pi / 2): p.plate(rrect(W, D, .5, seg=6), .12, BORDE, .035, [rrect(W - .34, D - .34, .36, seg=6)], seg=2)
    if falda:
        cinto(p, W - .02, D - .02, .49, -.5, -.05, cuerpo); cinto(p, W + .012, D + .012, .506, -.55, -.46, INK)
        for i, m in enumerate(SIX): cinto(p, W + .004, D + .004, .502, -.17 - i * .034, -.136 - i * .034, m)
    w, d = cols * PASO + .4, rows * PASO + .4; z = teclas_z(D, rows)
    with p.at(0, .3 if rows > 1 else .24, z, rx=TILT):
        with p.at(rx=-pi / 2): p.plate(rrect(w, d, .13, seg=4), .3, BORDE, .05, [rrect(cols * PASO + .07, rows * PASO + .07, .05, seg=2)], seg=3, bb=.02)
        p.box(cols * PASO + .07, .02, rows * PASO + .07, SOFT, 0, -.13, 0, .002)
        for i, m in enumerate(SIX): p.box(.05, .012, .05, m, -w / 2 + .3 + i * .05, .003, d / 2 - .1, .003)
        if NT[k] % cols:                                             # fila incompleta: teclas lisas a los lados
            lib = (cols - NT[k] % cols) / 2 * PASO
            for s in (-1, 1): p.box(lib - .08, .23, .54, SHADE, s * (cols * PASO / 2 - lib / 2), .0, (rows - 1) / 2 * PASO, .045, seg=2)
        p.box(.09, .02, .05, AMBER, w / 2 - .2, .004, d / 2 - .1, .008)
    p.box(w - .1, .3, .2, SAND, 0, .15, z - d / 2 + .12, .02)
    return z - d / 2


# ------------------------------------------------------------------ máquinas que se repiten (apoyadas en y=0, mirando a +z)
def rejas(p, w, n, paso, m, y0, z, h=.014, e=.008):
    for i in range(n): p.box(w, h, e, m, 0, y0 + i * paso, z, .002)


def servidor(p):
    p.box(.58, .05, .74, INK, 0, .025, -.01, .01); p.box(.62, 1.14, .76, BEIGE, 0, .61, -.02, .022, seg=2)
    with p.at(0, .61, .405):
        hu = [rrect(.44, .115, .012, -.03, .43), rrect(.44, .115, .012, -.03, .285), rrect(.44, .4, .02, 0, -.32)]
        p.plate(rrect(.62, 1.13, .03), .05, CREAM, .014, hu, seg=2); p.box(.5, 1.05, .004, SOFT, 0, 0, -.048, .001)
        for y in (.43, .285): p.box(.42, .095, .02, SAND, -.03, y, -.022, .006); p.box(.3, .02, .006, SOFT, -.05, y + .012, -.011, .001); p.box(.04, .018, .008, SHADE, .13, y - .025, -.011, .002)
        for i in range(5): p.box(.45, .044, .02, SHADE, 0, -.476 + i * .078, -.02, .002)
        p.box(.46, .13, .006, GRAPH, 0, .08, .001, .012); p.cyl(.028, .016, CHROME, .17, .08, .006, Z, 14)
        for i, m in enumerate(SIX): p.box(.1, .016, .005, m, -.17, .12 - i * .016, .003, .001)
    for s in (-1, 1): [p.box(.008, .034, .44, SHADE, s * .312, .25 + i * .075, -.05, .002) for i in range(5)]
    with p.at(0, 1.18, -.05, rx=-pi / 2): [p.box(.36, .04, .008, SHADE, 0, -.16 + i * .1, .001, .002) for i in range(4)]


def cortafuegos(p):                                                 # mueble bajo con tres equipos de red
    p.box(.86, .05, .66, INK, 0, .03, 0, .008); p.box(.84, .8, .6, GRAPH, 0, .45, -.03, .008)
    for s in (-1, 1): p.box(.045, .86, .72, WOOD, s * .445, .455, 0, .014, seg=2)
    p.box(.94, .045, .74, WOOD, 0, .905, 0, .014, seg=2); by = [.2, .455, .71]
    for i, y in enumerate(by):
        with p.at(0, y, .3):
            p.plate(rrect(.83, .22, .012), .05, SHADE if i != 1 else SAND, .008, [rrect(.074, .09, .01, -.32 + c * .104, 0) for c in range(5)] if i < 2 else [rrect(.3, .11, .012, -.2, 0)], seg=1); p.box(.78, .17, .004, GRAPH, 0, 0, -.045, .001)
            p.box(.16, .13, .006, GRAPH, .3, 0, .001, .006)
            if i == 2: p.cyl(.045, .03, GRAPH, .07, 0, .012, Z, 18); p.box(.012, .035, .006, CREAM, .07, .02, .028, .001); [p.box(.02, .1, .008, RED if j == 0 else SHADE, .14 + j * .03, 0, .003, .003) for j in range(2)]
    for a, b, m in ((0, 1, AMBER), (1, 3, BLUE), (3, 2, GREEN), (4, 4, RED)): x0, x1 = -.32 + a * .104, -.32 + b * .104; p.tube([(x0, by[0] + .03, .3), (x0, by[0] + .04, .37), ((x0 + x1) / 2, (by[0] + by[1]) / 2 - .03, .41), (x1, by[1] - .04, .37), (x1, by[1] - .036, .3)], .019, m, 6, 5)


def mesita(p):
    with p.at(0, .54, 0, rx=-pi / 2): p.plate(rrect(1.08, .64, .06, seg=4), .045, WOOD, .012, seg=2, bb=.01)
    p.box(.3, .47, .54, CREAM, .34, .26, -.02, .012); p.box(.27, .03, .5, INK, .34, .015, -.02, .004)
    for i in range(3): p.box(.27, .135, .014, BEIGE, .34, .112 + i * .148, .254, .006); p.box(.1, .014, .014, CHROME, .34, .142 + i * .148, .268, .004)
    for z in (-.24, .2): p.tube([(-.46, .5, z), (-.46, .02, z)], .017, CHROME, 7, 0)
    p.tube([(-.46, .03, -.26), (-.46, .03, .24)], .017, CHROME, 7, 0)


def sillita(p, x=0, z=0, a=0):
    with p.at(x, 0, z, ry=a):
        with p.at(0, .37, 0, rx=-pi / 2): p.plate(rrect(.36, .34, .09, seg=4), .06, ORANGE, .024, seg=2, bb=.02)
        with p.at(0, .6, .17, rx=.12): p.plate(rrect(.34, .27, .09, seg=4), .05, ORANGE, .02, seg=2, bb=.02)
        p.tube([(0, .33, .06), (0, .33, .19), (0, .55, .18)], .014, CHROME, 6, 4); p.cyl(.022, .28, CHROME, 0, .18, 0, Y, 10)
        for k in range(5): b = k * 2 * pi / 5 + .3; p.tube([(math.sin(b) * .02, .06, math.cos(b) * .02), (math.sin(b) * .19, .03, math.cos(b) * .19)], .013, CHROME, 6, 0); p.cyl(.022, .02, RUBBER, math.sin(b) * .19, .022, math.cos(b) * .19, X, 9)


def teclado2(p, x, y, z, w=.38, a=0):
    with p.at(x, y, z, ry=a, rx=.05):
        p.box(w, .022, .135, BEIGE, 0, .014, 0, .006, seg=1)
        for r in range(3):
            for c in range(6): p.box(w / 6.6 - .008, .012, .03, SAND if c in (0, 5) else CREAM, (c - 2.5) * w / 6.6, .029, -.038 + r * .038, .002)


def puestoa(p):                                                     # Windows: ordenador de una pieza. Pantalla en (-.12, .87, .09)
    mesita(p); sillita(p, -.1, .52, .35)
    with p.at(-.12, .545, -.1):
        p.box(.36, .02, .36, SHADE, 0, .01, 0, .004); p.box(.42, .52, .34, BEIGE, 0, .28, -.03, .03, seg=2)
        with p.at(0, .28, .18):
            p.plate(rrect(.44, .54, .03), .05, CREAM, .012, [rrect(.345, .27, .025, 0, .085)], seg=2)
            with p.at(0, .085, -.012): p.plate(rrect(.36, .285, .02), .02, GRAPH, .001, [rrect(.3, .225, .022)], seg=1)
            p.box(.15, .014, .006, INK, .1, -.13, 0, .002); [p.box(.045, .008, .004, m, -.165, -.115 - i * .008, .001, .001) for i, m in enumerate(SIX)]; [p.box(.012, .06, .004, SHADE, -.1 + i * .03, -.215, 0, .002) for i in range(8)]
        for s in (-1, 1): [p.box(.005, .15, .018, SHADE, s * .2105, .38, .06 - i * .04, .001) for i in range(5)]
    teclado2(p, -.12, .54, .2); p.box(.045, .022, .07, CREAM, .16, .552, .2, .008); p.box(.16, .03, .2, BLUE, .4, .555, -.12, .004, ry=.3); p.box(.15, .026, .19, PAPER, .4, .582, -.12, .004, ry=.1)


def puestob(p):                                                     # Ubuntu: sobremesa con monitor. Pantalla en (-.1, .9, .05)
    mesita(p); sillita(p, -.05, .54, -.3)
    with p.at(-.1, .54, -.1):
        p.box(.52, .12, .42, BEIGE, 0, .062, 0, .012, seg=2); p.box(.5, .1, .02, CREAM, 0, .062, .208, .008); p.box(.16, .03, .01, INK, .12, .08, .216, .003); p.box(.03, .02, .012, GREEN, -.2, .05, .217, .004); [p.box(.012, .05, .006, SHADE, -.13 + i * .025, .06, .218, .001) for i in range(5)]
        p.box(.2, .03, .2, SHADE, 0, .137, 0, .008); p.box(.36, .3, .24, SAND, 0, .335, -.08, .04, seg=2)
        with p.at(0, .335, .12):
            p.plate(rrect(.46, .38, .03), .12, CREAM, .012, [rrect(.36, .275, .025, 0, .02)], seg=2)
            with p.at(0, .02, -.012): p.plate(rrect(.375, .29, .02), .02, GRAPH, .001, [rrect(.315, .235, .022)], seg=1)
            p.box(.05, .014, .008, SAND, .16, -.155, .001, .003)
    teclado2(p, -.1, .54, .22)
    with p.at(.4, .56, .12): taza(p)
    p.box(.045, .022, .07, CREAM, .18, .552, .23, .008)


def contenedor(p):                                                  # claro: el color se lo pone la web
    m, m2 = mat("#E0DCD2", .55), mat("#CFCBC1", .55); p.box(.94, .34, .36, m2, 0, .2, 0, .006)
    for y in (.025, .375):
        for s in (-1, 1): p.box(1., .05, .045, m, 0, y, s * .188, .006)
        for s in (-1, 1): p.box(.045, .05, .42, m, s * .478, y, 0, .006)
    for sx in (-1, 1):
        for sz in (-1, 1): p.box(.045, .4, .045, m, sx * .478, .2, sz * .188, .006)
    for i in range(7): p.box(.075, .3, .02, m, -.39 + i * .13, .2, .183, .008); p.box(.075, .014, .34, m, -.39 + i * .13, .377, 0, .005)
    for s in (-1, 1): [p.box(.014, .3, .012, STEEL, s * .474, .2, z, .003) for z in (-.09, -.03, .03, .09)]; p.box(.01, .3, .008, INK, s * .472, .2, 0, .001)


def tecla(p):
    m = mat("#E2DDD0", .62); N = 4; f = rrect(.58, .58, .05, seg=N)
    an = [(0, 0), (0, .03), (.028, .17), (.044, .232), (.058, .252), (.078, .26), (.13, .252), (.2, .247)]
    V = []; n = len(f(0))
    for off, y in an:
        g = rrect(.58 - 2 * off, .58 - 2 * off, min(.05 + off * .5, .1), seg=N)(0); V += [(x, y, -z) for x, z in g]
    V.append((0, .245, 0)); T = []
    for j in range(len(an) - 1):
        for k in range(n): a, b = j * n + k, j * n + (k + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
    j = (len(an) - 1) * n; T += [(j + k, j + (k + 1) % n, len(V) - 1) for k in range(n)]; p.tris(V, T, m, 40)


def conector(p): p.box(.62, .15, .2, GRAPH, 0, 0, .06, .02, seg=2); p.box(.56, .1, .1, SOFT, 0, 0, -.06, .012); p.box(.12, .02, .1, RED, .2, .075, .07, .004)


def satelite(p):
    p.box(.2, .16, .16, GOLD, bevel=.02, seg=2); p.cyl(.05, .1, STEEL, 0, .11, 0, Y, 14); p.box(.9, .02, .02, STEEL, bevel=.004)
    for s in (-1, 1):
        p.box(.32, .012, .24, mat("#3A5C92", .4), s * .32, 0, 0, .003); p.box(.34, .008, .27, STEEL, s * .32, -.006, 0, .002)
    with p.at(0, -.1, .08, rx=.6): p.lathe([(0, 0), (.05, .01), (.09, .04), (.095, .05), (.088, .045), (.05, .018), (0, .01)], CREAM, 18)


# ------------------------------------------------------------------ maquetas
def maceta(p, x, z, k=1.):
    with p.at(x, 0, z), p.escala(k):
        with p.at(rx=-pi / 2): p.lathe([(.12, 0), (.165, .24), (.175, .25), (.175, .29), (.16, .29), (.155, .26), (0, .26)], CREAM, 24)
        for i in range(11):
            a = i * 2.4; r = .09 + i % 3 * .05; h = .62 - i % 4 * .07; m = [mat("#3F7A41", .55), mat("#2F6637", .55), mat("#55904B", .55)][i % 3]; A, B, C = Vector((math.cos(a) * .03, .26, math.sin(a) * .03)), Vector((math.cos(a) * r * .7, .26 + h * .8, math.sin(a) * r * .7)), Vector((math.cos(a) * r * 2.4, .26 + h * .72, math.sin(a) * r * 2.4)); V, T = [], []
            for q in range(6): t = q / 5; c = A * (1 - t) ** 2 + B * 2 * t * (1 - t) + C * t * t; w = .042 * math.sin(pi * min(1, .15 + t * .85)) + .002; s = Vector((-math.sin(a), 0, math.cos(a))); V += [tuple(c - s * w), tuple(c + s * w + Vector((0, .0, 0)))]
            for q in range(5): b = q * 2; T += [(b, b + 1, b + 3), (b, b + 3, b + 2)]
            nv = len(V); p.tris(V + [(x_, y_ - .002, z_) for x_, y_, z_ in V], T + [(c_ + nv, b_ + nv, a_ + nv) for a_, b_, c_ in T], m, 80)


def panel(p, w, h, d=.09, x=0, z=0):                                # pared baja de madera con la franja de colores
    with p.at(x, 0, z):
        p.box(w, h, d, WOOD2, 0, h / 2, -d / 2 - .012, .01); n = round(w / .42)
        for i in range(n):
            with p.at(-w / 2 + w / n * (i + .5), h / 2, 0): p.plate(rrect(w / n - .014, h - .06, .003), .02, [WOOD, WOOD2, mat("#7E4F2D", .48)][(i * 5 + i // 2) % 3], .003, seg=1)
        for i, m in enumerate(SIX): p.box(w, .032, .014, m, 0, h * .56 - i * .032, .003, .002)
        p.box(w + .06, .05, d + .08, CREAM, 0, h + .01, -d / 2, .014, seg=2); p.box(w, .08, .03, INK, 0, .04, .008, .006)


def sri(p):                                                         # servicios de red: estación de radio con su buzón
    z = base(p, "sri")
    with p.at(-2.08, 0, -1.2):                                       # torre de antena
        p.box(.86, .1, .86, SHADE, 0, .04, 0, .02, seg=2); ys = [.09, .55, .98, 1.38, 1.74, 2.06, 2.34]; hw = lambda y: .3 - .2 * (y - .09) / 2.25
        for i in range(6):
            y0, y1 = ys[i], ys[i + 1]; a, b = hw(y0), hw(y1); m = (RED, CREAM)[i % 2]; q = lambda h, y: [(-h, y, -h), (h, y, -h), (h, y, h), (-h, y, h)]; A, B = q(a, y0), q(b, y1)
            for k in range(4): p.tube([A[k], B[k]], .026, m, 5, 0); p.tube([A[k], B[(k + 1) % 4]], .014, m, 4, 0); p.tube([B[k], B[(k + 1) % 4]], .018, m, 4, 0)
        p.box(.34, .03, .34, GRAPH, 0, 2.35, 0, .006); p.cyl(.02, .5, CHROME, 0, 2.6, 0, Y, 8); p.cyl(.055, .05, GRAPH, 0, 2.87, 0, Y, 14)
        for k in range(3):
            a = k * 2 * pi / 3 + .4
            with p.at(math.sin(a) * .2, 2.12, math.cos(a) * .2, ry=a): p.box(.13, .42, .06, CREAM, bevel=.02, seg=2)
        with p.at(.2, 1.3, .24, ry=.5, rx=-.2): p.lathe([(0, 0), (.1, .012), (.19, .05), (.23, .09), (.222, .094), (.18, .062), (.1, .026), (0, .014)], CREAM, 28); p.cyl(.01, .14, CHROME, 0, 0, .08, Z, 6); p.cyl(.026, .03, GRAPH, 0, 0, .15, Z, 10)
        p.box(.3, .34, .22, CREAM, .28, .26, .3, .014, seg=2); p.box(.22, .24, .008, SAND, .28, .26, .412, .004)
        p.tube([(.42, .16, .3), (.6, .04, .36), (.86, .03, .34)], .022, INK, 6, 5)
    with p.at(-2.2, 0, .42, ry=.45):                                  # buzón
        p.box(.07, .5, .07, WOOD, 0, .26, 0, .012); p.box(.2, .03, .34, WOOD2, 0, .52, 0, .008); r = .125; sh = lambda i, hole=False: ([(r * math.cos(a) * (1 - i / r), .1 + r * math.sin(a) * (1 - i / r)) for a in [pi * k / 12 for k in range(13)]] + [(-r + i, -.06 + i), (r - i, -.06 + i)])[::-1 if hole else 1]
        with p.at(0, .6, .22): p.plate(sh, .44, BLUE, .012, seg=2, bb=.01)
        with p.at(0, .6, .226): p.box(.06, .02, .01, CHROME, 0, .1, 0, .003)
        p.box(.012, .2, .02, RED, .137, .74, .0, .003); p.box(.012, .08, .11, RED, .137, .8, .05, .003); p.box(.16, .015, .11, PAPER, .0, .56, .25, .002, rx=.2)
    maceta(p, 2.38, .28, .9); p.tube([(-.3, .3, z + .02), (-.45, .16, z - .1), (-.75, .05, z - .22), (-.92, .1, -.5)], .024, GRAPH, 6, 6)


def samba(p):                                                       # dominio y sistemas: la oficina
    z = base(p, "samba"); panel(p, 6.7, 1.3, x=0, z=-1.93)
    with p.at(-.12, 0, -1.4):                                        # unidad de cinta para las copias de seguridad
        p.box(.72, .06, .52, INK, 0, .03, 0, .008); p.box(.78, 1.62, .56, BEIGE, 0, .85, 0, .018, seg=2)
        with p.at(0, 1.18, .3):
            p.plate(rrect(.74, .86, .03), .04, GRAPH, .012, seg=2)
            for s in (-1, 1):
                with p.at(s * .17, .17, .012): p.lathe([(0, 0), (.15, 0), (.15, .012), (.144, .016), (.05, .016), (.045, .04), (0, .04)], CREAM, 26); p.lathe([(.128, .0165), (.128, .02), (.06, .02)], mat("#3A2A20", .35), 26); [p.box(.03, .05, .004, INK, .085 * math.cos(a), .085 * math.sin(a), .021, .001, rz=a + pi / 2) for a in (0, 2 * pi / 3, 4 * pi / 3)]
            p.tube([(-.31, .1, .03), (-.2, -.16, .03), (0, -.22, .03), (.2, -.16, .03), (.31, .1, .03)], .007, mat("#3A2A20", .35), 5, 5); p.box(.16, .08, .05, STEEL, 0, -.22, .02, .012); [p.cyl(.022, .03, CHROME, s * .2, -.15, .02, Z, 10) for s in (-1, 1)]
            [p.box(.05, .035, .02, m, -.12 + i * .08, -.36, .004, .006) for i, m in enumerate((CREAM, CREAM, GREEN, RED))]
        with p.at(0, .4, .284): p.plate(rrect(.68, .58, .02), .02, SAND, .008, seg=1); [p.box(.5, .034, .008, SHADE, 0, -.16 + i * .08, .001, .002) for i in range(4)]
        for i, m in enumerate(SIX): p.box(.14, .02, .006, m, -.2, .66 - i * .02, .283, .001)
    maceta(p, 3.3, .1, .95); maceta(p, .5, -1.55, .9)
    p.tube([(-1.4, .33, z + .02), (-1.5, .16, z - .1), (-1.85, .05, z - .2), (-2., .1, -.8)], .024, GRAPH, 6, 6)


AGUA = (-1.4, .98, -2.02, -.22)                                      # estanque de Docker: x0, x1, z0, z1


def docker(p):                                                      # contenedores: un muelle con grúa y la ballena
    z = base(p, "docker"); x0, x1, z0, z1 = AGUA; cx, cz, w, d = (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0
    with p.at(cx, .035, cz, rx=-pi / 2): p.plate(rrect(w + .2, d + .2, .16, seg=4), .2, PIEDRA, .02, [rrect(w, d, .1, seg=4)], seg=2)
    with p.at(cx, -.1, cz, rx=-pi / 2): p.plate(rrect(w + .06, d + .06, .1, seg=4), .02, mat("#1D6E93", .12), 0, seg=1)
    for x in (x0 - .1, x1 + .1): p.box(.09, .1, .09, INK, x, .08, z1 + .06, .03, seg=2)
    Y1, zb = 2.05, -1.62                                              # grúa pórtico
    for x in (x0 - .14, x1 + .16):
        for s in (-1, 1): p.tube([(x, .05, zb + s * .42), (x, Y1 - .1, zb + s * .13)], .042, AMBER, 6, 0); p.box(.14, .08, .16, INK, x, .06, zb + s * .42, .02)
        p.box(.07, .07, .62, AMBER, x, .72, zb, .01); p.tube([(x, .72, zb - .3), (x, 1.5, zb + .2)], .022, AMBER, 5, 0)
    for s in (-1, 1): p.box(w + 1., .13, .07, AMBER, cx, Y1, zb + s * .15, .012)
    for i in range(9): p.box(.03, .03, .3, SOFT, x0 - .35 + i * (w + .7) / 8, Y1 + .04, zb, .004)
    p.box(.36, .3, .34, CREAM, x1 + .42, Y1 - .22, zb, .02, seg=2); p.box(.3, .14, .01, GRAPH, x1 + .42, Y1 - .18, zb + .172, .01)
    for i in range(5): p.box(.09, .018, .008, INK, x0 - .3 + i * .16, Y1 - .0, zb + .188, .002, rz=.8)
    maceta(p, 3.42, .16, .8); p.tube([(-1.6, .33, z + .02), (-1.75, .16, z - .06), (-1.95, .05, z - .14), (-2.05, .1, -.9)], .024, GRAPH, 6, 6)


def aws(p):                                                         # la nube: servidor sobre su chip, contenedores y un cubo
    base(p, "aws", falda=False); W, D = ISLA["aws"][:2]; random.seed(12); bolas = []
    for k in range(32):                                               # dos pisos de bultos alrededor y relleno por debajo
        a = k * 2 * pi / 32 + .05; r = random.uniform(.36, .62); q = .14 + .1 * (k % 2); bolas.append((math.copysign(abs(math.cos(a)) ** .6, math.cos(a)) * (W / 2 + q - .1), -.5 - .28 * (k % 2) + random.uniform(-.08, .03), math.copysign(abs(math.sin(a)) ** .6, math.sin(a)) * (D / 2 + q - .1), r, r * .8, r))
    bolas += [(x, -.85, z, 1., .5, .9) for x in (-1.6, 0, 1.6) for z in (-1, .9)] + [(x, -.82, D / 2 - .05, .6, .42, .5) for x in (-1.7, -.9, -.1, .7, 1.5)]; T0, T1 = np.array(NIEBLA[0]), np.array(NIEBLA[1])
    p.masa(bolas, lambda c: tuple(int(v) for v in T1 + (T0 - T1) * min(1, max(0, (c[1] + 1.05) / .85))), .085, 6, .34, corte=-1.12); random.seed(7)
    with p.at(-1.35, 0, -1.0, ry=.1):                                 # chip con patillas (EC2)
        p.box(1.24, .1, 1.24, GRAPH, 0, .05, 0, .02, seg=2); p.cyl(.05, .012, SOFT, -.5, .1, .5, Y, 14)
        for i in range(7):
            for s in (-1, 1): p.box(.07, .03, .16, GOLD, -.48 + i * .16, .04, s * .66, .008); p.box(.16, .03, .07, GOLD, s * .66, .04, -.48 + i * .16, .008)
    P = [(-2.28, -.06), (-1.35, .02), (-.42, -.06), (-.38, -1.0), (-.44, -1.9), (-2.3, -1.9)]     # grupo de seguridad: postes con cordón
    for x, zz in P:
        with p.at(x, 0, zz, rx=-pi / 2): p.lathe([(.11, 0), (.11, .015), (.09, .03), (.02, .04), (.016, .44), (.03, .45), (.036, .475), (.025, .5), (0, .505)], BRASS, 16)
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (5, 0)): (ax, az), (bx, bz) = P[a], P[b]; p.tube([(ax, .43, az), (ax * .7 + bx * .3, .31, az * .7 + bz * .3), (ax * .3 + bx * .7, .31, az * .3 + bz * .7), (bx, .43, bz)], .024, RED, 6, 5)
    with p.at(1.95, 0, -.5, rx=-pi / 2):                              # cubo (S3)
        p.lathe([(.0, 0), (.24, 0), (.25, .02), (.33, .5), (.35, .5), (.36, .515), (.35, .53), (.32, .53), (.31, .5), (.24, .06), (0, .06)], mat("#4E8A46", .4), 32); p.ring(.283, .012, mat("#3C6E36", .4), 32, 6, z=.2)
    p.tube([(1.6, .5, -.5), (1.66, .7, -.42), (1.95, .82, -.36), (2.24, .7, -.42), (2.3, .5, -.5)], .015, CHROME, 6, 6); [p.box(.16, .16, .16, m, 1.95 + x, .5 + y, -.5 + zz, .02, ry=a) for x, y, zz, a, m in ((-.1, 0, .06, .3, CREAM), (.1, .0, .08, 1, AMBER), (.02, .02, -.12, .6, BLUE), (0, .12, .02, .2, CREAM))]


def ladrillos(p, L, n, x=0, z=0, a=0):                              # muro bajo de ladrillo con almenas
    with p.at(x, 0, z, ry=a):
        h = .125; H = n * h; p.box(L, H, .16, MORT, 0, H / 2, -.095, .004); nl = round(L / .3); w = L / nl
        for r in range(n):
            for k in range(nl + r % 2):
                q0, q1 = -L / 2 + (k - (r % 2) / 2) * w, -L / 2 + (k + 1 - (r % 2) / 2) * w; q0, q1 = max(q0, -L / 2), min(q1, L / 2)
                with p.at((q0 + q1) / 2, (r + .5) * h, -.018): ladrillo(p, q1 - q0 - .016, h - .016, random.choice(BRICK))
        p.box(L, .05, .24, PIEDRA, 0, H + .02, -.09, .01); m = round(L / .46)
        for k in range(m): p.box(L / m * .56, .2, .2, random.choice(BRICK), -L / 2 + L / m * (k + .5), H + .14, -.09, .012); p.box(L / m * .6, .035, .23, PIEDRA, -L / 2 + L / m * (k + .5), H + .25, -.09, .008)


def pfsense(p):                                                     # cortafuegos perimetral: la muralla
    z = base(p, "pfsense"); ladrillos(p, 4.5, 6, 0, -1.8); [ladrillos(p, 1.5, 6, s * 2.42, -.86, -s * pi / 2) for s in (-1, 1)]
    for s in (-1, 1):
        with p.at(s * 2.28, 0, -1.74):
            for a in (0, -s * pi / 2):
                with p.at(ry=a):
                    for r in range(11):
                        for k in range(2 + r % 2):
                            q0, q1 = -.29 + (k - (r % 2) / 2) * .29, -.29 + (k + 1 - (r % 2) / 2) * .29; q0, q1 = max(q0, -.29), min(q1, .29)
                            with p.at((q0 + q1) / 2, (r + .5) * .125, .28): ladrillo(p, q1 - q0 - .016, .109, random.choice(BRICK), .02)
            p.box(.56, 1.38, .56, MORT, 0, .69, 0, .004); p.box(.72, .07, .72, PIEDRA, 0, 1.41, 0, .014, seg=2); p.box(.1, .3, .02, INK, 0, .92, .305, .02, r=.04)
            for x in (-.27, 0, .27):
                for zz in (-.27, 0, .27):
                    if x or zz: p.box(.15, .18, .15, random.choice(BRICK), x, 1.53, zz, .012); p.box(.17, .03, .17, PIEDRA, x, 1.63, zz, .006)
            p.cyl(.014, .75, CHROME, 0, 1.8, 0, Y, 8); p.cyl(.03, .04, GOLD, 0, 2.19, 0, Y, 12)
    with p.at(-1.45, 0, -1.0, rx=-pi / 2): p.lathe([(.86, .0), (.86, .03), (.82, .05), (.78, .05), (.78, .035), (0, .035)], STEEL, 48)       # disco del escudo
    with p.at(1.62, 0, -1.02):                                        # zona desmilitarizada, con su marca en el suelo y la barrera
        with p.at(0, .012, 0, rx=-pi / 2): p.plate(rrect(1.16, 1.3, .05), .02, GRAPH, .004, seg=1)
        for i in range(6):
            for s in (-1, 1): p.box(.1, .004, .12, AMBER, -.48 + i * .192, .014, s * .57, .001, ry=.6)
        for i in range(5):
            for s in (-1, 1): p.box(.12, .004, .1, AMBER, s * .5, .014, -.4 + i * .2, .001, ry=.6)
    p.box(.16, .5, .16, CREAM, .92, .25, -.22, .02, seg=2); p.box(.17, .07, .17, AMBER, .92, .4, -.22, .01); p.box(.05, .42, .05, SHADE, 2.05, .21, -.22, .008)
    p.tube([(-1., .33, z + .02), (-1.1, .16, z - .06), (-1.3, .05, z - .12), (-1.4, .1, -.6)], .024, GRAPH, 6, 6)


def wazuh(p):                                                       # vigilancia: radar y pantallas
    z = base(p, "wazuh")
    with p.at(0, 0, -1.62, rx=-pi / 2):
        p.lathe([(.42, 0), (.42, .06), (.36, .09), (.3, .1), (.2, .55), (.17, 1.05), (.2, 1.08), (.2, 1.16), (.12, 1.2), (0, 1.2)], BEIGE, 36, 30); p.lathe([(.235, .4), (.243, .4), (.232, .455), (.225, .455)], RED, 36)
    for s in (-1, 1): p.tube([(s * .05, .1, -1.3), (s * .05, 1.05, -1.42)], .01, CHROME, 5, 0)
    for i in range(7): p.box(.1, .012, .012, CHROME, 0, .2 + i * .12, -1.312 - i * .0152, .002)
    for s in (-1, 1):                                                 # pantallas grandes sobre pie
        with p.at(s * 1.62, 0, -1.72, ry=-s * .14):
            p.box(1.3, .06, .36, INK, 0, .03, 0, .01); [p.box(.06, .6, .06, GRAPH, q * .45, .33, -.02, .01) for q in (-1, 1)]
            with p.at(0, 1.14, .1): p.plate(rrect(1.84, 1.04, .06, seg=4), .1, CREAM, .02, [rrect(1.64, .84, .03)], seg=2); p.box(1.7, .9, .02, INK, 0, 0, -.04, .002); p.box(1.7, .92, .12, BEIGE, 0, 0, -.14, .03, seg=2)
            p.box(.5, .016, .012, SHADE, -.5, .655, .105, .002); p.box(.04, .025, .015, RED, .8, .655, .105, .004)
    maceta(p, 2.4, .12, .8); p.tube([(.3, .33, z + .02), (.32, .16, z - .05), (.2, .05, z - .1), (.1, .1, -.2)], .024, GRAPH, 6, 6)


def router(p):                                                      # el centro: router con sus antenas
    with p.at(rx=-pi / 2):
        p.lathe([(1.7, -.5), (1.7, -.05)], BEIGE, 72); p.lathe([(1.712, -.55), (1.712, -.46)], INK, 72); p.lathe([(1.7, -.05), (1.72, -.03), (1.72, .01), (1.69, .035), (1.57, .035), (1.55, .02), (1.55, 0)], BORDE, 72)
        for i, m in enumerate(SIX): p.lathe([(1.705, -.17 - i * .034), (1.705, -.136 - i * .034)], m, 72)
    with p.at(0, 0, -.08):
        p.box(1.7, .06, .9, INK, 0, .05, 0, .02); p.box(1.8, .3, 1., BEIGE, 0, .24, 0, .05, seg=3)
        with p.at(0, .24, .512): p.plate(rrect(1.74, .25, .04), .03, GRAPH, .01, seg=2); [p.box(.09, .012, .006, m, -.72, .075 - i * .024, .001, .001) for i, m in enumerate(SIX)]; p.cyl(.05, .03, CHROME, .74, 0, .012, Z, 18)
        for i in range(6): p.box(.9, .012, .045, SHADE, 0, .392, -.25 + i * .1, .003)
        for i, (x, a) in enumerate(((-.72, .2), (-.25, .07), (.25, -.07), (.72, -.2))):
            with p.at(x, .34, -.52, rz=a): p.cyl(.05, .12, GRAPH, 0, .04, 0, Y, 14); p.box(.09, .95, .035, GRAPH, 0, .55, 0, .016, seg=2); p.box(.092, .05, .037, [RED, AMBER, GREEN, BLUE][i], 0, .95, 0, .012)


# ------------------------------------------------------------------ lo que se mueve
def ballena(p):                                                     # centro en el agua (y=0), mira a +x
    azul, claro = mat("#2B78BE", .38), mat("#9CC6E2", .45); col = lambda c: claro if c[1] < .06 and c[0] > -.5 else azul
    p.masa([(.28, .16, 0, .62, .36, .42), (-.1, .13, 0, .7, .3, .38), (-.5, .16, 0, .42, .2, .24), (-.8, .3, 0, .2, .13, .13, .6), (-.94, .46, 0, .12, .11, .09), (-1.0, .56, .15, .1, .05, .17), (-1.0, .56, -.15, .1, .05, .17), (.2, .02, .42, .2, .05, .13), (.2, .02, -.42, .2, .05, .13)], col, .035, 5, .3, corte=-.12)
    for s in (-1, 1):
        with p.at(.63, .2, s * .315, ry=pi / 2 - s * 1.05 if s > 0 else pi / 2 + 1.05): p.lathe([(0, .02), (.03, .018), (.045, 0)], CREAM, 14)
        with p.at(.645, .2, s * .33, ry=.52 if s > 0 else pi - .52): p.lathe([(0, .016), (.026, .01), (.03, 0)], INK, 12)
    p.box(.84, .05, .5, WOOD, .02, .43, 0, .012)
    for (x, y, m) in ((-.2, 0, BLUE), (.22, 0, RED), (-.2, 1, AMBER), (.22, 1, CREAM), (.02, 2, TEAL)):
        with p.at(x, .455 + y * .17, 0):
            p.box(.4, .165, .42, m, 0, .0825, 0, .008); [p.box(.02, .13, .012, m, -.16 + i * .064, .0825, .212, .003) for i in range(6)]


def carrito(p):                                                     # carro de la grúa: origen en el raíl; el contenedor cuelga a -.62
    p.box(.3, .08, .44, GRAPH, 0, .1, 0, .012); [p.cyl(.035, .03, INK, x, .08, s * .15, Z, 12) for x in (-.1, .1) for s in (-1, 1)]; p.box(.18, .1, .2, RED, 0, .17, 0, .014)


def percha(p): [p.tube([(x, 0, z), (x, .62, z)], .008, INK, 4, 0) for x in (-.14, .14) for z in (-.08, .08)]; p.box(.42, .04, .2, AMBER, 0, .0, 0, .008)


def plato(p):                                                       # antena del radar, eje de giro en y; origen en lo alto del pie
    p.cyl(.13, .12, GRAPH, 0, .04, 0, Y, 20); p.box(.1, .3, .12, GRAPH, 0, .2, -.02, .02)
    with p.at(0, .42, .05, rx=-.35):
        R = .78; pr = [(R * t, .3 * t * t) for t in [k / 9 for k in range(10)]]; p.lathe(pr + [(R + .02, .3), (R + .01, .325), (R - .015, .32)] + [(r * .985, h + .018) for r, h in pr[::-1]], CREAM, 48, 35)
        for i, (r, m) in enumerate(((.3, RED), (.56, SAND))): h = .3 * (r / R) ** 2; p.ring(r, .008, m, 40, 5, z=h + .018)
        for k in range(3): a = k * 2 * pi / 3 + pi / 2; p.tube([(math.cos(a) * .62, math.sin(a) * .62, .2), (0, 0, .62)], .012, CHROME, 5, 0)
        p.cyl(.05, .12, GRAPH, 0, 0, .62, Z, 14); p.cyl(.065, .03, RED, 0, 0, .56, Z, 14)


def barrera(p):                                                     # eje de giro en el origen, brazo hacia +x
    p.cyl(.05, .09, GRAPH, 0, 0, 0, Z, 16); p.box(1.12, .06, .035, CREAM, .56, 0, .05, .008); [p.box(.14, .062, .037, RED, .16 + i * .28, 0, .05, .008) for i in range(4)]


def bandera(p): p.box(.4, .24, .012, ORANGE, .21, 0, 0, .004); p.box(.4, .05, .014, CREAM, .21, 0, 0, .003)


def nubecf(p):                                                      # Cloudflare: nube naranja
    n, c = mat("#D9742A", .5), mat("#EDA24E", .5)
    p.masa([(-.1, .1, 0, .46, .44, .36), (-.52, -.06, 0, .32, .3, .28), (.3, .0, 0, .36, .33, .32), (0, -.16, 0, .74, .2, .3)], n, .05, 5, .3); p.masa([(.62, -.08, .06, .26, .24, .24), (.4, -.2, .08, .5, .15, .24)], c, .045, 5, .3)


def aro(p):                                                         # meridiano del globo de Internet (radio 1) y su eje
    for s in (-1, 1): p.cyl(.03, .16, BRASS, 0, s * 1.06, 0, Y, 12)
    p.ring(1.1, .03, BRASS, 64, 8); p.ring(1.42, .014, CHROME, 80, 6, rx=pi / 2 - .3)


# ------------------------------------------------------------------ suelos: todos en una hoja de 16,5 de lado, cada uno centrado en un cruce de losas
U = 16.5; HOJA = {k: (x * PASO, z * PASO) for k, (x, z) in dict(docker=(-6, -8.5), samba=(6, -8.5), sri=(-8, -1), aws=(1, -1), router=(9, -1), pfsense=(-7, 6.5), wazuh=(2, 6.5)).items()}
TONO = dict(sri="#8E9188", samba="#9A8A70", docker="#85888A", aws="#A6A9B0", pfsense="#948A7C", wazuh="#737A84", router="#8E8A81")


def losa(p, k):
    if k == "router":
        with p.at(0, 0, 0, rx=-pi / 2): p.plate(circ(1.56, seg=72), .02, mat(TONO[k], .5, .05), 0, seg=1)
        return
    W, D = ISLA[k][:2]; x0, x1, z0, z1 = AGUA
    with p.at(0, 0, 0, rx=-pi / 2): p.plate(rrect(W - .3, D - .3, .38, seg=6), .02, mat(TONO[k], .5, .05), 0, [rrect(x1 - x0 + .1, z1 - z0 + .1, .12, (x0 + x1) / 2, -(z0 + z1) / 2)] if k == "docker" else (), seg=1)


def bulto():                                                        # todo lo que hay encima de los suelos, solo para su sombra
    q = Part("bulto")
    for k, (x, z) in HOJA.items():
        with q.at(x, 0, z):
            globals()[k](q)
            for m in MAQ.get(k, ()):
                if m:
                    with q.at(m[1], 0, m[2], ry=m[3]): globals()[m[0]](q)
    for x, y, z, a in CONT:
        with q.at(HOJA["aws"][0] + x, y, HOJA["aws"][1] + z, ry=a): contenedor(q)
    return objeto(q)


CONT = [(.42, 0, -1.25, .04), (.42, 0, -.78, -.02), (.5, .4, -1.02, .02), (1.62, 0, -1.4, 1.5), (.42, .8, -1.0, .1)]                 # contenedores de AWS


def objeto(q):
    V = np.array(q.v); me = bpy.data.meshes.new(q.name); me.from_pydata([tuple(v) for v in V], [], [(i, i + 1, i + 2) for i in range(0, len(V), 3)]); ob = bpy.data.objects.new(q.name, me); bpy.context.scene.collection.objects.link(ob); return ob


# ------------------------------------------------------------------ montaje
want = lambda k: not ONLY or k in ONLY
def ver(*obs):
    for o in bpy.context.scene.objects: o.hide_render = o not in obs


F = lambda *ns: {n: globals()[n] for n in ns}; NOVE = ((0, 0, -1), (0, -1, 0)); A = B = C = []
maquinas = F("servidor", "cortafuegos", "puestoa", "puestob", "contenedor", "tecla", "conector", "carrito", "percha")
islas = F("sri", "samba", "docker", "aws", "pfsense", "wazuh", "router")
moviles = F("ballena", "plato", "barrera", "bandera", "satelite", "aro", "nubecf")
if want("maquinas"):                                                # las teclas de alrededor oscurecen los lados de la tecla
    q = Part("vecinas"); i = list(maquinas).index("tecla")
    for x in (-1, 0, 1):
        for z in (-1, 0, 1):
            if x or z: q.box(.56, .24, .56, CREAM, x * PASO, i * 3 + .12, z * PASO, .02)
    q.box(2.4, .02, 2.4, INK, 0, i * 3 - .03, 0, .002); objeto(q)
A = grupo("maquinas", maquinas, 1024 if want("maquinas") else 0, f"{OUT}/portada-maquinas.webp", paso=3, fuera=NOVE, dist=.22, spp=SPP, edge=.008)
B = grupo("islas", islas, 2048 if want("islas") else 0, f"{OUT}/portada-islas.webp", paso=6, fuera=NOVE, dist=.3, spp=SPP, edge=.01, quality=52)
M = grupo("moviles", moviles, 1024 if want("moviles") else 0, f"{OUT}/portada-moviles.webp", paso=5, dist=.25, spp=SPP, edge=.01, quality=50)
s = Part("suelos"); s.fuera = np.array(NOVE, float); rango = []
for k, (x, z) in HOJA.items():
    a = len(s.v)
    with s.at(x, 0, z): losa(s, k)
    rango.append((k, x, z, a, len(s.v)))
s.build().planar(U / 2)
if want("suelos"): ver(s.ob, bulto()); s.bake(1024, f"{OUT}/portada-suelos.webp", .7, SPP, .006)
for k, x, z, a, b in rango:
    q = Part("suelo-" + k); sel = (s.keep >= a) & (s.keep < b); q.keep = s.keep[sel]; q.uv = s.uv[sel]; q.v = [v - np.array((x, 0, z)) for v in s.v]; q.n, q.c = s.n, s.c; C = C + [q]
save(A + B + M + C, f"{OUT}/portada.bin")
