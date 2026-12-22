"""Escena de Despliegue: ordenador, centralita (DNS), globo terráqueo (CDN) y unidad de cinta (repositorio), unidos por tubos neumáticos.

Uso:  pip install bpy pillow numpy
      python tools/blender/despliegue.py [muestras]      →  vendor/3d/despliegue.bin y vendor/3d/despliegue-*.webp
El mapa del globo se dibuja aparte (solo si se pide "globo") con la máscara de tierra del paquete global-land-mask (MIT):
      python tools/blender/despliegue.py 48 globo ruta/a/globe_combined_mask_compressed.npz
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
random.seed(4); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor", "3d")
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None


def globo(mask, w=1024):                                          # globo de escuela: mar, tierra, costas y retícula cada 15 grados
    from PIL import Image, ImageFilter
    h, k = w // 2, 4; m = ~np.load(mask)["mask"]; a, b = m.shape; W, Hh = w * k, h * k
    tierra = m[(np.arange(Hh) * a // Hh)[:, None], (np.arange(W) * b // W)[None]].astype(np.float32)
    L = Image.fromarray((tierra * 255).astype(np.uint8)); f = lambda r: np.asarray(L.filter(ImageFilter.GaussianBlur(r)).resize((w, h), Image.LANCZOS), np.float32)[..., None] / 255
    t, cerca, ancho = np.clip((f(3) - .5) * 3 + .5, 0, 1), f(9), f(40); lat = np.abs(np.linspace(90, -90, h))[:, None, None]; c = lambda x: np.array(rgb(x), np.float32)
    mar = c("#24505C") + (c("#4E8790") - c("#24505C")) * np.clip(ancho * 1.6, 0, 1)
    seco = np.clip(1 - np.abs(lat - 24) / 14, 0, 1); frio = np.clip((lat - 58) / 14, 0, 1); suelo_ = c("#A9AD74") + (c("#D3B77C") - c("#A9AD74")) * seco; suelo_ = suelo_ + (c("#E4DDC8") - suelo_) * frio
    im = mar + (suelo_ - mar) * t; im = im + (c("#4B3A22") - im) * np.clip(1 - np.abs(cerca - .5) * 5, 0, 1) * .75
    x, y = np.arange(w)[None, :, None] / w * 24, np.arange(h)[:, None, None] / h * 12; g = lambda q, e: np.clip(1.15 - np.abs(q - np.round(q)) * e, 0, 1)
    im = im + (c("#E9E2CC") - im) * np.maximum(g(x, w / 24), g(y, h / 12)) * .2
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(f"{OUT}/despliegue-globo.webp", quality=72, method=6); print("globo", os.path.getsize(f"{OUT}/despliegue-globo.webp") // 1024, "KB")


if ONLY and "globo" in ONLY: globo(sys.argv[3]); sys.exit()
bpy.ops.wm.read_factory_settings(use_empty=True)
B0, PX, PZ = .3, .78, -.5                                          # altura de la peana y sitio de los tubos en ella
TEAL = mat("#3E7F86", .42)


def peana(p):
    with p.at(rx=-pi / 2):
        p.lathe([(1.08, .0), (1.1, .004), (1.1, .035), (1.085, .045)], RUBBER, 72); p.lathe([(1.06, .045), (1.06, .06), (1.08, .066), (1.08, .225), (1.07, .24)], BEIGE, 72, 30)
        p.lathe([(1.07, .24), (1.092, .243), (1.092, .262), (1.082, .27), (1.045, .27), (1.04, .262)], CHROME, 72); p.lathe([(1.04, .262), (1.04, .292), (1.03, .3), (.6, .3), (0, .3)], GRAPH, 72)
    for s in (-1, 1):                                               # ranuras a los lados y salidas de los tubos
        for i in range(6):
            a = s * (.62 + i * .085)
            with p.at(math.sin(a) * 1.081, .145, math.cos(a) * 1.081, ry=a): p.box(.034, .1, .008, INK, bevel=.003)
        with p.at(s * PX, B0, PZ, rx=-pi / 2): p.lathe([(.15, 0), (.15, .012), (.138, .02), (.112, .02), (.106, .05), (.094, .055)], BRASS, 30)
    with p.at(0, .147, 1.095): p.plate(rrect(.62, .165, .02), .02, STEEL, .005, [rrect(.564, .125, .01)], seg=2); p.box(.57, .13, .006, SAND, 0, 0, -.008, .001); [screw(p, x * .296, 0, 0, .008) for x in (-1, 1)]
    with p.at(.43, .147, 1.0): p.lathe([(.036, -.03), (.036, .012), (.03, .02), (.024, .016), (.024, -.01), (0, -.01)], CHROME, 22)


def navegador(p):                                                   # ordenador compacto de una pieza
    peana(p)
    with p.at(-.02, B0, -.08, ry=.3):
        p.box(.8, .035, .74, SHADE, 0, .018, -.02, .01)
        with p.at(0, .635, .42):
            p.plate(rrect(.98, 1.2, .05), .09, CREAM, .02, [rrect(.74, .59, .05, 0, .2)], seg=3)
            with p.at(0, .2, -.014): p.plate(rrect(.76, .61, .04), .04, GRAPH, .001, [rrect(.645, .495, .045)], seg=1)
            p.box(.34, .026, .01, INK, .24, -.3, -.002, .003); p.box(.09, .034, .012, SAND, .24, -.3, .0, .004); p.box(.028, .018, .012, GREEN, .44, -.3, .001, .004)
            for i, m in enumerate(SIX): p.box(.1, .0135, .006, m, -.38, -.275 - i * .0135, .001, .001)
            for i in range(9): p.box(.022, .15, .006, SHADE, -.24 + i * .06, -.475, .0, .003)
        with p.at(0, .635, .33): p.plate(rrect(.94, 1.16, .05), .74, BEIGE, .004, seg=2, bb=.05)
        for s in (-1, 1):
            for i in range(7): p.box(.006, .32, .034, SHADE, s * .4705, .82, .2 - i * .07, .002)
            with p.at(s * .4705, .36, -.05, ry=s * pi / 2): p.box(.5, .02, .006, SHADE, bevel=.002); p.box(.5, .02, .006, SHADE, 0, -.05, 0, .002)
        with p.at(0, 1.216, 0, rx=-pi / 2): p.box(.3, .1, .008, SHADE, 0, -.08, 0, .003); [p.box(.62, .022, .006, SHADE, 0, .08 + i * .05, 0, .002) for i in range(5)]
    with p.at(.06, B0 + .002, .72, ry=.12, rx=.07): teclado(p)
    with p.at(.56, B0, .56, ry=-.3): p.box(.075, .036, .12, CREAM, 0, .019, 0, .013, seg=2); p.box(.06, .01, .036, SAND, 0, .036, -.038, .004)
    p.tube([(.545, B0 + .012, .5), (.56, B0 + .008, .36), (.64, B0 + .008, .2), (.55, B0 + .008, .0)], .007, SAND, 6, 5)
    for i, m in enumerate((BLUE, INK, RED)):
        with p.at(-.68 + i * .012, B0 + .002 + i * .012, .5 - i * .01, ry=.3 - i * .35): p.box(.17, .011, .18, m, bevel=.003); p.box(.085, .0125, .05, STEEL, 0, 0, -.064, .001); p.box(.13, .0125, .085, PAPER, 0, 0, .036, .001)


def centralita(p):                                                  # DNS: centralita con clavijas y fichero giratorio de direcciones
    peana(p)
    with p.at(0, B0, -.14):
        p.box(1.08, .1, .6, INK, 0, .05, 0, .008); p.box(1.1, .5, .62, BEIGE, 0, .33, 0, .014, seg=2)
        for i in range(4): p.box(.72, .024, .008, SHADE, 0, .2 + i * .055, .311, .003)
        with p.at(0, .6, .1): p.box(1.16, .05, .84, WOOD, 0, .0, 0, .012, seg=2)
        for s in (-1, 1): p.box(.05, 1.12, .44, WOOD, s * .565, 1.18, -.08, .016, seg=2)
        p.box(1.1, .05, .46, WOOD, 0, 1.755, -.08, .014, seg=2); p.box(1.08, 1.1, .36, BEIGE, 0, 1.18, -.1, .01)
        js = [(-.37 + c * .106, .21 - r * .13) for r in range(4) for c in range(8)]
        with p.at(0, 1.2, .1):
            p.plate(rrect(1.06, 1.05, .015), .03, GRAPH, .008, [circ(.026, x, y, 14) for x, y in js] + [rrect(.66, .115, .012, -.12, .415)], seg=1); p.box(1, 1, .004, INK, 0, 0, -.032, .001)
            with p.at(-.12, .415, .002): p.plate(rrect(.7, .155, .025), .01, STEEL, .003, [rrect(.63, .09, .01)], seg=1)
            with p.at(.38, .415, 0):                                 # disco de marcar
                p.lathe([(.09, 0), (.09, .012), (.08, .02), (0, .02)], CREAM, 32); p.lathe([(.028, .02), (.024, .03), (0, .03)], CHROME, 18)
                for k in range(9): a = .5 + k * .6; p.cyl(.0125, .006, INK, .057 * math.cos(a), .057 * math.sin(a), .021, Z, 12)
            for x, y in js:
                with p.at(x, y, 0): p.lathe([(.036, 0), (.036, .005), (.026, .008)], BRASS, 16)
            for r in range(4): p.box(.82, .012, .004, SAND, .0, .272 - r * .13, .001, .001)
            for i in range(6): p.box(.055, .1, .02, [CREAM, CREAM, RED, CREAM, CREAM, GREEN][i], -.3 + i * .12, -.41, .004, .007, seg=2)
        for a, c0, m in ((1, -.36, RED), (11, -.2, AMBER), (20, -.04, BLUE), (6, .12, GREEN), (29, .28, CREAM)):      # cordones de la repisa a su clavija
            x, y = js[a]; y += 1.2
            with p.at(x, y, .13): p.cyl(.02, .07, m, 0, 0, .03, Z, 12); p.cyl(.013, .03, CHROME, 0, 0, .075, Z, 10)
            p.tube([(x, y, .2), (x, y - .03, .26), ((x + c0) / 2, .83, .36), (c0, .72, .33), (c0, .65, .32)], .0125, m, 8, 6)
        for i in range(8):
            with p.at(-.44 + i * .08, .626, .32, rx=-pi / 2): p.lathe([(.024, 0), (.024, .012), (.014, .02), (.014, .0)], BRASS, 14)
        for i in range(8): p.box(.045, .018, .05, [CREAM, SAND][i % 2], -.44 + i * .08, .632, .43, .006, seg=2)
        # auricular colgado
        p.tube([(-.63, 1.42, -.02), (-.665, 1.3, -.02), (-.665, 1.1, -.02), (-.63, .98, -.02)], .026, INK, 10, 5); [p.cyl(.052, .05, INK, -.625, y, -.02, X, 18) for y in (1.44, .96)]
        q = []; A, B = Vector((-.64, .93, -.02)), Vector((-.6, .5, .12))
        for k in range(97): t = k / 96; c = A.lerp(B, t); a = t * 2 * pi * 11; q.append((c.x + math.cos(a) * .024, c.y + .0 - math.sin(t * pi) * .05, c.z + math.sin(a) * .024))
        p.tube(q, .0085, INK, 5, 0)
    with p.at(.68, B0, .58, ry=-.35):                                # soporte del fichero giratorio (las fichas giran en la web)
        p.box(.4, .03, .3, GRAPH, 0, .016, 0, .012, seg=2)
        for s in (-1, 1): p.tube([(s * .17, .03, .1), (s * .17, .24, .0), (s * .17, .03, -.1)], .012, CHROME, 8, 4)
        p.cyl(.012, .42, CHROME, 0, .24, 0, X, 12); [p.cyl(.042, .03, INK, s * .215, .24, 0, X, 20) for s in (-1, 1)]


def fichas(p):                                                      # rueda de fichas del fichero, eje en x
    p.cyl(.05, .29, STEEL, 0, 0, 0, X, 20)
    for k in range(22):
        with p.at(rx=k * 2 * pi / 22):
            p.box(.27, .1, .007, PAPER, 0, .1, 0, .002)
            if k % 3 == 0: p.box(.06, .03, .008, [RED, BLUE, AMBER, GREEN][k // 3 % 4], -.09 + (k // 3 % 4) * .06, .16, 0, .002)


GY, GR = 1.3, .69                                                   # centro y radio del globo


def soporte(p):
    peana(p)
    with p.at(0, B0, 0, rx=-pi / 2):
        p.lathe([(.5, 0), (.5, .03), (.47, .05), (.4, .055), (.36, .085), (.2, .1), (.1, .13), (.075, .17)], WOOD, 56, 30); p.ring(.43, .014, BRASS, 48, 8, z=.056)
        p.lathe([(.06, .15), (.05, .2), (.07, .215), (.05, .23), (.05, .3), (0, .3)], BRASS, 28)
    with p.at(0, GY, 0, rz=-.41):                                    # meridiano de latón con marcas, eje inclinado 23,5 grados
        R0, R1, V, T = GR + .035, GR + .085, [], []; n = 56
        for k in range(n + 1):
            a = pi / 2 + .06 + (pi - .0) * k / n - .06; c, s = math.cos(a), math.sin(a); V += [(R0 * c, R0 * s, .017), (R1 * c, R1 * s, .017), (R1 * c, R1 * s, -.017), (R0 * c, R0 * s, -.017)]
        for k in range(n):
            for j in range(4): i0, i1 = k * 4 + j, k * 4 + (j + 1) % 4; T += [(i0, i1, i1 + 4), (i0, i1 + 4, i0 + 4)]
        T += [(0, 2, 1), (0, 3, 2), (n * 4, n * 4 + 1, n * 4 + 2), (n * 4, n * 4 + 2, n * 4 + 3)]; p.tris(V, T, BRASS, 30)
        for k in range(19):
            a = pi / 2 + pi * k / 18; l = .034 if k % 3 == 0 else .02
            with p.at(math.cos(a) * (R1 - l / 2 - .004), math.sin(a) * (R1 - l / 2 - .004), .0175, rz=a): p.box(l, .007, .002, INK, bevel=.0005)
        for s in (-1, 1): p.cyl(.022, .1, CHROME, 0, s * (GR + .045), 0, Y, 14); p.cyl(.036, .022, BRASS, 0, s * (GR + .1), 0, Y, 18)
    p.box(.12, .1, .08, BRASS, 0, GY - GR - .1, 0, .02, seg=2)


def cinta(p):                                                       # repositorio: unidad de cinta con la rama de commits en el frontal
    peana(p)
    with p.at(0, B0, -.12):
        p.box(1.1, .09, .6, INK, 0, .045, 0, .008); p.box(1.12, 1.68, .6, BEIGE, 0, .93, -.02, .02, seg=2)
        for s in (-1, 1): [p.box(.008, .024, .4, SHADE, s * .5605, .3 + i * .06, -.02, .003) for i in range(7)]
        with p.at(0, 1.79, 0, rx=-pi / 2): p.box(.8, .3, .012, SHADE, 0, 0, 0, .004)
        z = .3
        with p.at(0, .93, z):
            p.plate(rrect(1.14, 1.7, .03), .04, CREAM, .014, [rrect(1.0, .62, .06, 0, .45), rrect(1.0, .33, .03, 0, -.07), rrect(.48, .2, .02, -.25, -.4)], seg=2)
            with p.at(0, .45, .003): p.plate(rrect(1.05, .67, .08), .01, STEEL, .004, [rrect(.98, .6, .055)], seg=1)
            p.box(1.02, .64, .01, mat("#2A2926", .5), 0, .45, -.036, .001)
            for s in (-1, 1): p.cyl(.02, .03, CHROME, s * .43, .21, -.02, Z, 16); p.cyl(.014, .03, CHROME, s * .13, .185, -.02, Z, 14)
            p.box(.17, .07, .034, SOFT, 0, .19, -.018, .008); p.box(.09, .036, .04, CHROME, 0, .2, -.016, .006)
            p.tube([(-.452, .48, -.016), (-.452, .21, -.016), (-.13, .166, -.016), (.13, .166, -.016), (.452, .21, -.016), (.452, .48, -.016)], .0055, COPPER, 6, 0)
            with p.at(0, -.07, .002): p.plate(rrect(1.04, .37, .045), .008, STEEL, .003, [rrect(.98, .31, .02)], seg=1)
            p.box(1.02, .35, .01, INK, 0, -.07, -.03, .001)
            g = [(-.4 + i * .2, -.125) for i in range(5)]; h = [(-.1, .0), (.1, .0)]                                    # rama principal y rama de trabajo
            for a, b in list(zip(g, g[1:])) + [(g[1], h[0]), (h[0], h[1]), (h[1], g[4])]: p.tube([(*a, -.022), (*b, -.022)], .0075, BRASS, 8, 0)
            for x, y in g + h:
                with p.at(x, y, -.024): p.lathe([(.036, 0), (.036, .012), (.03, .018), (.025, .014), (.025, 0), (0, 0)], CHROME, 20)
            with p.at(-.25, -.4, .002): p.plate(rrect(.52, .24, .035), .009, STEEL, .003, [rrect(.46, .18, .015)], seg=1)
            for i, m in enumerate((RED, CREAM, CREAM, CREAM, GREEN)): p.box(.075, .06, .026, m, .1 + i * .092, -.36, .004, .009, seg=2)
            p.box(.44, .035, .006, STEEL, .285, -.455, .001, .002); [p.box(.8, .024, .006, SHADE, 0, -.62 - i * .055, .0, .003) for i in range(3)]
            for s in (-1, 1): [screw(p, s * .535, y, 0, .012) for y in (.81, -.81)]


def bobina(p):
    p.plate(circ(.215, seg=48), .006, CHROME, .002, [circ(.046, .122 * math.cos(a), .122 * math.sin(a), 18) for a in (0, 2 * pi / 3, 4 * pi / 3)], seg=1); p.lathe([(.192, -.024), (.192, -.006)], COPPER, 44)
    p.lathe([(.05, 0), (.05, .01), (.04, .018), (0, .018)], GRAPH, 24)
    for k in range(3):
        with p.at(rz=k * 2 * pi / 3 + .5): p.box(.042, .011, .006, CREAM, .024, 0, .02, .001)


def candado(p):
    p.box(.36, .3, .13, BRASS, 0, 0, 0, .035, seg=3)
    with p.at(0, -.01, .066): p.lathe([(.06, 0), (.06, .006), (.05, .01), (0, .01)], CHROME, 26); p.cyl(.017, .006, INK, 0, .012, .011, Z, 14); p.box(.014, .045, .006, INK, 0, -.012, .011, .002)
    for s in (-1, 1): [screw(p, s * .145, t * .115, .066, .01) for t in (-1, 1)]


def arco(p): p.tube([(-.105, -.05, 0), (-.105, .1, 0)] + [(-.105 * math.cos(a), .1 + .105 * math.sin(a), 0) for a in [pi * k / 10 for k in range(1, 10)]] + [(.105, .1, 0), (.105, -.05, 0)], .027, STEEL, 12, 0)


def capsula(p):                                                     # viaja por los tubos, eje en z; el centro lo ilumina la web
    for s in (-1, 1):
        with p.at(ry=0 if s > 0 else pi): p.lathe([(.05, .055), (.066, .06), (.066, .085), (.05, .09), (.046, .12), (.03, .135), (0, .137)], BRASS, 20)
    for k in range(3): a = k * 2 * pi / 3; p.tube([(.05 * math.cos(a), .05 * math.sin(a), -.06), (.05 * math.cos(a), .05 * math.sin(a), .06)], .005, BRASS, 6, 0)


def anillo(p):                                                      # abrazadera de los tubos, eje en y
    with p.at(rx=-pi / 2): p.lathe([(.09, -.028), (.107, -.026), (.107, .026), (.09, .028)], BRASS, 26, 30); [p.ring(.107, .006, BRASS, 26, 6, z=z) for z in (-.018, .018)]


XS = dict(suelo=(12.6, [-4.6, -1.5333, 1.5333, 4.6]), suelom=(9.6, [-3.45, -1.15, 1.15, 3.45]))      # ancho y sitios: ordenador y móvil


def suelo(p, s):
    with p.at(rx=-pi / 2):
        p.plate(rrect(s, 3.4, .5, seg=12), .2, mat("#8E8A81", .5, .05), .0, seg=1)
        p.plate(rrect(s + .12, 3.52, .56, seg=12), .24, mat("#B7B3A8", .42, .6), .02, [rrect(s - .06, 3.34, .47, seg=12)], seg=2)


# ------------------------------------------------------------------ montaje
want = lambda k: not ONLY or k in ONLY
partes = grupo("piezas", dict(navegador=navegador, centralita=centralita, soporte=soporte, cinta=cinta, fichas=fichas, bobina=bobina, candado=candado, arco=arco, capsula=capsula, anillo=anillo), 2048 if want("piezas") else 0, f"{OUT}/despliegue-piezas.webp",
               paso=4, fuera=(0, 0, -1), dist=.28, spp=SPP, edge=.009)
sus = []
for k, (s, xs) in XS.items():
    f = Part(k); suelo(f, s); f.build().planar(s / 2 + .1); b = Part("bulto" + k); [b.cyl(1.1, .28, INK, x, .145, 0, Y, 40) for x in xs]; b.build()
    for o in bpy.context.scene.objects: o.hide_render = o not in (f.ob, b.ob)
    if want(k): f.bake(1024, f"{OUT}/despliegue-{k}.webp", .7, SPP, .006)
    sus.append(f)
save(partes + sus, f"{OUT}/despliegue.bin")
