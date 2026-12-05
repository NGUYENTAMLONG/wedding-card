# Chuẩn bị ảnh cho section 12 (Mừng cưới):
#  - khay.webp: ảnh có nền caro "giả trong suốt" → tách nền, xoay cho cạnh dài khay gần thẳng đứng như ảnh tham khảo
#  - card.png: tách NẮP bao lì xì (phần hình mây có viền vàng) và THÂN bao (vá lại phần thân bị nắp che bằng hoa văn mây phía dưới)
#  - hoa_dao_dong_do.png: tách 2 cành đào đông riêng để bố trí ở hai chỗ
# usage: python3 style-5/tools/gift.py   (cần Pillow)
import os
from PIL import Image, ImageFilter, ImageChops, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "assets", "decorations")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images", "gift")
os.makedirs(OUT, exist_ok=True)

# ---------- Khay: nền caro xám/trắng (bão hoà thấp, sáng) → trong suốt; loang từ mép vào để không ăn vào gỗ ----------
im = Image.open(os.path.join(SRC, "khay.webp")).convert("RGB")
w, h = im.size
px = im.load()
def is_bg(p):
    r, g, b = p
    return max(r, g, b) - min(r, g, b) < 14 and min(r, g, b) > 150
mask = Image.new("L", (w, h), 0); mp = mask.load()
stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
while stack:
    x, y = stack.pop()
    if mp[x, y] or not is_bg(px[x, y]): continue
    mp[x, y] = 255
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < w and 0 <= ny < h and not mp[nx, ny]: stack.append((nx, ny))
alpha = ImageChops.invert(mask).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))   # gọt viền lẫn caro, làm mượt
tray = im.convert("RGBA"); tray.putalpha(alpha)
tray = tray.rotate(50, resample=Image.BICUBIC, expand=True)             # cạnh dài khay gần thẳng đứng, thành khay lộ ở dưới & bên phải
tray = tray.crop(tray.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
tray.thumbnail((900, 900), Image.LANCZOS); tray.save(os.path.join(OUT, "tray.webp"), quality=86, method=6)
print("tray", tray.size)

# ---------- Bao lì xì ----------
card = Image.open(os.path.join(SRC, "card.png")).convert("RGBA")
card = card.crop(card.getchannel("A").point(lambda v: 255 if v > 200 else 0).getbbox())
cw, ch = card.size; cp = card.load()
gold = lambda p: p[0] > 200 and p[1] > 150 and p[2] < 140 and p[3] > 200
# mép dưới nắp = vạch vàng thấp nhất trong 36% chiều cao trên cùng (viền vàng ngoài cùng của nắp; dưới đó là chấm hoa trang trí chữ), trơn lại bằng trung vị
edge = []
for x in range(cw):
    ys = [y for y in range(int(ch * 0.36)) if gold(cp[x, y])]
    edge.append(max(ys) if ys else None)
vals = [e for e in edge if e is not None]
for x in range(cw):                                                     # cột không có vạch vàng (sát mép): lấy cột gần nhất
    if edge[x] is None:
        near = min((abs(x - i), e) for i, e in enumerate(edge) if e is not None)
        edge[x] = near[1]
sm = [sorted(edge[max(0, x - 6):x + 7])[len(edge[max(0, x - 6):x + 7]) // 2] for x in range(cw)]
PAD = round(cw * 0.026)                                                 # dải đỏ mép ngoài vạch vàng
flap_mask = Image.new("L", (cw, ch), 0); d = ImageDraw.Draw(flap_mask)
d.polygon([(0, 0), (cw - 1, 0)] + [(x, sm[x] + PAD) for x in range(cw - 1, -1, -1)], fill=255)
flap_mask = flap_mask.filter(ImageFilter.GaussianBlur(0.8))
flap = card.copy(); flap.putalpha(ImageChops.multiply(flap_mask, card.getchannel("A")))
fb = flap.getchannel("A").getbbox(); flap = flap.crop((0, 0, cw, fb[3]))
print("flap h", flap.size, "card", card.size, "flap bottom center", sm[cw // 2] + PAD)

# thân: vá vùng dưới nắp bằng hoa văn sóng lấy phía dưới; dải giữa có chữ nên lấy từ cột hai bên (không có chữ)
body = card.copy(); bp = body.load()
shift = round(ch * 0.42)
for x in range(cw):
    sx = x if abs(x - cw / 2) > cw * 0.2 else (x + round(cw * 0.32) if x < cw / 2 else x - round(cw * 0.32))
    for y in range(min(ch, sm[x] + PAD + 26)):          # +26: xoá luôn bóng đổ của nắp in trên thân
        bp[x, y] = cp[sx, min(ch - 1, y + shift)]
# mép trên thân hơi tối (miệng bao) để khi mở nắp trông có chiều sâu
shade = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); sd = ImageDraw.Draw(shade)
for i in range(40):
    sd.line([(0, i), (cw, i)], fill=(40, 0, 0, int(110 * (1 - i / 40))))
body = Image.alpha_composite(body, shade)

S = 600 / cw                                                            # xuất bề rộng 600px
flap.resize((600, round(flap.height * S)), Image.LANCZOS).save(os.path.join(OUT, "flap.webp"), quality=88, method=6)
body.resize((600, round(ch * S)), Image.LANCZOS).save(os.path.join(OUT, "envelope.webp"), quality=86, method=6)
print("export flap", round(flap.height * S), "body", round(ch * S), "flap tip ratio", (sm[cw // 2] + PAD) / ch)

# ---------- Cành đào đông: tách 2 cành theo đường ranh ngang ----------
berry = Image.open(os.path.join(SRC, "hoa_dao_dong_do.png")).convert("RGBA")
bw, bh = berry.size
for name, box in (("berry-1", (0, 0, bw, 525)), ("berry-2", (0, 525, bw, bh))):
    part = berry.crop(box)
    part = part.crop(part.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    part.thumbnail((700, 700), Image.LANCZOS); part.save(os.path.join(OUT, name + ".webp"), quality=86, method=6)
    print(name, part.size)
