# Chuẩn bị ảnh cho section 13 (Sổ lưu bút):
#  - list_bg.png → gb-scroll.webp (cắt sát phần có hình)
#  - gb-mask.png: mặt nạ cho khung chữ chạy trong lòng giấy — trong suốt ở chỗ lá tre nằm đè lên giấy (nới rộng + làm mềm)
#    và mờ dần ở mép trên/dưới (sát trục cuộn) để chữ không bao giờ in đè lên tre
# usage: python3 style-5/tools/guestbook.py   (cần Pillow)
import os
from PIL import Image, ImageFilter, ImageChops, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")
im = Image.open(os.path.join(ROOT, "assets", "decorations", "list_bg.png")).convert("RGBA")
bx = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
im = im.crop(bx)
im.save(os.path.join(OUT, "gb-scroll.webp"), quality=86, method=6)
print("scroll", im.size, "bbox", bx)

# khung chữ = trong đường chỉ vàng (ảnh gốc: x 330–748, y 135–1070) → toạ độ sau khi cắt
VX0, VY0, VX1, VY1 = 330 - bx[0], 135 - bx[1], 748 - bx[0], 1070 - bx[1]
view = im.crop((VX0, VY0, VX1, VY1)); vw, vh = view.size; p = view.load()
leaf = Image.new("L", view.size, 0); lp = leaf.load()
for y in range(vh):
    for x in range(min(vw, 200)):                      # lá chỉ lấn vào phần bên trái khung
        r, g, b, a = p[x, y]
        if a > 60 and (g > r - 8 or r < 150): lp[x, y] = 255
leaf = leaf.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(9))
mask = ImageChops.invert(leaf)
fade = Image.new("L", view.size, 255); d = ImageDraw.Draw(fade); F = round(vh * 0.07)
for i in range(F):
    v = round(255 * (i / F) ** 1.4)
    d.line([(0, i), (vw, i)], fill=v); d.line([(0, vh - 1 - i), (vw, vh - 1 - i)], fill=v)
mask = ImageChops.multiply(mask, fade)
m = Image.new("RGBA", view.size, (0, 0, 0, 0)); m.putalpha(mask)
m.resize((vw // 2, vh // 2), Image.LANCZOS).save(os.path.join(OUT, "gb-mask.png"), optimize=True)
W, H = im.size
print(f"view %: left {VX0 / W * 100:.2f} top {VY0 / H * 100:.2f} width {vw / W * 100:.2f} height {vh / H * 100:.2f}")
