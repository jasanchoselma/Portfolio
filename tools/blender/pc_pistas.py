"""Textura de la placa base (#pc): R = pistas y pads, G = serigrafía, B = distancia a lo largo de la pista (para que los datos corran por ella)."""
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, K = 2.44, 3.05, 840                       # decímetros y píxeles por decímetro; se dibuja al doble y se reduce
S2 = K * 2; R = random.Random(11)
px = lambda x, y: (x * S2, -y * S2)
cob = Image.new("L", (round(W * S2), round(H * S2))); ser = Image.new("L", cob.size); dis = Image.new("L", cob.size, 128)
C, G, D = ImageDraw.Draw(cob), ImageDraw.Draw(ser), ImageDraw.Draw(dis)


def pista(P, w=.0032, v=205, via=True, ini=0, fin=1):
    """línea quebrada en ángulos de 45 grados; en B se guarda cuánto se ha recorrido"""
    Q = [px(*p) for p in P]; L = [0]
    for a, b in zip(Q, Q[1:]): L.append(L[-1] + math.dist(a, b))
    C.line(Q, fill=v, width=max(2, round(w * S2)), joint="curve"); paso = 26
    for (a, b, l0, l1) in zip(Q, Q[1:], L, L[1:]):
        n = max(1, int((l1 - l0) / paso))
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n; f = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            D.line([f(t0), f(t1)], fill=round(255 * (ini + (fin - ini) * (l0 + (l1 - l0) * (t0 + t1) / 2) / L[-1])), width=round(w * S2) + 9)
    if via:
        for q in (Q[0], Q[-1]): r = .0042 * S2; C.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=235); C.ellipse([q[0] - r * .45, q[1] - r * .45, q[0] + r * .45, q[1] + r * .45], fill=20)


def codo(a, b, c=.5):
    """de a hasta b en horizontal con un tramo en diagonal"""
    dy = b[1] - a[1]; dx = b[0] - a[0]; d = min(abs(dy), abs(dx)); x0 = a[0] + (dx - math.copysign(d, dx)) * c
    return [a, (x0, a[1]), (x0 + math.copysign(d, dx), b[1]), b]


def codov(a, b, c=.5): return [(y, x) for x, y in codo((a[1], a[0]), (b[1], b[0]), c)]


# procesador ↔ memoria: abanico en dos capas, con serpentinas para igualar longitudes, como en una placa real
N = 74
for i in range(N):
    t = i / (N - 1); a = (1.335 + (i % 3) * .008, -.505 - t * .60); b = (1.555, -.26 - t * 1.29); P = codo(a, (b[0], a[1] + (b[1] - a[1]) * .62), .2 + .25 * abs(t - .5)); P = P[:-1] + [(b[0], P[-1][1])]
    if i % 6 == 2 and .15 < t < .85: x, y = P[1]; P[1:1] = [q for k in range(3) for q in ((a[0] + .012 + k * .014, y), (a[0] + .012 + k * .014, y + .0045), (a[0] + .019 + k * .014, y + .0045), (a[0] + .019 + k * .014, y))] if P[1][0] - a[0] > .06 else []
    pista(P, .0030)
for k in range(4):                                                                                      # pads de las ranuras de memoria
    for i in range(96):
        for s in (-1, 1): x, y = px(1.60 + k * .096 + s * .037, -.27 - i * .0131); C.ellipse([x - 5, y - 5, x + 5, y + 5], fill=215)
# procesador ↔ gráfica (16 carriles, pares diferenciales) y ↔ SSD
for i in range(16):
    for s in (0, 1): x0, x1 = .80 + i * .026 + s * .0072, .56 + i * .0515 + s * .0072; pista([(x0, -1.12 - .01 * s)] + codov((x0, -1.14), (x1, -1.775), .12 + .012 * abs(i - 8))[1:], .0034, 215)
for i in range(5):
    for s in (0, 1): y = -1.395 - i * .034 - s * .0072; pista([(.76 - i * .012 - s * .007, -1.10), (.76 - i * .012 - s * .007, -1.24 - i * .010), (.60 - i * .012, y), (.545, y)], .0034, 215)
# procesador ↔ chipset, y del chipset a SATA, USB, ranuras y panel
for i in range(9):
    for s in (0, 1): o = i * .0165 + s * .0066; pista([(1.27 - o * .4, -1.14), (1.27 - o * .4, -1.20 - o), (1.47 - o * .4, -1.40 - o), (1.47 - o * .4, -1.70 - o * .2), (1.72 - o * .2, -1.95 - o * .4), (1.72 - o * .2, -2.10)], .0032, 190)
for i in range(16): pista(codo((2.28, -2.22 - i * .012), (2.34, -2.64 - i * .022), .1), .003, 180)
for i in range(20): pista(codov((1.66 + i * .020, -2.68), (1.52 + i * .034, -2.93), .3), .003, 180)
for i in range(14): pista(codo((1.60, -2.20 - i * .016), (1.40 - (i % 2) * .02, -2.31 - i * .006), .5), .003, 175)
# alimentación: planos anchos desde las bobinas, y zona de audio aislada por una franja sin cobre
for i in range(8): y = -.44 - i * .098; C.rounded_rectangle([*px(.815, y + .030), *px(.93, y - .030)], 10, fill=74)
for i in range(6): x = .90 + i * .098; C.rounded_rectangle([*px(x - .03, -.43), *px(x + .03, -.50)], 10, fill=74)
C.line([px(.44, -1.93), px(.44, -2.52), px(.52, -2.60), px(.52, -3.0)], fill=0, width=20); C.line([px(.45, -1.93), px(.45, -2.52), px(.53, -2.60), px(.53, -3.0)], fill=160, width=5)
for i in range(16): pista([(.09 + i * .019, -2.70 - (i % 3) * .01), (.09 + i * .019, -2.86), (.12 + i * .019 + .05, -2.93)], .003, 170)
for i in range(22): pista(codo((.38, -1.92 - i * .0085), (.10 + (i % 4) * .02, -1.98 - i * .013), .5), .0028, 165)
for i in range(18): pista(codov((1.52 + i * .012, -.14), (1.40 + i * .017, -.24 - (i % 3) * .01), .5), .0028, 160)
for i in range(26): pista(codo((2.02 + (i % 4) * .015, -1.18 - i * .012), (2.26, -1.38 - i * .017), .4), .0028, 170)
for i in range(12): pista(codo((2.02, -.30 - i * .02), (2.24, -.55 - i * .021), .5), .0028, 160)
for cx, cy, w, h, n in ((1.02, -.8, .5, .5, 260), (1.0, -1.62, .55, .16, 170), (.3, -2.2, .2, .4, 120), (1.7, -1.75, .5, .08, 120), (2.2, -1.9, .18, .5, 130), (1.2, -2.7, .6, .2, 170), (.6, -2.6, .3, .3, 90), (2.2, -.7, .15, .5, 90), (.95, -2.3, .4, .2, 100)):
    for _ in range(n): x, y = px(cx + R.uniform(-w, w), cy + R.uniform(-h, h)); r = R.choice((4, 4, 5, 7)); C.ellipse([x - r, y - r, x + r, y + r], fill=150); C.ellipse([x - r * .4, y - r * .4, x + r * .4, y + r * .4], fill=10)
for sx in (-1.155, .42):
    for sy in (1.45, -.13, -1.42): x, y = px(sx + 1.22, sy - 1.525); C.ellipse([x - 62, y - 62, x + 62, y + 62], fill=230)
# serigrafía
F = lambda s, b=True: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'Mono-Bold' if b else 'Mono'}.ttf", round(s * S2))


def txt(x, y, t, s=.026, rot=0, v=215, b=True):
    f = F(s, b); q = f.getbbox(t); im = Image.new("L", (q[2] + 8, q[3] + 8)); ImageDraw.Draw(im).text((4, 2), t, 255, font=f); im = im.rotate(rot, expand=True); X, Y = px(x, y); ser.paste(v, (round(X), round(Y)), im)


for k, n in enumerate(("A1", "A2", "B1", "B2")): txt(1.583 + k * .096, -1.655, n, .021)
txt(.50, -1.905, "PCIEX16 · CPU x16", .022); txt(.50, -2.505, "PCIEX16_2", .02); txt(.55, -1.60, "M.2_1 · 2280", .02); txt(.55, -2.285, "M.2_2 · 2280", .02); txt(1.56, -.185, "CPU_FAN", .017); txt(1.73, -.185, "AIO_PUMP", .017); txt(2.25, -1.43, "ATX_24P", .018, 90)
txt(.33, -.135, "EPS_1", .017); txt(.58, -.135, "EPS_2", .017); txt(.11, -2.93, "AUDIO", .018); txt(.72, -2.92, "F_USB", .017); txt(1.5, -2.92, "RGB", .017); txt(1.86, -2.92, "F_PANEL", .017); txt(2.17, -2.92, "SATA", .017); txt(1.33, -2.49, "BAT", .018); txt(.52, -2.68, "JASANCHO LAB", .05); txt(.52, -2.745, "ATX · REV 1.0 · DDR5", .021, b=False)
G.rounded_rectangle([*px(.70, -.48), *px(1.34, -1.12)], 24, outline=150, width=4); G.rectangle([*px(1.545, -.12), *px(1.955, -1.70)], outline=90, width=3)
for x, y, w, h in ((.40, -1.82, .15, .15), (.34, -2.10, .13, .13), (1.72, -1.72, .14, .14), (2.20, -1.52, .12, .16), (.62, -2.70 + .22, .1, .06)): G.rectangle([*px(x - w / 2, y + h / 2), *px(x + w / 2, y - h / 2)], outline=170, width=4)
for i in range(7): G.line([px(.98 + i * .03, -2.60 - .0), px(1.18 + i * .03, -2.80)], fill=46, width=16)
for _ in range(120): x, y = R.choice([(.42, -1.95), (2.24, -1.15), (1.2, -2.72), (1.7, -1.75), (.40, -2.8), (1.45, -1.3)]); txt(x + R.uniform(-.16, .16), y + R.uniform(-.14, .14), R.choice("RCQLU") + str(R.randint(10, 499)), .0115, R.choice((0, 0, 90)), 130)

m = (round(W * K), round(H * K)); dis = dis.filter(ImageFilter.MaxFilter(3)); im = Image.merge("RGB", [q.resize(m, Image.LANCZOS) for q in (cob, ser, dis)]); im.save(sys.argv[1], quality=int(sys.argv[2]) if len(sys.argv) > 2 else 62, method=6); print(im.size)
