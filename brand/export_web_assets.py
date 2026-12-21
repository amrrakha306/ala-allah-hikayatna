#!/usr/bin/env python3
"""تصدير ملفات الشعار للاستخدام في الموقع (public/).

يدخل: brand/mark-2048.png، brand/app-icon-2048.png، brand/lockup-2048.png
يخرج:
  public/brand/mark.png      — العلامة فقط (مقصوصة على الحواف)، 512×512
  public/icons/*.png          — الأيقونات (favicon, apple-touch, PWA عادية و maskable)
  public/og-image.jpg         — صورة المشاركة 1200×630
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"
PUBLIC = ROOT / "public"
ICONS = PUBLIC / "icons"
WEB = PUBLIC / "brand"

CREAM_TOP = (255, 249, 241)
CREAM_BOTTOM = (240, 226, 204)


def cream_gradient(size: int) -> Image.Image:
    """خلفية كريمية بتدرّج رأسي."""
    img = Image.new("RGB", (1, size))
    px = img.load()
    for y in range(size):
        t = y / max(1, size - 1)
        px[0, y] = tuple(round(a + (b - a) * t) for a, b in zip(CREAM_TOP, CREAM_BOTTOM))
    return img.resize((size, size)).convert("RGBA")


def load(name: str) -> Image.Image:
    return Image.open(BRAND / name).convert("RGBA")


def save_resized(img: Image.Image, size: tuple[int, int], path: Path, *, opaque: bool = False) -> None:
    out = img.resize(size, Image.LANCZOS)
    if opaque:
        bg = Image.new("RGB", size, CREAM_BOTTOM)
        bg.paste(out, (0, 0), out)
        out = bg
    path.parent.mkdir(parents=True, exist_ok=True)
    out.save(path, optimize=True)


def build_ui_mark() -> None:
    """العلامة وحدها، مقصوصة على حدود الظل مع هامش صغير، في مربع 512."""
    mark = load("mark-2048.png")
    bbox = mark.getchannel("A").getbbox()
    crop = mark.crop(bbox)
    side = max(crop.size)
    pad = round(side * 0.05)
    canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
    canvas.alpha_composite(crop, ((canvas.width - crop.width) // 2, (canvas.height - crop.height) // 2))
    canvas.resize((512, 512), Image.LANCZOS).save(WEB / "mark.png", optimize=True)


def build_icon() -> None:
    icon = load("app-icon-2048.png")
    save_resized(icon, (32, 32), ICONS / "favicon-32.png")
    save_resized(icon, (96, 96), ICONS / "favicon-96.png")
    save_resized(icon, (180, 180), ICONS / "apple-touch-icon.png")
    save_resized(icon, (192, 192), ICONS / "icon-192.png")
    save_resized(icon, (512, 512), ICONS / "icon-512.png")
    save_resized(icon, (512, 512), ICONS / "icon-512.png")

    # maskable: خلفية كريمية كاملة (بدون حواف مدوّرة) والعلامة في المنتصف
    maskable = cream_gradient(2048)
    maskable.alpha_composite(load("mark-2048.png"))
    save_resized(maskable, (192, 192), ICONS / "icon-maskable-192.png", opaque=True)
    save_resized(maskable, (512, 512), ICONS / "icon-maskable-512.png", opaque=True)


def build_og() -> None:
    W, H = 1200, 630
    bg = Image.new("RGB", (1, H))
    px = bg.load()
    for y in range(H):
        t = y / (H - 1)
        px[0, y] = tuple(round(a + (b - a) * t) for a, b in zip(CREAM_TOP, CREAM_BOTTOM))
    canvas = bg.resize((W, H))
    # هالة دافئة خفيفة ورا الشعار (جهة اليمين لأن الاتجاه RTL)
    glow = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(glow)
    d.ellipse((W - 620, -120, W + 180, H + 160), fill=26)
    glow = glow.filter(__import__("PIL.ImageFilter", fromlist=["GaussianBlur"]).GaussianBlur(120))
    glow_layer = Image.new("RGB", (W, H), (249, 115, 22))
    canvas = Image.composite(glow_layer, canvas, glow.point(lambda v: v // 4))

    lockup = load("lockup-2048.png")
    bbox = lockup.getchannel("A").getbbox()
    lockup = lockup.crop(bbox)
    target_h = 470
    target_w = round(lockup.width * target_h / lockup.height)
    lockup = lockup.resize((target_w, target_h), Image.LANCZOS)
    x = W - 90 - target_w
    y = (H - target_h) // 2
    canvas.paste(lockup, (x, y), lockup)

    canvas.save(PUBLIC / "og-image.jpg", quality=88, optimize=True)


def main() -> None:
    WEB.mkdir(parents=True, exist_ok=True)
    ICONS.mkdir(parents=True, exist_ok=True)
    build_ui_mark()
    build_icon()
    build_og()
    print("web assets exported")


if __name__ == "__main__":
    main()
