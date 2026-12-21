"""Shape the Arabic wordmark and turn it into real vector outlines (SVG path).

Uses HarfBuzz for Arabic shaping and glyph outlines, so the letters join
correctly. The output is a pure outline path: no font, no <text> element.

Usage: python3 brand/build_wordmark.py <font.ttf> <variation:wght=900|-> <text> <out.svg> [target_width]
Writes a tight-viewBox SVG, prints its aspect ratio.
"""
import sys
from pathlib import Path

import uharfbuzz as hb


class PathPen:
    """Collect cubic-only SVG path commands; converts quadratic curves."""

    def __init__(self):
        self.cmds = []
        self.cur = (0.0, 0.0)
        self.start = (0.0, 0.0)
        self._quad_ctrl = None

    def moveTo(self, p):
        self.cur = self.start = (p[0], p[1])
        self._quad_ctrl = None
        self.cmds.append(("M", (p[0], p[1])))

    def lineTo(self, p):
        self._flush_quad(p)
        self.cur = (p[0], p[1])
        self.cmds.append(("L", self.cur))

    def curveTo(self, c1, c2, p):
        self._quad_ctrl = None
        self.cmds.append(("C", (c1[0], c1[1], c2[0], c2[1], p[0], p[1])))
        self.cur = (p[0], p[1])

    def qCurveTo(self, ctrl, p=None):
        # TrueType quadratic: convert to cubic on the next point
        self._quad_ctrl = (ctrl[0], ctrl[1])
        self._quad_end = p

    def _flush_quad(self, p):
        if self._quad_ctrl is None:
            return
        c = self._quad_ctrl
        p0 = self.cur
        c1 = (p0[0] + 2 / 3 * (c[0] - p0[0]), p0[1] + 2 / 3 * (c[1] - p0[1]))
        c2 = (p[0] + 2 / 3 * (c[0] - p[0]), p[1] + 2 / 3 * (c[1] - p[1]))
        self.cmds.append(("C", (c1[0], c1[1], c2[0], c2[1], p[0], p[1])))
        self._quad_ctrl = None

    def closePath(self):
        self.cmds.append(("Z", ()))
        self.cur = self.start


def shape(text, font_path, variations):
    blob = hb.Blob.from_file_path(str(font_path))
    face = hb.Face(blob)
    font = hb.Font(face)
    if variations:
        font.set_variations(variations)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.direction = "rtl"
    buf.script = "arab"
    buf.language = "ar"
    hb.shape(font, buf, {"kern": True, "liga": True, "calt": True, "rlig": True})
    upem = face.upem
    glyphs = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        glyphs.append((info.codepoint, pos.x_advance, pos.y_advance, pos.x_offset, pos.y_offset))
    return font, upem, glyphs


def outlines(font, upem, glyphs, size=1000.0):
    s = size / upem
    cmds = []
    pen_x = 0.0
    for gid, xa, ya, xo, yo in glyphs:
        pen = PathPen()
        font.draw_glyph_with_pen(gid, pen)
        for kind, vals in pen.cmds:
            if kind == "Z":
                cmds.append(("Z", ()))
                continue
            pts = []
            for i in range(0, len(vals), 2):
                gx, gy = vals[i] + pen_x + xo, vals[i + 1] + yo
                pts.append((gx * s, -gy * s))  # flip y for SVG
            cmds.append((kind, tuple(v for p in pts for v in p)))
        pen_x += xa
    return cmds


def bbox_of(cmds):
    xs, ys = [], []
    for _, v in cmds:
        xs += list(v[0::2])
        ys += list(v[1::2])
    return min(xs), min(ys), max(xs), max(ys)


def to_path_d(cmds, dx=0.0, dy=0.0, scale=1.0):
    out = []
    for kind, v in cmds:
        if kind == "Z":
            out.append("Z")
            continue
        coords = " ".join(
            f"{(v[i] * scale + dx):.2f} {(v[i + 1] * scale + dy):.2f}" for i in range(0, len(v), 2)
        )
        out.append(f"{kind} {coords}")
    return " ".join(out)


def wordmark_svg(cmds, width, fill="#2A211B", pad=0.0):
    x0, y0, x1, y1 = bbox_of(cmds)
    s = (width - 2 * pad) / (x1 - x0)
    w = width
    h = (y1 - y0) * s + 2 * pad
    d = to_path_d(cmds, dx=pad - x0 * s, dy=pad - y0 * s, scale=s)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" width="{w:.2f}" height="{h:.2f}">'
        f'<path d="{d}" fill="{fill}"/></svg>'
    )
    return svg, s, (x1 - x0), (y1 - y0)


if __name__ == "__main__":
    font_path, var_arg, text, out_svg = sys.argv[1:5]
    width = float(sys.argv[5]) if len(sys.argv) > 5 else 1000.0
    variations = None
    if var_arg and var_arg != "-":
        variations = {}
        for kv in var_arg.split(","):
            k, v = kv.split("=")
            variations[k] = float(v)
    font, upem, glyphs = shape(text, font_path, variations)
    cmds = outlines(font, upem, glyphs)
    svg, s, ow, oh = wordmark_svg(cmds, width)
    Path(out_svg).write_text(svg)
    print(f"glyphs={len(glyphs)} bbox_w={ow:.1f} bbox_h={oh:.1f} aspect={ow / oh:.3f} -> {out_svg}")
