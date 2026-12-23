"""El ordenador del recorrido (sección #pc): todas sus piezas, a escala real. 1 unidad = 10 cm.

x: trasera (-) → frontal (+) · y: arriba · z: de la bandeja de la placa (0) hacia el cristal lateral (+).
Medidas de referencia: placa ATX 305 × 244 mm, ventiladores de 120 × 25, radiador de 360, ranuras a 20,32 mm, módulos de 133 mm, SSD 2280.
"""
import math
from kit import *
from piezas import screw
pi = math.pi

NEGRO, NEGRO2 = mat("#15171A", .55), mat("#0C0D0F", .62)
ANOD, ANOD2, GRAF = mat("#23262B", .36, 1), mat("#34383F", .32, 1), mat("#565B63", .34, 1)
ACERO, NIQ, COBRE, ORO = mat("#9BA0A7", .34, 1), mat("#C6C9CE", .2, 1), mat("#C07A50", .25, 1), mat("#D8AC55", .26, 1)
PLAST, PLAST2, PLAST3 = mat("#1B1D21", .5), mat("#2A2D32", .46), mat("#41454C", .5)
CHIP, CHIP2, GOMA, FIBRA = mat("#1A1C1F", .38), mat("#26282C", .3), mat("#111214", .85), mat("#0E1013", .42)
ALETA = mat("#6E747B", .36, 1)
BLANCO, CERAM, SILICIO = mat("#C9CCD1", .5), mat("#8C7A62", .5), mat("#8E98A8", .1, 1)
LUZ = mat("#FFFFFF", .4)

# la placa: esquina superior trasera y altura de su cara
PX, PY, PZ = -2.2, 4.30, .10
VENT_F = [(2.03, 4.20, .93), (2.03, 2.95, .93), (2.03, 1.70, .93)]                    # entrada, delante
VENT_T = [(-1.27, 4.50, 1.02), (-.05, 4.50, 1.02), (1.17, 4.50, 1.02)]                 # salida, bajo el radiador
VENT_R = (-2.20, 3.80, 1.17)                                                           # salida, detrás
CPU = (PX + 1.02, PY - .80, PZ)
GPU = (-.66, 2.47, .20)                                                               # centro del borde de la ranura
VENT_G = [-1.08, 0., 1.08]
BOQUILLAS = [(CPU[0] + .40, CPU[1] + .13, .60), (CPU[0] + .40, CPU[1] - .13, .60)]       # salidas del bloque
TANQUE = [(1.90, 4.82, .82), (1.90, 4.82, 1.22)]                                         # entradas del radiador
TUBOS = [[BOQUILLAS[0], (-.52, 3.66, .74), (.10, 3.96, 1.10), (.95, 4.02, 1.34), (1.62, 4.16, 1.20), (1.86, 4.46, .92), (1.90, 4.72, .82)],
         [BOQUILLAS[1], (-.48, 3.34, .80), (.14, 3.56, 1.30), (1.02, 3.66, 1.62), (1.70, 3.98, 1.62), (1.89, 4.40, 1.36), (1.90, 4.72, 1.22)]]


def cubo(p, w, h, d, m, x=0, y=0, z=0, base=False):
    """caja sin biseles y sin fondo, para lo diminuto"""
    a, b, V = w / 2, h / 2, []
    for zz in (z, z + d): V += [(x - a, y - b, zz), (x + a, y - b, zz), (x + a, y + b, zz), (x - a, y + b, zz)]
    T = [(4, 5, 6), (4, 6, 7)] + [t for k in range(4) for t in ((k, (k + 1) % 4, (k + 1) % 4 + 4), (k, (k + 1) % 4 + 4, k + 4))]
    if base: T += [(0, 2, 1), (0, 3, 2)]
    with p.detail(.3): p.tris(V, T, m, 30)


def cond(p, r, h, x, y, m=PLAST2, tapa=ACERO, seg=14):
    """condensador electrolítico: funda con cuello, tapa metálica con su marca"""
    with p.at(x, y, 0): p.lathe([(r * 1.04, 0), (r * 1.04, .012), (r, .018), (r, .034), (r * .95, .04), (r, .046), (r, h - .01), (r * .94, h)], m, seg); p.lathe([(r * .94, h), (r * .86, h - .003), (0, h - .003)], tapa, seg); cubo(p, r * 1.5, r * .5, .0012, CHIP, 0, -r * .5, h - .003)


def palas(p, n, r0, r1, m, cu=(.24, .42), paso=(.17, .12), barrido=.5, g=.013, nr=7, nc=6, comba=.03, z=0):
    """aspas con cuerda, paso y barrido que cambian del buje a la punta; cerradas y con canto redondeado"""
    for k in range(n):
        V, T, W = [], [], nc + 1
        for cara in (1, -1):
            for i in range(nr + 1):
                s = i / nr; r = r0 + (r1 - r0) * s; w = (cu[0] + (cu[1] - cu[0]) * s ** .8) / r; a0 = 2 * pi * k / n + barrido * s ** 1.4; h = paso[0] + (paso[1] - paso[0]) * s
                for j in range(W):
                    c = j / nc - .5; e = g * math.sqrt(max(0, 1 - (2 * c) ** 4)) * (1.1 - .5 * s) / 2; a = a0 + c * w
                    V.append((r * math.cos(a), r * math.sin(a), z + c * h + comba * (1 - 4 * c * c) + cara * e))
        q = (nr + 1) * W; f = lambda i, j: i * W + j
        for i in range(nr):
            for j in range(nc): a, b, c, d = f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1); T += [(a, b, c), (a, c, d), (q + a, q + c, q + b), (q + a, q + d, q + c)]
        for j in range(nc): a, b = f(nr, j), f(nr, j + 1); T += [(a, q + a, q + b), (a, q + b, b)]
        p.tris(V, T, m, 70)


def disip(p, w, h, d, n, m, eje="x", base=.35, bis=.008, hueco=.42):
    """disipador de aluminio: base y aletas a lo largo de un eje"""
    p.box(w, h, d * base, m, 0, 0, d * base / 2, bis); L = w if eje == "x" else h; q = L / n
    for i in range(n):
        c = -L / 2 + q * (i + .5); a = q * (1 - hueco)
        if eje == "x": p.box(a, h, d * (1 - base), m, c, 0, d * (1 + base) / 2, min(bis, a * .3))
        else: p.box(w, a, d * (1 - base), m, 0, c, d * (1 + base) / 2, min(bis, a * .3))


# ------------------------------------------------------------------------------------------------ ventilador de 120: mira a +z (por ahí entra el aire)
def vent_marco(p):
    esq = [circ(.024, sx * .525, sy * .525, 10) for sx in (-1, 1) for sy in (-1, 1)]
    with p.at(0, 0, .125): p.plate(rrect(1.2, 1.2, .07, seg=4), .022, PLAST, .006, [circ(.572, seg=56)] + esq, seg=2, back=True)
    with p.at(0, 0, -.103): p.plate(rrect(1.2, 1.2, .07, seg=4), .022, PLAST, .006, [circ(.572, seg=56)] + esq, seg=2, back=True)
    p.lathe([(.572, .122), (.566, .1), (.564, -.1), (.572, -.122), (.6, -.108), (.592, -.09), (.592, .09), (.6, .108)][::-1], PLAST, 56, 35)
    for sx in (-1, 1):
        for sy in (-1, 1):
            with p.at(sx * .525, sy * .525, 0): p.cyl(.044, .2, PLAST2, seg=12, bevel=.002); [p.box(.15, .15, .012, GOMA, sx * .003, sy * .003, z, .004, r=.05) for z in (.127, -.127)]
    # soporte del motor
    p.cyl(.2, .03, PLAST, 0, 0, -.108, seg=28)
    for k in range(4):
        with p.at(0, 0, -.108, rz=pi / 4 + k * pi / 2 + .12): p.box(.4, .034, .022, PLAST, .375, 0, 0, .006)
    p.tube([(.18, -.05, -.112), (.34, -.16, -.116), (.47, -.33, -.112)], .009, NEGRO, 5, 4)


def vent_rotor(p):
    p.lathe([(.196, -.085), (.2, -.07), (.2, .07), (.188, .088), (.15, .096), (.146, .094), (0, .094)], PLAST2, 40, 35)
    p.lathe([(.142, .094), (.14, .0965), (.128, .0965), (.126, .094)], ACERO, 40, 20)
    palas(p, 9, .19, .548, mat("#2B2F35", .42), cu=(.17, .4), paso=(-.155, -.115), barrido=.62, g=.014, comba=.028)


def luz_vent(p): p.lathe([(.572, .1245), (.5735, .131), (.578, .1345), (.592, .1345), (.5965, .131), (.598, .1245)][::-1], LUZ, 80, 60)


# ------------------------------------------------------------------------------------------------ caja
XA, XB, YA, YB, ZA, ZB = -2.42, 2.46, .16, 5.16, -.44, 1.95


def caja(p):
    M = ANOD; cx, cy, cz = (XA + XB) / 2, (YA + YB) / 2, (ZA + ZB) / 2; W, H, D = XB - XA, YB - YA, ZB - ZA
    for x in (XA + .45, XB - .45):                                                    # patas
        for z in (ZA + .3, ZB - .3):
            with p.at(x, 0, z, rx=-pi / 2): p.lathe([(.17, .012), (.19, .03), (.2, .16)], ANOD2, 24); p.lathe([(0, 0), (.16, 0), (.17, .012)], GOMA, 24)
    p.box(W, .05, D, M, cx, YA + .025, cz, .014, seg=2)                              # suelo
    # marco del lado del cristal: cuatro perfiles
    p.box(W, .1, .07, M, cx, YB - .05, ZB - .035, .018, seg=2); p.box(W, .1, .07, M, cx, YA + .05, ZB - .035, .018, seg=2)
    p.box(.09, H, .07, M, XA + .045, cy, ZB - .035, .018, seg=2); p.box(.09, H, .07, M, XB - .16, cy, ZB - .035, .018, seg=2)
    p.box(.09, H, .09, M, XA + .045, cy, ZA + .045, .018); p.box(.09, H, .09, M, XB - .16, cy, ZA + .045, .018)
    with p.at(cx, cy, ZA, ry=pi): p.plate(rrect(W, H, .03), .03, M, .012, seg=2, back=True)                                                      # lateral ciego
    # techo: marco y lamas a lo largo, con el radiador debajo
    for z in (ZA + .1, ZB - .1): p.box(W, .06, .2, M, cx, YB - .03, z, .014, seg=2)
    for x, w in ((XA + .12, .24), (XB - .16, .32)): p.box(w, .06, D, M, x, YB - .03, cz, .014, seg=2)
    for i in range(15): p.box(W - .5, .045, .05, M, cx - .02, YB - .035, ZA + .27 + i * .1325, .01)
    # frontal: lamas verticales con los ventiladores detrás
    for y in (YA + .08, YB - .08): p.box(.16, .16, D, M, XB - .08, y, cz, .03, seg=3)
    for i in range(21): p.box(.13, H - .3, .034, M, XB - .075, cy, ZA + .1 + i * .1097, .012, seg=2)
    with p.at(1.89, cy, cz, ry=pi / 2):                                                # chapa que sujeta los tres ventiladores
        p.plate(rrect(D - .1, H - .14, .02), .025, NEGRO, .004, [circ(.606, -(z - cz), y - cy, 44) for _, y, z in VENT_F] + [rrect(.16, 3.6, .06, .98, 0)], seg=1, back=True)
    # trasera
    huecos = [circ(.56, VENT_R[2] - cz, VENT_R[1] - cy, 40), rrect(.44, 1.62, .02, .34 - cz, 3.44 - cy), rrect(1.42, .82, .03, .95 - cz, .66 - cy)] + [rrect(1.16, .13, .02, .98 - cz, 2.47 - .2032 * i - cy) for i in range(5)]
    with p.at(XA, cy, cz, ry=-pi / 2): p.plate(rrect(D - .04, H - .04, .02), .03, M, .006, huecos, seg=1, back=True)
    for i in range(3, 5): p.box(.02, .125, 1.15, ANOD2, XA + .02, 2.47 - .2032 * i, .98, .004)
    for k in range(5): p.ring(.1 + .1 * k, .007, ACERO, 32, 5, XA - .005, VENT_R[1], VENT_R[2], ry=pi / 2)
    for a in range(4):
        with p.at(XA - .005, VENT_R[1], VENT_R[2], ry=pi / 2, rz=a * pi / 4): p.box(1.08, .012, .01, ACERO, 0, 0, 0, .003)
    # bandeja de la placa, con pasacables
    pas = [rrect(.13, .5, .06, .40, y - cy, seg=4) for y in (3.86, 3.17, 2.48)] + [rrect(.5, .1, .045, x, 4.5 - cy, seg=4) for x in (-1.55, -.6)] + [rrect(.6, .1, .045, -.2, 1.26 - cy, seg=3)]
    with p.at(0, cy, 0): p.plate((lambda i, hole=False: [(-2.38 + i, -H / 2 + .05 + i), (1.88 - i, -H / 2 + .05 + i), (1.88 - i, H / 2 - .05 - i), (-2.38 + i, H / 2 - .05 - i)]), .03, NEGRO, .003, pas, seg=1, back=True)
    for q in pas[:3]:
        with p.at(0, cy, .004): p.plate(lambda i, hole=False, q=q: q(-.03 + i), .012, GOMA, .004, [lambda i, hole=False, q=q: q(.012 + (i if hole else -i), True)], seg=1)
    for k in range(3): p.box(.05, .34, .004, GOMA, .40, 3.86 - k * .69, -.012, .001)
    # cubierta de la fuente
    p.box(4.12, .03, 1.86, NEGRO, -.3, 1.165, .93, .008)
    with p.at(-.3, .69, 1.875): p.plate(rrect(4.12, .95, .03), .025, NEGRO, .008, [rrect(1.36, .62, .05, -1.05, .02, seg=4)] + [rrect(.045, .5, .02, .42 + i * .105, .02, seg=3) for i in range(12)], seg=2, back=True)
    for i in range(16): p.box(.62, .006, .035, NEGRO2, 1.1, 1.1815, .36 + i * .075, .002)
    # botón de encendido en el techo
    with p.at(2.12, YB, 1.55, rx=-pi / 2): p.lathe([(.1, -.004), (.1, .01), (.092, .016), (.084, .012), (.08, .004)], ANOD2, 36); p.lathe([(.066, .0), (.066, .014), (.06, .019), (0, .019)], ACERO, 36)
    for x in (1.72, 1.86): 
        with p.at(x, YB, 1.55, rx=-pi / 2): p.box(.075, .032, .006, NEGRO2, 0, 0, 0, .003, r=.012)
    for x in (XA + .1, XB - .21):                                                    # tornillos del cristal
        for y in (YA + .1, YB - .1): p.cyl(.055, .05, mat("#4E535B", .46, 1), x, y, ZB + .045, seg=20, bevel=.01)


def luz_boton(p):
    with p.at(2.12, YB, 1.55, rx=-pi / 2): p.lathe([(.08, .004), (.078, .013), (.069, .013), (.066, .004)], LUZ, 48)


def fuente(p):
    with p.at(-1.42, .66, .95):
        p.box(1.5, .86, 1.5, NEGRO, 0, 0, 0, .02, seg=2)
        with p.at(0, 0, .752): p.plate(rrect(1.2, .5, .03), .004, PLAST2, .002, seg=1); p.box(.9, .012, .003, ACERO, 0, -.14, 0, .001)


def cable24(p):
    """24 hilos enfundados: salen del pasacables y entran en el conector del borde de la placa"""
    X0, Y0 = PX + 2.37, PY - 1.04
    with p.at(X0, Y0, PZ): p.box(.1, .52, .13, PLAST, 0, 0, .065, .006); p.box(.11, .54, .16, PLAST2, 0, 0, .20, .008); p.box(.03, .1, .13, PLAST2, .062, 0, .2, .004)
    for f in range(2):
        for i in range(12):
            y = Y0 + (i - 5.5) * .0425; x = X0 + (f - .5) * .045
            p.tube([(x, y, PZ + .27), (x + .004, y, PZ + .42 + f * -.035), (x + .1, y, PZ + .5 - f * .075), (.40 - .02 + f * .0 + .035, y - .02, .30 - f * .03), (.40 + (f - .5) * -.05, y - .03, -.05)], .0175, NEGRO if (i % 6) else GRAF[:3] + (150, 0), 6, 4)
    with p.at(.33, Y0 - .012, PZ + .43, ry=.62): p.box(.035, .54, .11, PLAST3, 0, 0, 0, .006)


def cable_gpu(p):
    """12 hilos en dos filas: de la cubierta de la fuente al conector de la gráfica"""
    X0, Y0, Z0 = GPU[0] + .32, 2.47 - .28, GPU[2] + 1.42
    with p.at(X0, Y0, Z0): p.box(.24, .11, .16, PLAST, 0, 0, .06, .01); p.box(.05, .03, .1, PLAST2, 0, .065, .06, .005)
    for f in range(2):
        for i in range(6):
            x = X0 + (i - 2.5) * .036; y = Y0 + (.5 - f) * .045
            p.tube([(x, y, Z0 + .12), (x + .01, y - .005, Z0 + .2 - f * .03), (x + .12, y - .22 + f * .03, Z0 + .2 - f * .045), (x + .34, 1.62, Z0 + .06 - f * .04), (x * .4 + .52 + i * .02, 1.32, 1.42 - f * .05), (.62 + i * .036, 1.1, 1.38 - f * .05)], .0165, NEGRO if i % 3 else GRAF[:3] + (150, 0), 6, 5)
    p.box(.32, .02, .16, GOMA, .71, 1.185, 1.355, .008)


# ------------------------------------------------------------------------------------------------ placa base (coordenadas en decímetros desde su esquina superior trasera)
def pcb(p):
    with p.at(PX + 1.22, PY - 1.525, PZ): p.plate(rrect(2.44, 3.05, .03), .018, FIBRA, 0, [circ(.02, sx, sy, 12) for sx in (-1.155, .42) for sy in (1.45, -.13, -1.42)], seg=1)


def placa(p):
    import random; R = random.Random(7)
    with p.at(PX, PY, PZ):
        # puertos y cubierta trasera
        p.box(.36, 1.46, .34, ACERO, .17, -.86, .17, .01)
        with p.at(.2, -.84, .44): p.plate(lambda i, hole=False: [(-.26 + i, -.78 + i), (.12 - i * .6, -.78 + i), (.27 - i, -.58 + i * .4), (.27 - i, .60 - i * .4), (.14 - i * .6, .78 - i), (-.26 + i, .78 - i)], .42, ANOD, .022, seg=3)
        for k in range(4): 
            with p.at(.2 + .02, -1.06 - k * .075, .441): p.box(.34, .018, .006, NEGRO2, 0, 0, 0, .002)
        # disipadores de la alimentación, unidos por un tubo de calor
        with p.at(.60, -.80, .02): disip(p, .22, .84, .34, 11, ANOD2, "y", .4, .01, .36); p.box(.2, .3, .03, ANOD, 0, .1, .34, .008)
        with p.at(1.03, -.215, .02): disip(p, .98, .24, .32, 13, ANOD2, "x", .4, .01, .36); p.box(.34, .22, .03, ANOD, -.1, 0, .32, .008)
        p.tube([(.60, -.55, .13), (.60, -.36, .13), (.66, -.22, .13), (.82, -.215, .13)], .03, NIQ, 10, 5)
        for i in range(8): p.box(.072, .078, .07, CHIP2, .775, -.44 - i * .098, .035, .008)                                                 # bobinas
        for i in range(7): p.box(.078, .072, .07, CHIP2, .72 + i * .098, -.385, .035, .008) if i > 1 else None
        for i in range(6): cond(p, .026, .1, .862, -.50 - i * .112)
        for i in range(5): cond(p, .026, .1, .98 + i * .1, -.452)
        # zócalo del procesador: base, marco metálico y palanca
        with p.at(CPU[0] - PX, CPU[1] - PY, 0):
            with p.at(0, 0, .032): p.plate(rrect(.58, .60, .02), .032, PLAST, .004, seg=1)
            with p.at(0, 0, .054): p.plate(rrect(.56, .60, .05, seg=4), .02, ACERO, .005, [rrect(.386, .386, .02, 0, .0, seg=3)], seg=2)
            for sy in (-1, 1): p.box(.2, .075, .02, ACERO, 0, sy * .318, .048, .005); screw(p, 0, sy * .325, .058, .022, ACERO)
            p.tube([(.302, -.26, .05), (.302, .20, .05), (.302, .27, .055), (.325, .30, .06)], .009, NIQ, 7, 3)
            for sx in (-1, 1):
                for sy in (-1, 1): p.cyl(.03, .05, ACERO, sx * .39, sy * .39, .025, seg=16, bevel=.004)
        # memoria: cuatro ranuras
        for k in range(4):
            x = 1.60 + k * .096; p.box(.062, 1.36, .07, PLAST if k % 2 else PLAST2, x, -.90, .035, .006); p.box(.014, 1.28, .01, NEGRO2, x, -.90, .071, .001)
            for sy in (-1, 1): p.box(.056, .075, .13, PLAST3, x, -.90 + sy * .70, .065, .01)
        # alimentación del procesador
        for k in range(2):
            with p.at(.40 + k * .25, -.05, 0):
                p.box(.22, .1, .12, PLAST, 0, 0, .06, .006); p.box(.215, .1, .13, PLAST2, 0, .0, .17, .006)
                for i in range(4):
                    for f in range(2): p.tube([((i - 1.5) * .045, (f - .5) * .045, .23), ((i - 1.5) * .045, .02 + (f - .5) * .04, .33 - f * .02), ((i - 1.5) * .05 + .03, .16 - f * .02, .32 - f * .04), ((i - 1.5) * .055 + .06, .235, -.02 + f * .02 - .1)], .016, NEGRO, 6, 4)
        # ranuras de expansión: la primera, reforzada
        with p.at(.945, -1.83, 0): p.box(.90, .085, .10, ACERO, 0, 0, .05, .008); p.box(.86, .02, .01, NEGRO2, 0, 0, .1, .001); p.box(.06, .11, .085, PLAST3, .485, 0, .042, .008)
        for y, w in ((-2.44, .90), (-2.846, .40)): p.box(w, .075, .10, PLAST, .5 + w / 2, y, .05, .006); p.box(w - .04, .016, .01, NEGRO2, .5 + w / 2, y, .1, .001); p.box(.05, .09, .08, PLAST3, .5 + w + .03, y, .04, .006)
        # disipadores de los otros SSD y del chipset
        with p.at(1.03, -2.12, .06): p.plate(rrect(.96, .27, .02), .05, ANOD, .01, seg=2); [p.box(.5 - k * .09, .012, .003, NEGRO2, -.14 - k * .045, .07 - k * .045, 0, .001) for k in range(4)]; screw(p, .44, 0, 0, .02)
        with p.at(1.95, -2.36, .11): p.plate(lambda i, hole=False: [(-.36 + i, -.34 + i), (.36 - i, -.34 + i), (.36 - i, .22 - i * .4), (.24 - i * .4, .34 - i), (-.36 + i, .34 - i)], .1, ANOD, .016, seg=3); [p.box(.46 - k * .07, .016, .003, NEGRO2, -.08 - k * .035, -.16 + k * .055, .0, .001) for k in range(5)]
        # pila, audio y condensadores
        with p.at(1.40, -2.62, 0): p.lathe([(.12, 0), (.12, .03), (.112, .036), (.102, .036), (.1, .042), (0, .042)], ACERO, 30); p.lathe([(.135, 0), (.135, .022), (.122, .022)], PLAST, 30)
        for i, (x, y) in enumerate(((.14, -2.36), (.22, -2.36), (.30, -2.36), (.14, -2.47), (.22, -2.47), (.30, -2.47), (.14, -2.60), (.30, -2.60))): cond(p, .032, .115, x, y, mat("#4A3A22", .4) if i < 6 else PLAST2, ORO if i < 6 else ACERO)
        p.box(.13, .13, .02, GRAF, .22, -2.76, .01, .004)
        for x, y in ((2.30, -1.72), (2.30, -.72), (1.38, -2.95), (.52, -2.95)): cond(p, .03, .09, x, y)
        # chips
        for x, y, w, h in ((.40, -1.82, .11, .11), (.34, -2.10, .09, .09), (1.72, -1.72, .1, .1), (2.20, -1.52, .08, .12), (.62, -2.70, .14, .14), (1.62, -2.86, .06, .09), (2.02, -1.70, .07, .07)):
            p.box(w, h, .018, CHIP, x, y, .009, .002)
            for i in range(int(w / .016)): [cubo(p, .006, .014, .004, ACERO, x - w / 2 + .012 + i * .016, y + s * (h / 2 + .005), 0) for s in (-1, 1)]
        # conectores del borde: SATA, USB, ventiladores, panel
        for k in range(2):
            with p.at(2.37, -2.86 + k * .17, 0): p.box(.13, .145, .15, PLAST2, 0, 0, .075, .006); [p.box(.004, .1, .02, NEGRO2, .066, 0, .045 + j * .06, .001) for j in range(2)]
        with p.at(2.36, -1.62, 0): p.box(.12, .32, .1, PLAST, 0, 0, .05, .006); p.box(.05, .26, .004, NEGRO2, 0, 0, .101, .001)
        for x, y, n, v in ((1.60, -.11, 4, 0), (1.76, -.11, 4, 0), (2.34, -.34, 4, 1), (.98, -2.97, 9, 0), (1.62, -2.97, 9, 0), (1.90, -2.97, 9, 0), (.76, -2.97, 5, 0)):
            w = n * .0254; p.box(w if not v else .055, .055 if not v else w, .025, NEGRO2, x, y, .0125, .002)
            for i in range(n): 
                for s in ((-1, 1) if n > 4 else (0,)): d = (i - (n - 1) / 2) * .0254; cubo(p, .0065, .0065, .075, ORO, x + (d if not v else s * .012), y + (s * .012 if not v else d), .02)
        # componentes diminutos, agrupados como en una placa de verdad
        for cx, cy, sx, sy, n in ((1.02, -.80, .47, .44, 60), (1.45, -1.2, .1, .3, 22), (1.70, -1.72, .3, .06, 20), (.42, -1.95, .16, .22, 24), (2.24, -1.15, .06, .3, 16), (2.24, -2.0, .1, .12, 14), (.40, -2.8, .2, .1, 18), (1.2, -2.72, .16, .12, 14), (1.3, -1.72, .3, .04, 12)):
            for _ in range(n):
                x, y = cx + R.uniform(-1, 1) * sx, cy + R.uniform(-1, 1) * sy
                if cx == 1.02 and max(abs(x - cx) / .33, abs(y - cy) / .35) < 1: x = cx + (.37 + R.random() * .05) * (1 if x > cx else -1)
                g = R.random() < .5; x, y = round(x / .03) * .03, round(y / .03) * .03
                cubo(p, .022 if g else .011, .011 if g else .022, .009, CERAM if R.random() < .6 else CHIP, x, y, 0); [cubo(p, .005 if g else .0115, .0115 if g else .005, .0095, ACERO, x + (s * .0105 if g else 0), y + (0 if g else s * .0105), 0) for s in (-1, 1)]


def luz_placa(p):
    with p.at(PX, PY, PZ):
        with p.at(.2, -.30, .4405): p.box(.026, .40, .004, LUZ, .13, -.02, 0, .001)
        with p.at(1.95, -2.36, .1105): p.box(.24, .02, .004, LUZ, .06, -.25, 0, .001)


def cpu(p):
    """sustrato con sus condensadores y difusor de calor con pestañas; origen en su base"""
    with p.at(0, 0, .014): p.plate(rrect(.380, .380, .012), .014, mat("#17362A", .4), .002, seg=1)
    with p.at(0, 0, .026): p.plate(rrect(.352, .352, .03, seg=4), .012, NIQ, .004, seg=2)
    with p.at(0, 0, .046): p.plate(rrect(.300, .312, .035, seg=5), .022, NIQ, .006, seg=3)
    for s in (-1, 1):
        for i in range(6): cubo(p, .012, .007, .006, CERAM, -.06 + i * .024, s * .183, .014)


def bloque(p):
    """bomba y bloque del circuito líquido: base de cobre, anclajes, cuerpo y tapa; origen en el centro de la base de cobre"""
    with p.at(0, 0, .035): p.plate(rrect(.56, .56, .04, seg=4), .035, COBRE, .004, seg=2)
    with p.at(0, 0, .075): p.plate(rrect(.66, .66, .16, seg=6), .042, ACERO, .008, seg=2)
    for k in range(4):
        with p.at(0, 0, .06, rz=pi / 4 + k * pi / 2):
            p.box(.30, .09, .018, ACERO, .42, 0, .0, .006); p.cyl(.05, .02, ACERO, .551, 0, 0, seg=20, bevel=.004); p.cyl(.034, .13, GRAF, .551, 0, .075, seg=18, bevel=.008)
            for j in range(4): p.ring(.04, .005, ACERO, 14, 5, .551, 0, .02 + j * .013 - .065)
    p.lathe([(.352, .075), (.36, .09), (.36, .36), (.352, .372), (.352, .386), (.36, .398), (.36, .455), (.352, .47), (.336, .475)], ANOD, 72, 35)
    for k in range(36):
        with p.at(0, 0, 0, rz=2 * pi * k / 36): p.box(.004, .02, .2, ANOD2, .361, 0, .225, .0015)
    p.lathe([(.322, .4705), (.318, .469), (0, .469)], mat("#08090B", .12), 72)                                                            # tapa de cristal: la pantalla la dibuja la web
    for _, s in enumerate((1, -1)):                                                    # codos giratorios
        with p.at(.35, s * .13, .27):
            p.cyl(.068, .06, ANOD2, .02, 0, 0, X, 24, .008); p.cyl(.056, .05, ACERO, .06, 0, 0, X, 24, .006); p.box(.1, .1, .1, ANOD2, .1, 0, .0, .03, seg=3)
            p.cyl(.05, .08, ANOD2, .115, 0, .07, Z, 20, .006); p.cyl(.062, .05, ACERO, .115, 0, .12, Z, 24, .008)


def luz_bloque(p): p.lathe([(.336, .4745), (.333, .4775), (.3245, .4775), (.322, .4705)], LUZ, 80, 60)


# ------------------------------------------------------------------------------------------------ radiador de 360: cuelga del techo, el núcleo en el plano xz
RX, RY, RZ, RL, RW, RH = -.04, 4.82, 1.02, 3.96, 1.2, .27


def radiador(p):
    with p.at(RX, RY, RZ):
        for s in (-1, 1): p.box(3.62, RH, .02, NEGRO, 0, 0, s * (RW / 2 - .01), .004); [p.box(3.62, .02, .035, NEGRO, 0, t * (RH / 2 - .01), s * (RW / 2 - .026), .004) for t in (-1, 1)]
        for s, w in ((1, .22), (-1, .15)): p.box(w, RH, RW, NEGRO, s * (RL / 2 - w / 2), 0, 0, .035, seg=3)
        for z in (-.2, .2):
            with p.at(RL / 2 - .04 + .0, 0, z): p.cyl(.075, .09, ANOD2, 0, -.15, 0, Y, 24, .008); p.cyl(.062, .06, ACERO, 0, -.21, 0, Y, 24, .008)
        p.cyl(.05, .02, ACERO, -RL / 2 + .07, -.14, .3, Y, 18, .004)


def rad_canales(p):
    """tubos planos por dentro del núcleo (se iluminan con el líquido): a lo largo de x"""
    with p.at(RX, RY, RZ):
        for i in range(13): p.box(3.62, .2, .022, ANOD2, 0, 0, -.546 + i * .091, .004)


def rad_aletas(p):
    """fuelle de aletas entre los tubos: la trama va en la textura"""
    with p.at(RX, RY, RZ):
        for y, s in ((-.085, 1), (.085, -1)):
            with p.at(0, y, 0, rx=s * pi / 2): p.plate(rrect(3.62, 1.14, 0), 0, NEGRO, 0, seg=1)


# ------------------------------------------------------------------------------------------------ memoria (de pie sobre su ranura: mira a +z, larga en y)
def ram(p):
    p.box(.016, 1.30, .30, FIBRA, 0, 0, .15, .002)
    for s in (-1, 1):
        with p.at(s * .036, 0, .22, ry=s * pi / 2):
            p.plate(lambda i, hole=False, s=s: [(x * -s, y) for x, y in [(-.155 + i, -.655 + i), (-.155 + i, .655 - i), (.12 - i, .655 - i), (.155 - i, .57 - i * .4), (.155 - i, .12 - i * .3), (.13 - i, .08), (.13 - i, -.08), (.155 - i, -.12 + i * .3), (.155 - i, -.57 + i * .4), (.12 - i, -.655 + i)]][::(1 if s < 0 else -1)], .027, ANOD, .006, seg=2)
            for k in range(3): p.box(.16, .012, .004, ANOD2, 0, .3 + k * .04, .001, .001); p.box(.16, .012, .004, ANOD2, 0, -.3 - k * .04, .001, .001)
    for i in range(60): cubo(p, .0165, .012, .02, ORO, 0, -.6 + i * .0203, -.004) if abs(i - 27) > 1 else None


def luz_ram(p):
    with p.at(0, 0, .385): p.plate(rrect(.05, 1.29, .02, seg=3), .04, LUZ, .014, seg=3)


# ------------------------------------------------------------------------------------------------ SSD NVMe 2280 y su disipador; origen en su centro, sobre la placa
def ssd(p):
    with p.at(0, 0, .03): p.plate(rrect(.80, .22, .008), .008, FIBRA, .001, [circ(.018, .40, 0, 14)], seg=1)
    p.box(.09, .24, .05, PLAST, -.44, 0, .02, .004); p.box(.05, .22, .004, ORO, -.385, 0, .031, .001)
    p.box(.11, .11, .012, SILICIO[:3] + (70, 255), -.27, .0, .036, .002); p.box(.075, .1, .012, CHIP, -.16, .02, .036, .002)
    for x in (-.02, .16): p.box(.145, .19, .014, mat("#31343A", .34), x, 0, .037, .002)
    for i in range(10): cubo(p, .016, .009, .007, CERAM, -.33 + (i % 5) * .03, -.08 - (i // 5) * .014, .03)
    p.cyl(.032, .035, ORO, .40, 0, .015, seg=18, bevel=.004); screw(p, .40, 0, .032, .022, ACERO)


def ssd_tapa(p):
    with p.at(0, 0, .13):
        p.plate(rrect(.96, .26, .03), .075, ANOD, .012, seg=3, bb=.004)
        for k in range(6): p.box(.42 - k * .05, .010, .003, NEGRO2, .2 + k * .025, .085 - k * .034, 0, .001)
        screw(p, -.42, 0, 0, .02); screw(p, .43, -.08, 0, .02)


# ------------------------------------------------------------------------------------------------ tarjeta gráfica: ventiladores a +z, ranura en y=0, trasera (puertos) en -x
def gpu_placa(p):
    with p.at(-.12, .64, 0): p.plate(rrect(2.72, 1.20, .02), .016, FIBRA, 0, [circ(.022, x, y, 10) for x in (-1.2, -.35, .5, 1.25) for y in (-.5, .5)], seg=1, back=True)
    p.box(.86, .11, .016, FIBRA, -.70, -.01, -.008, .002)
    for i in range(50): 
        if abs(i - 11) > 1: cubo(p, .011, .07, .002, ORO, -1.11 + i * .0166, -.025, 0)
    with p.at(-.18, .66, 0):                                                              # encapsulado con el chip y su marco
        with p.at(0, 0, .022): p.plate(rrect(.56, .56, .015), .022, mat("#17362A", .42), .003, seg=1)
        with p.at(0, 0, .034): p.plate(rrect(.55, .55, .02), .012, ACERO, .003, [rrect(.44, .44, .02)], seg=1)
        with p.at(0, 0, .046): p.plate(rrect(.28, .25, .006), .024, SILICIO, .003, seg=2)
        for a in range(4):
            with p.at(0, 0, .022, rz=a * pi / 2): [cubo(p, .02, .011, .008, CERAM, -.15 + i * .034, .185, 0) for i in range(10)]
        for x, y, g in [(-.45, .24, 0), (-.45, -.02, 0), (-.45, -.28, 0), (.45, .24, 0), (.45, -.02, 0), (.45, -.28, 0), (-.16, .44, 1), (.16, .44, 1), (-.16, -.44, 1), (.16, -.44, 1)]: p.box(.14 if not g else .12, .12 if not g else .14, .024, CHIP2, x, y, .012, .003)
    for col in ((-1.02, 7), (.62, 8), (.76, 8)):
        for i in range(col[1]): p.box(.085, .085, .07, CHIP2, col[0], .22 + i * .115, .035, .008); cubo(p, .05, .05, .012, CHIP, col[0] + .1, .22 + i * .115, 0)
    for i in range(10): cond(p, .024, .085, .90 + (i % 2) * .07, .22 + (i // 2) * .16)
    with p.at(.32, 1.20, 0): p.box(.24, .14, .12, PLAST, 0, 0, .06, .008); p.box(.2, .01, .07, NEGRO2, 0, .069, .06, .002)
    import random; R = random.Random(3)
    for _ in range(110):
        x, y = R.choice([R.uniform(-.9, -.72), R.uniform(.36, .54), R.uniform(1.02, 1.18), R.uniform(-1.4, -1.14)]), R.uniform(.12, 1.15)
        cubo(p, .02, .01, .008, CERAM if R.random() < .6 else CHIP, round(x / .024) * .024, round(y / .02) * .02, 0)
    # chapa trasera con las salidas de vídeo
    with p.at(-1.66, .60, .25, ry=-pi / 2): p.plate(rrect(.62, 1.30, .02), .012, ACERO, .003, [rrect(.12, .17, .02, -.14, y) for y in (-.38, -.12, .14)] + [rrect(.12, .16, .02, -.14, .4)] + [rrect(.05, .9, .02, .12 + k * .09, 0) for k in range(2)], seg=1, back=True)
    for y in (-.38, -.12, .14, .4): p.box(.2, .16, .11, ACERO, -1.55, .60 + y, .09, .006)


def gpu_disipador(p):
    p.box(.52, .5, .035, COBRE, -.18, .66, .064, .006)
    p.box(.86, 1.05, .03, ACERO, -.18, .66, .09, .006)
    for x0, x1 in ((-1.46, -.74), (-.70, .36), (.40, 1.58)):
        n = int((x1 - x0) / .038)
        for i in range(n):
            x = x0 + (x1 - x0) * (i + .5) / n; z0 = .105 if x < 1.12 else -.02
            with p.at(x, .66, (z0 + .40) / 2): p.tris(*_caja(.011, 1.16, .40 - z0), ALETA, 20)
    for i in range(6):                                                                  # tubos de calor: de la base a los tres bloques
        y = .34 + i * .128; z = .125 + (.05 if i % 2 else 0)
        p.tube([(-1.44, y, .27 + (i % 2) * .06), (-.98, y, .27 + (i % 2) * .06), (-.66, y, .14), (-.18, y, .125), (.30, y, .14), (.62, y, .25 + (i % 2) * .06), (1.54, y, .25 + (i % 2) * .06)], .03, COBRE if i % 2 else NIQ, 10, 5)


def _caja(w, h, d):
    a, b, c = w / 2, h / 2, d / 2; V = [(x, y, z) for z in (-c, c) for x, y in ((-a, -b), (a, -b), (a, b), (-a, b))]
    return V, [(0, 2, 1), (0, 3, 2), (4, 5, 6), (4, 6, 7)] + [t for k in range(4) for t in ((k, (k + 1) % 4, (k + 1) % 4 + 4), (k, (k + 1) % 4 + 4, k + 4))]


def gpu_carcasa(p):
    borde = lambda i, hole=False: [(-1.60 + i, .02 + i), (1.52 - i * .6, .02 + i), (1.66 - i, .16 + i * .4), (1.66 - i, 1.22 - i * .4), (1.50 - i * .6, 1.40 - i), (-1.46 + i * .6, 1.40 - i), (-1.60 + i, 1.28 - i * .4)]
    with p.at(0, 0, .56): p.plate(borde, .06, ANOD, .022, [circ(.468, x, .70, 48) for x in VENT_G], seg=3)
    for x in VENT_G:
        with p.at(x, .70, 0): p.lathe([(.468, .55), (.462, .53), (.460, .44), (.468, .42)], PLAST, 48, 35); p.lathe([(.50, .5605), (.496, .566), (.484, .566), (.479, .5605)], ANOD2, 48, 30)
    # faldones: arriba (hacia el cristal), abajo y la punta
    p.box(3.0, .03, .30, ANOD, .02, 1.385, .355, .01, seg=2); p.box(2.96, .03, .26, PLAST, -.04, .035, .375, .008); p.box(.03, 1.02, .30, ANOD, 1.645, .69, .355, .01, seg=2)
    p.box(1.05, .034, .1, ANOD2, -.72, 1.388, .20, .01, seg=2); p.box(.62, .034, .1, ANOD2, 1.12, 1.388, .20, .01, seg=2)
    # nervios que sujetan los motores y placas en diagonal entre ventiladores
    for x in VENT_G:
        for k in range(3):
            with p.at(x, .70, .40, rz=k * 2 * pi / 3 + .5): p.box(.36, .03, .02, PLAST, .30, 0, 0, .006)
        p.cyl(.15, .03, PLAST, x, .70, .40, seg=24)
    for x in (-.54, .54):
        for s in (1, -1):
            with p.at(x, .70 + s * .53, .5605): p.plate(lambda i, hole=False, s=s: [(-.16 + i, s * .10 - i * s * 0), (0, -s * .12 + s * i * 1.4), (.16 - i, s * .10)][::(1 if s < 0 else -1)], .004, ANOD2, .004, seg=1, back=False)
    for x, y in ((-1.52, .12), (-1.50, 1.26), (1.52, .18), (1.50, 1.24)): screw(p, x, y, .561, .022, ACERO)


def luz_gpu(p):
    """línea y logotipo del canto que mira al cristal"""
    with p.at(.02, 1.4015, .30, rx=-pi / 2): p.box(1.5, .016, .004, LUZ, -.62, -.06, 0, .001); p.box(.4, .016, .004, LUZ, 1.22, -.06, 0, .001)


def gpu_trasera(p):
    with p.at(0, .70, -.03, ry=pi): p.plate(lambda i, hole=False: [(-1.66 + i, -.62 + i), (1.44 - i, -.62 + i), (1.44 - i, .66 - i), (-1.50 + i * .6, .66 - i), (-1.66 + i, .50 - i * .4)], .03, ANOD, .01, [rrect(.035, .92, .017, -1.52 + k * .072, -.03, seg=3) for k in range(6)], seg=2, back=True)
    with p.at(0, .70, -.0302, ry=pi):
        for k in range(4): p.box(.9 - k * .16, .012, .004, ANOD2, .72 - k * .08, -.36 + k * .05, .001, .001)
        for x, y in ((1.34, -.5), (1.34, .52), (-.9, -.5), (-.9, .54), (.2, .54), (.2, -.5)): screw(p, x, y, 0, .024, ACERO)


def gpu_rotor(p):
    p.lathe([(.150, -.04), (.154, -.02), (.154, .035), (.142, .05), (.1, .056), (.097, .054), (0, .054)], PLAST2, 36, 35); p.lathe([(.094, .054), (.092, .057), (.082, .057), (.08, .054)], ACERO, 36, 20)
    palas(p, 11, .146, .435, mat("#2A2D33", .4), cu=(.10, .22), paso=(-.09, -.07), barrido=.55, g=.011, comba=.016, nr=6, nc=5)
    p.lathe([(.432, -.045), (.432, .04), (.444, .04), (.444, -.045)], mat("#2A2D33", .4), 56, 30)


# ------------------------------------------------------------------------------------------------ solo para dar sombra al hornear
def tubos(p):
    for t in TUBOS: p.tube(t, .056, NEGRO, 10, 8)


def cristal(p):
    with p.at((XA + XB) / 2, (YA + YB) / 2, ZB + .045): p.plate(rrect(XB - XA - .02, YB - YA - .02, .05, seg=4), .042, mat("#101418", .04), .006, seg=2, back=True)


def suelo(p): 
    with p.at(0, 0, .8, rx=-pi / 2): p.plate(rrect(16, 16, 0), 0, mat("#101113", .3), 0, seg=1)
