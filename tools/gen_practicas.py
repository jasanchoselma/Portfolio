#!/usr/bin/env python3
"""Genera /practicas/index.html y /practicas/<bloque>/index.html a partir de practicas_data.py.
Uso:  python3 tools/gen_practicas.py
Páginas estáticas, sin scripts inline (la CSP de _headers no necesita hashes nuevos)."""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from practicas_data import BLOCKS
from practicas_net import NET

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
<body style="--c:{color}" data-slug="SLUG">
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

ICONS = {
 "network": '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-5.5 5.5M12 12l5.5 5.5"/>',
 "server": '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
 "box": '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
 "cloud": '<path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z"/>',
 "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 "alert": '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>',
 "target": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
}
import hashlib as _h
LOGO_V = _h.sha256(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vendor", "logos.svg"), "rb").read()).hexdigest()[:10]
BLOGO = {"sri": "ubuntu", "samba": "samba", "docker": "docker", "aws": "aws", "pfsense": "pfsense", "wazuh": "wazuh"}
def logo(n): return f'<svg class="ico logo" aria-hidden="true"><use href="/vendor/logos.svg?v={LOGO_V}#{n}"/></svg>'

def ico(n): return f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'
def S(es, en): return f'<span data-l="es">{es}</span><span data-l="en">{en}</span>'

NICON = {
 "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
 "cloud": ICONS["cloud"],
 "router": '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 13V7M17 13V7M7 16.5h.01M11 16.5h.01"/>',
 "fw": '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>',
 "server": '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 10h6M12 17h.01"/>',
 "win": '<path d="M3 5.5l8-1.2v7.2H3zM13 4l8-1.2v8.7h-8zM3 12.5h8v7.2l-8-1.2zM13 12.5h8v8.7l-8-1.2z"/>',
 "desk": '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
 "docker": ICONS["box"],
 "ct": '<rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="M8 6v12M12 6v12M16 6v12"/>',
}
def LS(x): return S(e(x[0]), e(x[1])) if isinstance(x, tuple) else e(x)
NLOGO = [("Nginx Proxy", "nginxproxymanager"), ("WordPress", "wordpress"), ("Moodle", "moodle"), ("Wazuh", "wazuh"), ("pfSense", "pfsense"),
         ("EC2", "amazonec2"), ("Cloudflare", "cloudflare"), ("Docker", "docker"), ("Ubuntu", "ubuntu"), ("Debian", "debian"), ("Windows", "windows"),
         ("Suricata", "suricata"), ("Mailcow", "mailcow"), ("Carbonio", "carbonio"), ("Teleport", "teleport"), ("GLPI", "glpi"), ("MinIO", "minio"),
         ("Nextcloud", "nextcloud"), ("Odoo", "odoo"), ("OnlyOffice", "onlyoffice"), ("Samba", "samba"), ("Vaultwarden", "vaultwarden"), ("Kopia", "kopia"),
         ("Squid", "squid"), ("Nmap", "nmap"), ("Postfix", "postfix"), ("Icecast", "icecast"), ("ejabberd", "ejabberd"), ("Ejabberd", "ejabberd"),
         ("Clonezilla", "clonezilla"), ("OpenVPN", "openvpn"), ("WireGuard", "wireguard"), ("MySQL", "mysql"), ("PostgreSQL", "postgresql"),
         ("MariaDB", "mariadb"), ("Apache", "apache"), ("Nginx", "nginx"), ("Snort", "snort")]
def node_logo(k, lab):
    t = lab if isinstance(lab, str) else lab[0]
    return next((l for key, l in NLOGO if key in t), None)
def node(n):
    k, lab, svc = n
    sv = f"<small>{LS(svc)}</small>" if svc else ""
    lg = node_logo(k, lab)
    ic = logo(lg) if lg else f'<svg viewBox="0 0 24 24" aria-hidden="true">{NICON[k]}</svg>'
    return f'<div class="nn k-{k}"><span class="nn-i">{ic}</span><b>{LS(lab)}</b>{sv}</div>'
NOTE = {"pdf": ("Basado en el esquema de red del enunciado de la práctica.", "Based on the network diagram in the assignment."),
        "simple": ("Esquema simplificado del entorno de la práctica.", "Simplified diagram of the lab environment."),
        "own": ("Esquema de mi propio despliegue.", "Diagram of my own deployment.")}
def net(code):
    t = NET.get(code)
    if not t: return ""
    ln = '<i class="nt-l" aria-hidden="true"></i>'
    parts = [f'<div class="nt-c">{node(n)}</div>' for n in t["chain"]]
    if t["zones"]:
        zs = "".join(f'<div class="nz"><span class="nz-l">{LS(z)}</span><div class="nz-n">{"".join(node(n) for n in ns)}</div></div>' for z, ns in t["zones"])
        parts.append(f'<div class="nt-z">{zs}</div>')
    note = NOTE[t["src"]]
    return (f'<section class="fx-net" style="--s:1"><h4>// {S("estructura de red", "network layout")}</h4>'
            f'<div class="nt">{ln.join(parts)}</div>'
            f'<p class="nt-note">{S(note[0], note[1])} {S("Sin direcciones ni datos reales.", "No real addresses or data.")}</p></section>')

def card(p, b, k):
    anchor = p["code"].lower().replace(".", "-")
    n = len(p["did"]["es"])
    keys = "".join(f"<li>{e(t)}</li>" for t in p["tags"][:4]) + (f'<li class="more">+{len(p["tags"]) - 4}</li>' if len(p["tags"]) > 4 else "")
    star = f'<span class="badge">★ {S("destacada", "highlight")}</span>' if p["star"] else ""
    search = " ".join([p["code"], p["title"]["es"], p["title"]["en"], p["short"]["es"], p["short"]["en"], " ".join(p["tags"]),
                       " ".join(p["did"]["es"]), " ".join(p["did"]["en"])]).lower()
    def steps(lg): return "".join(f'<li style="--d:{j}"><span class="n">{j + 1:02d}</span><p>{e(x)}</p></li>' for j, x in enumerate(p["did"][lg]))
    doc = ""
    if p.get("doc"):
        doc = ('<div class="fx-card fx-doc"><h4>// ' + S("documentación", "documentation") + '</h4><p>'
               + S("Memoria completa: fases, capturas, pruebas e incidencias. Versión pública, con los datos sensibles ocultos.",
                   "Full report: phases, screenshots, tests and incidents. Public version, sensitive data hidden.")
               + f'</p><a class="fx-file" href="{e(p["doc"])}" target="_blank" rel="noopener"><span class="fx-file-ic" aria-hidden="true"><i></i><b>PDF</b></span>'
               + f'<span class="fx-file-tx"><b>{e(p["doc"].rsplit("/", 1)[-1])}</b><small>' + S("se abre en otra pestaña", "opens in a new tab")
               + '</small></span><span class="fx-file-go">' + S("ver", "view") + '</span></a></div>')
    alltags = "".join(f"<li>{e(t)}</li>" for t in p["tags"])
    return f'''<article class="pc{' st' if p['star'] else ''}" id="{anchor}" style="--k:{k}" data-tags="{e('|'.join(p['tags']))}" data-s="{e(search)}">
  <a class="pc-hit" href="#{anchor}"><span class="vh">{S("Abrir la ficha de", "Open the file for")} {e(p["code"])}</span></a>
  <div class="pc-bar" aria-hidden="true"><i class="sq"></i><span>{anchor}.md</span><i class="led"></i></div>
  <div class="pc-in">
    <div class="pc-top"><span class="pc-ico">{logo(BLOGO[b["slug"]])}</span><span class="code">{e(p["code"])}</span>{star}</div>
    <h3>{L(p["title"])}</h3>
    <p>{L(p["short"])}</p>
    <ul class="kc">{keys}</ul>
    <div class="pc-ft"><span>{n} {S("pasos", "steps")} · {len(p["tags"])} {S("tecnologías", "technologies")}</span><span class="go">{S("Abrir ficha", "Open file")} →</span></div>
  </div>
  <div class="pc-meta" hidden>{e(p["code"])} · {L(b["name"])} · {L(b["term"])}</div>
  <div class="pc-full" hidden>
    <div class="fx-grid">
      <div class="fx-main">
        <section class="fx-goal" style="--s:0"><span class="fx-tkt">TKT-{e(p["code"].replace(".", ""))}</span><div class="fx-gi">{ico("target")}</div><div><h4>// {S("objetivo", "goal")}</h4><p>{L(p["short"])}</p></div></section>
        {net(p["code"])}
        <section style="--s:2"><h4>// {S("qué hice", "what I did")}</h4><ol class="fx-steps" data-l="es">{steps("es")}</ol><ol class="fx-steps" data-l="en">{steps("en")}</ol></section>
      </div>
      <aside class="fx-side">
        <div class="fx-plate"><h4>{S("FICHA TÉCNICA", "SPEC SHEET")}<span>MODEL {e(p["code"])}</span></h4>
          <dl><dt>{S("código", "code")}</dt><dd>{e(p["code"])}</dd><dt>{S("bloque", "block")}</dt><dd>{L(b["name"])}</dd><dt>{S("estado", "status")}</dt><dd><span class="pill">{S("completada", "completed")}</span></dd></dl></div>
        <div class="fx-card fx-quote"><h4>// {S("qué aprendí", "what I learned")}</h4><p>{L(p["learned"])}</p></div>
        {doc}
        <div class="fx-card"><h4>// {S("tecnologías", "technologies")}</h4><ul class="kc">{alltags}</ul></div>
      </aside>
    </div>
  </div>
</article>'''

# el proyecto propio (EXTRA, Cloudflare) sale en la lista, pero no cuenta como práctica de clase: igual que en la portada
def cuenta(ps):
    return sum(p["code"] != "EXTRA" for p in ps)

def block_page(b):
    path = f"/practicas/{b['slug']}/"
    ps = b["practices"]
    techs = sorted({t for p in ps for t in p["tags"]}, key=lambda t: (-sum(t in p["tags"] for p in ps), t.lower()))
    title = f"{b['title']['es']} · Prácticas · José Antonio Sancho Selma"
    desc = f"{cuenta(ps)} prácticas del bloque {b['name']['es']}: {b['intro']['es'][:110]}…"
    h = head(title, desc, path, b["color"]).replace("{CRUMB}", f"<span>/{e(b['slug'])}</span>").replace("SLUG", b["slug"])
    stars = [p for p in ps if p["star"]]
    feat = "".join(f'''<a class="ft" href="#{p['code'].lower().replace('.', '-')}" data-open>
      <span class="code">{e(p['code'])}</span><b>{L(p['title'])}</b><small>{L(p['short'])}</small>
      <span class="tg">{e(' · '.join(p['tags'][:3]))}</span></a>''' for p in stars)
    chips = "".join(f'<button type="button" class="chip" data-t="{e(t)}">{e(t)}</button>' for t in techs
                    if sum(t in p["tags"] for p in ps) > 1)
    others = "".join(f'<a href="/practicas/{o["slug"]}/" style="--c:{o["color"]}"><i></i>{L(o["name"])}<small>{cuenta(o["practices"])}</small></a>'
                     for o in BLOCKS if o is not b)
    return h + f'''<main>
<section class="hero">
  <p class="kick"><i></i>{e(b['prefix'])}.01 – {e([p['code'] for p in ps if p['code'].startswith(b['prefix'])][-1])} · {L(b['term'])}</p>
  <h1>{L(b['title'])}</h1>
  <p class="intro">{L(b['intro'])}</p>
  <dl class="stats">
    <div><dt><span data-l="es">prácticas</span><span data-l="en">practicals</span></dt><dd>{cuenta(ps)}</dd></div>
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
{chr(10).join(card(p, b, k) for k, p in enumerate(ps))}
  </div>
</section>
<dialog class="fx" id="fx" aria-labelledby="fx-t">
  <div class="fx-head">
    <div class="fx-id"><span class="fx-ico">{logo(BLOGO[b["slug"]])}</span><div><p class="fx-path" id="fx-path"></p><div class="fx-st"><span class="pill">{S("completada", "completed")}</span><span class="dmeta" id="fx-meta"></span></div><h3 id="fx-t"></h3></div></div>
    <button type="button" class="fx-close" id="fx-close">{S("Cerrar", "Close")}</button>
  </div>
  <div class="fx-body" id="fx-body"></div>
  <nav class="fx-nav" aria-label="Otras prácticas / Other practicals"><button type="button" id="fx-prev"><small>← {S("anterior", "previous")}</small><span class="t"></span></button><button type="button" id="fx-next"><small>{S("siguiente", "next")} →</small><span class="t"></span></button></nav>
</dialog>
<nav class="others" aria-label="Otros bloques">
  <h2><span data-l="es">Otros bloques</span><span data-l="en">Other blocks</span></h2>
  <div>{others}</div>
</nav>
</main>
''' + FOOT

def index_page():
    path = "/practicas/"
    tot = sum(cuenta(b["practices"]) for b in BLOCKS)
    h = head("Prácticas de ASIR · José Antonio Sancho Selma",
             f"Todas mis prácticas de ASIR, agrupadas por bloque: {', '.join(b['name']['es'] for b in BLOCKS)}.",
             path, "#52A5FF").replace("{CRUMB}", "").replace(' data-slug="SLUG"', "")
    cards = "".join(f'''<a class="blk" href="/practicas/{b['slug']}/" style="--c:{b['color']}">
      <span class="code">{e(b['prefix'])} · {cuenta(b['practices'])} <span data-l="es">prácticas</span><span data-l="en">practicals</span></span>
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
