// ===== Màn mở thiệp: khung giấy cắt xếp lớp (dựng hoàn toàn bằng SVG sinh từ code) =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

const intro = $("#intro"), diorama = $(".diorama");

// Tên khách mời qua link: index.html?to=Anh%20Tuấn
const guest = new URLSearchParams(location.search).get("to")?.trim().slice(0, 40);
if (guest) {
  $(".intro__to span").textContent = guest;
  $(".intro__to").hidden = false;
  $(".news__guest").textContent = guest;
}

// Không tải được GSAP (mất mạng CDN) → bỏ màn mở thiệp, hiện trang luôn
if (!window.gsap) { intro.remove(); document.body.classList.remove("is-locked"); }

// ---------- Hình học giấy cắt (hệ toạ độ 1000×1000, tâm 500,500) ----------
// Lỗ tròn mép gợn nhẹ như cắt tay
function holePath(r, seed) {
  const a = seed * 1.7, b = seed * 3.1, pts = [];
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * Math.PI * 2;
    const rr = r * (1 + 0.022 * Math.sin(3 * t + a) + 0.012 * Math.sin(7 * t + b) + 0.006 * Math.sin(13 * t + a));
    pts.push(`${(500 + rr * Math.cos(t)).toFixed(1)} ${(500 + rr * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}
// Cỏ giấy mọc từ mép lỗ ở góc dưới trái/phải, ngả vào trong
function grass(r, fill, count = 9) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;                                   // trái / phải
    const t = ((90 + side * rand(28, 70)) * Math.PI) / 180;         // góc quanh nửa dưới vòng tròn
    const bx = 500 + (r + 14) * Math.cos(t), by = 500 + (r + 14) * Math.sin(t);
    const L = rand(60, 120), lean = side * -rand(6, 22), w = rand(4, 7);
    out += `<path fill="${fill}" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(side * -rand(5, 35)).toFixed(1)})" d="M${-w} 0Q${(-w / 2).toFixed(1)} ${(-L / 2).toFixed(1)} ${lean.toFixed(1)} ${(-L).toFixed(1)}Q${(w / 2).toFixed(1)} ${(-L / 2).toFixed(1)} ${w} 0Z"/>`;
  }
  return out;
}
// Một lớp khung giấy khoét lỗ tròn ở giữa. outer = bán kính đĩa giấy (bỏ trống = tấm giấy phủ kín màn hình)
const VIEW = "80 80 840 840"; // phóng to cảnh ~19% để khung giấy to hơn trên điện thoại
function ringSVG(fill, r, seed, withGrass, outer, view = VIEW) {
  const edge = outer ? holePath(outer, seed + 40) : "M-4000 -4000H5000V5000H-4000Z";
  return `<svg class="frame" viewBox="${view}" preserveAspectRatio="xMidYMid meet">
    <path fill="${fill}" fill-rule="evenodd" d="${edge}${holePath(r, seed)}"/>${withGrass ? grass(r, fill) : ""}</svg>`;
}

// Cảnh trong cùng: trời, mặt trời, đồi, chim, cô dâu chú rể giấy cắt
const SCENE = `<svg class="scene" viewBox="${VIEW}" preserveAspectRatio="xMidYMid meet">
  <rect x="-4000" y="-4000" width="9000" height="9000" fill="#f4e6c8"/>
  <circle cx="600" cy="420" r="66" fill="#f6d79d"/>
  <path d="M410 372q9-9 18 0q9-9 18 0M452 344q7-7 14 0q7-7 14 0" fill="none" stroke="#5d7048" stroke-width="3" stroke-linecap="round"/>
  <path d="M150 660Q330 560 520 640T900 620V950H150Z" fill="#cad8b5"/>
  <path d="M100 700Q300 640 500 690T920 680V950H100Z" fill="#a6bc8f"/>
  <g transform="translate(400 500)" fill="#5d7048">
    <circle cx="78" cy="58" r="12"/>
    <path d="M64 76Q78 70 92 76L97 128L90 129L88 188L80 188L78 138L76 188L68 188L66 129L59 128Z"/>
    <path d="M94 92Q104 104 114 96L114 101Q104 111 94 98Z"/>
    <path d="M126 54Q150 64 156 120Q160 170 150 188L140 188Q148 140 134 80Z" fill="#fdfaf3" opacity=".85"/>
    <circle cx="122" cy="62" r="11"/><circle cx="130" cy="55" r="6"/>
    <path d="M114 80Q122 75 130 80L133 112Q152 150 160 188L92 188Q104 150 111 112Z" fill="#fbf7ee"/>
    <circle cx="116" cy="104" r="7" fill="#e9b9b0"/><circle cx="122" cy="100" r="5" fill="#d98f86"/>
    <path d="M100 40c-6-5-10-8-10-12a5 5 0 0 1 10-2a5 5 0 0 1 10 2c0 4-4 7-10 12z" fill="#b5523b"/>
  </g>
</svg>`;

// Từ sau ra trước: màu giấy, bán kính lỗ, có cỏ không, độ sâu (lớp trước di chuyển nhiều hơn)
const LAYERS = [
  ["#a9bf94", 268, true, 0.32], ["#c6d3b0", 305, false, 0.45], ["#d9c196", 345, true, 0.6],
  ["#ead9b8", 385, false, 0.8], ["#f4eee2", 430, true, 1],
];
diorama.innerHTML = SCENE + LAYERS.map(([fill, r, g], i) => ringSVG(fill, r, i + 1, g)).join("");
const layers = $$("svg", diorama);
const depths = [0.15, ...LAYERS.map((l) => l[3])];

// ---------- Hiệu ứng chiều sâu: chuột / nghiêng máy ----------
const movers = layers.map((el) => ({ x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3" }) }));
const tilt = (nx, ny) => movers.forEach((m, i) => { m.x(nx * 28 * depths[i]); m.y(ny * 22 * depths[i]); });
const idle = { t: 0 };
const idleTween = reduce ? null : gsap.to(idle, { t: Math.PI * 2, duration: 8, repeat: -1, ease: "none", onUpdate: () => tilt(Math.cos(idle.t) * 0.5, Math.sin(idle.t) * 0.35) });
const onPointer = (e) => { idleTween?.kill(); tilt((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
const onTilt = (e) => { if (e.gamma == null) return; idleTween?.kill(); tilt(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 45) / 25))); };
if (!reduce) { addEventListener("pointermove", onPointer); addEventListener("deviceorientation", onTilt); }

// Xếp từng lớp giấy vào khi tải trang
gsap.from(layers, { scale: 1.25, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: "power3.out" });
gsap.from(".intro__banner", { y: 60, rotation: -4, autoAlpha: 0, duration: 1, delay: 0.7, ease: "back.out(1.6)" });

// ---------- Bước vào thiệp: camera chui qua từng lớp giấy ----------
intro.addEventListener("click", enterPage, { once: true });
function enterPage() {
  playMusic(true); // js/player.js — cú chạm cho phép trình duyệt phát nhạc
  idleTween?.kill();
  removeEventListener("pointermove", onPointer);
  removeEventListener("deviceorientation", onTilt);
  confettiFrom($(".intro__banner"), 34);
  const frames = layers.slice(1).reverse(); // từ trước ra sau
  gsap.timeline({ onComplete: () => intro.remove() })
    .to(".intro__banner", { y: 80, autoAlpha: 0, duration: 0.5, ease: "power2.in" })
    .to(frames, { scale: (i) => 3.2 + i * 0.5, autoAlpha: 0, duration: 1.3, stagger: 0.12, ease: "power3.in" }, 0.1)
    .to(layers[0], { scale: 2.2, autoAlpha: 0, duration: 1.2, ease: "power2.in" }, 0.55)
    .to(intro, { backgroundColor: "rgba(0,0,0,0)", duration: 0.4 }, 1.3)
    .add(() => {
      document.body.classList.remove("is-locked");
      scrollTo(0, 0);
      showPlayer(); // js/player.js
      initPage();   // js/page.js
    }, 1.2)
    .timeScale(reduce ? 20 : 1);
}

// ---------- Giấy vụn tung lên (dùng chung cả trang) ----------
const CONFETTI = ["#98ac80", "#e9b9b0", "#c9a983", "#f4eee2", "#b5523b", "#dbe6ee"];
function confettiFrom(el, count = 24) {
  if (reduce) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = "confetti";
    p.style.background = CONFETTI[i % CONFETTI.length];
    document.body.append(p);
    const a = rand(-Math.PI, 0), d = rand(80, 220);
    gsap.timeline({ onComplete: () => p.remove() })
      .fromTo(p, { x: cx, y: cy, rotation: rand(0, 360) }, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rotation: "+=" + rand(180, 540), duration: 0.8, ease: "power3.out" })
      .to(p, { y: "+=" + rand(160, 320), x: "+=" + rand(-40, 40), rotationX: 720, autoAlpha: 0, duration: rand(1.2, 2), ease: "power1.in" });
  }
}
