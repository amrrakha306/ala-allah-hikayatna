"""Cat head mark geometry: one continuous symmetric silhouette as cubic Beziers.

Shared by the SVG and 3D render generators so both stay identical.
Coordinates live in a 1024 x 1024 design space.
"""
import numpy as np

# Right half, from the centre valley (top) to the bottom centre, as cubic Beziers.
# Each entry: (p0, c1, c2, p3) ; p0 of the first is the valley, p3 of the last is the chin.
RIGHT_HALF = [
    ((512.0, 330.0), (550.0, 330.0), (596.0, 258.0), (638.0, 200.0)),   # right ear inner edge
    ((638.0, 200.0), (663.0, 165.0), (712.0, 146.0), (752.0, 128.0)),   # right ear tip
    ((752.0, 128.0), (782.0, 180.0), (806.0, 244.0), (814.0, 332.0)),   # right ear outer edge
    ((814.0, 332.0), (822.0, 420.0), (890.0, 512.0), (900.0, 620.0)),   # cheek
    ((900.0, 620.0), (900.0, 772.0), (750.0, 882.0), (512.0, 882.0)),   # chin
]


def mirror(pt, cx=512.0):
    return (2 * cx - pt[0], pt[1])


def full_segments():
    """Closed outline as a list of (p0, c1, c2, p3): right half, then mirrored left half."""
    segs = list(RIGHT_HALF)
    for p0, c1, c2, p3 in reversed(RIGHT_HALF):
        segs.append((mirror(p3), mirror(c2), mirror(c1), mirror(p0)))
    return segs


def flatten(segs, steps=48):
    pts = []
    for p0, c1, c2, p3 in segs:
        p0, c1, c2, p3 = map(np.asarray, (p0, c1, c2, p3))
        t = np.linspace(0.0, 1.0, steps, endpoint=False)[:, None]
        b = ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * c1 + 3 * (1 - t) * (t ** 2) * c2 + (t ** 3) * p3
        pts.append(b)
    return np.concatenate(pts, axis=0)


def path_d(segs=None):
    """SVG path data (absolute cubic commands)."""
    segs = segs or full_segments()
    out = [f"M {segs[0][0][0]:.2f} {segs[0][0][1]:.2f}"]
    for _, c1, c2, p3 in segs:
        out.append(f"C {c1[0]:.2f} {c1[1]:.2f} {c2[0]:.2f} {c2[1]:.2f} {p3[0]:.2f} {p3[1]:.2f}")
    out.append("Z")
    return " ".join(out)


def bbox(pad=0.0):
    pts = flatten(full_segments())
    mn = pts.min(axis=0) - pad
    mx = pts.max(axis=0) + pad
    return float(mn[0]), float(mn[1]), float(mx[0]), float(mx[1])


if __name__ == "__main__":
    print("bbox", bbox())
