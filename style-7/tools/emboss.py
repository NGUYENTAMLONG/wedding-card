# Dập nổi (emboss) hình rồng / phượng lên giấy đỏ của bìa sạch Bìa_!.png → build/cover-src.png
# Cách làm: bản đồ độ cao = bóng khối (alpha mờ) + chi tiết sáng tối của hình gốc (đã làm mờ cho "đơn giản"),
# rồi chiếu sáng từ góc trên-trái: chỗ dốc hướng về đèn sáng lên, chỗ khuất tối đi — giữ nguyên vân giấy bên dưới.
# usage: python3 style-7/tools/emboss.py   (cần Pillow)
import os
from PIL import Image, ImageFilter, ImageChops, ImageOps

HERE = os.path.dirname(__file__)
DEC = os.path.join(HERE, "..", "..", "assets", "decorations")
BUILD = os.path.join(HERE, "build")
os.makedirs(BUILD, exist_ok=True)

paper = Image.open(os.path.join(DEC, "Bìa_!.png")).convert("RGB")
W, H = paper.size


def height_map(name, size, flip=False):
    im = Image.open(os.path.join(DEC, name)).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    if flip: im = ImageOps.mirror(im)
    im.thumbnail(size, Image.LANCZOS)
    a = im.getchannel("A")
    lum = Image.composite(im.convert("L"), Image.new("L", im.size, 128), a)
    body = a.filter(ImageFilter.GaussianBlur(2.2))                       # khối nổi tổng thể
    detail = lum.filter(ImageFilter.GaussianBlur(1.5))                   # nét chi tiết (vảy, lông vũ) — làm mờ để gọn
    detail = ImageChops.subtract(detail, detail.filter(ImageFilter.GaussianBlur(5)), 1, 128)   # chỉ giữ biến thiên cục bộ
    return body, detail, a


def emboss(img, name, box, flip=False, strength=1.0):
    x0, y0, bw, bh = box
    body, detail, a = height_map(name, (bw, bh), flip)
    w, h = body.size
    ox, oy = x0 + (bw - w) // 2, y0 + (bh - h) // 2
    bp, dp, ap = body.load(), detail.load(), a.load()
    region = img.crop((ox, oy, ox + w, oy + h)); rp = region.load()
    hgt = [[bp[x, y] * 0.55 + (dp[x, y] - 128) * 1.15 * (ap[x, y] / 255) for x in range(w)] for y in range(h)]
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            # đạo hàm theo hướng đèn (trên-trái → dưới-phải)
            s = (hgt[y - 1][x - 1] - hgt[y + 1][x + 1]) * 0.5 + (hgt[y][x - 1] - hgt[y][x + 1]) * 0.25 + (hgt[y - 1][x] - hgt[y + 1][x]) * 0.25
            s *= strength
            inside = bp[x, y] / 255
            r, g, b = rp[x, y]
            k = 1 + max(-0.3, min(0.32, -s / 78))        # sáng ở sườn đón đèn, tối ở sườn khuất
            tone = 1 - 0.05 * inside                       # mặt nổi hơi trầm màu như giấy ép
            rp[x, y] = (min(255, int(r * k * tone)), min(255, int(g * k * tone)), min(255, int(b * k * tone)))
    img.paste(region, (ox, oy))


out = paper.copy()
PH, DR = "Phượng hoàng ngũ sắc tung cánh dát vàng.png", "Rồng phương Đông rực rỡ uốn lượn.png"
# Phượng góc trên-trái & dưới-phải, rồng góc trên-phải & dưới-trái (đối xứng chéo, đầu hướng vào giữa)
# toạ độ nằm trong vùng x 165–860: trên điện thoại bìa bị xén ~15% mỗi bên
emboss(out, PH, (168, 60, 270, 290))
emboss(out, DR, (676, 46, 180, 300))
emboss(out, DR, (172, 1135, 190, 330), flip=True)
emboss(out, PH, (590, 1180, 270, 290), flip=True)
out.save(os.path.join(BUILD, "cover-src.png"))
print("saved", os.path.join(BUILD, "cover-src.png"))
