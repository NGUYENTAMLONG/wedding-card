# Ảnh cho section 2 (style-6): cắt sát vòng hoa (bỏ quầng trong suốt), thu nhỏ ảnh cưới.
# usage: python3 style-6/tools/images.py   (cần Pillow)
import os
from PIL import Image

HERE = os.path.dirname(__file__)
A = os.path.join(HERE, "..", "..", "assets")
OUT = os.path.join(HERE, "..", "assets", "images")

w = Image.open(os.path.join(A, "flowers", "style-6-flower-4.png")).convert("RGBA")
w = w.crop(w.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
w.thumbnail((1100, 1100), Image.LANCZOS)
w.save(os.path.join(OUT, "wreath.webp"), quality=86, method=6)
print("wreath", w.size)

p = Image.open(os.path.join(A, "wedding_images", "27d2a82d3798853262a883b77894485c.jpg")).convert("RGB")
p.thumbnail((820, 1100), Image.LANCZOS)
p.save(os.path.join(OUT, "couple.webp"), quality=82, method=6)
print("couple", p.size)
