# Chuẩn bị ảnh cho section 14 (Lời cảm ơn):
#  - Đôi hạc vàng: cắt sát hình → thanks-cranes.webp
#  - Chùm lựu (fruilt_decor_v2.png, nền đen đặc): tách nền đen (loang từ mép, dừng ở viền vàng của lá/quả),
#    xoay 90° ngược chiều kim đồng hồ để chùm quả nằm dưới, cành vươn lên → thanks-fruit.webp
# usage: python3 style-5/tools/thanks.py   (cần Pillow)
import os
from PIL import Image, ImageFilter, ImageChops

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")

cr = Image.open(os.path.join(ROOT, "assets", "decorations", "Đôi Hạc Vàng Trong Vũ Điệu Mây Bay.png")).convert("RGBA")
cr = cr.crop(cr.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
cr.thumbnail((1000, 1000), Image.LANCZOS); cr.save(os.path.join(OUT, "thanks-cranes.webp"), quality=86, method=6)
print("cranes", cr.size)

im = Image.open(os.path.join(ROOT, "assets", "flowers", "fruilt_decor_v2.png")).convert("RGB")
w, h = im.size; px = im.load()
bg = Image.new("L", (w, h), 0); bp = bg.load()
stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
while stack:
    x, y = stack.pop()
    if bp[x, y] or max(px[x, y]) > 34: continue
    bp[x, y] = 255
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < w and 0 <= ny < h and not bp[nx, ny]: stack.append((nx, ny))
# các hốc nền đen bị lá quả bao kín (không thông ra mép): vùng tối liền khối đủ lớn cũng là nền
seen = bg.copy(); sp = seen.load()
for y0 in range(h):
    for x0 in range(w):
        if sp[x0, y0] or max(px[x0, y0]) > 34: continue
        comp, st = [], [(x0, y0)]; sp[x0, y0] = 255
        while st:
            x, y = st.pop(); comp.append((x, y))
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and not sp[nx, ny] and max(px[nx, ny]) <= 34:
                    sp[nx, ny] = 255; st.append((nx, ny))
        if len(comp) > 150:
            for q in comp: bp[q] = 255
alpha = ImageChops.invert(bg).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
fr = im.convert("RGBA"); fr.putalpha(alpha)
fr = fr.rotate(90, resample=Image.BICUBIC, expand=True)        # ngược chiều kim đồng hồ: cạnh trái (chùm quả) xuống dưới
fr = fr.crop(fr.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
fr.thumbnail((720, 720), Image.LANCZOS); fr.save(os.path.join(OUT, "thanks-fruit.webp"), quality=86, method=6)
print("fruit", fr.size)
