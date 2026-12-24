"""Escena de la página 404: un ordenador compacto que no encuentra el disco de arranque.

Se modela en las coordenadas de la web (y arriba, z hacia la cámara; 1 = 10 cm) y Blender calcula la luz en dos capas, que tools/e404.js suma:
hab = la habitación (lámpara ámbar y luz fría) · pan = solo la pantalla, en blanco (la web la tiñe según lo que se ve en ella).

  pip install bpy pillow numpy fonttools brotli
  python tools/blender/e404.py vista <salida.png> [ancho] [muestras] [pantalla 0-1] [alto]
  python tools/blender/e404.py hornea <maq|mesa|disco|vidrio> <hab|pan> [muestras] [tamaño]
  python tools/blender/e404.py tex <carpeta> · python tools/blender/e404.py geo <carpeta>
Los pasos intermedios se guardan en E404_TMP. Las medidas de PANT, RANURA, SITIOS y CAM son las mismas que las de tools/e404.js.
"""
import gzip, json, math, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Matrix, Vector
from kit import Part, rgb, rrect, circ, X, Y, Z

pi = math.pi; AQUI = os.environ.get("E404_TMP", "/tmp/e404"); os.makedirs(AQUI, exist_ok=True)
T = lambda x=0, y=0, z=0, rx=0, ry=0, rz=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(rz, 4, "Z")
mat = lambda c, r=.5, m=0., e=0.: (*rgb(c), r * 255, m * 255, e * 10)                                                      # color, rugosidad, metal y luz propia

PANT = (0, 2.2, 1.78, 1.335)                                  # centro y tamaño de la pantalla
RANURA = (.42, 1.02)                                          # centro de la ranura
SITIOS = [(-2.1 + 1.05 * k, .085, 2.32) for k in range(5)]    # base de cada disco en el atril
INCL = -.33                                                   # inclinación de los discos (hacia atrás)
CAM = dict(pos=(-3.1, 5.0, 14.6), mira=(.05, 1.52, .3), fov=22.5)

CREMA, CREMA2, CREMA3 = mat("#D9CAA6", .42), mat("#CABA95", .48), mat("#A8987A", .55)
NEGRO, GRAFITO, GOMA = mat("#08090A", .7), mat("#24272C", .5), mat("#101214", .75)
ALU, ALU2, ACERO = mat("#AEB4BD", .42, .55), mat("#7D838C", .5, .5), mat("#C4C9D1", .36, .6)


def lazo(p, A, za, B, zb, m, cierra=False):
    """superficie entre dos contornos con el mismo número de puntos (marco de la pantalla)"""
    a, b = A(0), B(0); n = len(a); V = [(x, y, za) for x, y in a] + [(x, y, zb) for x, y in b]; T_ = []
    for k in range(n): q = (k + 1) % n; T_ += [(k, n + q, q), (k, n + k, n + q)]
    p.tris(V, T_, m, 60)


def texto(p, s, alto, x, y, z, m, fuente="geist", fondo=.006):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.size = alto; c.extrude = fondo; c.resolution_u = 3; f = os.path.join(AQUI, fuente + ".ttf")
    if os.path.exists(f): c.font = bpy.data.fonts.load(f, check_existing=True)
    o = bpy.data.objects.new("t", c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    V = [tuple(v.co) for v in me.vertices]; F = [tuple(t.vertices) for t in me.loop_triangles if t.normal.z > -.5]
    with p.at(x, y, z): p.tris(V, F, m, 40)
    bpy.data.objects.remove(o)


# ------------------------------------------------------------------ las piezas
def ordenador(p):
    px, py, pw, ph = PANT; rx_, ry_ = RANURA; W, H, Y0 = 2.5, 3.3, .15; cy = Y0 + H / 2
    marco = rrect(pw + .30, ph + .28, .15, px, py - cy, seg=8); boca = rrect(pw + .02, ph + .02, .13, px, py - cy, seg=8)
    ranura = rrect(1.02, .062, .03, rx_, ry_ - cy, seg=3); dedo = rrect(.34, .17, .07, rx_, ry_ - cy - .015, seg=5)
    with p.at(0, cy, 0):
        with p.detail(1.8): p.plate(rrect(W, H, .17, seg=8), .34, CREMA, .035, [marco, rrect(1.16, .24, .09, rx_, ry_ - cy, seg=5)], seg=4)
        with p.detail(1.6):
            lazo(p, rrect(pw - .04, ph - .04, .12, px, py - cy, seg=8), -.25, boca, -.2, NEGRO); lazo(p, boca, -.2, rrect(pw + .31, ph + .29, .155, px, py - cy, seg=8), -.032, CREMA2)                                                                        # el marco baja hacia el cristal
            with p.at(0, 0, -.05): p.plate(rrect(1.2, .28, .09, rx_, ry_ - cy, seg=5), .1, CREMA2, 0, [ranura, ], seg=1)
        with p.detail(.3): p.box(1.1, .16, .01, NEGRO, rx_, ry_ - cy, -.6, 0); p.box(1.06, .012, .5, GRAFITO, rx_, ry_ - cy - .04, -.4, 0); p.box(1.06, .012, .5, GRAFITO, rx_, ry_ - cy + .04, -.4, 0)
        with p.at(rx_, ry_ - cy - .062, -.052): p.plate(rrect(.3, .07, .03, seg=4), .02, CREMA3, .004, seg=1)              # hueco para el dedo
        with p.at(0, 0, -.35), p.detail(.12): p.plate(rrect(W - .05, H - .05, .16, seg=8), .03, NEGRO, 0)                               # junta entre el frente y la caja
        p.fuera = [(0, 0, -1), (0, -1, 0)]
        with p.at(0, 0, -.38): p.plate(rrect(W, H, .17, seg=8), 2.06, CREMA, .02, [rrect(2.44, 3.24, .1)], seg=2, bb=.12)
        p.fuera = None
        with p.detail(.4):                                                                                                 # rejilla del lateral
            for k in range(9): s = -1; p.box(.014, .034, 1.15, NEGRO, s * W / 2, -1.28 + k * .088, -1.42, 0)
        with p.detail(.4): [p.box(.9, .014, .04, NEGRO, 0, H / 2, -1.0 - k * .1, 0) for k in range(11)]
    with p.detail(.3): p.box(2.26, .16, 2.1, GRAFITO, 0, .08, -1.25, .02)
    texto(p, "jasancho", .15, -1.02, .985, .002, mat("#4A4639", .5)); texto(p, "SOC 404", .072, -1.02, .86, .002, mat("#6E6853", .5), "martian-mono", .004)
    with p.at(-1.02 + .03, .74, .0): p.cyl(.026, .012, mat("#1A1C1F", .3), 0, 0, .004, seg=16)                              # piloto de encendido
    with p.at(rx_ + .49, ry_ - .005, -.05): p.cyl(.018, .012, mat("#1A1C1F", .3), 0, 0, .004, seg=14)                      # piloto de la disquetera


def atril(p):
    L = 5.3; z = SITIOS[0][2]
    with p.at(0, 0, z):
        p.box(L, .07, .62, ALU, 0, .035, -.05, .016, .02, seg=2); p.box(L, .15, .05, ALU, 0, .105, .2, .016, seg=2)
        with p.at(0, .05, -.17, rx=INCL): p.box(L, .5, .045, ALU2, 0, .22, 0, .014, seg=2)
        for s in (-1, 1): p.box(.05, .02, .5, GOMA, s * (L / 2 - .3), .004, -.05, .002)


def raton(p):
    with p.at(2.75, 0, 1.0, ry=-.16):
        with p.at(0, .0, 0, rx=-pi / 2):
            with p.at(0, 0, .06): p.plate(rrect(.64, 1.02, .09, seg=6), .05, CREMA3, .006, bb=.006)
            with p.at(0, 0, .27): p.plate(rrect(.62, 1.0, .1, seg=6), .21, CREMA, .05, seg=5)
            with p.at(0, .27, .282): p.plate(rrect(.42, .3, .05, seg=5), .02, CREMA2, .01, seg=2)
    p.tube([(2.83, .1, .5), (2.9, .06, .2), (3.0, .035, -.4), (2.6, .03, -1.3), (1.6, .03, -2.1), (.6, .2, -2.45)], .028, CREMA3)


def cable(p):
    """el cable de red, desenchufado"""
    az = mat("#416788", .5); p.tube([(-.7, .5, -2.4), (-1.6, .1, -2.3), (-2.9, .045, -1.5), (-2.75, .045, -.4), (-1.95, .045, .0), (-1.75, .045, .62), (-2.2, .05, 1.0)], .04, az, side=8)
    with p.at(-2.2, .055, 1.0, ry=-.86):
        p.box(.105, .085, .2, az, 0, 0, .06, .02); p.box(.115, .082, .22, mat("#AFC4D6", .12), 0, .005, .25, .006)
        for k in range(8): p.box(.006, .03, .09, mat("#C79A4B", .3, 1), -.042 + k * .012, .03, .315, 0)
        with p.at(0, .055, .2, rx=.2): p.box(.045, .012, .24, mat("#AFC4D6", .12), 0, 0, 0, .004)


def lampara(p):
    """lámpara de seta: es la luz cálida de la habitación"""
    with p.at(2.75, 0, -1.55, rx=-pi / 2):
        base = mat("#C9641A", .28); p.lathe([(0, 0), (.72, 0), (.74, .03), (.72, .09), (.55, .14), (.3, .2), (.22, .34), (.21, 1.2), (.22, 1.5)], base, 40)
        # campana de vidrio ámbar: más luz cerca de la bombilla
        R, n = 1.22, 16; prof = [(1.17, 1.36)] + [(R * math.cos(a) , 1.38 + .86 * math.sin(a)) for a in [pi / 2 * k / n for k in range(n + 1)]]
        def luz(q): h = (q[1] - 1.36) / .9; f = math.exp(-((h - .3) / .5) ** 2); return (255, 96 + 26 * f, 14 + 14 * f, .24 * 255, 0, 10 * (.16 + .5 * f))
        with p.detail(.7): p.lathe(prof, luz, 48, 80)
        with p.detail(.2): p.lathe([(1.17, 1.36), (1.0, 1.42), (.6, 1.5), (0, 1.52)][::-1], mat("#FF9A3C", .5, 0, 2.2), 40)


def disco(p, que="todo"):
    """disquete de 3,5″ de pie: la base en y=0, la chapa arriba y la etiqueta hacia +z"""
    W, H, D = .9, .94, .036
    def cuerpo(i, hole=False):
        q = rrect(W, H, .035, 0, H / 2, seg=3)(i); c = .075; f = [(x, y) for x, y in q if not (x > W / 2 - c and y > H - c)]
        return [(W / 2 - i, H - c - i * .4), (W / 2 - c - i * .4, H - i)] + f
    blanco = mat("#E6E6E6", .45)
    if que in ("todo", "cuerpo"):
        p.plate(cuerpo, D, blanco, .007, [rrect(.056, .056, .006, -.385, .065), rrect(.056, .056, .006, .385, .065)], seg=2, bb=.007)
        with p.at(0, 0, .0006):
            p.tris([(-.40, .80, 0), (-.36, .80, 0), (-.38, .845, 0)], [(0, 1, 2)], mat("#8A8A8A", .5))                       # flecha de «por aquí»
    if que in ("todo", "chapa"):
        with p.at(.015, .765, .005): p.plate(rrect(.53, .33, .012, seg=2), .006, ACERO, .003, [rrect(.13, .25, .012, .115, 0, seg=2)], seg=1)
        with p.at(.015, .765, -D - .0006, ry=pi): p.plate(rrect(.53, .33, .012, seg=2), .003, ACERO, .001, [rrect(.13, .25, .012, -.115, 0, seg=2)], seg=1)
        with p.at(.13, .765, -.004): p.plate(rrect(.14, .26, .01), .002, mat("#17181B", .25), 0)
    if que in ("todo", "papel"):
        with p.at(0, .31, .0025): p.plate(rrect(.76, .5, .022, seg=4), .003, mat("#EDEDED", .75), .0012, seg=1)


def vidrio(p):
    px, py, pw, ph = PANT; n, m = 24, 18; V, F = [], []
    for j in range(m + 1):
        for i in range(n + 1): u, v = i / n * 2 - 1, j / m * 2 - 1; V.append((px + u * (pw / 2 + .03), py + v * (ph / 2 + .03), -.225 + .075 * (1 - u * u * .6 - v * v * .4)))
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; F += [(a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1)]
    p.tris(V, F, mat("#050607", .13), 180)


MESA = (-8.5, 8.5, -3.1, 6.2); PARED = (-3.1, 7.5)
def mesa(p):
    a, b, c, d = MESA; n = 40; m = mat("#1B1D22", .3)
    p.tris([(a, 0, c), (b, 0, c), (b, 0, d), (a, 0, d)], [(0, 2, 1), (0, 3, 2)], m, 1); z, h = PARED; p.tris([(a, 0, z), (b, 0, z), (b, h, z), (a, h, z)], [(0, 1, 2), (0, 2, 3)], mat("#22252B", .85), 1)


def maq(p):
    ordenador(p); atril(p)
    with p.detail(.8): raton(p); cable(p)
    with p.detail(.55): lampara(p)


# ------------------------------------------------------------------ materiales y luces
def material(luz=None, plano=False):
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; o = N("ShaderNodeOutputMaterial")
    if luz: e = N("ShaderNodeEmission"); e.inputs[0].default_value = (*luz[0], 1); e.inputs[1].default_value = luz[1]; L(e.outputs[0], o.inputs[0]); return m
    b = N("ShaderNodeBsdfPrincipled"); c = N("ShaderNodeVertexColor"); c.layer_name = "col"; r = N("ShaderNodeVertexColor"); r.layer_name = "rm"; s = N("ShaderNodeSeparateColor"); L(r.outputs[0], s.inputs[0])
    L(c.outputs[0], b.inputs["Base Color"]); L(s.outputs[0], b.inputs["Roughness"]); L(s.outputs[1], b.inputs["Metallic"]); L(c.outputs[0], b.inputs["Emission Color"]); L(s.outputs[2], b.inputs["Emission Strength"]); L(b.outputs[0], o.inputs[0])
    if not plano:                                                                                                         # grano fino del plástico y brillo irregular
        g = N("ShaderNodeNewGeometry"); t = N("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 95; t.inputs["Detail"].default_value = 1; L(g.outputs["Position"], t.inputs["Vector"]); u = N("ShaderNodeBump"); u.inputs["Strength"].default_value = .05; u.inputs["Distance"].default_value = .01
        L(t.outputs[0], u.inputs["Height"]); L(u.outputs[0], b.inputs["Normal"])
    return m


def luces(k=1.):
    def caja(x, y, z, w, h, hacia, pot, col): l = bpy.data.lights.new("l", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = w, h, pot * k, col; o = bpy.data.objects.new("l", l); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector(hacia) - o.location).to_track_quat("-Z", "Y").to_euler()
    hielo = (.50, .73, 1.); ambar = (1., .50, .15)
    caja(-6.2, 6.8, 4.2, 2.2, 4.2, (0, 1.7, 0), 520, hielo)                                                                 # ventana fría a la izquierda
    caja(2.2, 9, 5.5, 5, 2.2, (0, 1.4, .8), 210, (1., .92, .82))                                                            # relleno suave desde arriba
    caja(0, 1.3, 9.5, 7, .5, (0, .6, 2.3), 34, hielo)                                                                       # brillo en los cantos del atril y las chapas
    caja(2.75, 1.25, -1.5, 1.6, 1.6, (2.75, 0, -1.4), 46, ambar)                                                            # lo que la lámpara echa en la mesa
    l = bpy.data.lights.new("p", "POINT"); l.energy = 120 * k; l.color = ambar; l.shadow_soft_size = .8; o = bpy.data.objects.new("p", l); o.location = (2.75, 2.7, -2.0); bpy.context.scene.collection.objects.link(o)
    # la persiana: un foco lejano que pasa entre lamas y dibuja rayas de luz fría en la pared
    l = bpy.data.lights.new("s", "SPOT"); l.energy = 5200 * k; l.color = (.42, .68, 1.); l.shadow_soft_size = .16; l.spot_size = math.radians(24); l.spot_blend = .35; o = bpy.data.objects.new("s", l); q = Vector((-13, 7.5, 9)); d = Vector((-2.2, 3.2, -3.1)); o.location = q
    o.rotation_euler = (d - q).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.collection.objects.link(o); e = (d - q).normalized(); lado = e.cross(Vector((0, 1, 0))).normalized(); arr = lado.cross(e); V, F = [], []
    for i in range(-9, 10):
        for a, b in ((-3, -.062), (3, -.062), (3, .062), (-3, .062)): V.append(tuple(q + e * 6 + lado * a + arr * (i * .21 + b)))
        F.append(tuple(range(len(V) - 4, len(V))))
    F.append((len(V), len(V) + 1, len(V) + 2, len(V) + 3)); V += [tuple(q + e * 6.02 + lado * a + arr * b) for a, b in ((-.05, -3), (.05, -3), (.05, 3), (-.05, 3))]
    me = bpy.data.meshes.new("lamas"); me.from_pydata(V, [], F); o = bpy.data.objects.new("lamas", me); bpy.context.scene.collection.objects.link(o); o.visible_camera = o.visible_glossy = False
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.013, .016, .023, 1); w.node_tree.nodes["Background"].inputs[1].default_value = k


def pon(me, p, orden=None):
    C = np.array(p.c, float); C = C if orden is None else C[orden]; dom = "POINT" if orden is None else "CORNER"
    for nom, d in (("col", np.concatenate([(C[:, :3] / 255) ** 2.2, np.ones((len(C), 1))], 1)), ("rm", np.concatenate([C[:, 3:5] / 255, C[:, 5:6] / 10, np.ones((len(C), 1))], 1))):
        me.color_attributes.new(nom, "FLOAT_COLOR", dom).data.foreach_set("color", d.astype(np.float32).ravel())


def malla(f, *a):
    p = Part(f.__name__); f(p, *a); V = np.array(p.v); k = len(V) // 3; me = bpy.data.meshes.new(p.name); me.from_pydata(V.tolist(), [], np.arange(k * 3).reshape(-1, 3).tolist()); me.normals_split_custom_set([tuple(q) for q in p.n]); pon(me, p); return me


def planta(nom, me, M=None): o = bpy.data.objects.new(nom, me); o.matrix_world = M or Matrix.Identity(4); bpy.context.scene.collection.objects.link(o); return o


def camara(aspecto=1.6, dx=0.):
    c = bpy.data.cameras.new("c"); c.sensor_fit = "VERTICAL"; c.angle = math.radians(CAM["fov"]); c.shift_x = dx; o = planta("c", c); o.location = CAM["pos"]; z = (Vector(CAM["pos"]) - Vector(CAM["mira"])).normalized(); x = Vector((0, 1, 0)).cross(z).normalized()
    o.rotation_euler = Matrix((x, z.cross(x), z)).transposed().to_euler(); bpy.context.scene.camera = o


TINTES = ["#DCD3BD", "#7FB0E0", "#3B4048", "#2F5F96", "#E39A34"]
def tinte(h):
    m = material(plano=True); nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1
    c = next(n for n in nt.nodes if n.type == "VERTEX_COLOR" and n.layer_name == "col") if 0 else [l for l in nt.links if l.to_socket == b.inputs["Base Color"]][0].from_socket; nt.links.new(c, x.inputs[6]); x.inputs[7].default_value = (*[(v / 255) ** 2.2 for v in rgb(h)], 1); nt.links.new(x.outputs[2], b.inputs["Base Color"]); return m


def discos(salvo=None, gris=False):
    cu, ch, pa = malla(disco, "cuerpo"), malla(disco, "chapa"), malla(disco, "papel"); ch.materials.append(material(plano=True)); pa.materials.append(material(plano=True))
    for k, s in enumerate(SITIOS):
        if k == salvo: continue
        M = T(*s, rx=INCL); c = cu.copy(); c.materials.append(tinte(TINTES[k])); planta("d", c, M); planta("d", ch, M); planta("d", pa, M)


def tono(x, ex=1.):
    """el mismo revelado que usa la web (curva tipo película)"""
    x = np.maximum(x * ex, 0); return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)


def vista(salida, ancho=960, spp=40, pant=.6, alto=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; gen = material()
    for f in (maq, mesa): me = malla(f); me.materials.append(gen); planta(f.__name__, me)
    v = malla(vidrio); v.materials.append(material(((.80, .90, 1.), pant * 1.6)) if pant else gen); planta("v", v); discos(); luces()
    if "FUERA" in os.environ: M = T(RANURA[0], RANURA[1] - .0, -.02 + float(os.environ["FUERA"]), rx=-pi / 2); q = malla(disco, "cuerpo"); q.materials.append(tinte("#1C1E22")); planta("p", q, M); q = malla(disco, "papel"); q.materials.append(material(plano=True)); planta("p", q, M)      # el disco perdido, a medio salir
    alto = alto or ancho * 5 // 8; camara(); c = sc.camera.data
    if ancho > alto: c.shift_x = -.165 * ancho / alto * .62
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = ancho, alto
    if "RECORTE" in os.environ: r.use_border = True; r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = map(float, os.environ["RECORTE"].split(","))      # solo un trozo, para mirar de cerca
    sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 5; r.image_settings.file_format = "OPEN_EXR"; sc.view_settings.view_transform = "Raw"; f = salida[:-4] + ".exr"; r.filepath = f; bpy.ops.render.render(write_still=True)
    from PIL import Image
    q = bpy.data.images.load(f); q.colorspace_settings.name = "Non-Color"; b = np.zeros(ancho * alto * 4, np.float32); q.pixels.foreach_get(b); Image.fromarray((tono(b.reshape(alto, ancho, 4)[::-1, :, :3]) * 255 + .5).astype(np.uint8)).save(salida)


# ------------------------------------------------------------------ horneado
TAM = dict(maq=(2048, 2048), mesa=(2048, 1024), disco=(512, 512), vidrio=(256, 192)); COLOR = dict(maq=1., mesa=1., disco=1., vidrio=1.)


def pieza(nom):
    """la malla desplegada, con sus UV guardadas para que todos los pasos usen las mismas"""
    os.environ["UV_CACHE"] = AQUI; p = Part(nom)
    if nom == "disco":
        p.trozo = []
        for q in ("cuerpo", "chapa", "papel"):
            with p.detail(1.5 if q == "papel" else 1): disco(p, q)
            p.trozo.append(len(p.v))
    else: dict(maq=maq, mesa=mesa, vidrio=vidrio)[nom](p)
    p.build(margin=.0016 if nom == "maq" else .006); V = np.array(p.v)[p.keep]; uv = None
    if nom == "mesa": a, b, c, d = MESA; z, h = PARED; pared = V[:, 2] < c + 1e-6; pared &= np.abs(np.array(p.n)[p.keep][:, 2]) > .5; uv = np.stack([(V[:, 0] - a) / (b - a), np.where(pared, .725 + V[:, 1] / h * .27, (V[:, 2] - c) / (d - c) * .715)], 1)
    if nom == "vidrio": uv = np.stack([(V[:, 0] - V[:, 0].min()) / np.ptp(V[:, 0]), (V[:, 1] - V[:, 1].min()) / np.ptp(V[:, 1])], 1)
    if uv is not None: p.uv = uv.astype(np.float32); p.ob.data.uv_layers.active.data.foreach_set("uv", p.uv.ravel())
    pon(p.ob.data, p, p.keep); return p


def hornea(nom, capa, spp=96, tam=None):
    """todo lo que recibe cada punto (color, luz y reflejos vistos desde la cámara), con las luces de una sola capa"""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; p = pieza(nom); w, h = TAM[nom]; k = (tam or w) / w; w, h = int(w * k), int(h * k); pan = capa == "pan"; gen = material()
    for f in (maq, mesa):
        if f.__name__ != nom: me = malla(f); me.materials.append(gen); planta(f.__name__, me)
    if nom != "vidrio": v = malla(vidrio); v.materials.append(material(((1, 1, 1), 1.)) if pan else gen); planta("v", v)
    discos(salvo=2 if nom == "disco" else None); camara()
    if nom == "disco": p.ob.matrix_world = T(*SITIOS[2], rx=INCL)
    if pan: wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes["Background"].inputs[1].default_value = 0
    else: luces()
    im = bpy.data.images.new("b", w, h, float_buffer=True); im.colorspace_settings.name = "Non-Color"; m = material(plano=nom == "disco")
    for q in bpy.data.materials:                                                                                          # en la capa de la pantalla la lámpara está apagada
        if pan: [setattr(n.inputs["Emission Strength"], "default_value", 0) or [q.node_tree.links.remove(l) for l in n.inputs["Emission Strength"].links] for n in q.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
    nt = m.node_tree; tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im; nt.nodes.active = tx; p.ob.data.materials.clear(); p.ob.data.materials.append(m)
    for ob in sc.objects: ob.select_set(ob == p.ob)
    bpy.context.view_layer.objects.active = p.ob; sc.render.engine = "CYCLES"; sc.cycles.samples = spp; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 4; sc.render.bake.view_from = "ACTIVE_CAMERA"
    bpy.ops.object.bake(type="COMBINED", pass_filter={"DIRECT", "INDIRECT", "DIFFUSE", "GLOSSY", "TRANSMISSION", "EMIT"}, margin=6, margin_type="EXTEND")
    px = np.zeros(w * h * 4, np.float32); im.pixels.foreach_get(px); np.save(f"{AQUI}/{nom}_{capa}.npy", px.reshape(h, w, 4)[::-1, :, :3]); print("HECHO", nom, capa, w, h, "uv", sc.render.bake.view_from, flush=True)


def limpia(a):
    """quita el ruido con el filtro de Cycles: se fotografía la textura como si fuera un cartel luminoso (igual que en pc.py, pero en color)"""
    h, w, _ = a.shape; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; im = bpy.data.images.new("x", w, h, float_buffer=True); im.colorspace_settings.name = "Non-Color"; px = np.ones((h, w, 4), np.float32); px[..., :3] = a[::-1]; im.pixels.foreach_set(px.ravel()); im.update()
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; t = N("ShaderNodeTexImage"); t.image = im; t.interpolation = "Closest"; e = N("ShaderNodeEmission"); o = N("ShaderNodeOutputMaterial"); L(t.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new("p"); k = h / w; me.from_pydata([(0, 0, 0), (1, 0, 0), (1, k, 0), (0, k, 0)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name="u").data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m); planta("p", me)
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 1; c.sensor_fit = "HORIZONTAL"; co = planta("c", c); co.location = (.5, k / 2, 1); sc.camera = co; r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = w, h; sc.cycles.samples = 1; sc.cycles.use_denoising = True; sc.cycles.pixel_filter_type = "BOX"; sc.cycles.filter_width = .01
    sc.view_settings.view_transform = "Raw"; f = AQUI + f"/_{os.getpid()}.exr"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"; r.filepath = f; bpy.ops.render.render(write_still=True); q = bpy.data.images.load(f); q.colorspace_settings.name = "Non-Color"; b = np.zeros(w * h * 4, np.float32); q.pixels.foreach_get(b); os.remove(f); return b.reshape(h, w, 4)[::-1, :, :3]


# a qué valor equivale el blanco de cada textura (se guarda la raíz cuadrada: más detalle en lo oscuro) y calidad
TOPE = dict(maq_hab=(1.5, 91), maq_pan=(.5, 88), mesa_hab=(.45, 95), mesa_pan=(.02, 90), disco_hab=(1.2, 92), disco_pan=(.1, 88), vidrio_hab=(.06, 96))


def texturas(dest, solo=()):
    from PIL import Image
    os.makedirs(dest, exist_ok=True)
    for n, (k, q) in TOPE.items():
        if solo and n not in solo: continue
        a = np.maximum(np.load(f"{AQUI}/{n}.npy"), 0); l = limpia(a); print(n, "máximo", [round(float(v), 3) for v in np.percentile(a.max(2), (50, 99, 99.9, 100))], end=" ")
        im = Image.fromarray((np.sqrt(np.clip(l / k, 0, 1)) * 255 + .5).astype(np.uint8)); f = f"{dest}/{n}.webp"; im.save(f, quality=q, method=6); print(im.size, os.path.getsize(f) // 1024, "KB")
        if n in ("maq_hab", "mesa_hab"): im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f"{dest}/{n}-m.webp", quality=q, method=6)
    json.dump({n: k for n, (k, _) in TOPE.items()}, open(f"{dest}/luz.json", "w"), separators=(",", ":"))


def geometria(dest):
    """[largo de la cabecera][JSON] y por pieza: posición u16x3, uv u16x2 e índices; todo en diferencias, por planos y con gzip (sin normales: la luz ya va en la textura)"""
    bpy.ops.wm.read_factory_settings(use_empty=True); head, body = [], b""
    for nom in TAM:
        p = pieza(nom); V, uv = np.array(p.v)[p.keep], p.uv; ori = p.keep; cortes = [("cuerpo", 0, p.trozo[0]), ("chapa", p.trozo[0], p.trozo[1]), ("papel", p.trozo[1], p.trozo[2])] if nom == "disco" else [(nom, 0, 10 ** 9)]
        for n, a, b in cortes:
            q = (ori >= a) & (ori < b); P, W = V[q], uv[q]; lo, hi = P.min(0), P.max(0); s = float((hi - lo).max()); rec = np.concatenate([np.round((P - lo) / s * 65535), np.round(np.clip(W, 0, 1) * (1, -1) * 65535 + (0, 65535))], 1).astype(np.int64)
            u, inv = np.unique(rec, axis=0, return_inverse=True); inv = inv.ravel(); first = np.full(len(u), len(inv)); np.minimum.at(first, inv, np.arange(len(inv))); order = np.argsort(first); rank = np.empty_like(order); rank[order] = np.arange(len(u)); u = u[order]; ix = rank[inv]
            head.append(dict(n=n, v=len(u), i=len(ix), o=[round(float(x), 6) for x in lo], s=round(s, 6)))
            for t in (u[:, :3], u[:, 3:]): d = np.diff(t, axis=0, prepend=0) & 0xFFFF; body += (d & 255).astype("u1").T.tobytes() + (d >> 8).astype("u1").T.tobytes()
            d = np.diff(ix, prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1); body += b"".join(((z >> k) & 255).astype("u1").tobytes() for k in (0, 8, 16))
        bpy.data.objects.remove(p.ob)
    j = json.dumps(head, separators=(",", ":")).encode(); f = dest + "/escena.bin"; open(f, "wb").write(gzip.compress(struct.pack("<I", len(j)) + j + body, 9, mtime=0)); print(f, os.path.getsize(f) // 1024, "KB ·", [(h["n"], h["i"] // 3) for h in head])


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "vista": vista(a[1], int(a[2]) if len(a) > 2 else 960, int(a[3]) if len(a) > 3 else 40, float(a[4]) if len(a) > 4 else .6, int(a[5]) if len(a) > 5 else None)
    if a[0] == "hornea": hornea(a[1], a[2], int(a[3]) if len(a) > 3 else 96, int(a[4]) if len(a) > 4 else None)
    if a[0] == "tex": texturas(a[1], a[2:])
    if a[0] == "geo": geometria(a[1])
