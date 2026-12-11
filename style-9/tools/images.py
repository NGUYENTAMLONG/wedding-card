# Xuất ảnh trang trí + ảnh cưới cho style-9 (webp, cắt sát nét, thu nhỏ vừa dùng).
# usage: python3 style-9/tools/images.py   (cần Pillow)
import os
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, "..", "..", "assets")
OUT = os.path.join(HERE, "..", "assets", "images")


def deco(src, name, w, flip=False, q=86):
    im = Image.open(os.path.join(A, src)).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    if flip: im = ImageOps.mirror(im)
    im.thumbnail((w, 10**5), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=q, method=6)
    print(f"{name:14} {im.size}")


def photo(src, name, side=1100, crop=None, q=82):
    im = Image.open(os.path.join(A, "wedding_images", src)).convert("RGB")
    if crop: im = im.crop(tuple(int(v * im.size[i % 2]) for i, v in enumerate(crop)))   # (x0, y0, x1, y1) theo tỉ lệ
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=q, method=6)
    print(f"{name:14} {im.size}")


D, F = "decorations/", "flowers/"
deco(D + "Én én tung cánh giữa mây vàng.png", "swallows", 900)
deco(D + "Lối vào lễ cưới nhiệt đới sang trọng.png", "aisle", 1200)
deco(D + "Mặt trời vàng giữa mây trang trí.png", "sun", 900)
deco(F + "Hoa hướng dương vàng phong cách Á Đông.png", "sunflower-a", 850)
deco(F + "Hoa hướng dương vàng son giữa mây ngọc.png", "sunflower-b", 700)
deco(D + "Cụm cọ nhiệt đới mạ vàng.png", "palms", 800)
deco(F + "4c7bf3c9-cb90-450d-8da8-7ac37f3f12ab.png", "palm-branch", 900, flip=True)   # lật để vươn vào từ góc trên phải
deco(D + "Thuyền buồm vàng xanh lộng lẫy.png", "boat", 800)
deco(D + "dải sóng biển nhiệt đới.png", "wave", 1400)
deco(D + "Tiệc trái cây nhiệt đới viền vàng.png", "fruits", 900)
deco(D + "Tiệc bàn xa hoa với hoa quả và rượu vang.png", "feast", 1000)
deco(D + "Bao Lì Xì Biển Ngọc Phúc Hỷ.png", "envelope", 460)
deco(D + "ngọc trai.png", "pearl", 1100)

photo("27d2a82d3798853262a883b77894485c.jpg", "window-photo", 1000, (0, .2, 1, .95))
photo("groom_2.jpg", "groom", 900)
photo("743c90e84defaec7c8cbffe8b5652fb6.jpg", "bride", 1000)
photo("27d2a82d3798853262a883b77894485c.jpg", "gal-1")
photo("18fc53de0cf4f1a1afad6b4e0b90a096.jpg", "gal-2")
photo("84dfc3fbdce8a568e648478b0b1501ec.jpg", "gal-3", 1100, (.14, 0, .86, .69))
photo("c12b22351312f26b5bb16661cb19e97d.jpg", "gal-4")
photo("2dce466ab39209908355ff9d3e0e2e87.jpg", "gal-5")
photo("groom_1.jpg", "gal-6")
photo("weeding.jpg", "gal-7")
