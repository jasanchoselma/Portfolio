"""Cruza cada módulo del STACK de index.html con las prácticas donde aparece.

Uso: python3 -I tools/gen_stack_ev.py
Reescribe en index.html el bloque entre /*<stack-ev>*/ y /*</stack-ev>*/:
  STACK_EV[k][i] -> códigos de práctica del módulo i de la categoría k (mismo orden que STACK)
  PRAC[code]     -> [bloque, título es, título en, destacada]
Si cambias el orden o el número de módulos de STACK, ajusta RULES en el mismo orden.
Después: recalcular los hashes CSP de _headers (el script en línea cambia).
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from practicas_data import BLOCKS

PR = []
for b in BLOCKS:
    for p in b["practices"]:
        txt = " | ".join([p["title"]["es"], p["short"]["es"], " ".join(p["tags"]), " ".join(p["did"]["es"])])
        PR.append((b["slug"], p, set(p["tags"]), txt))

def tag(*t): return lambda c, tg, x: any(a in tg for a in t)
def rx(r): return lambda c, tg, x: re.search(r, x, re.I)
def codes(*cs): return lambda c, tg, x: c in cs
def pre(p): return lambda c, tg, x: c.startswith(p)
def OR(*f): return lambda c, tg, x: any(g(c, tg, x) for g in f)
def NOT(f, *cs): return lambda c, tg, x: f(c, tg, x) and c not in cs

RULES = {
 "sys": [tag("Ubuntu Server"), tag("Debian"), tag("Windows Server 2025"), tag("Windows 11"), tag("Samba 4", "samba-tool"),
         tag("Active Directory", "GPO"), tag("RSAT"), tag("NPS"), tag("mdadm", "RAID 1"), tag("Clonezilla")],
 "net": [tag("pfSense"), tag("DMZ"), tag("SNAT", "DNAT"), tag("nftables"), tag("DDNS"), codes("SAD.04"), tag("Squid"),
         tag("SquidGuard"), OR(tag("Proxy inverso"), codes("AWS.09", "AWS.10"))],
 "ctr": [OR(tag("Docker"), pre("DKR")), tag("Docker Compose"), tag("Nginx Proxy Manager"), tag("Nextcloud"), tag("OnlyOffice"),
         tag("Odoo"), tag("Mailcow"), tag("WordPress"), tag("Moodle"), tag("LAMP")],
 "srv": [codes("SAD.07", "AWS.03", "DKR.03", "DKR.06"), lambda c, tg, x: "NGINX" in tg and ("HTTPS" in tg or "Certbot" in tg),
         tag("Certbot", "Let's Encrypt"), tag("Postfix", "Dovecot"), tag("Carbonio"), tag("Ejabberd"), tag("SFTP", "FTPS"),
         tag("Icecast2", "RTMP")],
 "sec": [tag("OpenVPN"), tag("WireGuard"), tag("PKI", "SSL Bump"), tag("Teleport"), tag("Vaultwarden"), tag("MinIO"),
         tag("Kopia", "Duplicity"), tag("Turnstile"), tag("CSP", "HSTS")],
 "soc": [tag("Wazuh"), codes("WZ.02", "WZ.05", "WZ.09"), tag("Suricata"), tag("Snort", "Emerging Threats"), tag("FIM"),
         tag("YARA"), tag("VirusTotal"), tag("Active Response"), tag("Nmap")],
 "cld": [pre("AWS"), OR(tag("AWS Security Groups"), rx(r"grupo de seguridad")), tag("Cloudflare"), NOT(tag("MySQL"), "IPS.03"),
         tag("PostgreSQL"), tag("MariaDB"), tag("DBeaver", "pgAdmin", "phpMyAdmin"), tag("GLPI")],
}

ev = {k: [[p["code"] for s, p, tg, x in PR if f(p["code"], tg, x)] for f in fs] for k, fs in RULES.items()}
prac = {p["code"]: [s, p["title"]["es"], p["title"]["en"], 1 if p["star"] else 0] for s, p, tg, x in PR}
js = ("/*<stack-ev>*/\nconst STACK_EV=" + json.dumps(ev, ensure_ascii=False, separators=(",", ":")) +
      ";\nconst PRAC=" + json.dumps(prac, ensure_ascii=False, separators=(",", ":")) + ";\n/*</stack-ev>*/")

path = os.path.join(ROOT, "index.html")
html = open(path, encoding="utf-8").read()
m = re.search(r"/\*<stack-ev>\*/.*?/\*</stack-ev>\*/", html, re.S)
if not m:
    sys.exit("No encuentro el bloque /*<stack-ev>*/ en index.html")
html = html[:m.start()] + js + html[m.end():]
open(path, "w", encoding="utf-8").write(html)
for k, v in ev.items():
    print(k, [len(a) for a in v])
