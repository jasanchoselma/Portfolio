#!/usr/bin/env python3
"""Genera /practicas/index.html y /practicas/<bloque>/index.html a partir de practicas_data.py.
Uso:  python3 tools/gen_practicas.py
Páginas estáticas, sin scripts inline (la CSP de _headers no necesita hashes nuevos)."""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from practicas_data import BLOCKS

ROOT = os.path.join(os.path.dirname(__file__), "..", "practicas")
SITE = "https://jasancho.com"
e = html.escape

def L(d, cls=""):
    """Texto bilingüe: dos spans, el CSS oculta el que no toca."""
    c = f' class="{cls}"' if cls else ""
    return f'<span data-l="es"{c}>{e(d["es"])}</span><span data-l="en"{c}>{e(d["en"])}</span>'

def head(title, desc, path, color):
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0D0E10">
<meta name="author" content="José Antonio Sancho Selma">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="jasancho.com">
<meta property="og:image" content="{SITE}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{SITE}{path}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2315122A'/%3E%3Ccircle cx='16' cy='16' r='7' fill='%234FE0A6'/%3E%3C/svg%3E">
<link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/practicas/p.css?v=VER">
<script src="/practicas/p.js?v=VER"></script>
</head>
<body style="--c:{color}">
<header class="top">
  <a class="back" href="/#proyectos">← jasancho.com</a>
  <nav class="crumbs" aria-label="breadcrumb"><a href="/practicas/">/practicas</a>{{CRUMB}}</nav>
  <button type="button" class="lang" id="lang" aria-label="Cambiar idioma / Switch language"><b data-l="es">EN</b><b data-l="en">ES</b></button>
</header>
'''

FOOT = '''<footer class="foot">
  <span>© José Antonio Sancho Selma</span>
  <a href="/#contacto"><span data-l="es">¿Te interesa algo de esto? Escríbeme →</span><span data-l="en">Interested in any of this? Get in touch →</span></a>
</footer>
</body>
</html>
'''

def card(p, b, big=False):
    anchor = p["code"].lower().replace(".", "-")
    tags = "".join(f"<li>{e(t)}</li>" for t in p["tags"])
    did_es = "".join(f"<li>{e(x)}</li>" for x in p["did"]["es"])
    did_en = "".join(f"<li>{e(x)}</li>" for x in p["did"]["en"])
    doc = (f'<a class="doc" href="{e(p["doc"])}" target="_blank" rel="noopener"><span data-l="es">Ver la memoria completa (PDF)</span><span data-l="en">Read the full report (PDF, Spanish)</span> ↗</a>' if p.get("doc") else "")
    star = '<span class="star" title="Destacada">★</span>' if p["star"] else ""
    search = " ".join([p["code"], p["title"]["es"], p["title"]["en"], p["short"]["es"], p["short"]["en"], " ".join(p["tags"]),
                       " ".join(p["did"]["es"]), " ".join(p["did"]["en"])]).lower()
    return f'''<details class="pr{' st' if p['star'] else ''}" id="{anchor}" data-tags="{e('|'.join(p['tags']))}" data-s="{e(search)}">
  <summary>
    <span class="code">{e(p["code"])}</span>
    <span class="ttl"><b>{L(p["title"])}</b><small>{L(p["short"])}</small></span>
    {star}<span class="chev" aria-hidden="true"></span>
  </summary>
  <div class="body">
    <h4><span data-l="es">Qué hice</span><span data-l="en">What I did</span></h4>
    <ul class="did" data-l="es">{did_es}</ul><ul class="did" data-l="en">{did_en}</ul>
    <h4><span data-l="es">Lo que aprendí</span><span data-l="en">What I learned</span></h4>
    <p class="lrn">{L(p["learned"])}</p>
    <ul class="tags">{tags}</ul>{doc}
    <a class="perma" href="#{anchor}"><span data-l="es">enlace a esta práctica</span><span data-l="en">link to this practical</span> #</a>
  </div>
</details>'''

def block_page(b):
    path = f"/practicas/{b['slug']}/"
    ps = b["practices"]
    techs = sorted({t for p in ps for t in p["tags"]}, key=lambda t: (-sum(t in p["tags"] for p in ps), t.lower()))
    title = f"{b['title']['es']} · Prácticas · José Antonio Sancho Selma"
    desc = f"{len(ps)} prácticas del bloque {b['name']['es']}: {b['intro']['es'][:110]}…"
    h = head(title, desc, path, b["color"]).replace("{CRUMB}", f"<span>/{e(b['slug'])}</span>")
    stars = [p for p in ps if p["star"]]
    feat = "".join(f'''<a class="ft" href="#{p['code'].lower().replace('.', '-')}" data-open>
      <span class="code">{e(p['code'])}</span><b>{L(p['title'])}</b><small>{L(p['short'])}</small>
      <span class="tg">{e(' · '.join(p['tags'][:3]))}</span></a>''' for p in stars)
    chips = "".join(f'<button type="button" class="chip" data-t="{e(t)}">{e(t)}</button>' for t in techs
                    if sum(t in p["tags"] for p in ps) > 1)
    others = "".join(f'<a href="/practicas/{o["slug"]}/" style="--c:{o["color"]}"><i></i>{L(o["name"])}<small>{len(o["practices"])}</small></a>'
                     for o in BLOCKS if o is not b)
    return h + f'''<main>
<section class="hero">
  <p class="kick"><i></i>{e(b['prefix'])}.01 – {e([p['code'] for p in ps if p['code'].startswith(b['prefix'])][-1])} · {L(b['term'])}</p>
  <h1>{L(b['title'])}</h1>
  <p class="intro">{L(b['intro'])}</p>
  <dl class="stats">
    <div><dt><span data-l="es">prácticas</span><span data-l="en">practicals</span></dt><dd>{len(ps)}</dd></div>
    <div><dt><span data-l="es">destacadas</span><span data-l="en">highlights</span></dt><dd>{len(stars)}</dd></div>
    <div><dt><span data-l="es">tecnologías</span><span data-l="en">technologies</span></dt><dd>{len(techs)}</dd></div>
  </dl>
</section>
<section class="feat" aria-label="Destacadas">
  <h2><span data-l="es">Las que más valor aportan</span><span data-l="en">The most valuable ones</span></h2>
  <div class="fts">{feat}</div>
</section>
<section class="all">
  <div class="all-h">
    <h2><span data-l="es">Todas las prácticas</span><span data-l="en">All practicals</span></h2>
    <label class="srch"><span class="vh">Buscar</span><input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="buscar: suricata, vpn, windows…" data-ph-en="search: suricata, vpn, windows…"></label>
  </div>
  <div class="chips" role="group" aria-label="Filtrar por tecnología">{chips}</div>
  <p class="none" id="none" hidden><span data-l="es">Ninguna práctica coincide con ese filtro.</span><span data-l="en">No practical matches that filter.</span></p>
  <div class="list" id="list">
{chr(10).join(card(p, b) for p in ps)}
  </div>
  <p class="xp"><button type="button" id="xall"><span data-l="es">Desplegar todas</span><span data-l="en">Expand all</span></button></p>
</section>
<nav class="others" aria-label="Otros bloques">
  <h2><span data-l="es">Otros bloques</span><span data-l="en">Other blocks</span></h2>
  <div>{others}</div>
</nav>
</main>
''' + FOOT

def index_page():
    path = "/practicas/"
    tot = sum(len(b["practices"]) for b in BLOCKS)
    h = head("Prácticas de ASIR · José Antonio Sancho Selma",
             f"Todas mis prácticas de ASIR, agrupadas por bloque: {', '.join(b['name']['es'] for b in BLOCKS)}.",
             path, "#52A5FF").replace("{CRUMB}", "")
    cards = "".join(f'''<a class="blk" href="/practicas/{b['slug']}/" style="--c:{b['color']}">
      <span class="code">{e(b['prefix'])} · {len(b['practices'])} <span data-l="es">prácticas</span><span data-l="en">practicals</span></span>
      <b>{L(b['title'])}</b><small>{L(b['intro'])}</small>
      <span class="tg">{e(' · '.join(sorted({t for p in b['practices'] if p['star'] for t in p['tags'][:2]})))}</span></a>''' for b in BLOCKS)
    return h + f'''<main>
<section class="hero">
  <p class="kick"><i></i>{tot} <span data-l="es">prácticas</span><span data-l="en">practicals</span> · {len(BLOCKS)} <span data-l="es">bloques</span><span data-l="en">blocks</span></p>
  <h1><span data-l="es">Todas mis prácticas de ASIR</span><span data-l="en">All my ASIR practicals</span></h1>
  <p class="intro"><span data-l="es">En la portada enseño solo lo más importante. Aquí está todo, bloque a bloque, para que puedas ir directo a lo que te interesa.</span><span data-l="en">The home page shows only the highlights. Everything is here, block by block, so you can go straight to what you care about.</span></p>
</section>
<section class="blks">{cards}</section>
</main>
''' + FOOT

def main():
    import hashlib
    css = open(os.path.join(ROOT, "p.css"), "rb").read(); js = open(os.path.join(ROOT, "p.js"), "rb").read()
    ver = hashlib.sha256(css + js).hexdigest()[:10]
    out = {"index.html": index_page()}
    for b in BLOCKS:
        out[f"{b['slug']}/index.html"] = block_page(b)
    for rel, s in out.items():
        fp = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(fp), exist_ok=True)
        open(fp, "w", encoding="utf-8").write(s.replace("VER", ver))
        print("ok", rel, len(s))

if __name__ == "__main__":
    main()
