"""Mete tools/hero_map.js (mapa 3D de la portada) en vendor/lab3d.js y actualiza el ?v= de index.html.

Uso: python3 -I tools/build_hero.py [ruta/a/esbuild]   (sin esbuild se inserta sin minificar)
Sustituye en el paquete la función Sx completa: desde "function Sx(s){" hasta "var Ri=".
"""
import hashlib, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lab, idx, src = (os.path.join(ROOT, *p) for p in (("vendor", "lab3d.js"), ("index.html",), ("tools", "hero_map.js")))
if len(sys.argv) > 1:
    code = subprocess.run([sys.argv[1], src, "--minify", "--target=es2022", "--charset=utf8"], capture_output=True, text=True, check=True).stdout.strip()
else:
    code = open(src, encoding="utf-8").read()
s = open(lab, encoding="utf-8").read()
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
