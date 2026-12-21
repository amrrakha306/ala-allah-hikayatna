"""Build every brand deliverable into brand/.

Outputs:
  mark-2048.png            version 1: the 3D mark alone, transparent, 2048 square
  lockup-2048.png          version 2: mark + Arabic wordmark (outlined), transparent
  app-icon-2048.png        version 3: 1:1 app icon, mark at 60% of the canvas
  lockup.svg               version 2 as SVG: embedded mark + real outline <path> wordmark
  wordmark-outlines.svg    the Arabic wordmark alone, pure vector outlines
  mark-flat.svg            flat vector master of the silhouette (orange gradient)

Usage: python3 brand/build_all.py [--no-render]   (--no-render reuses brand/mark-2048.png)
"""
import base64
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import build_wordmark as bw  # noqa: E402
import mark_geometry as geo  # noqa: E402
import render_brand as rb  # noqa: E402

N = 2048
TEXT = "على الله حكايتنا"
FONT = ROOT / "fonts" / "Cairo-VF.ttf"
FONT_VARIATIONS = {"wght": 900.0, "slnt": 0.0}
WORDMARK_COLOR = "#2A211B"
WORDMARK_WIDTH_RATIO = 0.86  # of the mark width, right-aligned to the mark's right edge

SVG2PNG = Path("/tmp/brandtools/svg2png.mjs")


def png_bytes_of_layers(rgb, alpha):
    arr = rb.np.dstack([rb.np.clip(rgb, 0, 1), rb.np.clip(alpha, 0, 1)[..., None]])
    img = Image.fromarray((arr * 255 + 0.5).astype("uint8"), "RGBA")
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def rasterize(svg_path, png_path, width=N):
    subprocess.run(
        ["node", str(SVG2PNG), str(svg_path), str(png_path), str(width), "transparent"],
        cwd=str(SVG2PNG.parent),
        check=True,
        capture_output=True,
    )


def flat_mark_svg():
    d = geo.path_d()
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="124 128 776 754" width="776" height="754">\n'
        "  <defs>\n"
        '    <linearGradient id="g" x1="0.1" y1="0" x2="0.9" y2="1">\n'
        '      <stop offset="0" stop-color="#F97316"/>\n'
        '      <stop offset="1" stop-color="#C2410C"/>\n'
        "    </linearGradient>\n"
        "  </defs>\n"
        f'  <path d="{d}" fill="url(#g)"/>\n'
        "</svg>\n"
    )


def main():
    no_render = "--no-render" in sys.argv

    # --- wordmark outlines (Cairo, weight 900) ---
    font, upem, glyphs = bw.shape(TEXT, FONT, FONT_VARIATIONS)
    cmds = bw.outlines(font, upem, glyphs)
    x0, y0, x1, y1 = bw.bbox_of(cmds)

    # --- version 1: mark alone ---
    mark_png = ROOT / "mark-2048.png"
    if not no_render:
        rgb, a = rb.render_mark(N=N, width_frac=rb.MARK_WIDTH_FRAC)
        rb.save_rgba(rgb, a, mark_png)
    (ROOT / "mark-flat.svg").write_text(flat_mark_svg())

    # --- version 2: lockup (mark + right-aligned outlined wordmark) ---
    bx0, by0, bx1, by1 = geo.bbox()
    mark_w = rb.MARK_WIDTH_FRAC * N
    mark_h = mark_w * (by1 - by0) / (bx1 - bx0)
    wm_w = WORDMARK_WIDTH_RATIO * mark_w
    wm_h = wm_w * (y1 - y0) / (x1 - x0)
    gap = 0.112 * mark_h
    total_h = mark_h + gap + wm_h
    top = (N - total_h) / 2
    cx = N / 2
    cy_mark = top + mark_h / 2
    wm_right = cx + mark_w / 2
    wm_x = wm_right - wm_w
    wm_y = top + mark_h + gap

    if no_render:
        layer = Image.open(mark_png).convert("RGBA")
        # re-centre the existing mark layer from its cy = 0.49 * N to the lockup position
        layer_png = png_bytes_of_layers(
            rb.np.asarray(layer, dtype=rb.np.float64)[..., :3] / 255.0,
            rb.np.asarray(layer, dtype=rb.np.float64)[..., 3] / 255.0,
        )
        shift_y = cy_mark - 0.49 * N
        mark_group = f'<image href="data:image/png;base64,{base64.b64encode(layer_png).decode()}" x="0" y="{shift_y:.2f}" width="{N}" height="{N}"/>'
    else:
        rgb, a = rb.render_mark(N=N, width_frac=rb.MARK_WIDTH_FRAC, cx=cx, cy=cy_mark)
        layer_png = png_bytes_of_layers(rgb, a)
        mark_group = f'<image href="data:image/png;base64,{base64.b64encode(layer_png).decode()}" x="0" y="0" width="{N}" height="{N}"/>'

    scale = wm_w / (x1 - x0)
    d = bw.to_path_d(cmds, dx=wm_x - x0 * scale, dy=wm_y - y0 * scale, scale=scale)
    lockup_svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="{N}" height="{N}">\n'
        "  <!-- Mark: rendered 3D solid (embedded raster layer). Wordmark: real vector outlines. -->\n"
        f"  {mark_group}\n"
        f'  <path id="wordmark" d="{d}" fill="{WORDMARK_COLOR}"/>\n'
        "</svg>\n"
    )
    (ROOT / "lockup.svg").write_text(lockup_svg)
    rasterize(ROOT / "lockup.svg", ROOT / "lockup-2048.png")

    # --- wordmark alone, vector outlines ---
    wm_svg, _, _, _ = bw.wordmark_svg(cmds, wm_w, fill=WORDMARK_COLOR)
    (ROOT / "wordmark-outlines.svg").write_text(wm_svg + "\n")

    # --- version 3: app icon ---
    if not no_render:
        rgb_i, a_i = rb.render_icon(N=N)
        rb.save_rgba(rgb_i, a_i, ROOT / "app-icon-2048.png")

    print(
        f"done. mark_w={mark_w:.1f} mark_h={mark_h:.1f} wm_w={wm_w:.1f} wm_h={wm_h:.1f} "
        f"wm_box=({wm_x:.1f},{wm_y:.1f})-({wm_x + wm_w:.1f},{wm_y + wm_h:.1f}) group_top={top:.1f}"
    )


if __name__ == "__main__":
    main()
