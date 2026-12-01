# Sinh vệt màu nước + mặt nạ viền loang (SVG feTurbulence), rồi xuất ra webp nền trong suốt bằng Chrome headless
# để mọi trình duyệt (kể cả Safari/iOS, trình duyệt trong Zalo) hiển thị giống nhau.
# usage: python3 style-2/tools/watercolor.py   (cần google-chrome + Pillow)
import os, subprocess, tempfile
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")

def blob(core, rim, seed):
    # Vệt màu nước trong & mềm: lõi nhạt, mép chỉ đậm hơn rất ít, nhoè nhẹ — không có giọt bắn (tránh trông như vết ố)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<filter id="f" x="-30%" y="-30%" width="160%" height="160%">
<feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="3" seed="{seed}"/>
<feDisplacementMap in="SourceGraphic" scale="55" xChannelSelector="R" yChannelSelector="G"/>
<feGaussianBlur stdDeviation="5"/>
</filter>
<radialGradient id="a"><stop offset="0" stop-color="{core}" stop-opacity=".55"/><stop offset=".7" stop-color="{core}" stop-opacity=".5"/><stop offset=".93" stop-color="{rim}" stop-opacity=".55"/><stop offset="1" stop-color="{rim}" stop-opacity="0"/></radialGradient>
<radialGradient id="b"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<g filter="url(#f)">
<ellipse cx="200" cy="205" rx="150" ry="132" fill="url(#a)"/>
<ellipse cx="250" cy="165" rx="85" ry="75" fill="url(#a)"/>
<ellipse cx="160" cy="230" rx="80" ry="60" fill="url(#b)"/>
</g></svg>'''

def mask(w, h, shape, seed, scale):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none">
<filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" seed="{seed}"/><feDisplacementMap in="SourceGraphic" scale="{scale}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.6"/></filter>
{shape.replace("/>", ' fill="#fff" filter="url(#f)"/>')}</svg>'''

def edge(seed, y, h):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" preserveAspectRatio="none">
<filter id="f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.025 0.05" numOctaves="3" seed="{seed}"/><feDisplacementMap in="SourceGraphic" scale="24" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1"/></filter>
<rect x="-30" y="{y}" width="460" height="{h}" fill="#fff" filter="url(#f)"/></svg>'''

ASSETS = {  # tên: (svg, rộng, cao khi xuất)
    "wc-green": (blob("#c3d6b0", "#9fb98a", 7), 800, 800),
    "wc-beige": (blob("#f3e6cc", "#e2cca5", 21), 800, 800),
    "wc-white": (blob("#ffffff", "#ffffff", 13), 800, 800),
    "wc-mask": (mask(300, 400, '<ellipse cx="150" cy="200" rx="128" ry="176"/>', 5, 34), 600, 800),
    "wc-edge": (edge(9, 14, 572), 800, 1200),
    "wc-edge-top": (edge(11, 20, 620), 800, 1200),
    "wc-edge-bottom": (edge(4, -40, 620), 800, 1200),
}

with tempfile.TemporaryDirectory() as tmp:
    for name, (svg, w, h) in ASSETS.items():
        src, png = os.path.join(tmp, name + ".svg"), os.path.join(tmp, name + ".png")
        open(src, "w").write(svg)
        subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--hide-scrollbars", "--default-background-color=00000000",
                        f"--window-size={w},{h}", f"--screenshot={png}", "file://" + src], check=True, capture_output=True, timeout=60)
        im = Image.open(png).convert("RGBA")
        assert im.getchannel("A").getextrema()[0] == 0, f"{name}: nền không trong suốt"
        im.save(os.path.join(OUT, name + ".webp"), quality=86, method=6)
        print(name, im.size, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB")
