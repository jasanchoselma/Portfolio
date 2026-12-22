"""Paleta y piezas sueltas que comparten las escenas."""
import math
from kit import *
pi = math.pi

BEIGE, CREAM, SAND, SHADE = mat("#C2B79D", .5), mat("#CFC6B0", .48), mat("#ACA188", .56), mat("#867C68", .6)
GRAPH, INK, SOFT = mat("#33322F", .42), mat("#121213", .6), mat("#4A4843", .5)
STEEL, CHROME, ALU = mat("#A3A5A8", .4, 1), mat("#C0C1C4", .32, 1), mat("#8F9194", .42, 1)
BRASS, GOLD, COPPER = mat("#C79A4B", .3, 1), mat("#D9AE57", .28, 1), mat("#B4683C", .34, 1)
PCB, PCB2, CHIP = mat("#0F3F29", .5), mat("#1A3654", .5), mat("#17181A", .45)
RED, AMBER, GREEN, BLUE, VIOLET = mat("#B5382C", .42), mat("#D98F2B", .45), mat("#3E8E57", .45), mat("#3269AE", .45), mat("#6C4F96", .45)
WOOD, WOOD2, PAPER, RUBBER = mat("#8E5B34", .46), mat("#6F4526", .5), mat("#D6CEBA", .85), mat("#1B1B1C", .8)
ORANGE, ORANGE2 = mat("#B4602C", .72), mat("#8F4A22", .75)
SIX = [mat(c, .5) for c in ("#5FA944", "#E9B42C", "#E07E28", "#C93C36", "#84408F", "#1E8FC6")]


def screw(p, x, y, z, r=.011, m=CHROME):
    with p.at(x, y, z): p.lathe([(r, 0), (r, .004), (r * .75, .0075), (r * .45, .0075), (r * .3, .004), (0, .004)], m, 10)


def terminal(p):
    """frontal, embudo hacia la pantalla, cuerpo y joroba del tubo; apoyado en y=0. La pantalla (web) va en (0, .345, .216)"""
    p.box(.34, .03, .3, SHADE, 0, .015, -.02, .01)
    with p.at(0, .3, .26):
        scr = rrect(.5, .375, .04, 0, .045); p.plate(rrect(.66, .54, .035), .07, CREAM, .014, [scr], seg=3)
        with p.at(0, .045, -.012): p.plate(rrect(.52, .395, .03), .03, GRAPH, .001, [rrect(.455, .335, .045)], seg=1)
        p.box(.17, .014, .006, INK, .19, -.195, -.0, .002); p.box(.03, .02, .012, SAND, .09, -.195, .003, .003)                # disquetera
        p.box(.1, .024, .004, STEEL, -.23, -.195, .001, .002); [p.box(.014, .05, .004, SHADE, -.1 + i * .034, -.2, 0, .001) for i in range(4)]
    with p.at(0, .3, .2): p.plate(rrect(.64, .52, .035), .36, BEIGE, .004, seg=2, bb=.03)
    p.box(.5, .4, .16, SAND, 0, .3, -.22, .04, seg=2)
    for s in (-1, 1):
        for i in range(5): p.box(.004, .2, .02, SHADE, s * .3205, .36, .11 - i * .052, .001)
    with p.at(0, .56, .02, rx=-pi / 2): [p.box(.4, .02, .004, SHADE, 0, -.08 + i * .046, 0, .001) for i in range(5)]


def teclado(p):
    p.box(.58, .03, .2, BEIGE, 0, .018, 0, .01, seg=2); p.box(.53, .006, .155, SOFT, 0, .032, 0, .002)
    for r in range(5):
        x = -.26
        while x < .25:
            w = .031 if r < 4 or not -.13 < x < .1 else .23
            if x + w > .264: break
            p.box(w - .005, .017, .025, (SAND if (r == 0 or x < -.25 or x > .2) else CREAM) if not (r == 0 and x < -.25) else AMBER, x + w / 2, .041, -.062 + r * .031, .004); x += w


def taza(p):
    with p.at(rx=-pi / 2): p.lathe([(.0, .0), (.036, 0), (.041, .005), (.044, .1), (.0425, .103), (.040, .1), (.038, .085)], CREAM, 24); p.lathe([(.0385, .08), (0, .08)], mat("#2A160B", .15), 24)
    p.ring(.026, .0065, CREAM, 18, 7, .048, .05, 0)


def silla(p):                                                       # el respaldo queda hacia la cámara
    with p.at(0, .46, 0, rx=-pi / 2): p.plate(rrect(.52, .5, .13, seg=6), .085, ORANGE, .034, seg=4, bb=.03)
    with p.at(0, .405, 0): p.box(.4, .03, .38, GRAPH, bevel=.01)
    with p.at(0, .82, .25, rx=.12): p.plate(rrect(.48, .42, .13, seg=6), .075, ORANGE, .03, seg=4, bb=.03); [p.box(.3, .014, .006, ORANGE2, 0, y, .0, .003) for y in (-.07, .07)]
    p.tube([(0, .41, .1), (0, .4, .27), (0, .5, .31), (0, .72, .275)], .02, CHROME, 10, 6)
    for s in (-1, 1): p.tube([(s * .2, .41, .05), (s * .31, .42, .05), (s * .315, .6, .06), (s * .3, .635, -.02), (s * .3, .635, -.16)], .014, CHROME, 8, 5); p.box(.05, .026, .22, GRAPH, s * .3, .652, -.06, .011, seg=2)
    p.cyl(.032, .26, CHROME, 0, .27, 0, Y, 18); p.cyl(.05, .08, GRAPH, 0, .13, 0, Y, 18)
    for k in range(5):
        a = k * 2 * pi / 5 + .3; x, z = math.sin(a), math.cos(a); p.tube([(x * .03, .125, z * .03), (x * .16, .11, z * .16), (x * .29, .075, z * .29)], .017, CHROME, 8, 3)
        with p.at(x * .29, .036, z * .29, ry=a + .5): p.cyl(.034, .03, RUBBER, 0, 0, 0, X, 16); p.cyl(.013, .05, STEEL, 0, .03, 0, Y, 10)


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


def planta(p, bandas=SIX):
    with p.at(0, 0, 0, rx=-pi / 2): p.lathe([(.17, 0), (.24, .34), (.255, .36), (.255, .42), (.235, .42), (.225, .38), (0, .38)], CREAM, 40); [p.lathe([(.1936 + i * .00453, .1 + i * .022), (.1981 + i * .00453, .122 + i * .022)], m, 40) for i, m in enumerate(bandas)]
    for k in range(17):
        a = k * 2.4; r = .1 + k % 4 * .07; h = 1.15 - k % 5 * .1; hoja(p, [(math.cos(a) * .04, .38, math.sin(a) * .04), (math.cos(a) * r * .6, .38 + h * .75, math.sin(a) * r * .6), (math.cos(a) * r * 2.1, .38 + h * .8 - r * .5, math.sin(a) * r * 2.1)], .062)


def grupo(name, fs, size=0, out=None, paso=2, margin=.0008, fuera=None, **bake):
    """varias piezas con una sola textura: se separan en fila, se despliegan juntas y cada una vuelve a su sitio"""
    g = Part(name); rango = []; g.fuera = None if fuera is None else np.array(fuera, float)
    for i, f in enumerate(fs.values()):
        a = len(g.v)
        with g.at(0, i * paso, 0): f(g)
        rango.append((a, len(g.v)))
    g.build(margin)
    if size: g.bake(size, out, **bake)
    g.ob.hide_render = True; partes = []
    for i, (n, (a, b)) in enumerate(zip(fs, rango)):
        q = Part(n); sel = (g.keep >= a) & (g.keep < b); q.keep = g.keep[sel]; q.uv = g.uv[sel]; q.v = [v - np.array((0, i * paso, 0)) for v in g.v]; q.n, q.c = g.n, g.c; partes.append(q)
    return partes
