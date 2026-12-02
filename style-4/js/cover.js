// ===== Bìa thiệp + cành hoa khô + lá rơi =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

const cover = $("#cover");

// Tên khách mời qua link: index.html?to=Anh%20Tuấn
const guest = new URLSearchParams(location.search).get("to")?.trim().slice(0, 40);
if (guest) Object.assign($(".cover__guest"), { textContent: guest, hidden: false });

// Không tải được GSAP (mất mạng CDN) → bỏ bìa, hiện trang luôn
if (!window.gsap) { cover.remove(); document.body.classList.remove("is-locked"); }

// ---------- Cành hoa khô (baby's breath) sinh từ hạt giống cố định ----------
function rng(seed) { // mulberry32: cùng seed → cùng hình
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function sprigSVG(seed) {
  const r = rng(seed), R = (a, b) => a + r() * (b - a);
  const P = (t) => [(1 - t) ** 2 * 8 + 2 * (1 - t) * t * 22 + t * t * 96, (1 - t) ** 2 * 156 + 2 * (1 - t) * t * 64 + t * t * 8]; // thân cong
  let stems = `<path d="M8 156Q22 64 96 8"/>`, buds = "";
  const COLORS = ["#c9a98a", "#ebdfcf", "#b08a6e", "#d9c3a8"];
  for (let i = 0; i < 11; i++) {
    const t = 0.18 + (i / 11) * 0.8, [x, y] = P(t), side = i % 2 ? 1 : -1;
    const ang = -Math.PI / 4 + side * R(0.5, 0.9), len = R(12, 28) * (1.1 - t * 0.4);
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len - len * 0.4;
    stems += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + ex) / 2 + side * 3).toFixed(1)} ${((y + ey) / 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
    for (let k = 0; k < 5; k++) {
      buds += `<circle cx="${(ex + R(-4, 4)).toFixed(1)}" cy="${(ey + R(-4, 4)).toFixed(1)}" r="${R(1.2, 2.4).toFixed(1)}" fill="${COLORS[Math.floor(r() * COLORS.length)]}"/>`;
    }
    if (i % 3 === 0) buds += `<ellipse cx="${((x + ex) / 2).toFixed(1)}" cy="${((y + ey) / 2).toFixed(1)}" rx="5" ry="1.6" fill="#a99079" transform="rotate(${((ang * 180) / Math.PI).toFixed(0)} ${((x + ex) / 2).toFixed(1)} ${((y + ey) / 2).toFixed(1)})"/>`;
  }
  return `<svg viewBox="0 0 120 160"><g fill="none" stroke="#a08670" stroke-width="1" stroke-linecap="round">${stems}</g>${buds}</svg>`;
}
$$(".sprig").forEach((el) => {
  el.innerHTML = sprigSVG(+el.dataset.seed);
  if (!reduce) gsap.to($("svg", el), { rotation: rand(2, 4), transformOrigin: "0% 100%", duration: rand(2.5, 3.5), yoyo: true, repeat: -1, ease: "sine.inOut" });
});

// ---------- Lá khô rơi chậm ----------
const LEAF = ["#b79a7e", "#c9ae92", "#a8876c", "#d6c0a6"];
function falling() {
  if (reduce) return;
  setInterval(() => {
    if (document.hidden || $$(".leaf").length > 7) return;
    const l = document.createElement("i");
    l.className = "leaf";
    l.style.setProperty("--c", LEAF[Math.floor(rand(0, LEAF.length))]);
    document.body.append(l);
    const x = rand(0, innerWidth), dur = rand(9, 14);
    gsap.set(l, { x, y: -20, scale: rand(0.8, 1.4) });
    const flutter = gsap.to(l, { rotationY: 360, rotation: "+=180", duration: rand(2, 3.5), repeat: -1, ease: "none" });
    gsap.to(l, { y: innerHeight + 30, x: x + rand(-120, 120), duration: dur, ease: "sine.in", onComplete: () => { flutter.kill(); l.remove(); } });
  }, 1600);
}
falling();

// ---------- Mở thiệp: tấm thiệp phóng ra phủ kín màn hình rồi tan vào trang ----------
gsap.from(".cover__card", { y: 40, autoAlpha: 0, duration: 1.1, ease: "power3.out" });
gsap.from(".cover__content > *", { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.1, delay: 0.4, ease: "power2.out" });

$(".cover__open").addEventListener("click", openCover, { once: true });
function openCover() {
  playMusic(true); // js/player.js — cú bấm cho phép trình duyệt phát nhạc
  const card = $(".cover__card"), r = card.getBoundingClientRect();
  gsap.timeline({ onComplete: () => cover.remove() })
    .to(".cover__content", { autoAlpha: 0, y: -12, duration: 0.45, ease: "power2.in" })
    .to(".cover__card .sprig", { autoAlpha: 0, duration: 0.4 }, 0)
    .to(card, { scaleX: (innerWidth / r.width) * 1.05, scaleY: (innerHeight / r.height) * 1.05, borderRadius: 0, duration: 0.9, ease: "power3.inOut" }, 0.3)
    .add(() => {
      document.body.classList.remove("is-locked");
      scrollTo(0, 0);
      showPlayer(); // js/player.js
      initPage();   // js/page.js
    }, 1)
    .to(cover, { autoAlpha: 0, duration: 0.7 }, 1.05)
    .timeScale(reduce ? 20 : 1);
}
