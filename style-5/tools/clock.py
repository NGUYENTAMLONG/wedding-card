# Chuẩn hoá ảnh đồng hồ cổ: kim nằm chéo tuỳ ý → dựng thẳng hướng lên số 12, tâm xoay (vòng chân kim) ở chính giữa ảnh;
# đo tâm & bán kính mặt số để CSS đặt kim đúng chỗ. In ra các tỉ lệ cần dán vào CSS (.clock__hand).
# usage: python3 style-5/tools/clock.py   (cần Pillow)
import math, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "assets", "decorations")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")

def opaque_points(im, step=3):
    a = im.getchannel("A"); w, h = im.size
    return [(x, y) for y in range(0, h, step) for x in range(0, w, step) if a.getpixel((x, y)) > 128]

def centroid(pts):
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))

def normalize_hand(name, out):
    im = Image.open(os.path.join(SRC, name)).convert("RGBA")
    pts = opaque_points(im)
    c = centroid(pts)
    A = max(pts, key=lambda p: (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2)        # một đầu kim
    B = max(pts, key=lambda p: (p[0] - A[0]) ** 2 + (p[1] - A[1]) ** 2)        # đầu còn lại
    L = math.dist(A, B)
    near = lambda E, r: [p for p in pts if math.dist(p, E) < r]
    hub, tip = (A, B) if len(near(A, L * 0.08)) > len(near(B, L * 0.08)) else (B, A)   # đầu có vòng tròn dày hơn = chân kim
    # mean-shift: dời dần về tâm vòng tròn chân kim
    piv = hub
    for _ in range(12):
        piv = centroid(near(piv, L * 0.06))
    ang = math.degrees(math.atan2(tip[1] - piv[1], tip[0] - piv[0]))           # hướng kim hiện tại
    length = math.dist(piv, tip)
    R = int(length + 12)
    canvas = Image.new("RGBA", (2 * R, 2 * R))
    canvas.paste(im, (round(R - piv[0]), round(R - piv[1])), im)            # tâm xoay về giữa khung đủ lớn (không cắt mất đầu kim)
    canvas = canvas.rotate(ang + 90, resample=Image.BICUBIC)                 # xoay quanh giữa khung để đầu kim chỉ lên (-90°)
    canvas = canvas.resize((600, 600), Image.LANCZOS)
    canvas.save(os.path.join(OUT, out), quality=90)
    return length

def dial(name, out):
    im = Image.open(os.path.join(SRC, name)).convert("RGBA")
    w, h = im.size
    # mặt số màu kem sáng ở vùng giữa → tâm = trọng tâm điểm kem, bán kính từ diện tích
    px = im.load()
    cream = [(x, y) for y in range(int(h * .2), int(h * .8), 2) for x in range(int(w * .2), int(w * .8), 2)
             if px[x, y][3] > 200 and px[x, y][0] > 215 and px[x, y][1] > 195 and px[x, y][2] > 150 and px[x, y][0] - px[x, y][2] < 70]
    cx, cy = centroid(cream)
    r = math.sqrt(len(cream) * 4 / math.pi)
    im.thumbnail((900, 900)); im.save(os.path.join(OUT, out), quality=88)
    return cx / w, cy / h, r / w

cx, cy, rr = dial("clock.png", "clock-face.webp")
print(f"mặt số: tâm ({cx:.4f}, {cy:.4f}) bán kính ≈ {rr:.4f} bề rộng ảnh")
for src, out in [("kim_gio.png", "hand-hour.webp"), ("kim_phut.png", "hand-min.webp"), ("kim_giay.png", "hand-sec.webp")]:
    L = normalize_hand(src, out)
    print(out, "độ dài kim gốc:", round(L))
