"""Piezas y exportación para los modelos 3D de la web (Blender).

Se modela en las coordenadas de three.js (y hacia arriba, z hacia la cámara). Cada pieza es una lista de triángulos con color,
rugosidad y metal por vértice. Blender despliega las UV y hornea: R = oclusión, G = borde gastado, B = envejecido del plástico.
"""
import gzip, json, math, os, struct
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

X, Y, Z = "X", "Y", "Z"


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mat(color, rough=.55, metal=0.): return (*rgb(color), round(rough * 255), round(metal * 255))


def rrect(w, h, r=0., cx=0., cy=0., seg=3):
    """rectángulo redondeado; devuelve una función de cuánto se mete el borde"""
    def f(i, hole=False):
        k = -i if hole else i
        W, H, R = w / 2 - k, h / 2 - k, max(1e-4, (max(r, .002) - k))
        R = min(R, W * .999, H * .999); pts = []
        for (sx, sy, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for s in range(seg + 1):
                a = math.radians(a0 + 90 * s / seg); pts.append((cx + sx * (W - R) + R * math.cos(a), cy + sy * (H - R) + R * math.sin(a)))
        return pts[::-1] if hole else pts
    return f


def circ(r, cx=0., cy=0., seg=20):
    def f(i, hole=False):
        R = r + i if hole else max(1e-4, r - i)
        pts = [(cx + R * math.cos(2 * math.pi * s / seg), cy + R * math.sin(2 * math.pi * s / seg)) for s in range(seg)]
        return pts[::-1] if hole else pts
    return f


class Part:
    def __init__(self, name): self.name, self.v, self.n, self.c, self.k, self.dens, self.stack, self.fuera = name, [], [], [], [], 1., [Matrix.Identity(4)], None

    # --- transformaciones anidadas: with part.at(x, y, z, ry=...) ---
    def at(self, x=0, y=0, z=0, rx=0, ry=0, rz=0):
        part = self

        class Ctx:
            def __enter__(s): part.stack.append(part.stack[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(rz, 4, "Z"))
            def __exit__(s, *a): part.stack.pop()
        return Ctx()

    def escala(self, k):
        part = self

        class Ctx:
            def __enter__(s): part.stack.append(part.stack[-1] @ Matrix.Scale(k, 4))
            def __exit__(s, *a): part.stack.pop()
        return Ctx()

    def detail(self, k):
        """cuánta textura se lleva lo que se dibuje dentro (menos para lo que casi no se ve)"""
        part = self

        class Ctx:
            def __enter__(s): s.old = part.dens; part.dens = s.old * k
            def __exit__(s, *a): part.dens = s.old
        return Ctx()

    def tris(self, V, T, m, crease=48):
        V = np.array([self.stack[-1] @ Vector(p) for p in V]); T = np.array(T)
        a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-9
        T, fn, ar = T[ok], fn[ok], ar[ok]; un = fn / ar[:, None]
        if self.fuera is not None: ve = (un @ np.atleast_2d(self.fuera).T).max(1) < .8; dibuja = set(np.nonzero(ve)[0])                             # caras que nunca se van a ver: ni triángulos ni textura
        else: dibuja = None
        key = {}; ids = np.array([key.setdefault(tuple(np.round(p, 5)), len(key)) for p in V]); by = [[] for _ in key]
        for f, t in enumerate(T):
            for q in t: by[ids[q]].append(f)
        lim = math.cos(math.radians(crease))
        for f, t in enumerate(T):
            if dibuja is not None and f not in dibuja: continue
            mf = m(V[t].mean(0)) if callable(m) else m                                                      # el color puede depender del sitio
            for q in t:
                fs = by[ids[q]]; w = sum(fn[g] for g in fs if un[g] @ un[f] > lim); w = w / (np.linalg.norm(w) or 1)
                self.v.append(V[q]); self.n.append(w); self.c.append(mf); self.k.append(self.dens)

    def plate(self, shape, depth, m, bevel=.008, holes=(), seg=2, back=False, bb=0., crease=48):
        """placa que mira a +z con la cara en z=0 y el fondo en z=-depth; bordes redondeados y agujeros biselados"""
        rings = []
        if bb: rings += [(bb - bb * math.cos(math.pi / 2 * (1 - k / seg)) , -depth + bb - bb * math.sin(math.pi / 2 * (1 - k / seg))) for k in range(seg)]
        rings.append((0, -depth + bb))
        rings += [(bevel - bevel * math.cos(math.pi / 2 * k / seg), -bevel + bevel * math.sin(math.pi / 2 * k / seg)) for k in range(0 if bevel else seg, seg + 1)]
        V, T = [], []; caps = []
        for sh, hole in [(shape, False)] + [(h, True) for h in holes]:
            base = len(V); n = len(sh(0, hole))
            for off, z in rings: V += [(x, y, z) for x, y in sh(off, hole)]
            for j in range(len(rings) - 1):
                for k in range(n):
                    a, b = base + j * n + k, base + j * n + (k + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
            caps.append((base, n))
        for front in ((True, False) if back or bb else (True,)):
            j = len(rings) - 1 if front else 0; idx = [i for b, n in caps for i in range(b + j * n, b + j * n + n)]
            tr = tessellate_polygon([[Vector(V[i]) for i in range(b + j * n, b + j * n + n)] for b, n in caps])
            for t in tr:
                q = [idx[i] for i in t]; p = [Vector(V[i]) for i in q]; up = (p[1] - p[0]).cross(p[2] - p[0]).z > 0
                T.append(tuple(q) if up == front else tuple(q[::-1]))
        self.tris(V, T, m, crease)

    def box(self, w, h, d, m, x=0, y=0, z=0, bevel=.008, r=None, seg=1, **k):
        """caja centrada en (x, y, z) con todos los cantos redondeados"""
        b = min(bevel, w * .45, h * .45, d * .45)
        with self.at(x, y, z + d / 2, **k): self.plate(rrect(w, h, r if r is not None else b, seg=2 if r else max(1, seg)), d, m, b, seg=seg, bb=b)

    def lathe(self, prof, m, seg=20, crease=40):
        V, T = [], []; n = seg
        for r, z in prof: V += [(max(r, 0) * math.cos(2 * math.pi * k / n), max(r, 0) * math.sin(2 * math.pi * k / n), z) for k in range(n)]
        for j in range(len(prof) - 1):
            for k in range(n):
                a, b = j * n + k, j * n + (k + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
        self.tris(V, T, m, crease)

    def cyl(self, r, h, m, x=0, y=0, z=0, axis=Z, seg=20, bevel=.004, r2=None):
        b, r2 = min(bevel, h * .4, r * .4), r if r2 is None else r2
        with self.at(x, y, z, **({"rx": -math.pi / 2} if axis == Y else {"ry": math.pi / 2} if axis == X else {})):
            self.lathe([(0, -h / 2), (r - b, -h / 2), (r, -h / 2 + b), (r2, h / 2 - b), (r2 - b * .3, h / 2 - b * .3), (r2 - b, h / 2), (0, h / 2)], m, seg)

    def ring(self, R, r, m, seg=28, side=6, x=0, y=0, z=0, rx=0, ry=0):
        with self.at(x, y, z, rx=rx, ry=ry): self.lathe([(R + r * math.cos(-a), r * math.sin(-a)) for a in [-2 * math.pi * k / side for k in range(side + 1)]], m, seg, 80)

    def tube(self, pts, r, m, side=7, smooth=6):
        P = [Vector(p) for p in pts]
        if smooth:
            Q = []; A = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
            for i in range(1, len(A) - 2):
                for s in range(smooth):
                    t = s / smooth; a, b, c, d = A[i - 1:i + 3]
                    Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            P = Q + [P[-1]]
        V, T = [], []; up = None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if up is None: up = t.orthogonal().normalized()
            up = (up - t * up.dot(t)).normalized(); s = t.cross(up)
            V += [tuple(p + (up * math.cos(2 * math.pi * k / side) + s * math.sin(2 * math.pi * k / side)) * r) for k in range(side)]
        for j in range(len(P) - 1):
            for k in range(side):
                a, b = j * side + k, j * side + (k + 1) % side; T += [(a, b, b + side), (a, b + side, a + side)]
        self.tris(V, T, m, 80)

    def masa(self, bolas, m, voxel=.07, suave=6, ratio=.35, corte=None):
        """bultos fundidos en una sola masa lisa (nubes, animales): [(x, y, z, radio x, radio y, radio z[, giro en z])]; corte = altura por debajo de la cual no se dibuja"""
        bm = bmesh.new()
        for x, y, z, a, b, c, *g in bolas:
            bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=Matrix.Translation((x, y, z)) @ Matrix.Rotation(g[0] if g else 0, 4, "Z") @ Matrix.Diagonal((a, b, c, 1)))
        me = bpy.data.meshes.new("masa"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("masa", me); bpy.context.scene.collection.objects.link(ob)
        r = ob.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; s = ob.modifiers.new("s", "SMOOTH"); s.iterations = suave; s.factor = .5; d = ob.modifiers.new("d", "DECIMATE"); d.ratio = ratio
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = ev.to_mesh(); q.calc_loop_triangles(); V = [tuple(v.co) for v in q.vertices]; T = [tuple(t.vertices) for t in q.loop_triangles]
        if corte is not None: T = [t for t in T if max(V[i][1] for i in t) > corte]
        ev.to_mesh_clear(); bpy.data.objects.remove(ob); self.tris(V, T, m, 180)

    # --- a Blender ---
    def build(self, margin=.0008):
        V = np.array(self.v); n = len(V) // 3; me = bpy.data.meshes.new(self.name)
        me.from_pydata([tuple(p) for p in V], [], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(n)]); ob = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(ob)
        [o.select_set(o == ob) for o in bpy.context.scene.objects]                                      # solo esta: si no, las anteriores se quedan con parte de la textura
        bpy.context.view_layer.objects.active = ob; lay = me.uv_layers.new(name="u")
        bm = bmesh.new(); bm.from_mesh(me); tag = bm.loops.layers.int.new("k")
        for f in bm.faces:
            for l in f.loops: l[tag] = l.vert.index
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
        me2 = bpy.data.meshes.new(self.name + "w"); bm.to_mesh(me2); bm.free(); ob.data = me2                                  # soldada: así las islas de UV salen enteras
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0005, area_weight=.2, correct_aspect=False); bpy.ops.object.mode_set(mode="OBJECT"); self.pack(me2, margin)
        u = np.zeros(len(me2.loops) * 2, np.float32); me2.uv_layers.active.data.foreach_get("uv", u); k = np.zeros(len(me2.loops), np.int32); me2.attributes["k"].data.foreach_get("value", k)
        # el despliegue no sale idéntico en cada ejecución: con UV_CACHE se guarda y así se pueden hornear las texturas en procesos distintos
        cache = os.environ.get("UV_CACHE") and os.path.join(os.environ["UV_CACHE"], self.name + ".npz")
        if cache and os.path.exists(cache):
            c = np.load(cache); assert (c["k"] == k).all(), "la geometría ha cambiado: borra " + cache
            u = c["u"]; me2.uv_layers.active.data.foreach_set("uv", u)
        elif cache: np.savez(cache, k=k, u=u)
        self.keep = k; self.uv = u.reshape(-1, 2); me2.normals_split_custom_set([tuple(self.n[i]) for i in k]); self.ob = ob
        for p in me2.polygons: p.use_smooth = True
        t = self.uv.reshape(-1, 3, 2); d1, d2 = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]; uso = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum() / 2
        print(self.name, "triángulos", len(k) // 3, "· textura aprovechada", f"{uso:.0%}"); return self

    def pack(self, me, margin):
        n = len(me.loops); k = np.zeros(n, np.int32); me.attributes["k"].data.foreach_get("value", k); w = np.array(self.k)[k]
        u = np.zeros(n * 2, np.float32); lay = me.uv_layers.active.data; lay.foreach_get("uv", u); lay.foreach_set("uv", (u.reshape(-1, 2) * w[:, None].astype(np.float32)).ravel())
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=margin, margin_method="FRACTION", shape_method="AABB"); bpy.ops.object.mode_set(mode="OBJECT")

    def planar(self, R, z=0):
        """UV de planta para el suelo, con centro en (0, z)"""
        self.uv = np.array([(self.v[i][0] / (2 * R) + .5, (self.v[i][2] - z) / (2 * R) + .5) for i in self.keep], np.float32); self.ob.data.uv_layers.active.data.foreach_set("uv", self.uv.ravel()); return self

    def bake(self, size, out, dist=.35, spp=48, edge=.012, quality=58, gain=1.):
        from PIL import Image, ImageFilter
        sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = spp; sc.cycles.use_denoising = False
        m = bpy.data.materials.new("b"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new
        ao = N("ShaderNodeAmbientOcclusion"); ao.samples = 8; ao.inputs["Distance"].default_value = dist
        bv = N("ShaderNodeBevel"); bv.samples = 8; bv.inputs["Radius"].default_value = edge; ge = N("ShaderNodeNewGeometry"); dp = N("ShaderNodeVectorMath"); dp.operation = "DOT_PRODUCT"
        L(bv.outputs[0], dp.inputs[0]); L(ge.outputs["Normal"], dp.inputs[1])
        no = N("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 2.2; no.inputs["Detail"].default_value = 1
        L(ge.outputs["Position"], no.inputs["Vector"]); co = N("ShaderNodeCombineColor"); L(ao.outputs["AO"], co.inputs[0]); L(dp.outputs["Value"], co.inputs[1]); L(no.outputs[0], co.inputs[2])
        em = N("ShaderNodeEmission"); L(co.outputs[0], em.inputs[0]); o = N("ShaderNodeOutputMaterial"); L(em.outputs[0], o.inputs[0])
        im = bpy.data.images.new("b", size, size, float_buffer=True); im.colorspace_settings.name = "Non-Color"; tx = N("ShaderNodeTexImage"); tx.image = im; nt.nodes.active = tx
        for ob in sc.objects: ob.select_set(ob == self.ob)
        self.ob.data.materials.clear(); self.ob.data.materials.append(m); bpy.context.view_layer.objects.active = self.ob
        bpy.ops.object.bake(type="EMIT", margin=6, margin_type="EXTEND")
        px = np.zeros(size * size * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(size, size, 4)[::-1, :, :3].copy(); vacio = px.sum(2) == 0
        px[..., 0] = np.clip(px[..., 0] * gain, 0, 1); px[..., 1] = np.clip((1 - px[..., 1]) * 6, 0, 1); px[..., 2] = np.clip((px[..., 2] - .5) * 1.6 + .5, 0, 1)
        px[..., 1] *= px[..., 0] > .06; px[vacio] = (.8, 0, .5)                                 # sin canto en lo tapado y fondo liso: pesa menos
        Image.fromarray((px * 255 + .5).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).save(out, quality=quality, method=6); print(out, os.path.getsize(out) // 1024, "KB")

    def data(self):
        k = self.keep; P = np.array(self.v)[k]; N = np.array(self.n)[k]; C = np.array(self.c)[k]; lo, hi = P.min(0), P.max(0); s = float((hi - lo).max())
        rec = np.concatenate([np.round((P - lo) / s * 65535), np.round(np.clip(N, -1, 1) * 127) + 128, np.round(np.clip(self.uv, 0, 1) * (1, -1) * 65535 + (0, 65535)), C], 1).astype(np.int64)
        u, inv = np.unique(rec, axis=0, return_inverse=True); inv = inv.ravel()
        # orden de primera aparición: comprime mejor y la gráfica lo agradece
        first = np.full(len(u), len(inv)); np.minimum.at(first, inv, np.arange(len(inv))); order = np.argsort(first); rank = np.empty_like(order); rank[order] = np.arange(len(u)); u = u[order]; ix = rank[inv]
        return dict(n=self.name, v=len(u), i=len(ix), o=[round(float(x), 6) for x in lo], s=round(s, 6)), u, ix


def save(parts, path):
    """[largo de la cabecera][cabecera JSON] y por pieza: posición u16x3, normal i8x3, uv u16x2, color+rugosidad+metal u8x5, índices u32. Todo por planos y con gzip"""
    head, body = [], b""
    for p in parts:
        h, u, ix = p.data(); head.append(h)
        for a, t in ((u[:, 0:3], "<u2"), (u[:, 6:8], "<u2")):
            d = np.diff(a, axis=0, prepend=0).astype(np.int64) & 0xFFFF; body += (d & 255).astype("u1").T.tobytes() + (d >> 8).astype("u1").T.tobytes()      # diferencias, byte bajo y alto separados
        body += (u[:, 3:6] - 128).astype("i1").T.tobytes() + u[:, 8:13].astype("u1").T.tobytes()
        d = np.diff(ix, prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1); body += b"".join(((z >> s) & 255).astype("u1").tobytes() for s in (0, 8, 16))
    j = json.dumps(head, separators=(",", ":")).encode(); raw = struct.pack("<I", len(j)) + j + body
    open(path, "wb").write(gzip.compress(raw, 9, mtime=0)); print(path, os.path.getsize(path) // 1024, "KB ·", [(h["n"], h["i"] // 3) for h in head])
