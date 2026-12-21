"""Render the 3D studio-style cat mark and the app icon.

The mark is rendered as a matte, beveled solid: a height field built from the
silhouette distance field, lit with a key light, a soft warm rim light and a
real cast shadow, on a transparent canvas.

Usage: python3 brand/render_brand.py [size] [outdir]   (default 2048 brand/)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, shift as nd_shift

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mark_geometry as geo  # noqa: E402

ROOT = Path(__file__).resolve().parent
ORANGE_TOP = "#F97316"
ORANGE_BOTTOM = "#C2410C"

MARK_WIDTH_FRAC = 0.60


def hex2lin(h):
    h = h.lstrip("#")
    c = np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin2srgb(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def unit(v):
    v = np.asarray(v, dtype=np.float64)
    return v / np.linalg.norm(v)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def polygon_pixels(N, width_frac, cx, cy):
    bx0, by0, bx1, by1 = geo.bbox()
    s = (width_frac * N) / (bx1 - bx0)
    pts = geo.flatten(geo.full_segments(), steps=64)
    px = (pts[:, 0] - (bx0 + bx1) / 2) * s + cx
    py = (pts[:, 1] - (by0 + by1) / 2) * s + cy
    return [(float(x), float(y)) for x, y in zip(px, py)]


def coverage_mask(N, width_frac, cx, cy, ss=4):
    pts = polygon_pixels(N * ss, width_frac, cx * ss, cy * ss)
    big = Image.new("L", (N * ss, N * ss), 0)
    ImageDraw.Draw(big).polygon(pts, fill=255)
    cov = np.asarray(big.resize((N, N), Image.BOX), dtype=np.float32) / 255.0
    return cov


def surface_normals(N, ss, width_frac, cx, cy):
    """Height field normals computed at N*ss, returned at N resolution."""
    M = N * ss
    pts = polygon_pixels(M, width_frac, cx * ss, cy * ss)
    big = Image.new("L", (M, M), 0)
    ImageDraw.Draw(big).polygon(pts, fill=255)
    mask = np.asarray(big, dtype=bool)

    sd = distance_transform_edt(mask).astype(np.float32) - distance_transform_edt(~mask).astype(np.float32)
    d = np.clip(sd - 0.5, 0.0, np.float32(1e9))
    del sd

    W = width_frac * M
    R = 0.038 * W  # bevel radius
    crown_amp = 0.015 * W

    bevel = np.sqrt(np.clip(R * R - (R - np.clip(d, 0, R)) ** 2, 0.0, None)).astype(np.float32)
    del d
    bevel = gaussian_filter(bevel, sigma=1.5 * ss)
    # gentle pillow dome from a blurred mask: smooth, no medial-axis ridge
    dome = gaussian_filter(mask.astype(np.float32), sigma=0.085 * W)
    dome = smoothstep(0.5, 0.86, dome)
    h = bevel + np.float32(crown_amp) * dome
    del bevel, dome

    gy, gx = np.gradient(h)
    del h
    nx = -gx
    ny = -gy
    nz = np.ones_like(nx)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= ln
    ny /= ln
    nz /= ln

    if ss > 1:
        nx = nx.reshape(N, ss, N, ss).mean(axis=(1, 3))
        ny = ny.reshape(N, ss, N, ss).mean(axis=(1, 3))
        nz = nz.reshape(N, ss, N, ss).mean(axis=(1, 3))
        ln = np.sqrt(nx * nx + ny * ny + nz * nz)
        nx /= ln
        ny /= ln
        nz /= ln
    return nx.astype(np.float64), ny.astype(np.float64), nz.astype(np.float64)


def render_mark(N=2048, width_frac=MARK_WIDTH_FRAC, cx=None, cy=None, shadow=True, ss=2):
    """Mark layer as (straight rgb, alpha) float arrays in 0..1."""
    cx = N * 0.5 if cx is None else cx
    cy = N * 0.49 if cy is None else cy
    cov = coverage_mask(N, width_frac, cx, cy)
    mask = cov >= 0.5
    sd = distance_transform_edt(mask).astype(np.float64) - distance_transform_edt(~mask).astype(np.float64)
    alpha = np.clip(0.5 + sd, 0.0, 1.0)
    d = np.clip(sd - 0.5, 0.0, None)  # depth inside from the edge, px

    nx, ny, nz = surface_normals(N, ss, width_frac, cx, cy)

    W = width_frac * N
    R = 0.038 * W
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float64)

    # Base colour: deep orange gradient #F97316 -> #C2410C across the form.
    top = hex2lin(ORANGE_TOP)
    bot = hex2lin(ORANGE_BOTTOM)
    gdir = unit((0.42, 0.90))
    t = ((xx - cx) * gdir[0] + (yy - cy) * gdir[1]) / (0.95 * W) + 0.5
    t = np.clip(t, 0.0, 1.0)
    t = (t * t * (3 - 2 * t)) * 0.35 + t * 0.65
    t = t[..., None]
    base = top * (1 - t) + bot * t

    # Key light (upper-left, in front) + soft fill from lower right.
    L1 = unit((-0.42, -0.62, 0.66))
    ndl1 = nx * L1[0] + ny * L1[1] + nz * L1[2]
    wrap = np.clip((ndl1 + 0.38) / 1.38, 0.0, 1.0)
    L2 = unit((0.55, 0.30, 0.78))
    fill = np.clip(nx * L2[0] + ny * L2[1] + nz * L2[2], 0.0, 1.0)
    shade = 0.34 + 0.72 * wrap + 0.12 * fill

    # Ambient occlusion at the bevel foot and lower edges.
    ao = 0.84 + 0.16 * smoothstep(0.0, R * 1.15, d)
    ao *= 0.93 + 0.07 * smoothstep(0.0, 0.24 * W, d - (yy - cy) * 0.30)
    col = base * (shade * ao)[..., None]

    fres = np.clip(1.0 - nz, 0.0, 1.0)

    # Low, wide specular: matte satin, not plastic.
    Hv = unit(L1 + np.array([0.0, 0.0, 1.0]))
    spec = np.clip(nx * Hv[0] + ny * Hv[1] + nz * Hv[2], 0.0, 1.0) ** 24 * 0.045
    col += spec[..., None] * np.array([1.0, 0.86, 0.70])

    # Bevel light: the rounded shoulder facing the key light catches a warm glow.
    hi = (fres**1.5) * np.clip(ndl1, 0.0, 1.0) ** 1.1 * 1.0
    col += hi[..., None] * np.array([1.0, 0.78, 0.52])

    # Studio rim lights: warm main rim from the top-right rear, faint counter rim left.
    rim_col = np.array([1.0, 0.83, 0.62])
    Lr = unit((0.62, -0.70, 0.10))
    rim1 = np.clip(nx * Lr[0] + ny * Lr[1] + nz * Lr[2], 0.0, 1.0) ** 1.2 * (fres**1.55)
    Lr2 = unit((-0.80, -0.20, 0.12))
    rim2 = np.clip(nx * Lr2[0] + ny * Lr2[1] + nz * Lr2[2], 0.0, 1.0) ** 1.2 * (fres**1.8)
    rim = 1.40 * rim1 + 0.35 * rim2
    col += rim[..., None] * rim_col

    rgb = lin2srgb(col)

    if not shadow:
        return rgb, alpha

    # Cast shadow: soft, warm-dark, dropped to the lower right by the key light.
    ox, oy = 0.019 * N, 0.034 * N
    sh = nd_shift(mask.astype(np.float64), (oy, ox), order=1, mode="constant", cval=0.0)
    big = gaussian_filter(sh, sigma=0.021 * N)
    near = gaussian_filter(sh, sigma=0.0038 * N)
    sh_a = np.clip(big * 0.44 + near * 0.15, 0.0, 1.0)

    sh_rgb = lin2srgb(hex2lin("#1E0E06"))
    a_o = alpha
    a_s = sh_a * (1 - a_o)
    out_a = a_o + a_s
    safe = np.where(out_a > 1e-6, out_a, 1.0)
    rgb_out = (rgb * a_o[..., None] + sh_rgb[None, None, :] * a_s[..., None]) / safe[..., None]
    return rgb_out, out_a


def save_rgba(rgb, alpha, path):
    arr = np.dstack([np.clip(rgb, 0, 1), np.clip(alpha, 0, 1)[..., None]])
    Image.fromarray((arr * 255 + 0.5).astype(np.uint8), "RGBA").save(path, optimize=True)


def rounded_rect_sd(N, radius_frac=0.225):
    r = radius_frac * N
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float64) + 0.5
    qx = np.abs(xx - N / 2) - (N / 2 - r)
    qy = np.abs(yy - N / 2) - (N / 2 - r)
    outside = np.sqrt(np.clip(qx, 0, None) ** 2 + np.clip(qy, 0, None) ** 2)
    inside = np.clip(np.maximum(qx, qy), None, 0)
    return outside + inside - r  # negative inside


def render_icon(N=2048):
    """App icon: warm cream rounded square, mark centred at 60% of the canvas."""
    rgb, a = render_mark(N=N, width_frac=MARK_WIDTH_FRAC, cy=N * 0.485, shadow=True)
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float64)
    u, v = xx / N, yy / N
    c_top = hex2lin("#FFF9F1")
    c_bot = hex2lin("#F0E2CC")
    tt = np.clip(v * 1.12 - 0.06, 0, 1)[..., None]
    bg = c_top * (1 - tt) + c_bot * tt
    # soft studio pool of light behind the mark
    r2 = ((u - 0.44) / 0.62) ** 2 + ((v - 0.36) / 0.60) ** 2
    pool = np.exp(-r2 * 1.9) * 0.085
    bg = bg + pool[..., None] * np.array([1.0, 0.94, 0.84])
    # gentle edge shade (inset vignette) for a solid tile feel
    edge = np.clip((rounded_rect_sd(N) + 0.045 * N) / (0.045 * N), 0, 1)
    bg *= (0.90 + 0.10 * smoothstep(0.0, 1.0, edge))[..., None]
    bg = lin2srgb(bg)

    comp_rgb = rgb * a[..., None] + bg * (1 - a[..., None])
    tile_a = np.clip(0.5 - rounded_rect_sd(N), 0, 1)
    return comp_rgb, tile_a


if __name__ == "__main__":
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
    outdir = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT
    rgb, a = render_mark(N=N)
    save_rgba(rgb, a, outdir / "mark.png")
    rgb_i, a_i = render_icon(N=N)
    save_rgba(rgb_i, a_i, outdir / "app-icon.png")
    print("rendered", N, "->", outdir)
