"""Mete las escenas de tools/*.js en vendor/lab3d.js y actualiza el ?v= de index.html.

Uso: python3 -I tools/build_hero.py [ruta/a/esbuild]   (sin esbuild se inserta sin minificar)
Sustituye en el paquete la portada (Sx, con los modelos de tools/blender/portada.py), las escenas con modelos de Blender (modelos.js, rack_stack.js, proyectos.js, despliegue.js, auditoria.js y trayectoria.js, hasta "var Id=") y el aviso de sección (Fx, hasta "var __hd="; el fondo está aparte, en fondo/).
"""
import hashlib, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lab, idx, src, bg = (os.path.join(ROOT, *p) for p in (("vendor", "lab3d.js"), ("index.html",), ("tools", "hero_map.js"), ("tools", "fondo_seccion.js")))


def build(path):
    if len(sys.argv) > 1:
        return subprocess.run([sys.argv[1], path, "--minify", "--target=es2022", "--charset=utf8"], capture_output=True, text=True, check=True).stdout.strip()
    return open(path, encoding="utf-8").read()


code = build(src)
s = open(lab, encoding="utf-8").read()
a, b = re.search(r"function Fx\(\)\s*\{", s).start(), s.index("var __hd=")
assert a < b, "no encuentro el fondo"
s = s[:a] + build(bg) + s[b:]
a, b = re.search(r"function Sx\(\w+\)\s*\{", s).start(), re.search(r"var Ri=|function __m3mat\(", s).start()
assert a < b, "no encuentro la escena de la portada"
s = s[:a] + code + s[b:]
# lectura de modelos y escenas de Stack, Proyectos, Despliegue, Auditoría y Trayectoria: de "function __m3mat(" (con el servidor antiguo, "var Ri=", la primera vez) a "var Id="
mv = hashlib.sha256(b"".join(open(os.path.join(ROOT, "vendor", "3d", f), "rb").read() for f in sorted(os.listdir(os.path.join(ROOT, "vendor", "3d"))))).hexdigest()[:10]
a, b = re.search(r"var Ri=|function __m3mat\(", s).start(), s.index("var Id=()=>")
assert a < b, "no encuentro las escenas con modelos"
s = s[:a] + "".join(build(os.path.join(ROOT, "tools", f)) for f in ("modelos.js", "rack_stack.js", "proyectos.js", "despliegue.js", "auditoria.js", "trayectoria.js")).replace("MODELOS_V", mv) + s[b:]
# las mallas instanciadas pueden tener un destino por instancia (userData.picks)
old = "if(!d)return null;let f=d.object;"
if "userData.picks" not in s[:a]:
    assert s.count(old) == 1
    s = s.replace(old, "if(!d)return null;let f=d.object;if(d.instanceId!=null&&f.userData.picks)return{userData:{pick:f.userData.picks[d.instanceId]}};")
open(lab, "w", encoding="utf-8").write(s)
v = hashlib.sha256(s.encode()).hexdigest()[:10]
h = open(idx, encoding="utf-8").read()
h, n = re.subn(r"lab3d\.js\?v=[0-9a-f]+", "lab3d.js?v=" + v, h)
open(idx, "w", encoding="utf-8").write(h)
print("lab3d.js", len(s), "v=" + v, "referencias", n, "· escena", len(code), "bytes")
