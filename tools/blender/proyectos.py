"""Escena de Proyectos: siete racks (seis bloques de prácticas y «Otros proyectos») con el mismo mueble y un módulo propio cada uno, consola de mando, silla y suelo técnico.

Uso:  pip install bpy pillow numpy
      python tools/blender/proyectos.py [muestras]      →  vendor/3d/proyectos.bin y vendor/3d/proyectos-*.webp

El suelo y los cables se hornean con siete racks en arco (N): si cambia el número de racks hay que volver a hornear. Añadir un proyecto a «Otros proyectos» no lo cambia.
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
random.seed(12); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d")
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)

N, ARCO, OZ = 7, 4.4, .6                                            # número de racks, radio del arco y centro (la consola)
W, H, D = .95, 2.2, .95                                             # mueble
E, UH = .81, .27                                                    # ancho y alto de una unidad
YS, YM, YC = (1.19, .9, .61, .32), 1.632, 2.035                     # unidades (la segunda es el cajón), módulo grande y cabecera
BRICK, BRICK2, MORT = mat("#A8553C", .7), mat("#8F4632", .72), mat("#7E776A", .8)


# ------------------------------------------------------------------ mueble
def caja(p):
    with p.at(0, .085, D / 2): p.plate(rrect(W, .13, .015), .05, GRAPH, .008, [rrect(.1, .05, .02, -.36 + i * .144, 0) for i in range(6)], seg=1)
    with p.detail(.2): p.box(W - .04, .12, D - .06, INK, 0, .085, -.01, .006)
    for s in (-1, 1):
        for t in (-1, 1): p.cyl(.045, .02, RUBBER, s * .4, .01, t * .38, Y, 16)
    h, y0 = H - .15, .15; ph = h - .16
    for s in (-1, 1):
        with p.at(s * (W / 2 + .012), y0 + h / 2, 0, ry=s * pi / 2):
            p.plate(rrect(D, h, .025), .05, BEIGE, .01, [rrect(D - .16, ph, .04)], seg=2)
            with p.at(0, 0, -.024):
                lh = .42; p.plate(rrect(D - .15, ph + .01, .04), .016, SAND, 0, [rrect(D - .28, lh, .025, 0, -ph / 2 + .08 + lh / 2)], seg=1)
                for i in range(5):
                    with p.at(0, -ph / 2 + .125 + i * .083, .002, rx=-.62): p.box(D - .29, .02, .085, SAND, bevel=.007)
                p.box(D - .28, lh, .01, INK, 0, -ph / 2 + .08 + lh / 2, -.05, .001)
                y1, y2 = -ph / 2 + .08 + lh + .06, ph / 2 - .24; n = 7
                for i in range(n): p.box(.068, y2 - y1, .026, BEIGE, (i - (n - 1) / 2) * .1, (y1 + y2) / 2, .006, .011, r=.033, seg=2)
                for i, m in enumerate(SIX): p.box(D - .28, .022, .012, m, 0, ph / 2 - .07 - i * .022, .004, .002)
    with p.at(0, H + .07, 0, rx=-pi / 2):                            # tapa con extractor
        p.plate(rrect(W + .08, D + .06, .04), .08, BEIGE, .018, [circ(.24, 0, .06, 36)], seg=3)
        p.box(W - .1, D - .1, .01, INK, 0, 0, -.07, .001)
        with p.at(0, .06, 0):
            p.lathe([(.27, 0), (.27, .006), (.262, .012), (.244, .012), (.238, .004), (.238, -.03)], ALU, 40); [p.ring(r, .011, CHROME, 32, 6, z=.004) for r in (.1, .17)]
            for k in range(3):
                with p.at(rz=k * pi / 3 + .2, z=-.002): p.box(.48, .016, .009, CHROME, bevel=.003)
            p.cyl(.036, .014, GRAPH, 0, 0, .008, Z, 20)
        for s in (-1, 1): p.box(.2, .03, .022, GRAPH, s * .3, -.42, .006, .006)
    with p.detail(.25):
        for s in (-1, 1): p.box(.02, H - .2, D - .06, INK, s * (W / 2 - .04), .15 + (H - .2) / 2, -.02, .002)
        p.box(W - .04, H - .2, .02, INK, 0, .15 + (H - .2) / 2, -D / 2 + .06, .002)
        with p.at(0, .15 + h / 2, -D / 2, ry=pi): p.plate(rrect(W, h, .02), .04, SAND, .008, [rrect(.6, .026, .012, 0, .5 + i * .08) for i in range(5)], seg=1)
    h = H - .2                                                     # montantes con agujeros
    for s in (-1, 1):
        with p.at(s * (W / 2 - .033), .15 + h / 2, D / 2 - .015):
            p.plate(rrect(.056, h, .006), .05, GRAPH, .004, [rrect(.024, .04, .006, 0, -h / 2 + .08 + i * .145, 1) for i in range(int((h - .12) / .145) + 1)], seg=1); p.box(.03, h, .004, INK, 0, 0, -.03, .001)
    with p.at(0, YC, D / 2 - .02):                                   # cabecera: portanombre, piloto y cerradura
        p.plate(rrect(E, .2, .016), .05, GRAPH, .009, [rrect(.55, .11, .014, -.09, .008)], seg=2); p.box(E - .04, .16, .01, SAND, 0, .0, -.028, .001)
        with p.at(-.09, .008, .003): p.plate(rrect(.58, .14, .022), .008, STEEL, .003, [rrect(.535, .096, .012)], seg=1)
        with p.at(.3, .02, 0): p.lathe([(.042, 0), (.042, .008), (.036, .014), (.03, .012), (.03, 0), (0, 0)], CHROME, 24)
        for s in (-1, 1): screw(p, s * .385, -.078, 0, .01)


def puerta(p):                                                      # el eje de la bisagra está en x=0; el cristal lo pone la web
    w, y0, y1 = W - .02, .16, H - .3; c, h = (y0 + y1) / 2, y1 - y0
    with p.at(w / 2, c, .015): p.plate(rrect(w, h, .03), .03, CREAM, .008, [rrect(w - .13, h - .13, .035)], seg=2, back=True, bb=.006)
    for y in (y0 + .2, y1 - .2): p.cyl(.02, .14, CHROME, .0, y, .0, Y, 14)
    x = w - .034; p.tube([(x, c - .2, .012), (x, c - .2, .05), (x, c - .17, .068), (x, c + .17, .068), (x, c + .2, .05), (x, c + .2, .012)], .015, CHROME, 10, 4)
    for t in (-1, 1):
        with p.at(x, c + t * .2, .015): p.lathe([(.026, 0), (.026, .005), (.016, .01)], CHROME, 16)
    with p.at(x, c - .32, .015): p.lathe([(.024, 0), (.024, .008), (.02, .012), (.0, .012)], CHROME, 18); p.box(.005, .02, .004, INK, 0, 0, .013, .001)


# ------------------------------------------------------------------ unidades: placa con asas, etiqueta, pilotos y algo a la derecha
UX, UW, UM = .165, .36, .19


def unidad(p, holes=()):
    p.plate(rrect(E, UH, .018), .05, BEIGE, .009, [rrect(.02, .19, .009, -.35, 0), rrect(.265, .115, .012, -.185, .032)] + list(holes), seg=2); p.box(E - .02, UH - .02, .004, INK, 0, 0, -.052, .001)
    p.box(.29, .135, .006, SAND, -.185, .032, -.014, .001)
    with p.at(-.185, .032, .003): p.plate(rrect(.29, .14, .02), .007, STEEL, .0025, [rrect(.252, .102, .01)], seg=1)
    x = .375; p.tube([(x, -.09, -.005), (x, -.09, .035), (x, -.074, .052), (x, .074, .052), (x, .09, .035), (x, .09, -.005)], .0115, CHROME, 10, 4)
    for i in range(4):
        with p.at(-.295 + i * .045, -.085, 0): p.lathe([(.0155, 0), (.0155, .005), (.0115, .005), (.0115, 0)], SHADE, 14)
    with p.at(-.07, -.085, 0): p.lathe([(.018, 0), (.018, .006), (.015, .01), (.01, .01), (.009, .006), (0, .006)], CHROME, 18)


def u_discos(p):
    unidad(p, [rrect(UW, UM, .012, UX, 0)])
    for i in range(4):
        with p.at(UX - .1305 + i * .087, 0, -.006):
            p.plate(rrect(.08, UM - .012, .008), .03, SOFT, .004, [rrect(.04, .024, .008, .01, -.048 + j * .04) for j in range(3)], seg=1); p.box(.07, .15, .002, INK, 0, 0, -.02, .0005)
            p.box(.013, .12, .014, AMBER if i == 2 else CREAM, -.024, -.005, .004, .004); p.box(.022, .018, .01, RED, .016, .068, .002, .003)


def u_puertos(p):
    ports = [(UX - .14 + i * .056, y) for y in (.045, -.03) for i in range(6)]
    unidad(p, [rrect(.044, .046, .004, x, y, 1) for x, y in ports]); [(p.box(.042, .044, .03, INK, x, y, -.035, .001), p.box(.028, .009, .02, GOLD, x, y + .014, -.022, .0005)) for x, y in ports]
    for a, b, m, d in ((0, 8, BLUE, .08), (3, 11, AMBER, .09), (1, 5, GREEN, .07)):
        (x0, y0), (x1, y1) = ports[a], ports[b]
        for x, y in (ports[a], ports[b]): p.box(.032, .032, .04, m, x, y - .003, .008, .005)
        p.tube([(x0, y0, .024), (x0, y0 - .004, .05), ((x0 * 2 + x1) / 3, min(y0, y1) - .03, d), ((x0 + x1 * 2) / 3, min(y0, y1) - .045, d), (x1, y1 - .004, .05), (x1, y1, .024)], .0095, m, 7, 5)


def u_rejilla(p):
    unidad(p, [rrect(UW - .02, .024, .011, UX, -.07 + i * .046) for i in range(4)])
    for s in (-1, 1): screw(p, UX + s * .15, .105, 0, .01)


def u_turbinas(p):
    cs = [(UX - .09, 0), (UX + .09, 0)]; unidad(p, [circ(.072, x, y, 28) for x, y in cs])
    for x, y in cs:
        with p.at(x, y, 0):
            p.lathe([(.086, 0), (.086, .006), (.08, .011), (.072, .011), (.069, .004), (.069, -.03)], ALU, 32); p.ring(.04, .0075, CHROME, 24, 6, z=.003); p.cyl(.017, .012, GRAPH, 0, 0, .006, Z, 16)
            for k in range(2):
                with p.at(z=.001, rz=k * pi / 2 + .5): p.box(.14, .011, .007, CHROME, bevel=.003)
            for k in range(6):
                with p.at(z=-.034, rz=k * pi / 3):
                    with p.at(.04, 0, 0, rx=.6): p.box(.05, .042, .004, SOFT, bevel=.001)


def u_mandos(p):
    unidad(p)
    for i, (x, r, m) in enumerate(((-.115, .042, GRAPH), (.0, .042, GRAPH), (.11, .042, CREAM))):
        with p.at(UX + x, .025, 0):
            p.lathe([(r * 1.25, 0), (r * 1.25, .004), (r, .005)], SHADE, 24); p.lathe([(r, .004), (r * .94, .03), (r * .84, .036), (0, .036)], m, 24)
            with p.at(rz=.8 - i * .9): p.box(.007, r * .8, .003, INK if m is CREAM else AMBER, 0, r * .5, .0365, .001)
    for i in range(6): p.box(.036, .026, .016, [RED, CREAM, CREAM, CREAM, CREAM, GREEN][i], UX - .13 + i * .052, -.078, .003, .004)


def u_cinta(p):
    unidad(p, [rrect(.3, .15, .02, UX, .012)]); p.box(.3, .15, .01, INK, UX, .012, -.04, .001)
    p.box(.27, .125, .024, SOFT, UX, .012, -.02, .006); p.box(.23, .05, .004, PAPER, UX, .035, -.0065, .001)
    for s in (-1, 1): p.cyl(.02, .006, CREAM, UX + s * .06, -.012, -.007, Z, 18); p.cyl(.009, .008, INK, UX + s * .06, -.012, -.006, Z, 6)
    p.box(.09, .012, .004, RED, UX, .056, -.004, .001)
    for i in range(4): p.box(.05, .02, .016, CREAM if i else RED, UX - .09 + i * .06, -.098, .003, .004)


# ------------------------------------------------------------------ módulo grande de cada proyecto
MH = .55


def marco(p, holes, m=GRAPH): p.plate(rrect(E, MH, .018), .05, m, .01, holes, seg=2); p.box(E - .03, MH - .03, .004, INK, 0, 0, -.05, .001); [screw(p, s * .385, t * .252, 0, .01) for s in (-1, 1) for t in (-1, 1)]


def m_sri(p):                                                     # dos filas de tomas con latiguillos, altavoz y dial de emisora
    ports = [(-.315 + i * .09, y) for y in (.19, .095) for i in range(8)]
    marco(p, [rrect(.064, .064, .006, x, y, 1) for x, y in ports] + [circ(.115, -.235, -.125, 32), rrect(.4, .1, .014, .15, -.075)], CREAM)
    for x, y in ports: p.box(.06, .06, .03, INK, x, y, -.035, .001); p.box(.04, .012, .02, GOLD, x, y + .02, -.02, .0005)
    for a, b, m, d in ((0, 10, BLUE, .1), (2, 5, AMBER, .085), (7, 13, RED, .1), (4, 15, GREEN, .11), (1, 8, ORANGE, .09)):
        (x0, y0), (x1, y1) = ports[a], ports[b]
        for x, y in (ports[a], ports[b]): p.box(.046, .046, .05, m, x, y - .004, .008, .006)
        p.tube([(x0, y0, .028), (x0, y0 - .005, .06), ((x0 * 2 + x1) / 3, min(y0, y1) - .03, d), ((x0 + x1 * 2) / 3, min(y0, y1) - .05, d), (x1, y1 - .005, .06), (x1, y1, .028)], .0115, m, 8, 5)
    with p.at(-.235, -.125, 0):
        p.lathe([(.132, 0), (.132, .006), (.126, .011), (.115, .011), (.11, .002), (.11, -.02)], ALU, 36); p.lathe([(.11, -.012), (.05, -.034), (.036, -.03), (0, -.022)], SOFT, 32); [p.ring(r, .007, SOFT, 32, 6, z=-.002) for r in (.04, .075)]
        for k in range(3):
            with p.at(rz=k * pi / 3, z=-.004): p.box(.22, .01, .006, SOFT, bevel=.002)
    p.box(.4, .1, .006, AMBER, .15, -.075, -.03, .001); p.box(.007, .085, .006, RED, .2, -.075, -.018, .001)
    for i in range(9): p.box(.005, .05 if i % 4 == 0 else .028, .003, INK, -.02 + i * .0425, -.065, -.025, .0005)
    for i, x in enumerate((.0, .15, .3)):
        with p.at(x, -.19, 0):
            p.lathe([(.05, 0), (.05, .004), (.04, .005)], SHADE, 24); p.lathe([(.04, .004), (.037, .034), (.033, .04), (0, .04)], GRAPH, 24)
            with p.at(rz=.7 - i * .8): p.box(.007, .032, .003, CREAM, 0, .02, .0405, .001)


def m_samba(p):                                                   # dos discos en espejo (RAID 1) y fichero de usuarios
    marco(p, [circ(.165, s * .2, .075, 40) for s in (-1, 1)] + [rrect(.17, .115, .01, -.285 + i * .19, -.19) for i in range(4)], CREAM)
    for s in (-1, 1):
        with p.at(s * .2, .075, 0):
            p.lathe([(.182, 0), (.182, .007), (.176, .013), (.165, .013), (.16, .002), (.16, -.034)], CHROME, 44)
            p.lathe([(.152, -.03), (.152, -.014), (.148, -.011), (.06, -.011), (.055, -.006), (.045, -.006)], mat("#9A6A45", .24, 1), 44); p.lathe([(.05, -.012), (.05, .004), (.044, .009), (0, .009)], ALU, 28)
            for k in range(3): a = k * 2 * pi / 3; screw(p, .03 * math.cos(a), .03 * math.sin(a), .009, .008, GRAPH)
            with p.at(.1, -.115, -.004): p.cyl(.026, .016, GRAPH, 0, 0, 0, Z, 18)
            p.tube([(.1, -.115, .006), (.085, -.05, .006), (.066, .02, .003)], .009, STEEL, 8, 4)
    for y in (.1, .05): p.box(.03, .02, .008, RED, 0, y, .001, .003)
    for i in range(4):
        with p.at(-.285 + i * .19, -.19, .002):
            p.plate(rrect(.162, .107, .008), .03, WOOD, .005, seg=2)
            with p.at(0, .02, .001): p.plate(rrect(.1, .042, .006), .006, BRASS, .002, [rrect(.082, .026, .003)], seg=1); p.box(.084, .028, .003, PAPER, 0, 0, -.003, .0005)
            with p.at(0, -.028, 0): p.lathe([(.016, 0), (.012, .008), (.018, .02), (.014, .026), (0, .027)], BRASS, 18)


def m_docker(p):                                                  # contenedores apilados y uno colgando de la grúa
    marco(p, [rrect(.72, .46, .02, 0, 0)]); cols = [BLUE, mat("#4F86C6", .45), mat("#23517F", .45), CREAM, mat("#5E9BB5", .45)]
    with p.at(0, 0, .003): p.plate(rrect(.76, .5, .03), .009, STEEL, .003, [rrect(.7, .44, .016)], seg=1)
    def cont(x, y, m):
        with p.at(x, y, -.005):
            p.box(.165, .1, .06, m, 0, 0, -.016, .005); [p.box(.016, .076, .009, m, -.06 + k * .03, 0, .0145, .004) for k in range(5)]; [p.box(.165, .009, .01, m, 0, t * .0455, .014, .002) for t in (-1, 1)]
    for r in range(4):
        for c in range(4):
            if (r, c) in ((3, 1), (3, 2), (3, 3), (2, 2)): continue
            cont(-.2595 + c * .173, -.166 + r * .105, cols[(r * 3 + c * 2) % 5])
    p.box(.7, .018, .03, AMBER, 0, .205, -.012, .003); p.box(.08, .03, .04, GRAPH, .1735, .19, -.008, .004); p.box(.012, .07, .008, STEEL, .1735, .15, -.008, .002)
    p.tube([(.1735, .12, -.008), (.115, .083, -.008)], .005, STEEL, 6, 0); p.tube([(.1735, .12, -.008), (.232, .083, -.008)], .005, STEEL, 6, 0); cont(.1735, .035, AMBER)


def m_aws(p):                                                     # cinta de copias: hueco para dos bobinas grandes
    marco(p, [rrect(.74, .4, .05, 0, .05)], CREAM)
    with p.at(0, .05, .004): p.plate(rrect(.77, .43, .06), .01, STEEL, .004, [rrect(.72, .38, .045)], seg=1)
    p.box(.74, .4, .01, mat("#2A2926", .5), 0, .05, -.042, .001)
    for s in (-1, 1): p.cyl(.016, .024, CHROME, s * .32, -.085, -.028, Z, 16); p.cyl(.012, .024, CHROME, s * .1, -.105, -.028, Z, 14)
    p.box(.13, .05, .028, SOFT, 0, -.105, -.026, .006); p.box(.07, .028, .032, CHROME, 0, -.098, -.024, .004)
    p.tube([(-.335, .07, -.022), (-.334, -.085, -.022), (-.1, -.12, -.022), (.1, -.12, -.022), (.334, -.085, -.022), (.335, .07, -.022)], .0045, COPPER, 6, 0)
    for i, m in enumerate((RED, CREAM, CREAM, CREAM, GREEN)): p.box(.075, .04, .024, m, -.27 + i * .087, -.215, .004, .007, seg=2)
    with p.at(.27, -.215, 0): p.lathe([(.03, 0), (.03, .006), (.026, .01), (0, .01)], CHROME, 22)


def bobina(p):
    p.plate(circ(.155, seg=48), .005, CHROME, .002, [circ(.033, .088 * math.cos(a), .088 * math.sin(a), 18) for a in (0, 2 * pi / 3, 4 * pi / 3)], seg=1); p.lathe([(.138, -.022), (.138, -.006)], COPPER, 40)
    p.lathe([(.036, 0), (.036, .008), (.028, .014), (0, .014)], GRAPH, 24)
    for k in range(3):
        with p.at(rz=k * 2 * pi / 3 + .5): p.box(.03, .008, .005, CREAM, .017, 0, .0155, .001)


def m_pfsense(p):                                                 # muro de ladrillo con compuerta blindada
    marco(p, [rrect(.72, .46, .02, 0, 0)]); p.box(.72, .46, .01, MORT, 0, 0, -.022, .001)
    for r in range(6):
        y = -.1925 + r * .077; x = -.352 - (.075 if r % 2 else 0)
        while x < .35:
            a, b = max(x, -.352), min(x + .142, .352); x += .15
            if b - a > .025: p.box(b - a, .069, .03, [BRICK, BRICK2, BRICK][(r * 5 + int((x + 1) * 7)) % 3], (a + b) / 2, y, -.014 + ((r * 7 + int(x * 20)) % 3) * .002, .007)
    with p.at(0, 0, .01):
        p.lathe([(.185, -.03), (.185, .004), (.178, .012), (.156, .012), (.15, .004), (.0, .004)], STEEL, 44); p.lathe([(.14, .004), (.14, .014), (.133, .02), (0, .02)], ALU, 40)
        for k in range(8): a = k * pi / 4 + pi / 8; screw(p, .167 * math.cos(a), .167 * math.sin(a), .012, .011, GRAPH)
        p.lathe([(.03, .02), (.03, .05), (.024, .056), (0, .056)], CHROME, 22); p.ring(.085, .0105, CHROME, 36, 8, z=.05)
        for k in range(3):
            with p.at(rz=k * pi / 3 + .26, z=.05): p.box(.17, .014, .012, CHROME, bevel=.004)
        for k in range(6):
            a = k * pi / 3 + .26
            with p.at(.103 * math.cos(a), .103 * math.sin(a), .05): p.box(.02, .02, .02, RED, bevel=.007)


def m_wazuh(p):                                                   # radar (lo dibuja la web) y tres balizas
    marco(p, [circ(.205, -.15, 0, 48), rrect(.13, .15, .014, .28, -.16)], CREAM); p.box(.44, .44, .006, INK, -.15, 0, -.034, .001)
    with p.at(-.15, 0, 0):
        p.lathe([(.235, 0), (.235, .012), (.226, .022), (.206, .024), (.196, .012), (.194, -.03)], GRAPH, 52)
        for k in range(12):
            with p.at(rz=k * pi / 6): p.box(.014, .006, .004, CREAM, .216, 0, .0245, .001)
    for i in range(3):
        with p.at(.28, .19 - i * .1, 0): p.lathe([(.046, 0), (.046, .01), (.04, .016), (.033, .014), (.033, 0), (0, 0)], CHROME, 26)
    for r in range(3):
        for c in range(2): p.box(.048, .036, .02, RED if (r, c) == (0, 1) else SAND, .252 + c * .056, -.207 + r * .046, -.006, .005, seg=2)
    p.box(.13, .15, .01, GRAPH, .28, -.16, -.024, .001)


def m_otros(p):                                                   # televisor: la imagen del proyecto la pone la web en la pantalla
    sx, sy = -.125, .03; marco(p, [rrect(.5, .385, .05, sx, sy), rrect(.17, .43, .02, .278, .03)], CREAM); p.box(.52, .4, .006, INK, sx, sy, -.046, .001)
    with p.at(sx, sy, .004): p.plate(rrect(.535, .42, .06, seg=6), .03, WOOD, .012, [rrect(.485, .37, .05, seg=6)], seg=2)
    with p.at(sx, sy, -.006): p.plate(rrect(.5, .385, .05, seg=6), .03, GRAPH, .012, [rrect(.44, .325, .045, seg=6)], seg=2)
    with p.at(.278, .03, -.006): p.plate(rrect(.172, .432, .018), .02, STEEL, .002, [rrect(.12, .011, .005, 0, -.185 + k * .022) for k in range(7)], seg=1); p.box(.13, .16, .004, INK, 0, -.12, -.022, .001)
    for y, r in ((.14, .056), (.01, .046)):                          # canal y volumen
        with p.at(.278, .03 + y, -.004):
            p.lathe([(r * 1.22, 0), (r * 1.22, .005), (r * 1.02, .006)], CHROME, 32); p.lathe([(r, .004), (r * .95, .03), (r * .86, .036), (0, .036)], GRAPH, 28); p.box(.009, r * 1.5, .012, CREAM, 0, 0, .034, .003)
            for k in range(8): a = k * pi / 4; p.box(.005, .009, .002, INK, r * 1.42 * math.cos(a), r * 1.42 * math.sin(a), .002, .0005, rz=a - pi / 2)
    for i in range(4): p.box(.052, .026, .018, [RED, SAND, SAND, SAND][i], -.31 + i * .062, -.222, .003, .005, seg=2)
    with p.at(.08, -.222, 0): p.lathe([(.018, 0), (.018, .006), (.014, .01), (0, .01)], CHROME, 18)


# ------------------------------------------------------------------ bandeja del cajón (z=0 en la cara del frontal; se guarda hacia atrás)
def bandeja(p):
    d, y0 = .78, -UH / 2 + .02; z = -d / 2 - .05
    with p.at(0, y0, z, rx=-pi / 2): p.plate(rrect(E - .04, d, .008), .012, ALU, .002, seg=1)
    for s in (-1, 1):
        with p.at(s * (E / 2 - .02), y0 + .085, z, ry=s * pi / 2): p.plate(rrect(d, .17, .008), .012, ALU, .003, seg=1, back=True)
        p.box(.012, .036, d, CHROME, s * (E / 2 - .01), y0 + .08, z, .004)
    with p.at(0, y0 + .085, z - d / 2 + .01): p.plate(rrect(E - .05, .17, .008), .012, ALU, .003, [rrect(.14, .07, .01, -.24 + i * .24, .01) for i in range(3)], seg=1, back=True)
    y = y0 + .012; p.box(.48, .012, .6, PCB, -.12, y + .004, z - .04, .001)
    for s in (-1, 1): p.box(.15, .02, .15, ALU, -.12 + s * .115, y + .02, z - .16, .002); [p.box(.15, .085, .012, STEEL, -.12 + s * .115, y + .07, z - .16 - .06 + i * .03, .003) for i in range(5)]
    for i in range(6): p.box(.009, .06, .2, [PCB2, PCB][i % 2], -.29 + i * .066, y + .042, z + .08, .001); p.box(.018, .03, .15, CHIP, -.29 + i * .066, y + .045, z + .08, .002)
    for i in range(5): p.cyl(.015, .036, [mat("#2D4C7A", .4), INK][i % 2], .06, y + .028, z - .3 + i * .05, Y, 12)
    p.box(.2, .14, .34, STEEL, .26, y0 + .08, z - .18, .008)
    with p.at(.26, y0 + .151, z - .24, rx=-pi / 2): p.lathe([(.075, 0), (.075, .004), (.067, .005), (.063, -.002)], INK, 24); p.ring(.04, .006, CHROME, 22, 5, z=.004); p.cyl(.016, .01, INK, 0, 0, .004, Z, 14)
    p.box(.12, .002, .07, PAPER, .26, y0 + .151, z - .08, .0005)
    for i in range(2): p.box(.2, .05, .26, SOFT, .26, y0 + .04 + i * .066, z + .2, .006); p.box(.15, .003, .18, STEEL, .26, y0 + .067 + i * .066, z + .2, .001)
    for i, m in enumerate((RED, AMBER, INK, BLUE)):
        o = (i - 1.5) * .02; p.tube([(.17, y + .09, z - .06 + o), (.1, y + .13, z - .02 + o), (.03, y + .11, z + .0 + o), (-.0 + o, y + .03, z + .02)], .008, m, 6, 4)


# ------------------------------------------------------------------ consola de mando y silla
def consola(p):
    with p.at(0, .765, .03, rx=-pi / 2): p.plate(rrect(1.96, .98, .11, seg=6), .05, WOOD, .014, seg=3, bb=.012)
    for s in (-1, 1):                                                # pedestales con cajones y patas
        with p.at(s * .67, 0, 0):
            p.box(.46, .62, .74, BEIGE, 0, .4, 0, .018, seg=2); p.box(.4, .09, .66, GRAPH, 0, .05, 0, .006)
            for i in range(3):
                with p.at(0, .6 - i * .185, .372):
                    p.plate(rrect(.4, .165, .014), .014, CREAM, .006, seg=2); p.box(.13, .02, .026, CHROME, 0, .015, .016, .006); p.box(.1, .03, .004, PAPER, -.1, -.045, .001, .001)
            for i in range(4):
                with p.at(s * .231, .22 + i * .07, 0, ry=s * pi / 2): p.box(.44, .024, .008, SHADE, 0, 0, 0, .003)
            for i, m in enumerate(SIX): p.box(.008, .014, .5, m, s * .231, .64 - i * .014, 0, .002)
    p.box(.9, .4, .03, SAND, 0, .52, -.3, .006)                      # faldón trasero
    for s in (-1, 1):                                                # puente inclinado a cada lado del terminal
        with p.at(s * .66, .765, -.17, ry=-s * .2):
            P = [(-.17, 0), (.17, 0), (.17, .05), (-.05, .3), (-.17, .3)]
            for t in (-1, 1): p.box(.02, .05, .34, CREAM, t * .265, .03, 0, .006)
            with p.at(.27, 0, 0, ry=pi / 2): p.plate(lambda i, hole=False: [(-z, y) for z, y in P][::-1], .54, CREAM, .004, seg=1, back=True)
            with p.at(0, .183, .069, rx=-(pi / 2 - math.atan2(.25, .22))):
                if s < 0:
                    p.plate(rrect(.5, .29, .014), .006, GRAPH, .003, [rrect(.44, .1, .01, 0, .07)], seg=1); p.box(.44, .1, .003, INK, 0, .07, -.004, .001)
                    for i in range(6):
                        with p.at(-.19 + i * .076, -.065, 0):
                            p.lathe([(.024, 0), (.024, .007), (.015, .012), (0, .012)], CHROME, 16)
                            with p.at(0, 0, .01, rx=.5 if i % 3 else -.5): p.cyl(.0085, .06, [RED, CREAM, AMBER][i % 3], 0, 0, .03, Z, 10, r2=.0125)
                else:
                    p.plate(rrect(.5, .29, .014), .006, GRAPH, .003, seg=1)
                    for r in range(3):
                        for c in range(5): p.box(.05, .045, .02, [CREAM, SAND, CREAM, AMBER, RED][c] if r == 2 else CREAM, -.17 + c * .064, -.07 + r * .06, .004, .006, seg=2)
                    for y in (.07, -.05):
                        with p.at(.19, y, 0): p.lathe([(.042, 0), (.042, .004), (.034, .005)], SHADE, 22); p.lathe([(.034, .004), (.031, .03), (.027, .035), (0, .035)], CREAM, 22); p.box(.006, .026, .003, INK, 0, .016, .0355, .001)
    with p.at(0, .765, -.12): terminal(p)
    with p.at(0, .768, .24, rx=.07): teclado(p)
    with p.at(.52, .765, .3): taza(p)
    with p.at(-.55, .765, .3, ry=.25): p.box(.24, .012, .32, PAPER, 0, .006, 0, .003); p.box(.22, .004, .3, CREAM, .012, .013, .008, .001); p.tube([(-.05, .024, -.08), (.06, .024, .09)], .008, AMBER, 8, 0)
    with p.at(.79, .765, .2, ry=-.5):                                # teléfono
        p.box(.17, .05, .2, RED, 0, .027, 0, .016, seg=2); p.box(.21, .035, .05, RED, 0, .092, -.05, .015, seg=2); [p.box(.045, .045, .06, RED, s * .085, .078, -.05, .014, seg=2) for s in (-1, 1)]
        with p.at(0, .054, .04, rx=-pi / 2): p.lathe([(.055, 0), (.055, .006), (.048, .01), (0, .01)], CREAM, 24); p.cyl(.018, .006, INK, 0, 0, .012, Z, 14)


# ------------------------------------------------------------------ suelo y canaletas de cable
def sitios(): return [(math.sin(u) * ARCO, OZ - math.cos(u) * ARCO, u) for u in ((i / (N - 1) - .5) * min(2.35, .336 * (N - 1)) for i in range(N))]


def suelo(p):
    with p.at(0, 0, -.2, rx=-pi / 2):
        p.lathe([(6.5, 0), (3.2, 0), (0, 0)], mat("#8E8A81", .5, .05), 128)
        p.lathe([(6.64, -.24), (6.64, -.02), (6.62, .01), (6.59, .024), (6.53, .024), (6.505, .014), (6.498, -.004)], mat("#B7B3A8", .42, .6), 160)


def canaletas(p):                                                   # tapas de aluminio desde cada rack hasta la consola; por el canal central corre la luz
    for x, z, u in sitios():
        L0, L1 = .62, ARCO - .95                                    # distancia al rack y a la consola, sobre el radio
        with p.at(x, 0, z, ry=-u):
            n = 5; l = (L1 - L0 + .1) / n
            for i in range(n):
                with p.at(0, 0, L0 + l * (i + .5)):
                    for s in (-1, 1): p.box(.07, .045, l - .012, GRAPH, s * .062, .02, 0, .014)
                    p.box(.06, .018, l - .012, INK, 0, .01, 0, .002)
            for e in (L0, L1 + .1): p.box(.24, .06, .07, SAND, 0, .026, e, .014)


# ------------------------------------------------------------------ montaje: se hornea con todo puesto en su sitio
want = lambda k: not ONLY or k in ONLY
def ver(*obs):
    for o in bpy.context.scene.objects: o.hide_render = o not in obs


def bake(q, k, size, *con, dist, edge): ver(q.ob, *con); want(k) and q.bake(size, f"{OUT}/proyectos-{k}.webp", dist, SPP, edge)


mueble = grupo("mueble", dict(caja=caja, puerta=puerta), 1024 if want("mueble") else 0, f"{OUT}/proyectos-mueble.webp", paso=3, dist=.3, spp=SPP, edge=.01)
# cada módulo y cada tipo de unidad va una sola vez; la web los junta en el frente de cada rack
FR = dict(sri=m_sri, samba=m_samba, docker=m_docker, aws=m_aws, pfsense=m_pfsense, wazuh=m_wazuh, otros=m_otros, discos=u_discos, puertos=u_puertos, rejilla=u_rejilla, turbinas=u_turbinas, mandos=u_mandos, cinta=u_cinta, bobina=bobina)
frentes = grupo("frentes", FR, 1664 if want("frentes") else 0, f"{OUT}/proyectos-frentes.webp", fuera=(0, 0, -1), dist=.12, spp=SPP, edge=.007)
ban = Part("bandeja"); ban.fuera = np.array((0, -1., 0)); bandeja(ban); ban.build(.0015); bake(ban, "bandeja", 512, dist=.18, edge=.006)
# bulto de cada rack para la sombra del suelo
bul = Part("bulto")
for x, z, u in sitios():
    with bul.at(x, 0, z, ry=-u): bul.box(W, H, D, INK, 0, H / 2 + .02, 0, .01)
bul.build()
# consola, silla y canaletas en su sitio y con una sola textura
sala = Part("sala")
with sala.at(0, 0, OZ): consola(sala)
with sala.at(.12, 0, OZ + 1.02, ry=.35): silla(sala)
with sala.detail(.7): canaletas(sala)
sala.build(); fl = Part("suelo"); suelo(fl); fl.build().planar(6.7, -.2)
bake(sala, "sala", 2048, fl.ob, bul.ob, dist=.35, edge=.01); bake(fl, "suelo", 1024, sala.ob, bul.ob, dist=1.1, edge=.006)
save([sala, fl, ban] + mueble + frentes, f"{OUT}/proyectos.bin")
