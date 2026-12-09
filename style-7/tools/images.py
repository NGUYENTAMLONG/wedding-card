# Xuất ảnh trang trí + ảnh cưới cho style-7 (webp, cắt sát nét, thu nhỏ vừa dùng).
# usage: python3 style-7/tools/images.py   (cần Pillow)
import os
from PIL import Image

HERE = os.path.dirname(__file__)
DEC = os.path.join(HERE, "..", "..", "assets", "decorations")
PH = os.path.join(HERE, "..", "..", "assets", "wedding_images")
OUT = os.path.join(HERE, "..", "assets", "images")
os.makedirs(OUT, exist_ok=True)


def deco(src, name, max_w=None, max_h=None, rotate=0, q=86):
    im = Image.open(os.path.join(DEC, src)).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    if rotate: im = im.rotate(rotate, expand=True, resample=Image.BICUBIC)
    im.thumbnail((max_w or 10**5, max_h or 10**5), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, method=6)
    print(f"{name:22} {im.size}")


def photo(src, name, max_side=1100, crop=None, q=82):
    im = Image.open(os.path.join(PH, src)).convert("RGB")
    if crop: im = im.crop(crop(im.size))
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, method=6)
    print(f"{name:22} {im.size}")


deco("Rồng phương Đông rực rỡ uốn lượn.png", "dragon.webp", max_h=900)
deco("Phượng hoàng ngũ sắc tung cánh dát vàng.png", "phoenix.webp", max_w=800)
deco("Mây Sóng Á Đông Mạ Vàng.png", "cloud-wave.webp", max_w=900)
deco("Mây Trung Hoa sắc vàng rực rỡ.png", "cloud-cn.webp", max_w=900)
deco("Khung tròn đỏ vàng họa tiết Á Đông.png", "window.webp", max_w=900)
deco("Bó Hoa Mẫu Đơn Vàng Lộng Lẫy.png", "peony.webp", max_w=800)
deco("Hoa cúc vàng phong cách Á Đông rực rỡ.png", "chrysanthemum.webp", max_w=800)
deco("Mặt trời thêu vàng giữa mây rực rỡ.png", "sun.webp", max_w=900)
deco("Hoa văn sóng Seigaiha dát vàng sang trọng.png", "seigaiha.webp", max_w=1000)
deco("Ruy băng mây lụa sắc màu Á Đông.png", "ribbon-l.webp", max_h=1100)
deco("Ruy băng lụa vàng óng sắc màu Á Đông.png", "ribbon-r.webp", max_h=1100, rotate=-90)   # dải ngang → dựng đứng cho cạnh phải
deco("Núi Ngọc Bích Và Mây Vàng.png", "mountain.webp", max_w=1100)
deco("Cành bonsai vàng ngọc phong cách Á Đông.png", "bonsai-branch.webp", max_w=1000)
deco("Cây thông bonsai mạ vàng phong cách Á Đông.png", "pine.webp", max_w=800)
deco("Cặp bao lì xì đỏ vàng họa tiết mây sóng.png", "lixi.webp", max_w=700)
deco("Viền sóng Á Đông dát vàng sang trọng.png", "wave-long.webp", max_w=1400)

# ảnh cưới: khung cửa sổ tròn lấy phần mặt (vuông phía trên), album bỏ dấu chữ ký góc dưới ảnh 1
photo("traditional_1.jpg", "window-photo.webp", 760, crop=lambda s: (0, int(s[1] * 0.03), s[0], int(s[1] * 0.03) + s[0]))
photo("traditional_groom.jpg", "groom.webp", 800)
photo("traditonal_bride.jpg", "bride.webp", 800)
for i in range(1, 9):
    photo(f"traditional_{i}.jpg", f"gal-{i}.webp", 1100, crop=(lambda s: (0, 0, s[0], int(s[1] * 0.93))) if i == 1 else None)
