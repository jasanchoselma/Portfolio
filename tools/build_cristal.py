"""Prepara el cristal de las tarjetas: tools/cristal.js → vendor/cristal.js, y las luces ambientales (vendor/3d/luz/N.webp) a partir de las imágenes de las portadas.

  python3 tools/build_cristal.py <ruta de esbuild>      (necesita Pillow)

Las luces son la imagen de cada portada (vendor/3d/pc/fase-N.webp) muy desenfocada, a 128 px y con el brillo igualado (que ninguna sección alumbre más que otra): pesan 1 KB. La versión es una huella de todo.
"""
import hashlib, pathlib, re, subprocess, sys
from PIL import Image, ImageFilter, ImageStat
R = pathlib.Path(__file__).resolve().parent.parent; L = R / "vendor/3d/luz"; L.mkdir(exist_ok=True); h = hashlib.sha256((R / "tools/cristal.js").read_bytes())
s = (R / "index.html").read_text(encoding="utf-8")
for n in sorted(set(re.findall(r'(?:data-luz="|dataset\.luz ?= ?"?)(\d)', s))):
    im = Image.open(R / f"vendor/3d/pc/fase-{n}.webp").convert("RGB").resize((256, 144), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6)).resize((128, 72), Image.LANCZOS)
    g = im.convert("L").point(lambda v: round((v / 255) ** 2.2 * 255 * 4)); f = min(1.7, .0222 * 255 * 4 / ImageStat.Stat(g).mean[0], .087 / max((sorted(im.convert("L").getdata())[-92] / 255) ** 2.2, 1e-4)); im = im.point(lambda v: round(v * f ** (1 / 2.2)))
    im.save(L / f"{n}.webp", quality=90, method=6); h.update((L / f"{n}.webp").read_bytes()); print(f"luz {n} × {f:.2f}", (L / f"{n}.webp").stat().st_size, "bytes")
v = h.hexdigest()[:10]
subprocess.run([sys.argv[1], str(R / "tools/cristal.js"), "--minify", "--format=esm", "--target=es2022", f'--define:CR_V="{v}"', f"--outfile={R / 'vendor/cristal.js'}", "--log-level=warning"], check=True)
s, n = re.subn(r"/vendor/cristal\.js\?v=\w+", f"/vendor/cristal.js?v={v}", s); assert n == 1; (R / "index.html").write_text(s, encoding="utf-8")
print("vendor/cristal.js", (R / "vendor/cristal.js").stat().st_size, "bytes · versión", v)
