"""Revela el render de sala.py: niebla por distancia, resplandor, etalonaje y mapa de profundidad para el paralaje.

Uso: python tools/blender/sala_revelado.py entrada.exr salida(.webp) ancho_final
Guarda salida.webp (imagen) y salida-z.webp (profundidad, pequeña: el relieve va con la imagen a baja resolución).
"""
import sys
import numpy as np, OpenEXR
from PIL import Image, ImageFilter
src, dst, width = sys.argv[1], sys.argv[2].removesuffix(".webp"), int(sys.argv[3])
ch = {k: c.pixels for p in OpenEXR.File(src).parts for k, c in p.channels.items()}
rgb = np.nan_to_num(np.asarray(ch["ViewLayer.Combined"], np.float32)[..., :3]); z = np.asarray(ch["ViewLayer.Depth.Z"], np.float32)
z = np.clip(z, .5, 90)


def blur(a, r):
    """Desenfoque gaussiano por FFT, con los bordes prolongados para que no se oscurezcan."""
    m = int(r * 3) + 1; p = np.pad(a, ((m, m), (m, m), (0, 0)), "edge")
    fy, fx = np.fft.fftfreq(p.shape[0])[:, None], np.fft.rfftfreq(p.shape[1])[None]
    g = np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2))[..., None]
    return np.fft.irfft2(np.fft.rfft2(p, axes=(0, 1)) * g, s=p.shape[:2], axes=(0, 1))[m:-m, m:-m].astype(np.float32)


H, W = z.shape
fog = 1 - np.exp(-np.maximum(z - 5, 0) * .03)
rgb = rgb * (1 - fog[..., None] * .82) + np.array([.030, .040, .062], np.float32) * fog[..., None]
bloom = blur(np.clip(rgb - .55, 0, 4), W * .006) * .5 + blur(np.clip(rgb - .55, 0, 4), W * .03) * .5
rgb = rgb + bloom * .4
x = rgb * .62
x = np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)            # curva fílmica
v = np.linspace(-1, 1, H)[:, None] ** 2 * .22 + np.linspace(-1, 1, W)[None] ** 2 * .3
x *= (1 - v)[..., None]
srgb = np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)
rng = np.random.default_rng(1); srgb = srgb + (rng.random(srgb.shape) - .5) / 200            # tramado contra bandas
im = Image.fromarray((np.clip(srgb, 0, 1) * 255 + .5).astype(np.uint8)); h = round(H * width / W)
im = im.resize((width, h), Image.LANCZOS)
im.save(dst + ".webp", quality=88, method=6)
near = np.clip(5.2 / z, 0, 1)
zi = Image.fromarray((near * 255).astype(np.uint8)).resize((width // 8, h // 8), Image.BOX).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.4))
zi.save(dst + "-z.webp", quality=88, method=6)
import os
print(dst, im.size, os.path.getsize(dst + ".webp") // 1024, "KB ·", os.path.getsize(dst + "-z.webp") // 1024, "KB · luz media", round(float(srgb.mean()), 3))
