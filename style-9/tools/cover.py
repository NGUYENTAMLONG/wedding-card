# Bìa style-9: Bìa_!.png + dập nổi hướng dương & mặt trời nhiệt đới ở 4 góc → tách lớp (dùng lại style-7/tools/cover.py) → nhuộm giấy xanh biển.
# Hai motif được vẽ thành "bản đồ độ cao" (sáng = cao) rồi chiếu đèn từ trên-trái. Dấu sáp trái tim: lấy lại seal.webp của style-6.
# usage: python3 style-9/tools/cover.py   (cần Pillow)
import os
from math import cos, sin, pi, sqrt
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
OUT = os.path.join(HERE, "..", "assets", "images")
BUILD = os.path.join(HERE, "build")
os.makedirs(BUILD, exist_ok=True)

N = 1200   # vẽ ở khung 1200 rồi thu nhỏ → nét mịn
C = N / 2


def pol(r, a): return (C + r * cos(a), C + r * sin(a))


def leaf(d, r0, r1, a, w, bend=0.0, hi=205, lo=120):
    """một cánh / lá: gốc ở bán kính r0, ngọn r1, góc a, nửa bề rộng w — viền thấp, hai má dốc lên, gân giữa lõm"""
    def side(k, s):
        pts = []
        for i in range(25):
            t = i / 24
            b = a + bend * t * t
            x, y = pol(r0 + (r1 - r0) * t, b)
            h = k * w * sin(pi * t ** 0.8)
            pts.append((x + s * h * -sin(b), y + s * h * cos(b)))
        return pts
    for k, v in ((1.14, 10), (1, lo), (0.72, (lo + hi) // 2), (0.42, hi)):
        d.polygon(side(k, 1) + side(k, -1)[::-1], fill=v)
    d.line(side(0, 1)[2:-5], fill=lo, width=9)


def sunflower():
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    for a in (0.62 * pi, 0.2 * pi, 1.12 * pi): leaf(d, 250, 590, a, 105, 0.12, 150, 80)      # ba chiếc lá
    for i in range(16): leaf(d, 150, 480, (i + .5) / 16 * 2 * pi, 66, 0.06, 165, 95)         # lớp cánh sau
    for i in range(16): leaf(d, 130, 420, i / 16 * 2 * pi, 62, 0.06, 225, 130)               # lớp cánh trước
    d.ellipse((C - 182, C - 182, C + 182, C + 182), fill=20)
    d.ellipse((C - 172, C - 172, C + 172, C + 172), fill=120)
    for i in range(150):                                                                     # hạt xếp xoắn ốc
        r, a = 13.4 * sqrt(i), i * 2.39996
        x, y = pol(r, a); s = 7 + r * .035
        d.ellipse((x - s, y - s, x + s, y + s), fill=235)
    return im


def sun():
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    for i in range(12):
        a = (i + .5) / 12 * 2 * pi
        leaf(d, 250, 520, a, 44, 0.16, 190, 110)                                             # tia lượn
    for i in range(12):
        a = i / 12 * 2 * pi
        d.polygon([pol(590, a), pol(270, a - .1), pol(270, a + .1)], fill=120)               # tia nhọn vát hai mặt
        d.polygon([pol(590, a), pol(270, a - .1), pol(270, a)], fill=215)
    for r, v in ((270, 20), (258, 150), (226, 20), (214, 190)): d.ellipse((C - r, C - r, C + r, C + r), fill=v)
    for k, y0 in enumerate((20, 85, 150)):                                                   # sóng biển trong lòng mặt trời
        half = sqrt(max(0, 200 ** 2 - y0 ** 2))
        pts = [(C - half + 2 * half * i / 60, C + y0 + 20 * sin(i / 60 * pi * (6 - k))) for i in range(61)]
        d.line(pts, fill=40, width=15, joint="curve")
    for s in (-1, 1):                                                                        # đôi cánh chim
        d.arc((C - 45 + s * 45 - 45, C - 120, C - 45 + s * 45 + 135, C - 30), 200, 340, fill=40, width=13)
    return im


def stamp(img, hmap, cx, cy, size, flip=False):
    h = hmap.resize((size, size), Image.LANCZOS)
    if flip: h = ImageOps.mirror(h)
    h = h.filter(ImageFilter.GaussianBlur(1.1))
    full = Image.new("L", img.size, 0); full.paste(h, (cx - size // 2, cy - size // 2))
    up, down = ImageChops.offset(full, -1, -1), ImageChops.offset(full, 1, 1)
    light = ImageChops.subtract(up, down).point(lambda v: min(62, int(v * .62))).filter(ImageFilter.GaussianBlur(.5))   # sườn đón đèn
    dark = ImageChops.subtract(down, up).point(lambda v: min(105, int(v * .95))).filter(ImageFilter.GaussianBlur(.5))   # sườn khuất
    lit = ImageChops.add(img, Image.merge("RGB", [light] * 3))
    return ImageChops.multiply(lit, ImageOps.invert(Image.merge("RGB", [dark] * 3)))


paper = Image.open(os.path.join(ROOT, "assets", "decorations", "Bìa_!.png")).convert("RGB")
F, S = sunflower(), sun()
# tâm nằm trong x 300–740: điện thoại xén ~15% mỗi bên mà motif vẫn nguyên vẹn
paper = stamp(paper, F, 305, 238, 340)
paper = stamp(paper, S, 752, 236, 296, True)
paper = stamp(paper, S, 292, 1316, 296)
paper = stamp(paper, F, 728, 1314, 340, True)
paper.save(os.path.join(BUILD, "cover-src.png"))


# ---------- Nhuộm xanh biển: độ sáng kênh đỏ của giấy → dải xanh đậm→nhạt (giữ nguyên vân & bóng) ----------
def blue(img):
    return ImageOps.colorize(img.convert("RGB").getchannel("R"), (2, 12, 28), (120, 180, 214), (15, 66, 108), blackpoint=10, whitepoint=255, midpoint=168)


# ---------- Tách lớp ----------
code = open(os.path.join(ROOT, "style-7", "tools", "cover.py")).read()
code = code.replace('o = img.convert("RGBA")', 'o = blue(img).convert("RGBA")')
exec(code, {"__file__": os.path.join(HERE, "cover.py"), "blue": blue})
seal = Image.open(os.path.join(ROOT, "style-6", "assets", "images", "seal.webp")).convert("RGBA")
a = seal.getchannel("A")   # bỏ mẩu vụn sát mép dưới: chỉ giữ khối liền với tâm
m = a.point(lambda v: 255 if v > 60 else 0).filter(ImageFilter.MinFilter(15)); ImageDraw.floodfill(m, (seal.width // 2, seal.height // 2), 128)
seal.putalpha(ImageChops.multiply(a, m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(.6))))
seal.save(os.path.join(OUT, "seal.webp"), quality=92, method=6)
