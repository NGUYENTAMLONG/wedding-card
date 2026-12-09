# Tách ảnh bìa (style-7: build/cover-src.png = Bìa_!.png + rồng/phượng dập nổi, tạo bởi emboss.py) thành các lớp mở thiệp:
#  - cover-left.webp  : cánh trái (nằm TRÊN cánh phải ở đoạn giữa) — gồm cả viền sáng mép cánh
#  - cover-right.webp : cánh phải, phần bị cánh trái đè được nối dài thêm & xoá bóng đổ của cánh trái
#  - cover-back.webp  : phần ruột thiệp lộ ra ở khe trên/dưới giữa hai cánh
#  - seal.webp        : dấu sáp vàng (chỗ dưới dấu trên hai cánh được vá lại bằng vân giấy)
# Mọi lớp giữ nguyên khung 1024x1536 để xếp chồng khít nhau. In ra toạ độ (%) dấu sáp & mép cánh cho CSS.
# usage: python3 style-7/tools/emboss.py && python3 style-7/tools/cover.py   (cần Pillow)
import os
from PIL import Image, ImageFilter, ImageChops

HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, "build", "cover-src.png")
OUT = os.path.join(HERE, "..", "assets", "images")
os.makedirs(OUT, exist_ok=True)

im = Image.open(SRC).convert("RGB")
W, H = im.size
px = im.load()
L = im.convert("L").filter(ImageFilter.GaussianBlur(1)).load()

# ---------- Dấu sáp: điểm vàng (kênh G cao hơn hẳn giấy đỏ), chỉ giữ khối liền với tâm ảnh ----------
gold = Image.new("L", (W, H), 0); gp = gold.load()
for y in range(H // 3, 2 * H // 3):
    for x in range(W // 4, 3 * W // 4):
        r, g, b = px[x, y]
        if g > 62 and r > 110 and b < g + 10: gp[x, y] = 255
gold = gold.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))   # lấp lỗ nhỏ trong dấu
gp = gold.load()
comp = Image.new("L", (W, H), 0); cp = comp.load()
seed = next((x, H // 2) for x in range(W // 2 - 40, W // 2 + 40) if gp[x, H // 2])
stack = [seed]
while stack:
    x, y = stack.pop()
    if cp[x, y] or not gp[x, y]: continue
    cp[x, y] = 255
    stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
gold, gp = comp, cp
SX0, SY0, SX1, SY1 = gold.getbbox()
SCX, SCY = (SX0 + SX1) / 2, (SY0 + SY1) / 2
for y in range(SY0, SY1):   # lấp kín bên trong theo từng hàng (dấu là khối lồi)
    xs = [x for x in range(SX0, SX1) if gp[x, y]]
    if xs:
        for x in range(xs[0], xs[-1] + 1): gp[x, y] = 255

# ---------- Mép cánh trái: viền sáng rồi tụt tối (bóng đổ) — dò theo từng hàng, bám liên tục ----------
def drop(x, y): return L[x - 2, y] - L[x + 3, y]
def rise(x, y): return L[x + 3, y] - L[x - 2, y]

def trace(y_range, x_start, score, win=18):
    out, x0 = {}, x_start
    for y in y_range:
        lo, hi = max(3, x0 - win), min(W - 4, x0 + win)
        best = max(range(lo, hi), key=lambda x: score(x, y))
        out[y] = (best, score(best, y))
        x0 = best
    return out

seal_rows = range(SY0 - 8, SY1 + 8)
eL = {}
top = trace(range(0, H // 2), 389, drop)
bot = trace(range(H - 1, H // 2 - 1, -1), 349, drop)
for y in range(H): eL[y] = (top.get(y) or bot.get(y))[0]
# qua vùng dấu sáp thì nội suy thẳng (gradient của dấu làm lệch dò tìm)
a, b = seal_rows[0] - 1, seal_rows[-1] + 1
for y in seal_rows: eL[y] = eL[a] + (eL[b] - eL[a]) * (y - a) / (b - a)

def smooth(d, k=6):
    return {y: sum(d[min(H - 1, max(0, y + i))] for i in range(-k, k + 1)) / (2 * k + 1) for y in range(H)}
eL = smooth(eL)

# Mép trái cánh phải: chỉ thấy được ở khe trên & dưới (nền ruột tối → cánh sáng)
rt = trace(range(0, H // 2), 664, rise)
rb = trace(range(H - 1, H // 2 - 1, -1), 622, rise)
eR = {}
for y in range(H):
    x, s = (rt.get(y) or rb.get(y))
    eR[y] = x if (s > 10 and x > eL[y] + 6) else None      # None: bị cánh trái che
# giữ đoạn liên tục từ mép ảnh vào; khi đã "chìm" dưới cánh trái thì thôi
for rng in (range(0, H // 2), range(H - 1, H // 2 - 1, -1)):
    hidden = False
    for y in rng:
        if hidden or eR[y] is None: hidden = True; eR[y] = None
EXT = 26   # phần cánh phải kéo dài vào dưới cánh trái
vis = dict(eR)
# style-7: mép phải "chìm" dần xuống dưới cánh trái theo đường cong (tránh bậc gãy khi đổi từ mép thật sang mép nối dài)
for rng in (range(0, H // 2), range(H - 1, H // 2 - 1, -1)):
    last, k = None, 0
    for y in rng:
        if vis[y] is not None: last, k = vis[y], 0; continue
        k += 1
        tgt = eL[y] - EXT
        d = (last - tgt) * max(0.0, 1 - k / 70) ** 2 if last is not None else 0
        eR[y] = min(tgt + max(0, d), eL[y] - 1)
eR = smooth(eR, 4)
for y in range(H):
    if vis[y] is not None: eR[y] = vis[y]

# ---------- Xoá bóng của cánh trái đổ lên cánh phải: đo hồ sơ màu (từng kênh) theo khoảng cách tới mép, bù cộng ----------
D = 150
acc = [[0.0, 0.0, 0.0] for _ in range(D + 40)]; cnt = [0] * (D + 40)
for y in range(420, 1150, 2):
    if SY0 - 40 < y < SY1 + 40: continue
    e = int(eL[y]) + 1
    for d in range(D + 40):
        if e + d < W:
            c = px[e + d, y]
            for k in range(3): acc[d][k] += c[k]
            cnt[d] += 1
prof = [[acc[d][k] / max(1, cnt[d]) for k in range(3)] for d in range(D + 40)]
base = [sum(prof[d][k] for d in range(D, D + 40)) / 40 for k in range(3)]
add = [[max(0.0, base[k] - prof[d][k]) * min(1, (D - d) / 30) for k in range(3)] for d in range(D)]

right = im.copy(); rp = right.load()
# vá vùng dưới dấu sáp: chép vân giấy cùng vị trí tương đối với mép, lệch xuống SH px; vùng vá nở rộng (lệch xuống-trái theo bóng dấu) & hoà mép
SH = 260
holes = Image.new("L", (W, H)); holes.paste(gold.filter(ImageFilter.MaxFilter(61)))
holes = ImageChops.lighter(holes, ImageChops.offset(gold.filter(ImageFilter.MaxFilter(61)), -10, 14))
blend = holes.filter(ImageFilter.GaussianBlur(5)).load()
left = im.copy(); lp = left.load()
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
for y in range(SY0 - 60, SY1 + 60):
    y2 = y + SH
    for x in range(SX0 - 60, SX1 + 60):
        t = blend[x, y] / 255
        if t <= 0: continue
        x2 = int(round(eL[y2] + x - eL[y]))
        if x <= eL[y] + 1: lp[x, y] = mix(lp[x, y], px[x2, y2], t)
        else: rp[x, y] = mix(rp[x, y], px[x2, y2], t)

for y in range(H):   # chỗ mép phải được nối mượt lấn vào khe tối: phủ vân giấy
    if vis[y] is not None and eR[y] < vis[y] - 1:
        for x in range(int(eR[y]) - 2, int(vis[y]) + 3): rp[x, y] = rp[x + 44, y]
for y in range(H):
    hid = eR[y] < eL[y] - 2               # hàng mà cánh trái đè lên cánh phải → có bóng
    wgt = 1.0 if hid else max(0.0, 1 - (eR[y] - eL[y]) / 45)   # hàng lộ mép gần đó: bù nhẹ dần để không lệch tông
    if wgt <= 0: continue
    e = int(eL[y]) + 1
    for d in range(D):
        x = e + d
        if x >= W: break
        c = rp[x, y]
        rp[x, y] = tuple(min(255, int(c[k] + add[d][k] * wgt)) for k in range(3))
    if not hid: continue
    # phần kéo dài dưới cánh trái: vân giấy ngay bên phải (đã bù bóng)
    for x in range(int(eR[y]) - 2, e + 3):
        if 0 <= x and x + 44 < W: rp[x, y] = rp[x + 44, y]

# ---------- Mặt nạ (khử răng cưa theo phần lẻ của mép) ----------
def mask_from(fn):
    m = Image.new("L", (W, H)); mp = m.load()
    for y in range(H):
        for x in range(W): mp[x, y] = fn(x, y)
    return m
clamp = lambda v: 0 if v <= 0 else 255 if v >= 1 else int(v * 255)
mL = mask_from(lambda x, y: clamp(eL[y] + 1.5 - x))            # +1.5: lấy trọn viền sáng của mép
mR = mask_from(lambda x, y: clamp(x - eR[y] + 0.5))
mB = ImageChops.multiply(ImageChops.invert(mL), ImageChops.invert(mR))

def save(img, mask, name, q=88):
    o = img.convert("RGBA"); o.putalpha(mask); o.save(os.path.join(OUT, name), quality=q, method=6)

save(left, mL, "cover-left.webp")
save(right, mR, "cover-right.webp")
save(im, mB, "cover-back.webp", 82)
sm = gold.filter(ImageFilter.GaussianBlur(0.8))
seal = im.crop((SX0 - 4, SY0 - 4, SX1 + 4, SY1 + 4)).convert("RGBA")
seal.putalpha(sm.crop((SX0 - 4, SY0 - 4, SX1 + 4, SY1 + 4)))
seal.save(os.path.join(OUT, "seal.webp"), quality=92, method=6)

pct = lambda v, t: round(v / t * 100, 3)
print("seal box %:", pct(SX0 - 4, W), pct(SY0 - 4, H), "w", pct(SX1 - SX0 + 8, W), "h", pct(SY1 - SY0 + 8, H))
print("seam x at seal center %:", pct(eL[int(SCY)], W), " seal center", pct(SCX, W), pct(SCY, H))
print("eL samples:", {y: round(eL[y]) for y in range(0, H, 128)})
print("eR samples:", {y: round(eR[y]) for y in range(0, H, 128)})
