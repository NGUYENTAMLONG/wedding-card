# Sinh vân giấy lát liền mạch (giấy ngà, giấy kraft, giấy báo) bằng SVG feTurbulence, xuất webp qua Chrome headless.
# usage: python3 style-3/tools/paper.py   (cần google-chrome + Pillow)
import os, random, subprocess, tempfile
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")
S = 400  # cạnh ô lát (px)

def paper(base, grain, fibers, speck, seed):
    rnd = random.Random(seed)
    dots = "".join(
        f'<circle cx="{rnd.uniform(4, S - 4):.1f}" cy="{rnd.uniform(4, S - 4):.1f}" r="{rnd.uniform(.4, 1.3):.1f}" fill="{speck}" opacity="{rnd.uniform(.15, .45):.2f}"/>'
        for _ in range(70))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">
<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="{seed}" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 {grain[0]}  0 0 0 0 {grain[1]}  0 0 0 0 {grain[2]}  0 0 0 -1.1 .62"/></filter>
<filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="{seed + 1}" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 {grain[0]}  0 0 0 0 {grain[1]}  0 0 0 0 {grain[2]}  0 0 0 -.9 .16"/></filter>
<filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="{fibers}" numOctaves="2" seed="{seed + 2}" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.15"/></filter>
<rect width="{S}" height="{S}" fill="{base}"/>
<rect width="{S}" height="{S}" filter="url(#m)"/><rect width="{S}" height="{S}" filter="url(#g)"/><rect width="{S}" height="{S}" filter="url(#f)" opacity=".1"/>
{dots}</svg>'''

ASSETS = {
    "paper-ivory": paper("#f4eee2", (0.45, 0.38, 0.28), "0.012 0.05", "#6b5a44", 3),
    "paper-kraft": paper("#c9a983", (0.35, 0.25, 0.14), "0.015 0.06", "#4a3626", 8),
    "paper-news": paper("#ebe6d8", (0.32, 0.3, 0.26), "0.012 0.05", "#3e3a33", 15),
    "paper-sage": paper("#b7c6a2", (0.25, 0.32, 0.2), "0.015 0.06", "#3f4d31", 21),
}

with tempfile.TemporaryDirectory() as tmp:
    for name, svg in ASSETS.items():
        src, png = os.path.join(tmp, name + ".svg"), os.path.join(tmp, name + ".png")
        open(src, "w").write(svg)
        subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--hide-scrollbars",
                        f"--window-size={S},{S}", f"--screenshot={png}", "file://" + src], check=True, capture_output=True, timeout=60)
        im = Image.open(png).convert("RGB")
        assert im.size == (S, S), im.size
        im.save(os.path.join(OUT, name + ".webp"), quality=82, method=6)
        print(name, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB")
