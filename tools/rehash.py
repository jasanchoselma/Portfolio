"""Recalcula en _headers las huellas (sha256) de los scripts en línea que autoriza la política de contenido.

Uso: python3 -I tools/rehash.py            actualiza _headers
     python3 -I tools/rehash.py --check    solo comprueba (sale con error si falta o sobra alguna)
Hay que pasarlo siempre que cambie un <script> escrito dentro de una página, y subir _headers en el mismo commit.
"""
import base64, glob, hashlib, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
need = []
for page in ["index.html", "404.html"] + sorted(os.path.relpath(p, ROOT) for p in glob.glob(os.path.join(ROOT, "practicas", "**", "*.html"), recursive=True)):
    html = open(os.path.join(ROOT, page), encoding="utf-8", newline="").read()
    for attrs, code in re.findall(r"<script\b([^>]*)>([\s\S]*?)</script>", html):
        if re.search(r"\bsrc\s*=", attrs) or not code: continue
        h = "sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode()
        if h not in need: need.append(h)
path = os.path.join(ROOT, "_headers")
s = open(path, encoding="utf-8", newline="").read()
have = re.findall(r"'(sha256-[^']+)'", s)
missing, extra = [h for h in need if h not in have], [h for h in have if h not in need]
print(f"huellas necesarias {len(need)} · faltan {len(missing)} · sobran {len(extra)}")
if "--check" in sys.argv: sys.exit(bool(missing or extra))
if missing or extra:
    a, b = s.index("'sha256-"), s.rindex("'sha256-"); b = s.index("'", b + 1) + 1
    open(path, "w", encoding="utf-8", newline="").write(s[:a] + " ".join(f"'{h}'" for h in need) + s[b:])
    print("_headers actualizado")
