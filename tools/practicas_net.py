# Estructura de red de cada práctica, sacada del esquema que acompaña a cada enunciado.
# Solo zonas y roles: sin direcciones IP, nombres de equipo, usuarios ni credenciales.
# Nodo: (tipo, etiqueta, servicio). Etiqueta y servicio: str o (es, en).
# Tipos: user, cloud, router, fw, server, win, desk, docker, ct.
# src: "pdf" = esquema del enunciado; "simple" = esquema simplificado del entorno; "own" = despliegue propio.

def N(kind, label, svc=None): return (kind, label, svc)

ADM = N("user", ("Administrador", "Admin"))
USR = N("user", ("Usuario", "User"))
INET = N("cloud", "Internet")
RI = ("Red interna", "Internal network")

def T(chain, zones=(), src="pdf"): return {"chain": list(chain), "zones": list(zones), "src": src}

# --- SRI: puerta de enlace Ubuntu Server con NAT y dos clientes en la red interna
def sri(svc): return T([ADM, INET, N("server", "Ubuntu Server", svc)],
                       [(RI, [N("win", "Windows 10"), N("desk", "Ubuntu Desktop")])])

# --- Samba: controlador de dominio con NAT hacia fuera y la red interna (o dos VLAN)
VLAN = [(("R. interna 2", "Int. net 2"), [N("win", "Windows 11")]),
        (("R. interna 4", "Int. net 4"), [N("desk", "Ubuntu Desktop")])]
def dc(svc, vlan=False):
    z = VLAN if vlan else [(RI, [N("win", "Windows 11"), N("desk", "Ubuntu Desktop")])]
    return T([ADM, N("cloud", "Internet", "NAT"), N("server", "Ubuntu Server", svc)], z)
def dc2(deb, ubu, extra=None):
    z = list(VLAN) + ([(("R. interna 1", "Int. net 1"), [extra])] if extra else [])
    return T([INET, N("router", "Debian", deb), N("server", "Ubuntu Server", ubu)], z)

# --- Docker: router Debian con LAN y DMZ (el host Docker en la DMZ)
def dk(svc): return T([INET, N("router", "Debian", ("router · NAT", "router · NAT"))],
                      [("LAN", [N("server", "Ubuntu Server"), N("win", "Windows"), N("desk", "Ubuntu Desktop")]),
                       ("DMZ", [N("docker", "Ubuntu · Docker", svc)])])
def dk2(svc, node=None): return T([ADM, N("router", "Router", "WAN"), N("docker", "Ubuntu · Docker", svc)],
                                  [("LAN", [node or N("server", "Ubuntu Server", ("nodo", "node"))])])

# --- AWS: instancia EC2 accesible desde Internet
def ec2(svc, zones=(), src="simple"): return T([ADM, INET, N("server", "EC2 · Ubuntu", svc)], zones, src)
NPN = "nginx_proxy_network"

# --- pfSense: cortafuegos con LAN y DMZ
def pf(svc, lan=None, siem=False):
    z = [("LAN", [N("win", "Windows Server 2025", lan)]), ("DMZ", [N("server", "Ubuntu Server")])]
    if siem: z.append(("SIEM", [N("server", "Ubuntu · Wazuh")]))
    return T([ADM, N("router", "Router", "WAN"), N("fw", "pfSense", svc)], z)

# --- Wazuh: el SIEM en su propia red detrás de pfSense
def wz(agent=None, mgr="manager", src="pdf"):
    nodes = [N("server", "Wazuh", mgr)] + ([agent] if agent else [])
    return T([ADM, N("router", "Router", "WAN"), N("fw", "pfSense", ("cortafuegos", "firewall"))], [("SIEM", nodes)], src)
AG = ("agente", "agent")

NET = {
 "LP.01": sri("DHCP · DDNS"), "LP.02": sri("nftables · SNAT"), "LP.03": sri("Postfix · Dovecot"),
 "LP.04": sri("ejabberd · XMPP"), "LP.05": sri("Icecast"), "LP.06": sri("NGINX-RTMP"),

 "SAD.01": dc("Samba AD DC"), "SAD.02": dc("Samba AD DC · NTP"), "SAD.03": dc("Samba AD DC"),
 "SAD.04": dc("DHCP · NAT", True), "SAD.05": dc("samba-tool", True), "SAD.06": dc("NAS · SMB", True),
 "SAD.07": dc("Apache · vhosts", True),
 "SAD.08": T([ADM, N("server", "Debian", "RAID 1 · mdadm")], src="simple"),
 "SAD.09": dc2("NGINX · SNAT", "Apache"), "SAD.10": dc2("DNAT", "NGINX · HTTPS"),
 "SAD.11": dc2("NAT", "Clonezilla · SSH"),
 "SAD.12": dc2("NAT", "Samba AD DC", N("server", "Ubuntu Server", "Zextras Carbonio")),
 "SAD.13": dc2("NAT", "Duplicity · GnuPG", N("server", "Ubuntu Server", ("destino de copias", "backup target"))),

 "DKR.01": dk("Docker Engine"), "DKR.02": dk("Compose · NGINX"), "DKR.03": dk("Apache"),
 "DKR.04": dk("WordPress · MySQL"), "DKR.05": dk(("proxy NGINX", "NGINX proxy")), "DKR.06": dk("LAMP"),
 "DKR.07": dk("FTPS"), "DKR.08": dk("PostgreSQL · pgAdmin"), "DKR.09": dk("Mailcow"),
 "DKR.10": dk("Nextcloud"), "DKR.11": dk("Nextcloud · OnlyOffice"),
 "DKR.12": dk2("Teleport"), "DKR.13": dk2("Vaultwarden"), "DKR.14": dk2("Odoo · PostgreSQL"),
 "DKR.15": dk2("GLPI", N("server", "Ubuntu Server", "GLPI-Agent")), "DKR.16": dk2("MinIO · Kopia"),

 "AWS.01": ec2("SSH"), "AWS.02": ec2(("SSH · usuarios", "SSH · users")), "AWS.03": ec2("Apache · HTTPS"),
 "AWS.04": ec2("SFTP"), "AWS.05": ec2("vsftpd · FTPS"), "AWS.06": ec2("MySQL · PHP"),
 "AWS.07": ec2("Docker · swap"), "AWS.08": ec2("WordPress · NGINX"),
 "AWS.09": ec2("Docker", [(NPN, [N("ct", "Nginx Proxy Manager", "80 · 443 · 81"), N("ct", "WordPress")])], "pdf"),
 "AWS.10": ec2("Docker", [(NPN, [N("ct", "Nginx Proxy Manager", "80 · 443 · 81"), N("ct", "WordPress"), N("ct", "Moodle")])], "pdf"),
 "EXTRA": T([USR, N("cloud", "Cloudflare", "WAF · Turnstile · Workers"), N("server", "EC2", "Security Groups")], src="own"),

 "IPS.01": pf("WAN · LAN"), "IPS.02": pf("DHCP · DMZ"), "IPS.03": pf(("NAT · reglas", "NAT · rules")),
 "IPS.04": pf("Squid · SSL Bump"), "IPS.05": pf("SquidGuard"), "IPS.06": pf("OpenVPN"),
 "IPS.07": pf("OpenVPN · RADIUS", "NPS · AD"), "IPS.08": pf("Suricata"), "IPS.09": pf("WireGuard", siem=True),

 "WZ.01": wz(src="simple"), "WZ.02": wz(N("desk", "Ubuntu Desktop", AG)),
 "WZ.03": wz(N("desk", "Ubuntu Desktop", "Suricata")), "WZ.04": wz(N("desk", "Ubuntu Desktop", "FIM · YARA")),
 "WZ.05": wz(N("win", "Windows 11", AG)), "WZ.06": wz(N("win", "Windows 11", "Suricata")),
 "WZ.07": wz(N("win", "Windows 11", "FIM · VirusTotal")), "WZ.08": wz(N("win", "Windows 11", AG), "Postfix · SMTP"),
 "WZ.09": wz(N("win", "Windows 11", AG), ("actualización", "update"), "simple"),
 "WZ.10": wz(N("desk", "Ubuntu Desktop", "firewall-drop"), "Active Response", "simple"),
 "WZ.11": wz(N("desk", "Ubuntu Desktop", ("cuarentena", "quarantine"))),
}
