"""Mete tools/hero_map.js (mapa 3D de la portada) y tools/fondo_sala.js (fondo) en vendor/lab3d.js y actualiza el ?v= de index.html.

Uso: python3 -I tools/build_hero.py [ruta/a/esbuild]   (sin esbuild se inserta sin minificar)
Sustituye en el paquete las funciones Sx (hasta "var Ri=") y Fx (hasta "var __hd=") completas.
"""
import hashlib, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lab, idx, src, bg = (os.path.join(ROOT, *p) for p in (("vendor", "lab3d.js"), ("index.html",), ("tools", "hero_map.js"), ("tools", "fondo_sala.js")))


def build(path):
    if len(sys.argv) > 1:
        return subprocess.run([sys.argv[1], path, "--minify", "--target=es2022", "--charset=utf8"], capture_output=True, text=True, check=True).stdout.strip()
    return open(path, encoding="utf-8").read()


code = build(src)
s = open(lab, encoding="utf-8").read()
pics = hashlib.sha256()
for n in ("sala-d", "sala-d-z", "sala-m", "sala-m-z"):
    with open(os.path.join(ROOT, "vendor", n + ".webp"), "rb") as f:
        pics.update(f.read())
a, b = re.search(r"function Fx\(\)\s*\{", s).start(), s.index("var __hd=")
assert a < b, "no encuentro el fondo"
s = s[:a] + build(bg).replace("SALA_V", pics.hexdigest()[:10]) + s[b:]
a, b = re.search(r"function Sx\(\w+\)\s*\{", s).start(), s.index("var Ri=")
assert a < b, "no encuentro la escena de la portada"
s = s[:a] + code + s[b:]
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
