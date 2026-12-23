"""Compila el recorrido por dentro del ordenador: tools/pc/*.js → vendor/pc.js, y pone la versión en index.html.

  python3 tools/build_pc.py <ruta de esbuild>

three.js no va dentro: se usa el que ya carga la web (vendor/lab3d.js lo deja en window.__3d). Los modelos y texturas (vendor/3d/pc/)
salen de tools/blender/pc.py. La versión es una huella de todo: si algo cambia, el navegador lo pide de nuevo.
"""
import hashlib, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent; h = hashlib.sha256()
for f in sorted((R / "tools/pc").glob("*.js")) + sorted((R / "vendor/3d/pc").iterdir()): h.update(f.name.encode() + f.read_bytes())
v = h.hexdigest()[:10]
subprocess.run([sys.argv[1], str(R / "tools/pc/inicio.js"), "--bundle", "--minify", "--format=esm", "--target=es2022", f'--define:PC_V="{v}"', f"--outfile={R / 'vendor/pc.js'}", "--log-level=warning"], check=True)
p = R / "index.html"; s = p.read_text(encoding="utf-8"); s, n = re.subn(r'/(?:vendor/pc|pc/inicio)\.js\?v=\w+', f"/vendor/pc.js?v={v}", s); s = re.sub(r'(/vendor/3d/pc/|/pc/m/)fase-(\d)\.webp(\?v=\w+)?', lambda m: f"/vendor/3d/pc/fase-{m[2]}.webp?v={v}", s); assert n == 1; p.write_text(s, encoding="utf-8")
print("vendor/pc.js", (R / "vendor/pc.js").stat().st_size, "bytes · versión", v)
