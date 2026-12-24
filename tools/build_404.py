"""Compila la escena de la página 404: tools/e404.js → vendor/404.js, y pone la versión en 404.html.

  python3 tools/build_404.py <ruta de esbuild>

Los modelos y las texturas (vendor/3d/404/) salen de tools/blender/e404.py. La versión es una huella de todo: si algo cambia, el navegador lo pide de nuevo.
Después hay que rehacer los hashes de _headers si ha cambiado algún <script> de 404.html.
"""
import hashlib, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent; h = hashlib.sha256((R / "tools/e404.js").read_bytes())
for f in sorted((R / "vendor/3d/404").iterdir()): h.update(f.name.encode() + f.read_bytes())
v = h.hexdigest()[:10]
subprocess.run([sys.argv[1], str(R / "tools/e404.js"), "--minify", "--format=esm", "--target=es2022", f'--define:E404_V="{v}"', f"--outfile={R / 'vendor/404.js'}", "--log-level=warning"], check=True)
p = R / "404.html"; s = p.read_text(encoding="utf-8"); s, n = re.subn(r"(/vendor/(?:404\.js|3d/404/[\w.-]+))\?v=\w+", rf"\1?v={v}", s); assert n; p.write_text(s, encoding="utf-8")
print("vendor/404.js", (R / "vendor/404.js").stat().st_size, "bytes · versión", v)
