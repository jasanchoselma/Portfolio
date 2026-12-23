"""Montaje del ordenador del fondo: vistas de prueba, horneado de la luz por grupos y exportación.

  python pc.py vista <salida.png> <px,py,pz> <tx,ty,tz> [focal mm] [abierto 0-1] [ancho] [muestras]
"""
import math, os, sys
import bpy, numpy as np
from mathutils import Matrix, Vector
import pc_piezas as P
from kit import *

pi = math.pi
T = lambda x=0, y=0, z=0, rx=0, ry=0, rz=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(rz, 4, "Z")
MX, MY = P.PX, P.PY

# dónde va cada pieza; las repetidas, con varias posiciones
VENT = [T(*c, ry=pi / 2) for c in P.VENT_F] + [T(*c, rx=pi / 2) for c in P.VENT_T] + [T(*P.VENT_R, ry=pi / 2)]
VUELTA = T(ry=pi)
RAM = [T(MX + 1.60 + k * .096, MY - .90, P.PZ + .07) for k in range(4)]
SSD = T(MX + .98, MY - 1.47, P.PZ)
CPU = T(P.CPU[0], P.CPU[1], P.PZ + .046)
BLOQUE = T(P.CPU[0], P.CPU[1], P.PZ + .115)
GPU = T(*P.GPU, rx=pi / 2)
FIJO = "caja fuente radiador rad_canales rad_aletas cable24 pcb placa".split()


def abierto(k):
    """despiece: la gráfica sale por el lado del cristal, el bloque se levanta y la tapa del SSD también"""
    g = Matrix.Translation((0, 0, 3.2 * k)) @ GPU
    return dict(gpu_placa=g @ T(0, 0, -.55 * k), gpu_trasera=g @ T(0, 0, -1.15 * k), gpu_disipador=g @ T(0, 0, .15 * k), gpu_carcasa=g @ T(0, 0, 1.05 * k), luz_gpu=g @ T(0, 0, 1.05 * k), gpu_rotor=[g @ T(x, .70, .47 + 1.55 * k) for x in P.VENT_G],
                bloque=Matrix.Translation((0, 0, 1.5 * k)) @ BLOQUE, luz_bloque=Matrix.Translation((0, 0, 1.5 * k)) @ BLOQUE, ssd_tapa=Matrix.Translation((0, 0, .6 * k)) @ SSD)


def montaje(k=0.):
    m = {n: T() for n in FIJO + ["cable_gpu", "luz_boton", "luz_placa", "tubos", "suelo"]}
    m.update(vent_marco=VENT, vent_rotor=VENT, luz_vent=VENT + [v @ VUELTA for v in VENT], ram=RAM, luz_ram=RAM, ssd=SSD, cpu=CPU); m.update(abierto(k))
    return m


def malla(n):
    """objeto rápido, sin desplegar: color, rugosidad y metal por vértice"""
    p = Part(n); getattr(P, n)(p); V = np.array(p.v); k = len(V) // 3; me = bpy.data.meshes.new(n); me.from_pydata(V.tolist(), [], np.arange(k * 3).reshape(-1, 3).tolist())
    me.normals_split_custom_set([tuple(q) for q in p.n]); C = np.array(p.c, float)
    for nom, d in (("col", np.concatenate([(C[:, :3] / 255) ** 2.2, np.ones((len(C), 1))], 1)), ("rm", np.concatenate([C[:, 3:5] / 255, np.zeros((len(C), 1)), np.ones((len(C), 1))], 1))):
        a = me.color_attributes.new(nom, "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", d.astype(np.float32).ravel())
    return me


def material(luz=None):
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; o = N("ShaderNodeOutputMaterial")
    if luz: e = N("ShaderNodeEmission"); e.inputs[0].default_value = (*luz[0], 1); e.inputs[1].default_value = luz[1]; L(e.outputs[0], o.inputs[0]); return m
    b = N("ShaderNodeBsdfPrincipled"); c = N("ShaderNodeVertexColor"); c.layer_name = "col"; r = N("ShaderNodeVertexColor"); r.layer_name = "rm"; s = N("ShaderNodeSeparateColor"); L(r.outputs[0], s.inputs[0])
    L(c.outputs[0], b.inputs["Base Color"]); L(s.outputs[0], b.inputs["Roughness"]); L(s.outputs[1], b.inputs["Metallic"]); L(b.outputs[0], o.inputs[0]); return m


def softbox(x, y, z, w, h, hacia, pot, col=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = w, h, pot, col; o = bpy.data.objects.new("l", l); bpy.context.scene.collection.objects.link(o)
    o.location = (x, y, z); o.rotation_euler = (Vector(hacia) - o.location).to_track_quat("-Z", "Y").to_euler(); return o


def mira_a(pos, hacia):
    """orientación de cámara con y hacia arriba"""
    z = (Vector(pos) - Vector(hacia)).normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); return Matrix((x, z.cross(x), z)).transposed().to_quaternion().to_euler()


def vista(salida, pos, mira, focal=60, k=0., ancho=960, spp=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; gen = material(); azul = (.35, .68, 1.)
    for n, M in montaje(k).items():
        me = malla(n); me.materials.append(material((azul, 5 if n != "luz_boton" else 9)) if n.startswith("luz") else gen)
        for q in (M if isinstance(M, list) else [M]): o = bpy.data.objects.new(n, me); o.matrix_world = q; sc.collection.objects.link(o)
    softbox(-3, 8.5, 5.5, 5, 2.4, (0, 2.6, .8), 520); softbox(6.5, 4, 3, .8, 5, (1, 2.5, .8), 190, (.8, .9, 1)); softbox(-6, 3, 1, .6, 5, (-1, 2.5, .8), 150)
    softbox(0, 3, 9, 6, 4, (0, 2.6, 0), 90)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.012, .013, .016, 1)
    c = bpy.data.cameras.new("c"); c.lens = focal; o = bpy.data.objects.new("c", c); o.location = pos; o.rotation_euler = mira_a(pos, mira); sc.collection.objects.link(o); sc.camera = o
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = ancho, ancho * 9 // 16; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.view_settings.view_transform = "AgX"; r.filepath = salida; bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------------------------------------ horneado
# F: lo que no se mueve · M: lo que se mueve (dos posturas: montado y despiezado) · V: ventiladores · S: suelo
ATLAS = dict(F=(FIJO + ["cable_gpu"], 2048), M=("gpu_placa gpu_disipador gpu_carcasa gpu_trasera cpu bloque ram ssd ssd_tapa".split(), 2048), V=("vent_marco vent_rotor gpu_rotor".split(), 1024), S=(["suelo"], 512))
DENS = dict(caja=.62, fuente=.5, rad_canales=.4, rad_aletas=.4, radiador=.6, cable24=.7, cable_gpu=.7, placa=1.25, pcb=1.5, gpu_disipador=.55, gpu_placa=.9, cpu=2., bloque=1.5, ram=1.3, ssd=1.4, ssd_tapa=1.2)
GRUPOS = dict(ventf=["luz_vent:0,1,2,7,8,9"], ventt=["luz_vent:3,4,5,6,10,11,12,13"], comp=["luz_ram", "luz_bloque", "luz_placa", "luz_gpu"])
AQUI = os.environ.get("PC_TMP", "/tmp/pc"); os.makedirs(AQUI, exist_ok=True)


class Atlas(Part):
    """varias piezas en una sola textura; cada una guarda su número para poder separarlas luego"""
    def __init__(self, nom):
        super().__init__(nom); self.piezas, self.size = ATLAS[nom]; self.pid = []
        for i, n in enumerate(self.piezas):
            self.dens = DENS.get(n, 1.)
            with self.at(100 * i): getattr(P, n)(self)                                               # separadas, para que al soldar no se peguen unas con otras
            self.pid += [i] * (len(self.v) - len(self.pid))
        self.pid = np.array(self.pid)

    def listo(self): os.environ["UV_CACHE"] = AQUI; self.build(margin=.0012); return self

    def coloca(self, sitios):
        """mueve cada pieza a su sitio (la malla sigue siendo la misma, así que las UV también)"""
        me = self.ob.data; V, N = np.array(self.v), np.array(self.n); V[:, 0] -= 100 * self.pid
        for i, n in enumerate(self.piezas):
            M = sitios.get(n, T()); M = M[0] if isinstance(M, list) else M; A = np.array(M); q = self.pid == i; V[q] = V[q] @ A[:3, :3].T + A[:3, 3]; N[q] = N[q] @ A[:3, :3].T
        vi = np.zeros(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", vi); co = np.zeros((len(me.vertices), 3)); co[vi] = V[self.keep]
        me.vertices.foreach_set("co", co.astype(np.float32).ravel()); me.normals_split_custom_set([tuple(q) for q in N[self.keep]]); me.update()

    def partes(self):
        """una pieza exportable por cada una"""
        out = []
        for i, n in enumerate(self.piezas):
            q = Part(n); s = self.pid[self.keep] == i; q.keep = self.keep[s]; q.uv = self.uv[s]; q.n, q.c = self.n, self.c; V = np.array(self.v); V[:, 0] -= 100 * self.pid; q.v = V; out.append(q)
        return out


def difuso(g=.0):
    m = bpy.data.materials.new("d"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; b = N("ShaderNodeBsdfDiffuse"); o = N("ShaderNodeOutputMaterial"); L(b.outputs[0], o.inputs[0]); b.inputs[0].default_value = (g, g, g, 1); return m


def escena(atlas, postura):
    """el atlas que se hornea y, alrededor, el resto del ordenador en la misma postura"""
    sc = bpy.context.scene; m = montaje(0); gris = difuso(.16)
    if postura == "B":
        lejos = Matrix.Translation((40, 0, 0)); g = lambda d: lejos @ T(0, 0, d); m.update(gpu_placa=g(-.75), gpu_trasera=g(-1.55), gpu_disipador=g(.05), gpu_carcasa=g(1.15), gpu_rotor=[g(0) @ T(x, .70, .47 + 1.8) for x in P.VENT_G])
        for n in ("luz_gpu", "cable_gpu"): m.pop(n)
        for n in ("bloque", "luz_bloque"): m[n] = Matrix.Translation((0, 0, 1.6)) @ BLOQUE
        m["ssd_tapa"] = Matrix.Translation((0, 0, .7)) @ SSD; m.pop("tubos")
    if postura == "F":                                                                                  # lo fijo, sin el bloque puesto: su sombra la calcula la web según lo levantado que esté
        for n in ("bloque", "luz_bloque", "cpu", "tubos"): m.pop(n)
    if atlas.name == "V": m = dict(vent_marco=T(), vent_rotor=T(), gpu_rotor=T(20))
    atlas.coloca(m); atlas.ob.data.materials.clear(); atlas.ob.data.materials.append(gris); luces = {}
    for n, M in m.items():
        if n in atlas.piezas and not isinstance(M, list): continue
        me = malla(n); me.materials.append(gris)
        for i, q in enumerate(M if isinstance(M, list) else [M]):
            if n in atlas.piezas and i == 0: continue
            o = bpy.data.objects.new(f"{n}:{i}", me); o.matrix_world = q; sc.collection.objects.link(o)
            if n.startswith("luz"): o.data = me.copy(); luces.setdefault(n, []).append(o); o.data.materials.clear(); o.data.materials.append(gris)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    return luces, w.node_tree.nodes["Background"].inputs


def hornea(nom, postura, canales, spp=64, size=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); a = Atlas(nom).listo(); size = size or a.size; sc = bpy.context.scene; luces, cielo = escena(a, postura); sc.render.engine = "CYCLES"; sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 4
    im = bpy.data.images.new("b", size, size, float_buffer=True); im.colorspace_settings.name = "Non-Color"
    for ob in sc.objects: ob.select_set(ob == a.ob)
    bpy.context.view_layer.objects.active = a.ob; dx = 40 if nom == "M" and postura == "B" else 0
    def pon(mat):
        nt = mat.node_tree; tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im; nt.nodes.active = tx; a.ob.data.materials.clear(); a.ob.data.materials.append(mat)
    for c in canales:
        cielo[1].default_value = 0; cajas = []; [o.data.materials.clear() or o.data.materials.append(difuso(.16)) for l in luces.values() for o in l]; sc.cycles.samples = spp
        if c == "cavidad":
            m = bpy.data.materials.new("ao"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; ao = N("ShaderNodeAmbientOcclusion"); ao.samples = 8; ao.inputs["Distance"].default_value = .22
            e = N("ShaderNodeEmission"); o = N("ShaderNodeOutputMaterial"); nt.links.new(ao.outputs["AO"], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); pon(m); sc.cycles.samples = max(8, spp // 4); bpy.ops.object.bake(type="EMIT", margin=5, margin_type="EXTEND")
        else:
            pon(difuso(.16))
            if c == "cielo": cielo[0].default_value = (1, 1, 1, 1); cielo[1].default_value = 1
            elif c == "clave":
                cajas = [softbox(-2.5, 9, 6, 6, 2.6, (0, 2.4, .8), 900), softbox(1.5, 4.5, 10.5, 5, 3, (0, 2.5, 0), 260)] + ([softbox(dx - 3, 5.5, 6.5, 4, 3, (dx, .6, 0), 700), softbox(dx + 5, 1, 3, 1, 4, (dx, .6, 0), 160)] if dx else [])
            else:
                for g in GRUPOS[c]:
                    n, _, ix = g.partition(":")
                    for i, o in enumerate(luces.get(n, [])):
                        if not ix or str(i) in ix.split(","): o.data.materials.clear(); o.data.materials.append(material(((1, 1, 1), 12)))
            bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=5, margin_type="EXTEND")
        for l in cajas: bpy.data.objects.remove(l)
        px = np.zeros(size * size * 4, np.float32); im.pixels.foreach_get(px); np.save(f"{AQUI}/{nom}_{postura}_{c}.npy", px.reshape(size, size, 4)[::-1, :, 0].astype(np.float32)); print("HECHO", nom, postura, c, flush=True)


def limpia(a):
    """quita el ruido del horneado con el filtro de Cycles: se fotografía la textura como si fuera un cartel luminoso"""
    h, w = a.shape; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; im = bpy.data.images.new("x", w, h, float_buffer=True); im.colorspace_settings.name = "Non-Color"
    px = np.ones((h, w, 4), np.float32); px[..., :3] = a[::-1, :, None]; im.pixels.foreach_set(px.ravel()); im.update()
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; t = N("ShaderNodeTexImage"); t.image = im; t.interpolation = "Closest"; e = N("ShaderNodeEmission"); o = N("ShaderNodeOutputMaterial"); L(t.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new("p"); me.from_pydata([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name="u").data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new("p", me))
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 1; co = bpy.data.objects.new("c", c); co.location = (.5, .5, 1); sc.collection.objects.link(co); sc.camera = co
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = w, h; sc.cycles.samples = 1; sc.cycles.use_denoising = True; sc.cycles.pixel_filter_type = "BOX"; sc.cycles.filter_width = .01; sc.view_settings.view_transform = "Raw"
    f = AQUI + f"/_{os.getpid()}.exr"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"; r.filepath = f; bpy.ops.render.render(write_still=True); q = bpy.data.images.load(f); q.colorspace_settings.name = "Non-Color"
    b = np.zeros(w * h * 4, np.float32); q.pixels.foreach_get(b); os.remove(f); return b.reshape(h, w, 4)[::-1, :, 0]


# qué va en cada canal de cada textura y a qué valor equivale el blanco (se guarda la raíz cuadrada: más detalle en lo oscuro)
TEX = dict(f1=("F", "F_cielo F_clave F_cavidad", (1., 1.6, 1.)), f2=("F", "F_ventf F_ventt F_comp", (1.6, 1.8, .6)), m1=("M", "A_cielo A_clave A_vent", (1., 1.6, 1.)), m2=("M", "B_cielo B_clave B_comp", (1., 1.6, .6)),
           v1=("V", "A_cavidad A_cavidad A_cavidad", (1., 1., 1.)), s1=("S", "F_cielo F_clave F_comp", (1., 1.6, .6)), s2=("S", "F_ventf F_ventt F_ventf", (.35, .35, .35)))


def texturas(dest, cuales, q=72):
    from PIL import Image
    for t in cuales:
        at, cs, esc = TEX[t]; ch = []; ya = {}
        for c, e in zip(cs.split(), esc):
            if c not in ya:
                f = lambda n: np.load(f"{AQUI}/{at}_{n}.npy"); a = f("A_ventf") + f("A_ventt") if c == "A_vent" else f(c); lim = limpia(a) if not c.endswith("cavidad") else a; lim[a == 0] = np.where(lim[a == 0] < .01, 0, lim[a == 0]); ya[c] = lim
            ch.append(ya[c] / e)
        n = max(len(q) for q in ch); ch = [q if len(q) == n else np.array(Image.fromarray(q.astype(np.float32)).resize((n, n), Image.BICUBIC)) for q in ch]      # las luces led son tan suaves que se hornean a la mitad
        im = Image.fromarray((np.sqrt(np.clip(np.stack(ch, -1), 0, 1)) * 255 + .5).astype(np.uint8)); f = f"{dest}/{t}.webp"; im.save(f, quality=q, method=6); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f"{dest}/{t}-m.webp", quality=q, method=6); print(f, os.path.getsize(f) // 1024, "KB")


def geometrias(dest):
    bpy.ops.wm.read_factory_settings(use_empty=True); F, M, V = (Atlas(n).listo().partes() for n in "FMV")
    def une(nom, ps):
        q = Part(nom); q.keep = np.arange(sum(len(p.keep) for p in ps)); q.uv = np.concatenate([p.uv for p in ps]); [setattr(q, a, np.concatenate([np.array(getattr(p, a))[p.keep] for p in ps])) for a in "vnc"]; return q
    f = {p.name: p for p in F}; save([une("fijo", [f[n] for n in ("caja", "fuente", "radiador", "rad_aletas", "cable24", "placa")]), f["pcb"], f["rad_canales"], f["cable_gpu"]], dest + "/fijo.bin"); save(M, dest + "/movil.bin")
    L = []
    for n in ("luz_vent", "luz_boton", "luz_placa", "luz_bloque", "luz_ram", "luz_gpu", "cristal"): p = Part(n); getattr(P, n)(p); p.keep = np.arange(len(p.v)); p.uv = np.zeros((len(p.v), 2)); L.append(p)
    save(V + L, dest + "/vent.bin")


if __name__ == "__main__":
    a = sys.argv[1:]; f3 = lambda s: tuple(map(float, s.split(",")))
    if a[0] == "vista": vista(a[1], f3(a[2]), f3(a[3]), float(a[4]) if len(a) > 4 else 60, float(a[5]) if len(a) > 5 else 0, int(a[6]) if len(a) > 6 else 960, int(a[7]) if len(a) > 7 else 48)
    if a[0] == "uv": bpy.ops.wm.read_factory_settings(use_empty=True); Atlas(a[1]).listo()
    if a[0] == "hornea": hornea(a[1], a[2], a[3].split(","), int(a[4]) if len(a) > 4 else 64, int(a[5]) if len(a) > 5 else None)
    if a[0] == "geo": geometrias(a[1])
    if a[0] == "tex": texturas(a[1], a[2].split(","))
