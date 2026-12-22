"""Escena de Stack: armario, siete servidores con frontal propio, mesa con terminal y suelo técnico.

Uso:  pip install bpy pillow numpy
      python tools/blender/rack.py [muestras]      →  vendor/3d/rack.bin y vendor/3d/rack-*.webp
"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
random.seed(87); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d"); os.makedirs(OUT, exist_ok=True)
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
pi = math.pi

BEIGE, CREAM, SAND, SHADE = mat("#C2B79D", .5), mat("#CFC6B0", .48), mat("#ACA188", .56), mat("#867C68", .6)
GRAPH, INK, SOFT = mat("#33322F", .42), mat("#121213", .6), mat("#4A4843", .5)
STEEL, CHROME, ALU = mat("#A3A5A8", .4, 1), mat("#C0C1C4", .32, 1), mat("#8F9194", .42, 1)
BRASS, GOLD, COPPER = mat("#C79A4B", .3, 1), mat("#D9AE57", .28, 1), mat("#B4683C", .34, 1)
PCB, PCB2, CHIP = mat("#0F3F29", .5), mat("#1A3654", .5), mat("#17181A", .45)
RED, AMBER, GREEN, BLUE, VIOLET = mat("#B5382C", .42), mat("#D98F2B", .45), mat("#3E8E57", .45), mat("#3269AE", .45), mat("#6C4F96", .45)
WOOD, WOOD2, PAPER, RUBBER = mat("#8E5B34", .46), mat("#6F4526", .5), mat("#D6CEBA", .85), mat("#1B1B1C", .8)
SIX = [mat(c, .5) for c in ("#5FA944", "#E9B42C", "#E07E28", "#C93C36", "#84408F", "#1E8FC6")]

W, D, C, DH, GAP, L0, PAN = 1.9, 1.3, 7, .36, .035, .26, .5
U = L0 + C * (DH + GAP) + .02; H = U + PAN + .04                    # altura de los servidores y del armario
E, N = W - .16, D - .12                                             # ancho y fondo de un servidor


def screw(p, x, y, z, r=.011, m=CHROME):
    with p.at(x, y, z): p.lathe([(r, 0), (r, .004), (r * .75, .0075), (r * .45, .0075), (r * .3, .004), (0, .004)], m, 10)


# ------------------------------------------------------------------ armario
def armario(p):
    # zócalo con rejilla y patas niveladoras
    with p.detail(.2): p.box(W - .06, .16, D - .06, INK, 0, .12, 0, .01)
    with p.at(0, .125, D / 2): p.plate(rrect(W, .17, .02), .05, GRAPH, .01, [rrect(.13, .034, .015, -W / 2 + .2 + i * .1667, .027 * j) for i in range(10) for j in (-1, 1)], seg=1)
    for s in (-1, 1):
        for t in (-1, 1):
            p.cyl(.02, .07, CHROME, s * (W / 2 - .13), .03, t * (D / 2 - .14), Y, 14); p.cyl(.055, .022, RUBBER, s * (W / 2 - .13), .011, t * (D / 2 - .14), Y, 20)
    # costados: hoja con hueco, canales verticales, lamas y franja de seis colores
    h, y0 = H - .22, .21; ph = h - .16
    for s in (-1, 1):
        with p.at(s * (W / 2 + .062), y0 + h / 2, 0, ry=s * pi / 2):
            hole = rrect(D - .2, ph, .05, 0, 0)
            p.plate(rrect(D + .04, h, .035), .07, BEIGE, .014, [hole], seg=2)
            with p.at(0, 0, -.034):
                lh, top = .46, .17                                                        # alto de las lamas y de la franja
                p.plate(rrect(D - .19, ph + .01, .05), .02, SAND, 0, [rrect(D - .36, lh, .03, 0, -ph / 2 + .1 + lh / 2)], seg=1)
                y1, y2 = -ph / 2 + .1 + lh + .07, ph / 2 - top - .1; n = 11
                with p.detail(1.4): [p.box(.062, y2 - y1, .03, BEIGE, (i - (n - 1) / 2) * .0885, (y1 + y2) / 2, .008, .012, r=.0305, seg=2) for i in range(n)]
                for i in range(6):
                    with p.at(0, -ph / 2 + .145 + i * .074, .002, rx=-.62): p.box(D - .37, .02, .085, SAND, bevel=.008)
                p.box(D - .36, lh, .01, INK, 0, -ph / 2 + .1 + lh / 2, -.06, .001)
                for i, m in enumerate(SIX): p.box(D - .36, .024, .012, m, 0, ph / 2 - .09 - i * .024, .006, .002)
                for i in (-1, 1):                                                        # cierres de cuarto de vuelta
                    with p.at(i * (D / 2 - .135), y1 - .035, .002): p.lathe([(.026, 0), (.026, .008), (.022, .012), (.0, .012)], CHROME, 18); p.box(.034, .006, .004, INK, 0, 0, .013, .001)
            for i in (-1, 1):
                for j in (-1, 1): screw(p, i * (D / 2 - .035), j * (h / 2 - .045), 0, .013)
    # tapa con dos extractores
    with p.at(0, H + .085, 0, rx=-pi / 2):
        fans = [circ(.235, x, .2, 36) for x in (-.06, .56)]
        slots = [rrect(.42, .036, .018, -.62, .02 + i * .086) for i in range(5)]
        p.plate(rrect(W + .17, D + .13, .06), .095, BEIGE, .022, fans + slots, seg=3)
        p.detail(.2).__enter__(); p.box(W, D - .1, .01, INK, 0, 0, -.1, .001); p.dens = 1.
        for x in (-.06, .56):
            with p.at(x, .2, 0):
                p.lathe([(.262, .0), (.262, .006), (.254, .012), (.238, .012), (.232, .004), (.232, -.03)], ALU, 40)
                for r in (.095, .165): p.ring(r, .009, CHROME, 32, 6, z=.004)
                for k in range(4):
                    with p.at(rz=k * pi / 4 + .2, z=-.002): p.box(.47, .014, .009, CHROME, bevel=.003)
                p.cyl(.03, .014, GRAPH, 0, 0, .008, Z, 20)
    # interior oscuro, trasera y montantes con agujeros cuadrados
    with p.detail(.2):
        for s in (-1, 1): p.box(.02, H - .24, D - .06, INK, s * (W / 2 - .005), .2 + (H - .24) / 2, -.01, .002)
        p.box(W - .02, H - .24, .02, INK, 0, .2 + (H - .24) / 2, -D / 2 + .1, .002)
    with p.detail(.35), p.at(0, .2 + (H - .22) / 2, -D / 2, ry=pi): p.plate(rrect(W + .06, H - .22, .03), .04, SAND, .01, [rrect(.9, .02, .01, 0, .9 + i * .06) for i in range(8)], seg=1)
    h = H - .24
    for s in (-1, 1):
        with p.at(s * (W / 2 - .02), .22 + h / 2, D / 2 + .024):
            p.plate(rrect(.058, h, .008), .05, GRAPH, .004, [rrect(.028, .04, .006, 0, -h / 2 + .07 + i * .1316, 1) for i in range(int((h - .1) / .1316) + 1)], seg=1)
            p.box(.03, h, .004, INK, 0, 0, -.03, .001)
        p.box(.03, h, .02, SOFT, s * (W / 2 + .018), .22 + h / 2, D / 2 + .018, .006)
    # panel de mando
    y = U + PAN / 2
    with p.at(0, y, D / 2 + .045):
        lamps = [rrect(1.13, .062, .02, -.193, .14)]; levers = [rrect(1.13, .11, .02, -.193, -.02)]
        p.plate(rrect(E, PAN - .02, .025), .05, GRAPH, .012, lamps + levers + [rrect(.38, .2, .02, .62, .075), rrect(.4, .1, .012, .62, -.15), circ(.034, .3, -.15, 20)], seg=2)
        p.box(E - .1, PAN - .08, .01, INK, 0, 0, -.034, .001)
        for i in range(18):
            with p.at(-.72 + i * .062, .14, -.028): p.lathe([(.021, 0), (.021, .012), (.017, .016), (.015, .01)], CHROME, 14)
        for i in range(15):
            with p.at(-.72 + i * .0755, -.02, -.028): p.box(.05, .09, .012, SOFT, 0, 0, .004, .004); p.lathe([(.0175, .01), (.0175, .02), (.012, .025), (.0, .025)], CHROME, 14)
        with p.at(.3, -.15, -.004): p.lathe([(.034, -.02), (.034, .006), (.03, .011), (.024, .011), (.022, .006), (0, .006)], CHROME, 24); p.box(.006, .026, .004, INK, 0, 0, .007, .001)
        with p.at(.62, .075, -.004): p.plate(rrect(.4, .22, .03), .01, CHROME, .004, [rrect(.36, .18, .016)], seg=1)      # marco del indicador de aguja
        p.box(.66, .128, .008, STEEL, -.45, -.158, .003, .003)
        for s in (-1, 1):
            for t in (-1, 1): screw(p, s * (E / 2 - .03), t * (PAN / 2 - .04), 0, .012)
    # manuales encima
    for i, (m, a) in enumerate(((SOFT, .0), (RED, .2), (BLUE, .42))):
        with p.at(-.62 + i * .03, H + .085 + .037 + i * .066, .39 - i * .01, ry=a):
            p.box(.36, .05, .27, PAPER, .008, 0, 0, .003); [p.box(.38, .006, .29, m, 0, j * .029, 0, .002) for j in (-1, 1)]; p.box(.012, .064, .29, m, -.186, 0, 0, .005)
            p.box(.1, .003, .06, PAPER, .05, .0325, .05, .001)
    # cables por la trasera, hacia el suelo
    for i in range(5):
        x = -.6 + i * .3; p.tube([(x, 1.1, -D / 2 + .02), (x + .02, .9, -D / 2 - .1), (x + .05, .35, -D / 2 - .16), (x, .06, -D / 2 - .3), (x - .05, .025, -D / 2 - .7)], .024, [RUBBER, SHADE][i % 2], 8, 5)




# ------------------------------------------------------------------ mesa y terminal
def mesa(p):
    with p.detail(1.5), p.at(2.05, 0, -.15, ry=.3):
        with p.at(0, .765, 0, rx=-pi / 2): p.plate(rrect(1.12, .72, .07, seg=6), .045, WOOD, .012, seg=2, bb=.01)
        p.box(.92, .05, .5, WOOD2, 0, .695, 0, .006)
        for s in (-1, 1):
            for t in (-1, 1):
                a, b = Vector((s * .4, .7, t * .22)), Vector((s * .5, .0, t * .3)); q = (b - a).normalized()
                P = [tuple(a.lerp(b, k)) for k in (0, .5, .86)]; p.tube(P, .021, CREAM, 12, 0); p.tube([tuple(a.lerp(b, k)) for k in (.86, 1)], .0215, BRASS, 12, 0)
            p.tube([(s * .44, .42, -.245), (s * .44, .42, .245)], .011, CREAM, 8, 0)
        # cajón
        p.box(.36, .1, .44, CREAM, .22, .62, .02, .01); p.box(.32, .07, .012, BEIGE, .22, .62, .245, .006); p.box(.1, .012, .018, BRASS, .22, .63, .258, .004)
        # terminal: frontal, embudo hacia la pantalla, cuerpo y joroba del tubo
        with p.at(-.1, .765, -.05):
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
        # teclado
        with p.at(-.1, .768, .245, rx=.09):
            p.box(.58, .03, .2, BEIGE, 0, .018, 0, .01, seg=2); p.box(.53, .006, .155, SOFT, 0, .032, 0, .002)
            for r in range(5):
                x = -.26
                while x < .25:
                    w = .031 if r < 4 or not -.13 < x < .1 else .23
                    if x + w > .264: break
                    p.box(w - .005, .017, .025, (SAND if (r == 0 or x < -.25 or x > .2) else CREAM) if not (r == 0 and x < -.25) else AMBER, x + w / 2, .041, -.062 + r * .031, .004); x += w
        # ratón, taza y disquetes
        p.box(.062, .03, .1, CREAM, .33, .782, .25, .011, seg=2); p.box(.05, .008, .03, SAND, .33, .797, .218, .003)
        p.tube([(.33, .775, .2), (.35, .771, .1), (.3, .771, .0), (.22, .771, -.1)], .005, SAND, 6, 5)
        with p.at(.42, .765, .05, rx=-pi / 2): p.lathe([(.0, .0), (.036, 0), (.041, .005), (.044, .1), (.0425, .103), (.040, .1), (.038, .085)], CREAM, 24); p.lathe([(.0385, .08), (0, .08)], mat("#2A160B", .15), 24)
        p.ring(.026, .0065, CREAM, 18, 7, .468, .815, .05)
        for i, m in enumerate((BLUE, INK)):
            with p.at(.4 - i * .02, .768 + i * .008, -.17 + i * .02, ry=.4 - i * .5): p.box(.12, .007, .125, m, bevel=.002); p.box(.06, .0085, .035, STEEL, 0, 0, -.044, .001); p.box(.09, .0085, .06, PAPER, 0, 0, .025, .001)
    # cable rizado hasta el armario
    A, B = Vector((1.93, .82, -.44)), Vector((W / 2 + .09, .52, -.2)); q = []
    for k in range(261):
        t = k / 260; c = A.lerp(B, t); c.y -= math.sin(t * pi) * .5; a = t * 2 * pi * 20; q.append((c.x + math.cos(a) * .033, c.y + math.sin(a) * .033, c.z))
    p.tube(q, .0095, SAND, 5, 0)


# ------------------------------------------------------------------ servidor: lo común del frontal
def frontal(p, holes=()):
    base = [rrect(.024, .24, .012, -.83, 0), rrect(.68, .21, .02, -.36, .035)]
    p.plate(rrect(E, DH, .022), .05, BEIGE, .011, base + list(holes), seg=2)
    p.box(E - .02, DH - .02, .004, INK, 0, 0, -.052, .001)
    p.box(.7, .23, .006, SAND, -.36, .035, -.016, .001)                                    # fondo del portaetiquetas
    with p.at(-.36, .035, .004): p.plate(rrect(.71, .24, .03), .008, STEEL, .003, [rrect(.655, .185, .016)], seg=1)
    for s in (-1, 1):                                                                       # asas
        x = s * .775; p.tube([(x, -.105, -.005), (x, -.105, .045), (x, -.085, .064), (x, .085, .064), (x, .105, .045), (x, .105, -.005)], .0125, CHROME, 10, 4)
        for t in (-1, 1):
            with p.at(x, t * .105, 0): p.lathe([(.024, 0), (.024, .005), (.014, .009)], CHROME, 16)
            screw(p, s * .845, t * .15, 0, .01)
    for i in range(5):
        with p.at(-.66 + i * .05, -.128, 0): p.lathe([(.015, 0), (.015, .005), (.0115, .005), (.0115, 0)], SHADE, 14)
    with p.at(-.05, -.128, 0): p.lathe([(.02, 0), (.02, .006), (.017, .01), (.012, .01), (.01, .006), (0, .006)], CHROME, 20)


MX, MW, MH = .365, .66, .27                                       # hueco del módulo de cada servidor


def f_sys(p):                                                     # discos extraíbles
    frontal(p, [rrect(MW, MH, .014, MX, 0)])
    for i in range(6):
        with p.at(MX - .27 + i * .108, 0, -.006):
            p.plate(rrect(.1, MH - .014, .008), .03, SOFT, .004, [rrect(.05, .028, .01, .012, -.078 + j * .046) for j in range(4)] + [rrect(.02, .16, .008, -.03, -.01)], seg=1)
            p.box(.09, .2, .002, INK, 0, 0, -.02, .0005); p.box(.012, .15, .014, [CREAM, CREAM, CREAM, CREAM, AMBER, CREAM][i], -.03, -.01, .004, .004); p.box(.022, .02, .01, RED, .024, .1, .002, .003)


def f_net(p):                                                     # dos filas de RJ45 y latiguillos
    ports = [(MX - .285 + i * .068 + (.03 if i > 3 else 0), y) for y in (.062, -.045) for i in range(8)]
    frontal(p, [rrect(.054, .058, .004, x, y, 1) for x, y in ports] + [rrect(.12, .02, .004, MX - .2 + i * .16, -.115) for i in range(3)])
    for x, y in ports: p.box(.05, .054, .03, INK, x, y, -.035, .001); p.box(.034, .009, .02, GOLD, x, y + .019, -.024, .0005); p.box(.05, .008, .004, SAND, x, y + .037, .001, .001)
    for a, b, m, d in ((0, 10, BLUE, .1), (2, 5, AMBER, .085), (7, 14, RED, .11), (3, 12, GREEN, .13)):
        (x0, y0), (x1, y1) = ports[a], ports[b]
        for x, y in (ports[a], ports[b]): p.box(.04, .04, .05, m, x, y - .004, .01, .006)
        p.tube([(x0, y0, .03), (x0, y0 - .004, .065), ((x0 * 2 + x1) / 3, min(y0, y1) - .03, d), ((x0 + x1 * 2) / 3, min(y0, y1) - .05, d), (x1, y1 - .004, .065), (x1, y1, .03)], .0095, m, 7, 5)


def f_ctr(p):                                                     # contenedores apilados
    frontal(p, [rrect(MW, MH, .014, MX, 0)]); cols = [BLUE, mat("#4F86C6", .45), mat("#23517F", .45), CREAM, mat("#5E9BB5", .45)]
    for r in range(3):
        for c in range(4):
            if r == 2 and c == 3: continue
            m = cols[(r * 3 + c * 2) % 5]
            with p.at(MX - .241 + c * .1605, -.088 + r * .0865, .0):
                p.box(.152, .08, .05, m, 0, 0, -.012, .004); [p.box(.015, .06, .008, m, -.056 + k * .028, 0, .0135, .004) for k in range(5)]
                p.box(.152, .007, .008, m, 0, .0365, .013, .002); p.box(.152, .007, .008, m, 0, -.0365, .013, .002)


def f_srv(p):                                                     # dos turbinas
    cs = [(MX - .165, 0), (MX + .165, 0)]; frontal(p, [circ(.122, x, y, 36) for x, y in cs])
    for x, y in cs:
        with p.at(x, y, 0):
            p.lathe([(.138, 0), (.138, .006), (.132, .011), (.122, .011), (.118, .004), (.118, -.03)], ALU, 40)
            for k in range(7):
                with p.at(z=-.034, rz=k * 2 * pi / 7):
                    with p.at(.068, 0, 0, rx=.6): p.box(.09, .056, .004, SOFT, bevel=.0015)
            for r in (.045, .083): p.ring(r, .0065, CHROME, 28, 6, z=.004)
            for k in range(3):
                with p.at(z=.001, rz=k * pi / 3 + .3): p.box(.238, .011, .007, CHROME, bevel=.003)
            p.cyl(.018, .012, GRAPH, 0, 0, .007, Z, 18); [screw(p, .132 * math.cos(a), .132 * math.sin(a), .002, .009) for a in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]


def f_sec(p):                                                     # cerradura, teclado numérico y lector de tarjetas
    frontal(p, [rrect(.2, .25, .016, MX - .2, 0), circ(.06, MX + .0, .035, 28), rrect(.21, .018, .006, MX + .2, .07)])
    p.box(.2, .25, .01, GRAPH, MX - .2, 0, -.02, .001)
    for r in range(4):
        for c in range(3): p.box(.05, .045, .022, RED if (r, c) == (3, 0) else GREEN if (r, c) == (3, 2) else CREAM, MX - .2 + (c - 1) * .06, .086 - r * .0575, -.004, .006, seg=2)
    with p.at(MX, .035, -.006):
        p.lathe([(.064, 0), (.064, .012), (.056, .02), (.046, .02), (.042, .012), (.042, .006), (.0, .006)], CHROME, 32); p.lathe([(.03, .006), (.03, .022), (.026, .026), (0, .026)], BRASS, 24)
        p.box(.005, .02, .03, STEEL, 0, 0, .035, .001)                                      # llave puesta
        with p.at(0, 0, .07, ry=pi / 2): p.plate(circ(.032, seg=22), .007, STEEL, .002, [circ(.012, -.012, 0, 14)], seg=1, back=True, bb=.002)
        p.ring(.02, .0028, CHROME, 18, 5, 0, -.02, .088, ry=.5); p.box(.03, .05, .006, RED, .004, -.062, .09, .003)
    p.box(.19, .008, .06, BLUE, MX + .2, .07, .012, .002); p.box(.23, .05, .006, SAND, MX + .2, .07, -.012, .001)
    for i in range(3): p.box(.2, .012, .004, SHADE, MX + .2, -.03 - i * .03, .0, .001)
    p.box(.09, .02, .006, RED, MX + .0, -.085, .001, .002)


def f_soc(p):                                                     # osciloscopio con mandos
    frontal(p, [rrect(.34, .24, .03, MX - .14, 0)])
    with p.at(MX - .14, 0, .006): p.plate(rrect(.37, .27, .04), .012, GRAPH, .005, [rrect(.315, .215, .03)], seg=2)
    p.box(.34, .24, .01, INK, MX - .14, 0, -.03, .001)
    for i, (x, y, r) in enumerate(((.1, .065, .036), (.22, .065, .036), (.1, -.05, .026), (.175, -.05, .026), (.25, -.05, .026))):
        with p.at(MX + x, y, 0):
            p.lathe([(r * 1.25, 0), (r * 1.25, .004), (r, .005)], SHADE, 24)
            p.lathe([(r, .004), (r * .94, .03), (r * .84, .036), (0, .036)], GRAPH if i < 2 else CREAM, 24)
            with p.at(rz=.7 - i * .9): p.box(.005, r * .8, .003, AMBER if i < 2 else INK, 0, r * .5, .0365, .001)
    for i in range(4):
        with p.at(MX + .085 + i * .06, -.115, 0): p.lathe([(.016, 0), (.016, .008), (.011, .012), (.007, .012), (.007, 0)], CHROME, 14)


def f_cld(p):                                                     # cinta de respaldo: ventanilla para dos bobinas
    frontal(p, [rrect(.5, .235, .03, MX - .07, .0)])
    with p.at(MX - .07, 0, .004): p.plate(rrect(.53, .265, .04), .01, STEEL, .004, [rrect(.48, .215, .026)], seg=1)
    p.box(.5, .235, .01, mat("#2A2926", .5), MX - .07, 0, -.04, .001)
    for s in (-1, 1): p.cyl(.012, .02, CHROME, MX - .07 + s * .215, -.085, -.026, Z, 14)
    p.box(.09, .035, .024, SOFT, MX - .07, -.088, -.024, .005); p.box(.05, .02, .028, CHROME, MX - .07, -.082, -.022, .003)
    pts = [(-.205, -.098), (-.03, -.1), (.03, -.1), (.205, -.098)]; p.tube([(MX - .07 + x, y, -.02) for x, y in pts], .003, COPPER, 5, 0)
    for i, m in enumerate((RED, CREAM, CREAM, GREEN)): p.box(.05, .042, .02, m, MX + .245, .084 - i * .056, .004, .006, seg=2)


def bobina(p):                                                    # bobina que gira en el servidor de copias
    holes = [rrect(.034, .03, .01, .058, 0)]
    def rot(a):
        base = circ(.017, .056 * math.cos(a), .056 * math.sin(a), 14); return base
    p.plate(circ(.1, seg=40), .004, CHROME, .0015, [rot(k * 2 * pi / 3) for k in range(3)], seg=1); p.lathe([(.088, -.018), (.088, -.005)], COPPER, 32)
    p.lathe([(.024, 0), (.024, .006), (.018, .01), (0, .01)], GRAPH, 20)
    for k in range(3):
        with p.at(rz=k * 2 * pi / 3 + .5): p.box(.02, .005, .004, CREAM, .012, 0, .011, .001)


# ------------------------------------------------------------------ interior del servidor (solo se ve con el cajón abierto)
def bandeja(p):
    fz = N / 2 - .05; y0 = -DH / 2 + .02
    with p.at(0, y0, 0, rx=-pi / 2): p.plate(rrect(E - .06, N - .06, .01), .012, ALU, .002, seg=1)
    for s in (-1, 1):
        with p.at(s * (E / 2 - .03), y0 + .115, -.02, ry=s * pi / 2): p.plate(rrect(N - .06, .23, .008), .012, ALU, .003, [circ(.012, -.4 + i * .2, .06, 10) for i in range(5)], seg=1, back=True)
        p.box(.012, .04, N - .1, CHROME, s * (E / 2 - .018), y0 + .1, -.02, .004); p.box(.008, .012, N - .1, SOFT, s * (E / 2 - .011), y0 + .1, -.02, .002)
    with p.at(0, y0 + .115, -N / 2 + .05): p.plate(rrect(E - .07, .23, .008), .014, ALU, .003, [rrect(.18, .1, .01, -.55 + i * .28, .02) for i in range(4)], seg=1, back=True)
    # placa base
    y = y0 + .02; bx, bz = -.24, -.12
    with p.at(bx, y + .012, bz, rx=-pi / 2): p.plate(rrect(1.06, .78, .012), .01, PCB, .002, seg=1)
    for s in (-1, 1):                                                                       # dos procesadores con disipador
        with p.at(bx + s * .24 - .06, y + .012, bz - .1):
            p.box(.2, .014, .2, CHIP, 0, .007, 0, .002); p.box(.19, .02, .19, ALU, 0, .024, 0, .002); [p.box(.19, .11, .012, STEEL, 0, .085, -.084 + i * .028, .003) for i in range(7)]
            p.box(.215, .008, .02, INK, 0, .144, 0, .002)
        for i in range(4):
            x = bx + s * .24 - .06 + (-.055 + i * .037); p.box(.007, .075, .25, PCB2 if i % 2 else PCB, x, y + .055, bz + .19, .001); [p.box(.013, .032, .036, CHIP, x, y + .06, bz + .1 + k * .06, .002) for k in range(4)]; p.box(.0085, .008, .24, GOLD, x, y + .019, bz + .19, .001)
    for i in range(9): p.cyl(.014, .042, [mat("#2D4C7A", .4), INK][i % 3 == 0], bx + .43 + .04 * (i % 2), y + .032, bz - .32 + i * .055, Y, 12)
    for i in range(3): p.box(.02, .06, .34, INK, bx - .47 + i * .065, y + .04, bz - .16, .003); p.box(.006, .14, .3, [PCB, PCB2, PCB][i], bx - .47 + i * .065, y + .1, bz - .16, .001); p.box(.018, .05, .09, CHIP, bx - .46 + i * .065, y + .12, bz - .2, .003)
    p.box(.075, .02, .075, CHIP, bx + .12, y + .02, bz + .32, .002); p.box(.05, .016, .05, CHIP, bx - .3, y + .02, bz + .3, .002); p.cyl(.035, .008, CHROME, bx + .3, y + .018, bz + .3, Y, 18)
    # pistas, serigrafía, chips sueltos y conectores
    TR, SILK, py = mat("#2C7A50", .4), mat("#B9C4B4", .7), y + .0126
    for i in range(5):
        x0, x1, z0 = bx - .5 + (i % 4) * .012, bx + .02 + (i % 5) * .05, bz - .368 + i * .02; p.box(x1 - x0, .0012, .008, TR, (x0 + x1) / 2, py, z0, .0003)
    for i in range(7): p.box(.008, .0012, .2 + (i % 3) * .02, TR, bx - .03 + i * .02, py, bz + .19, .0003)
    for i in range(5): p.box(.3 - i * .024, .0012, .008, TR, bx + .33, py, bz + .1 + i * .021, .0003)
    for s in (-1, 1):
        for a, b, w, d in ((0, -.118, .25, .008), (0, .118, .25, .008), (-.125, 0, .008, .24), (.125, 0, .008, .24)): p.box(w, .0014, d, SILK, bx + s * .24 - .06 + a, py, bz - .1 + b, .0003)
    for i in range(12):
        x, z = bx + .39 + (i % 4) * .032, bz + .245 + (i // 4) * .038; p.box(.02, .009, .018, [CHIP, SAND, COPPER][i % 3], x, y + .016, z, .0015)
    for i in range(4): p.box(.045, .011, .032, CHIP, bx + .4, y + .017, bz - .02 + i * .045, .002); None
    p.box(.03, .04, .2, CREAM, bx + .485, y + .03, bz - .23, .004); p.box(.11, .035, .03, mat("#1E4E8C", .5), bx - .4, y + .028, bz + .345, .003); p.box(.11, .035, .03, INK, bx - .27, y + .028, bz + .345, .003)
    # fuente, discos y cables
    p.box(.36, .2, .5, STEEL, .63, y + .105, -.27, .008)
    with p.at(.63, y + .206, -.32, rx=-pi / 2):
        p.lathe([(.105, 0), (.105, .004), (.095, .005), (.09, -.002)], INK, 28); [p.ring(r, .003, CHROME, 24, 5, z=.004) for r in (.035, .065)]; p.cyl(.02, .01, INK, 0, 0, .004, Z, 16)
    p.box(.2, .002, .09, PAPER, .63, y + .206, -.09, .0005); p.box(.09, .0025, .03, AMBER, .58, y + .2065, -.09, .0005)
    for i in range(3): p.box(.32, .042, .34, SOFT, .63, y + .03 + i * .055, .24, .006); p.box(.26, .003, .24, STEEL, .63, y + .053 + i * .055, .24, .001)
    for i, m in enumerate((RED, AMBER, INK, INK, RED, AMBER)):
        o = (i - 2.5) * .014; p.tube([(.46, y + .1 + o * .5, -.08 + o), (.4, y + .16, -.02 + o), (.36, y + .17, .1 + o), (.33 + o, y + .05, .16)], .0065, m, 6, 4)
    for k in range(2): p.tube([(.47, y + .06 + k * .055, .22), (.4, y + .1 + k * .04, .24), (.3, y + .08, .3), (.2, y + .03, .3 + k * .03)], .008, BLUE, 6, 4)
    for i in range(4):                                                                      # pared de ventiladores tras el frontal
        x = -.66 + i * .29
        with p.at(x, y0 + .115, fz - .06):
            p.plate(rrect(.26, .21, .01), .05, INK, .004, [circ(.09, seg=24)], seg=1, back=True); p.cyl(.03, .04, SOFT, 0, 0, -.025, Z, 16)
            for k in range(5):
                with p.at(z=-.025, rz=k * 2 * pi / 5):
                    with p.at(.055, 0, 0, rx=.6): p.box(.065, .05, .004, SOFT, bevel=.001)


# ------------------------------------------------------------------ suelo técnico
def suelo(p):                                                     # disco liso y aro: las juntas y los agujeros los dibuja el material, así no parpadean
    with p.at(0, 0, 0, rx=-pi / 2):
        p.lathe([(3.48, 0), (1.7, 0), (0, 0)], mat("#8E8A81", .5, .05), 96)
        p.lathe([(3.6, -.2), (3.6, -.02), (3.585, .008), (3.56, .02), (3.5, .02), (3.482, .012), (3.478, -.004)], mat("#B7B3A8", .42, .6), 128)


# ------------------------------------------------------------------ montaje
def part(name, *fs):
    p = Part(name); [f(p) for f in fs]; return p.build()


names = ["sys", "net", "ctr", "srv", "sec", "soc", "cld"]; todo = {}
base = part("sala", armario, mesa); base.bake(2048, f"{OUT}/rack-sala.webp", .4, SPP, .012) if not ONLY or "sala" in ONLY else None
fl = Part("suelo"); suelo(fl); fl.build().planar(3.62); fl.bake(1024, f"{OUT}/rack-suelo.webp", .9, SPP, .006) if not ONLY or "suelo" in ONLY else None      # con el armario y la mesa encima
for o in (base.ob, fl.ob): o.hide_render = True
# los frontales y la bobina comparten textura: se separan en fila, se despliegan juntos y se vuelven a su sitio
fr = Part("frentes"); rango = []
for i, f in enumerate((f_sys, f_net, f_ctr, f_srv, f_sec, f_soc, f_cld, bobina)):
    a = len(fr.v)
    with fr.at(0, i * 2, 0): f(fr)
    rango.append((a, len(fr.v)))
fr.build(.0015); fr.bake(2048, f"{OUT}/rack-frentes.webp", .12, SPP, .007) if not ONLY or "frentes" in ONLY else None; fr.ob.hide_render = True
partes = []
for i, (a, b) in enumerate(rango):
    q = Part(names[i] if i < 7 else "bobina"); sel = (fr.keep >= a) & (fr.keep < b); q.keep = fr.keep[sel]; q.uv = fr.uv[sel]; q.v = [v - np.array((0, i * 2, 0)) for v in fr.v]; q.n, q.c = fr.n, fr.c; partes.append(q)
tr = part("bandeja", bandeja); tr.bake(1024, f"{OUT}/rack-bandeja.webp", .2, SPP, .006) if not ONLY or "bandeja" in ONLY else None
save([base, fl, tr] + partes, f"{OUT}/rack.bin")
