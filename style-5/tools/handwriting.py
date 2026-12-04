# Chuyển tên cô dâu chú rể (font chữ viết tay) thành các nét SVG — mỗi chữ cái một <path> theo thứ tự viết —
# để JS cho cây bút "viết" lần lượt từng nét. Kết quả: style-5/js/names-svg.js
# usage: pip install fonttools && python3 style-5/tools/handwriting.py <thư mục chứa PinyonScript-Regular.ttf và ImperialScript-Regular.ttf>
# Font tải từ https://github.com/google/fonts/tree/main/ofl (giấy phép OFL)
import json, os, sys, unicodedata
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FONT_DIR = sys.argv[1]
LINES = [("Bảo Lâm", "PinyonScript-Regular.ttf", 1), ("&", "ImperialScript-Regular.ttf", 0.7), ("Ngọc Anh", "PinyonScript-Regular.ttf", 1)]  # (chữ, font, cỡ)
LINE_GAP = 0.9  # khoảng cách dòng theo em

fonts = {}
def font(name):
    if name not in fonts:
        f = TTFont(os.path.join(FONT_DIR, name))
        fonts[name] = (f, f.getGlyphSet(), f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm)
    return fonts[name]

lines, y = [], 0
for text, fname, size in LINES:
    f, gs, cmap, hmtx, upm = font(fname)
    s = 1000 * size / upm  # chuẩn hoá về 1000 đơn vị/em cho mọi font
    x, glyphs = 0, []
    for ch in unicodedata.normalize("NFC", text):
        gname = cmap.get(ord(ch))
        assert gname, f"font {fname} thiếu ký tự {ch!r}"
        if ch != " ":
            glyphs.append((gname, x))
        x += hmtx[gname][0] * s
    lines.append((glyphs, x, y, fname, s))
    y += 1000 * LINE_GAP * (size if size < 1 else 1)

width = max(w for _, w, *_ in lines)
paths, minx, miny, maxx, maxy = [], 1e9, 1e9, -1e9, -1e9
for li, (glyphs, w, base, fname, s) in enumerate(lines):
    f, gs, *_ = font(fname)
    off = (width - w) / 2  # căn giữa từng dòng
    for gname, gx in glyphs:
        t = (s, 0, 0, -s, off + gx, base + 800)  # lật trục y của font sang hệ toạ độ SVG
        pen, bp = SVGPathPen(gs), BoundsPen(gs)
        gs[gname].draw(TransformPen(pen, t)); gs[gname].draw(TransformPen(bp, t))
        if bp.bounds:
            a, b, c, d = bp.bounds; minx, miny, maxx, maxy = min(minx, a), min(miny, b), max(maxx, c), max(maxy, d)
            paths.append((li, pen.getCommands()))

pad = 30
vb = f"{minx - pad:.0f} {miny - pad:.0f} {maxx - minx + 2 * pad:.0f} {maxy - miny + 2 * pad:.0f}"
svg = (f'<svg class="names-ink" viewBox="{vb}" aria-hidden="true">'
       '<defs><linearGradient id="inkGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99a3f"/><stop offset=".55" stop-color="#9c6f22"/><stop offset="1" stop-color="#c9963a"/></linearGradient></defs>'
       + "".join(f'<path data-line="{li}" d="{d}"/>' for li, d in paths) + "</svg>")  # data-line: số dòng, để bút lướt theo từng dòng
out = os.path.join(os.path.dirname(__file__), "..", "js", "names-svg.js")
open(out, "w").write("// Tự sinh bởi tools/handwriting.py — đừng sửa tay\nconst NAMES_SVG = " + json.dumps(svg, ensure_ascii=False) + ";\n")
assert len(paths) == sum(len(g) for g, *_ in lines)
print("glyph paths:", len(paths), "viewBox:", vb, "size:", os.path.getsize(out) // 1024, "KB")
