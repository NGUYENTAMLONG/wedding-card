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

# Section 3: ảnh cô dâu, chú rể (giữ nguyên khung dọc để khi phóng to vẫn thấy trọn ảnh; khung vuông dùng object-fit)
for src, name in (("743c90e84defaec7c8cbffe8b5652fb6.jpg", "bride.webp"), ("groom_2.jpg", "groom.webp")):
    p = Image.open(os.path.join(A, "wedding_images", src)).convert("RGB")
    p.thumbnail((800, 1200), Image.LANCZOS)
    p.save(os.path.join(OUT, name), quality=84, method=6)
    print(name, p.size)

# Section 4: dải hoa trái/phải (cắt sát phần có hoa) + chim ruồi GIF → WebP động nhỏ gọn, giữ trong suốt
for src, name in (("style-6-flower-6.png", "strip-left.webp"), ("style-6-flower-5.png", "strip-right.webp")):
    s = Image.open(os.path.join(A, "flowers", src)).convert("RGBA")
    s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    s.thumbnail((1000, 1100), Image.LANCZOS)
    s.save(os.path.join(OUT, name), quality=84, method=6)
    print(name, s.size)

g = Image.open(os.path.join(A, "flowers", "chim_ruoi_nen_trong_suot.gif"))
frames = []
for i in range(g.n_frames):
    g.seek(i); frames.append(g.convert("RGBA"))
box = frames[0].getbbox()
for f in frames[1:]:
    b = f.getbbox(); box = (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
frames = [f.crop(box) for f in frames]
w = 200; h = round(frames[0].height * w / frames[0].width)
frames = [f.resize((w, h), Image.LANCZOS) for f in frames]
# mỏ chim: điểm đặc xa nhất bên phải ở nửa trên khung đầu → toạ độ % để canh mỏ chạm nhuỵ hoa
a = frames[0].getchannel("A").load()
tip = max(((x, y) for y in range(h // 2) for x in range(w) if a[x, y] > 128), key=lambda p: p[0])
frames[0].save(os.path.join(OUT, "hummingbird.webp"), save_all=True, append_images=frames[1:], duration=80, loop=0, quality=88, method=6, background=(0, 0, 0, 0))
print("hummingbird", (w, h), "beak tip %", round(tip[0] / w * 100, 1), round(tip[1] / h * 100, 1))

# Section 5: vòng hoa trên / dưới
for src, name in (("style-6-flower-3.png", "garland-top.webp"), ("style-6-flower-2.png", "garland-bottom.webp")):
    s = Image.open(os.path.join(A, "flowers", src)).convert("RGBA")
    s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    s.thumbnail((1200, 1200), Image.LANCZOS)
    s.save(os.path.join(OUT, name), quality=84, method=6)
    print(name, s.size)

# Section 6: cây nắp ấm (góc trên phải), cành hoa góc dưới trái, bướm xanh động
for src, name, w in (("style-6-flower-8.png", "nepenthes.webp", 620), ("style-6-flower-7.png", "corner-flower.webp", 620)):
    s = Image.open(os.path.join(A, "flowers", src)).convert("RGBA")
    s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    s.thumbnail((w, 2000), Image.LANCZOS)
    s.save(os.path.join(OUT, name), quality=84, method=6)
    print(name, s.size)

g = Image.open(os.path.join(A, "flowers", "bướm xanh vỗ cánh.gif"))
frames = []
for i in range(g.n_frames):
    g.seek(i); frames.append(g.convert("RGBA"))
box = frames[0].getbbox()
for f in frames[1:]:
    b = f.getbbox(); box = (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
frames = [f.crop(box) for f in frames]
w = 220; h = round(frames[0].height * w / frames[0].width)
frames = [f.resize((w, h), Image.LANCZOS) for f in frames]
frames[0].save(os.path.join(OUT, "butterfly-blue.webp"), save_all=True, append_images=frames[1:], duration=70, loop=0, quality=86, method=6, background=(0, 0, 0, 0))
print("butterfly-blue", (w, h))

# Section 7: dải hoa hồng treo rủ phía trên
s = Image.open(os.path.join(A, "flowers", "Dải Hoa Hồng Thủy Mặc Treo Rủ.png")).convert("RGBA")
s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
s.thumbnail((1300, 1300), Image.LANCZOS)
s.save(os.path.join(OUT, "hang-roses.webp"), quality=84, method=6)
print("hang-roses", s.size)

# Section 8: hoa dập nổi 4 góc lấy từ bìa (Bìa_1.png) → lớp sáng/tối trong suốt, đặt được lên nền đỏ bất kỳ
from PIL import ImageFilter, ImageChops
L = Image.open(os.path.join(A, "decorations", "Bìa_1.png")).convert("L").filter(ImageFilter.GaussianBlur(1.3))   # xoá vân giấy li ti
base = L.filter(ImageFilter.GaussianBlur(14))
k = 10   # độ nổi
up = ImageChops.subtract(L, base).point(lambda v: max(0, min(255, (v - 4) * k)))     # gờ hứng sáng
dn = ImageChops.subtract(base, L).point(lambda v: max(0, min(255, (v - 4) * k)))     # rãnh tối
# chỉ giữ phần nằm gọn trong hai cánh bìa (bỏ mép cánh & khe giữa)
mask = ImageChops.lighter(*(Image.open(os.path.join(OUT, n)).getchannel("A") for n in ("cover-left.webp", "cover-right.webp")))
mask = mask.filter(ImageFilter.MinFilter(31)).filter(ImageFilter.GaussianBlur(6))
up, dn = ImageChops.multiply(up, mask), ImageChops.multiply(dn, mask)
relief = Image.new("RGBA", L.size, (0, 0, 0, 0))
relief.alpha_composite(Image.merge("RGBA", (*Image.new("RGB", L.size, (70, 0, 12)).split(), dn)))
relief.alpha_composite(Image.merge("RGBA", (*Image.new("RGB", L.size, (255, 226, 222)).split(), up)))
for name, box in (("emboss-tl", (0, 0, 400, 360)), ("emboss-tr", (690, 0, 1024, 480)), ("emboss-bl", (0, 930, 350, 1460)), ("emboss-br", (640, 1060, 1024, 1536))):
    c = relief.crop(box)
    # mờ dần ở hai mép phía trong thẻ để không lộ khung cắt
    w, h = c.size; f = 70
    fx = Image.linear_gradient("L").rotate(90 if name.endswith("l") else -90).resize((f, h))
    fy = Image.linear_gradient("L").rotate(180 if name[-2] == "t" else 0).resize((w, f))
    fade = Image.new("L", (w, h), 255)
    fade.paste(fx, (w - f, 0) if name.endswith("l") else (0, 0))
    fade.paste(ImageChops.multiply(fade.crop((0, h - f, w, h) if name[-2] == "t" else (0, 0, w, f)), fy), (0, h - f) if name[-2] == "t" else (0, 0))
    c.putalpha(ImageChops.multiply(c.getchannel("A"), fade))
    c.save(os.path.join(OUT, name + ".webp"), quality=90, method=6)
    print(name, c.size)

# Section 8: album ảnh (không dùng bộ traditional)
GAL = ["18fc53de0cf4f1a1afad6b4e0b90a096.jpg", "27d2a82d3798853262a883b77894485c.jpg", "2dce466ab39209908355ff9d3e0e2e87.jpg",
       "743c90e84defaec7c8cbffe8b5652fb6.jpg", "84dfc3fbdce8a568e648478b0b1501ec.jpg", "c12b22351312f26b5bb16661cb19e97d.jpg",
       "groom_1.jpg", "groom_2.jpg", "weeding.jpg"]
for i, src in enumerate(GAL, 1):
    p = Image.open(os.path.join(A, "wedding_images", src)).convert("RGB")
    p.thumbnail((900, 1200), Image.LANCZOS)
    p.save(os.path.join(OUT, f"gal-{i}.webp"), quality=82, method=6)
    print(f"gal-{i}", p.size)

# Section 9: hộp quà, dải hoa đáy, hoa nét mảnh (bản gốc xanh xám → đỏ chủ đề, giữ nguyên độ trong của nét)
for src, name, w in (("decorations/Hộp quà hoa hồng lãng mạn Dạng màu nước.png", "gift.webp", 820), ("flowers/style-6-flower-1.png", "thanks-strip.webp", 1400)):
    s = Image.open(os.path.join(A, src)).convert("RGBA")
    s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    s.thumbnail((w, 2000), Image.LANCZOS)
    s.save(os.path.join(OUT, name), quality=86, method=6)
    print(name, s.size)
s = Image.open(os.path.join(A, "flowers", "style-6-lineart.png")).convert("RGBA")
line = Image.new("RGBA", s.size, (175, 66, 72, 0))
line.putalpha(s.getchannel("A").point(lambda v: min(255, int(v * 1.5))))
line.save(os.path.join(OUT, "lineart-rose.webp"), quality=90, method=6)
print("lineart-rose", line.size)
