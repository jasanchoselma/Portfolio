"""Sala de servidores del fondo de la web, renderizada con Blender (Cycles).

Uso:  pip install bpy OpenEXR pillow
      python tools/blender/sala.py d|m [escala %] [muestras] [salida]
Genera <salida>-d.exr / -m.exr con color lineal y profundidad; tools/blender/sala_revelado.py saca las webp.
"""
import math, random, sys
import bpy
from mathutils import Vector

args = sys.argv[1:]
kind = args[0] if args else "d"
scale = int(args[1]) if len(args) > 1 else 100
spp = int(args[2]) if len(args) > 2 else 128
out = args[3] if len(args) > 3 else "/tmp/sala"
random.seed(27)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, color, rough=.5, metal=0., emit=0., bump=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emit
    return m


CASE = mat("carcasa", (.42, .385, .32), .4)
DARK = mat("grafito", (.022, .022, .025), .38)
GLASS = mat("cristal", (.012, .014, .018), .08)
ALU = mat("aluminio", (.55, .55, .56), .28, 1.)
WALL = mat("pared", (.05, .049, .05), .7)
CEIL = mat("techo", (.045, .044, .044), .8)
BEAM = mat("portico", (.11, .105, .1), .45, .3)
TUBE = mat("luz", (1., .8, .56), emit=7.)
BLUE = mat("azul", (.1, .42, 1.), emit=9.)
LEDS = [mat("led_ambar", (1., .5, .1), emit=16.), mat("led_verde", (.2, 1., .45), emit=9.), mat("led_azul", (.15, .5, 1.), emit=14.)]
DOOR = mat("puerta", (.35, .62, 1.), emit=5.)


def floor_mat():
    m = mat("suelo", (.035, .034, .036), .16); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    co = nt.nodes.new("ShaderNodeTexCoord"); br = nt.nodes.new("ShaderNodeTexBrick"); no = nt.nodes.new("ShaderNodeTexNoise"); ra = nt.nodes.new("ShaderNodeMapRange")
    br.offset = 0; br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = 1.2; br.inputs["Row Height"].default_value = 1.2; br.inputs["Mortar Size"].default_value = .008
    br.inputs["Color1"].default_value = (.05, .048, .05, 1); br.inputs["Color2"].default_value = (.036, .035, .038, 1); br.inputs["Mortar"].default_value = (.008, .008, .009, 1)
    no.inputs["Scale"].default_value = 1.6; no.inputs["Detail"].default_value = 4
    ra.inputs["To Min"].default_value = .1; ra.inputs["To Max"].default_value = .3
    nt.links.new(co.outputs["Object"], br.inputs["Vector"]); nt.links.new(co.outputs["Object"], no.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"]); nt.links.new(no.outputs["Fac"] if "Fac" in no.outputs else no.outputs[0], ra.inputs["Value"]); nt.links.new(ra.outputs["Result"], b.inputs["Roughness"])
    return m


def link(ob, col=None):
    (col or sc.collection).objects.link(ob); return ob


def box(size, at, m, bevel=0., col=None):
    x, y, z = (v / 2 for v in size)
    me = bpy.data.meshes.new("caja")
    me.from_pydata([(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    me.materials.append(m); ob = link(bpy.data.objects.new("caja", me), col); ob.location = at
    if bevel:
        mo = ob.modifiers.new("bisel", "BEVEL"); mo.width = bevel; mo.segments = 4; mo.harden_normals = True
        for p in me.polygons: p.use_smooth = True
    return ob


def disc(r, depth, at, m, col):
    n = 64; v = [(d, r * math.cos(a), r * math.sin(a)) for d in (0, -depth) for a in (2 * math.pi * i / n for i in range(n))]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new("disco"); me.from_pydata(v, [], f); me.materials.append(m); ob = link(bpy.data.objects.new("disco", me), col); ob.location = at; return ob


def cabinet(kind):
    """Armario de 1,5 m de ancho (eje y) con el frente hacia -x."""
    c = bpy.data.collections.new("armario%d" % kind); W, H, D = 1.5, 2.5, 1.1; f = -D / 2
    box((D, W, H - .1), (0, 0, .1 + (H - .1) / 2), CASE, .035, c); box((D - .1, W - .08, .1), (.02, 0, .05), DARK, 0, c)
    box((.02, W - .16, .13), (f - .004, 0, H - .2), ALU, .006, c)
    if kind == 0:      # unidad de cinta: dos bobinas tras un cristal
        box((.03, W - .16, .95), (f - .002, 0, H - .84), DARK, .03, c)
        for s in (-1, 1):
            disc(.29, .02, (f - .02, s * .33, H - .72), ALU, c); disc(.2, .022, (f - .021, s * .33, H - .72), DARK, c); disc(.07, .03, (f - .024, s * .33, H - .72), ALU, c)
        n = 3
    elif kind == 1:    # panel de operador con pilotos
        box((.03, W - .16, .62), (f - .002, 0, H - .67), DARK, .03, c)
        for r in range(4):
            for k in range(11):
                if random.random() < .62: box((.012, .035, .022), (f - .02, -.55 + k * .11, H - .47 - r * .12), random.choice([LEDS[0]] * 5 + [LEDS[1], LEDS[2]]), 0, c)
        n = 4
    else:              # puerta de cristal ahumado con una línea de luz
        box((.03, W - .16, H - .62), (f - .004, 0, .1 + (H - .62) / 2 + .1), GLASS, .03, c)
        for k in range(9): box((.012, .5, .012), (f - .004 + .03, .1, .5 + k * .2), random.choice(LEDS), 0, c)
        box((.012, .014, H - .8), (f - .022, -W / 2 + .13, .1 + (H - .62) / 2 + .1), BLUE, 0, c); n = 0
    for k in range(n):
        h = .3; z = .32 + k * (h + .025)
        box((.03, W - .16, h), (f - .004, 0, z), CASE, .018, c); box((.035, .36, .028), (f - .03, 0, z + .04), ALU, .01, c)
    return c


L = 78
box((14, L + 20, .2), (0, L / 2, -.1), floor_mat())
box((14, L + 20, .2), (0, L / 2, 4.5), CEIL); [box((.2, L + 20, 4.6), (s * 6.4, L / 2, 2.2), WALL) for s in (-1, 1)]
kinds = [cabinet(i) for i in range(3)]
seq = [2, 0, 1, 2, 1, 0, 2, 2, 1, 0]
for s in (-1, 1):
    y, i = -1.4, (0 if s < 0 else 4)
    while y < L:
        for _ in range(3):
            o = bpy.data.objects.new("fila", None); o.instance_type = "COLLECTION"; o.instance_collection = kinds[seq[i % len(seq)]]
            o.location = (s * 4.1, y, 0); o.rotation_euler[2] = 0 if s > 0 else math.pi; link(o); y += 1.56; i += 1
        y += .75
# pórticos con canto redondeado: dan ritmo sin líneas finas
for k in range(-1, 15):
    y = k * 5.43 + 3.05
    for s in (-1, 1): box((.34, .42, 4.4), (s * 5.3, y, 2.2), BEAM, .05)
    box((11, .42, .3), (0, y, 4.26), BEAM, .05)
# dos líneas de luz continuas y su carcasa
for s in (-1, 1):
    box((.5, L, .1), (s * 1.75, L / 2 - 2, 4.12), DARK, .02); box((.26, L, .03), (s * 1.75, L / 2 - 2, 4.06), TUBE)
    box((.05, L, .02), (s * 3.32, L / 2 - 2, .02), BLUE)
box((2.6, .1, 3.4), (0, L - 6, 1.7), DOOR)

w = bpy.data.worlds.new("mundo"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.03, .034, .044, 1)
cam = bpy.data.cameras.new("cam"); co = link(bpy.data.objects.new("cam", cam)); sc.camera = co
co.location = (0, -4.2, 1.75); co.rotation_euler = (math.radians(90), 0, 0); cam.clip_end = 300
r = sc.render; r.engine = "CYCLES"
if kind == "d":
    r.resolution_x, r.resolution_y = 2048, 1152; cam.lens = 24; cam.shift_y = -.045
else:
    r.resolution_x, r.resolution_y = 1000, 1900; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.lens = 25; cam.shift_y = -.05
r.resolution_percentage = scale
cy = sc.cycles; cy.device = "CPU"; cy.samples = spp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces = 7; cy.diffuse_bounces = 4; cy.glossy_bounces = 4; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False
cy.use_light_tree = True
sc.view_layers[0].use_pass_z = True
im = r.image_settings
if hasattr(im, "media_type"): im.media_type = "MULTI_LAYER_IMAGE"
im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "16"
r.filepath = "%s-%s.exr" % (out, kind); r.use_file_extension = False
bpy.ops.render.render(write_still=True)
