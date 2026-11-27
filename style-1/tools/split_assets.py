# Tách asset thiệp thành các mảnh + xoá con dấu in sẵn trên phong bì
# usage: python3 split_assets.py <asset.png> <out_dir>
import math, sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src)
env = im.crop((24, 156, 552, 890))            # 528x734
im.crop((1088, 173, 1517, 890)).save(f"{out}/card.webp", quality=90)
im.crop((697, 597, 965, 851)).save(f"{out}/seal.webp", quality=92)

CX, CY, R = 280, 382, 133                      # vùng con dấu in sẵn + bóng đổ (lệch phải-dưới)
lines = {  # tên: (hàm y(x), độ dốc, hướng kéo ra xa đỉnh)
    "flapL": (lambda x: 181 + 0.94 * x, 0.94, (-1, -0.94)),
    "flapR": (lambda x: 247 - 0.857 * (x - 470), -0.857, (1, -0.857)),
    "pockL": (lambda x: 530 - 1.025 * (x - 60), -1.025, (-1, 1.025)),
    "pockR": (lambda x: 540 + 1.09 * (x - 470), 1.09, (1, 1.09)),
}
# mỗi đường gấp chỉ là một đoạn: nắp gặp nhau ở đỉnh x=261, đường túi kết thúc ở mép nắp
x_ok = {"flapL": lambda x: x <= 261, "flapR": lambda x: x >= 261, "pockL": lambda x: x <= 209, "pockR": lambda x: x >= 320}
def dist(name, x, y): f, m, _ = lines[name]; return abs(y - f(x)) / math.hypot(1, m)
def region(x, y):
    L = {k: v[0](x) for k, v in lines.items()}
    if y < min(L["flapL"], L["flapR"]): return "flap"
    if y < L["pockL"]: return "left"
    if y < L["pockR"]: return "right"
    return "bottom"
inside = lambda x, y: (x - CX) ** 2 + (y - CY) ** 2 <= (R + 2) ** 2

orig = env.copy(); o = orig.load(); px = env.load()
# mảng giấy sạch (vạt dưới) để lấy vân, lát gương cho liền mạch
P0, P1 = (200, 525), (330, 635)
def patch(x, y):
    w, h = P1[0] - P0[0], P1[1] - P0[1]
    tx, ty = x % (2 * w), y % (2 * h)
    return o[P0[0] + (tx if tx < w else 2 * w - 1 - tx), P0[1] + (ty if ty < h else 2 * h - 1 - ty)]
def mean(pts):
    pts = list(pts); return [sum(p[i] for p in pts) / len(pts) for i in range(3)]
pm = mean(o[x, y] for x in range(*[P0[0], P1[0]]) for y in range(P0[1], P1[1]))
ring = {}
for a in range(360):
    for r in range(R + 4, R + 14, 3):
        x, y = round(CX + r * math.cos(math.radians(a))), round(CY + r * math.sin(math.radians(a)))
        if min(dist(n, x, y) for n in lines) > 10: ring.setdefault(region(x, y), []).append(o[x, y])
gain = {k: [m / p for m, p in zip(mean(v), pm)] for k, v in ring.items()}

for y in range(CY - R - 2, CY + R + 3):
    for x in range(CX - R - 2, CX + R + 3):
        if not inside(x, y): continue
        reg = region(x, y)
        near = [k for k in ["flapL", "flapR"] + ([] if reg == "flap" else ["pockL", "pockR"]) if x_ok[k](x)]
        n = min(near, key=lambda k: dist(k, x, y), default=None)
        if n and dist(n, x, y) < 9:   # sát đường gấp: kéo dọc đường gấp để giữ nét gấp
            dx, dy = lines[n][2]; l = math.hypot(dx, dy); dx, dy = dx / l, dy / l
            k = 0
            while inside(x + dx * k, y + dy * k): k += 1
            px[x, y] = o[round(x + dx * (k + 4)), round(y + dy * (k + 4))]
        else:                   # vùng phẳng: vân giấy sạch, chỉnh sáng theo vạt giấy
            p, g = patch(x, y), gain.get(reg, [1, 1, 1])
            px[x, y] = tuple(min(255, round(c * gi)) for c, gi in zip(p[:3], g)) + (255,)
env.save(f"{out}/envelope.webp", quality=90)
assert region(272, 200) == "flap" and region(272, 600) == "bottom" and region(30, 400) == "left" and region(500, 400) == "right"
print("ok", {k: [round(v, 3) for v in g] for k, g in gain.items()})
