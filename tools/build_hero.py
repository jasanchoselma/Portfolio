"""Mete tools/hero_map.js (mapa 3D de la portada) y tools/fondo_pistas.js (fondo) en vendor/lab3d.js y actualiza el ?v= de index.html.

Uso: python3 -I tools/build_hero.py [ruta/a/esbuild]   (sin esbuild se inserta sin minificar)
Sustituye en el paquete las funciones Sx (hasta "var Ri=") y Fx (hasta "var __hd=") completas.
"""
import hashlib, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lab, idx, src, bg = (os.path.join(ROOT, *p) for p in (("vendor", "lab3d.js"), ("index.html",), ("tools", "hero_map.js"), ("tools", "fondo_pistas.js")))


def build(path):
    if len(sys.argv) > 1:
        return subprocess.run([sys.argv[1], path, "--minify", "--target=es2022", "--charset=utf8"], capture_output=True, text=True, check=True).stdout.strip()
    return open(path, encoding="utf-8").read()


code = build(src)
s = open(lab, encoding="utf-8").read()
a, b = re.search(r"function Fx\(\)\s*\{", s).start(), s.index("var __hd=")
assert a < b, "no encuentro el fondo"
s = s[:a] + build(bg) + s[b:]
a, b = re.search(r"function Sx\(\w+\)\s*\{", s).start(), s.index("var Ri=")
assert a < b, "no encuentro la escena de la portada"
s = s[:a] + code + s[b:]
# escena de Stack con los modelos de Blender: desde la lectura de modelos (o bx, la primera vez) hasta "var Vc="
mv = hashlib.sha256(b"".join(open(os.path.join(ROOT, "vendor", "3d", f), "rb").read() for f in sorted(os.listdir(os.path.join(ROOT, "vendor", "3d"))))).hexdigest()[:10]
a, b = re.search(r"function (?:__m3mat\(|bx\(\w+\)\{return Yn)", s).start(), s.index("var Vc=()=>")
assert a < b, "no encuentro la escena de Stack"
s = s[:a] + (build(os.path.join(ROOT, "tools", "modelos.js")) + build(os.path.join(ROOT, "tools", "rack_stack.js"))).replace("MODELOS_V", mv) + s[b:]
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
