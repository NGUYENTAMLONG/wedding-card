// ===== Style 8 — Golden Hour: thiệp cưới như một thước phim =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !!window.gsap && !reduce;
if (window.gsap) gsap.registerPlugin(ScrollTrigger);

// ---------- Tên khách trên vé: gửi link dạng .../style-8/?to=Anh%20Tuấn ----------
const guest = new URLSearchParams(location.search).get("to")?.trim().slice(0, 40);
if (guest) { $(".ticket__guest-name").textContent = guest; $(".ticket__guest").hidden = false; }

// ---------- Nhạc phim: danh sách phát, hết bài tự chuyển ----------
const music = (() => {
  const PLAYLIST = [
    { file: "a thousand years.mp3", title: "A Thousand Years — Christina Perri" },
    { file: "Until You.mp3", title: "Until You — Shayne Ward" },
  ];
  const audio = $("#bgm"), btn = $("#music"), now = $(".music__now");
  let track = 0, toast;
  const load = (i) => { track = i % PLAYLIST.length; audio.src = `../assets/musics/${encodeURIComponent(PLAYLIST[track].file)}`; };
  const play = () => audio.play().catch(() => {});
  const sync = () => {
    const on = !audio.paused;
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Tạm dừng nhạc phim" : "Phát nhạc phim");
  };
  const announce = () => {
    now.textContent = "♪ " + PLAYLIST[track].title;
    now.classList.add("is-on"); clearTimeout(toast);
    toast = setTimeout(() => now.classList.remove("is-on"), 3500);
  };
  audio.addEventListener("play", () => { sync(); announce(); });
  audio.addEventListener("pause", sync);
  audio.addEventListener("ended", () => { load(track + 1); play(); });
  audio.addEventListener("error", () => (btn.hidden = true));
  btn.addEventListener("click", () => (audio.paused ? play() : audio.pause()));
  load(0);
  return { start: play, show: () => (btn.hidden = false) };
})();

// ---------- 1. Bìa: xé cuống vé → đếm ngược đầu phim 3·2·1 → vào rạp ----------
const cover = $("#cover");
let opened = false;
$(".ticket__stub").addEventListener("click", () => {
  if (opened) return;
  opened = true;
  music.start();   // phải gọi ngay trong cú chạm thì trình duyệt mới cho phát nhạc
  const enter = () => {
    document.body.classList.remove("is-locked");
    music.show();
    intro();
  };
  const done = () => (cover.hidden = true);
  if (!motion) { enter(); done(); return; }

  const num = $(".leader__num"), sweep = $(".leader__sweep");
  const arc = (p) => {   // quạt quét của film leader, p: 0 → 1
    const a = p * Math.PI * 2, x = 100 + 88 * Math.sin(a), y = 100 - 88 * Math.cos(a);
    sweep.setAttribute("d", `M100 100L100 12A88 88 0 ${p > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`);
  };
  const tl = gsap.timeline({ onComplete: done });
  tl.to(".ticket__stub", { rotation: 28, x: 40, y: 120, autoAlpha: 0, duration: 0.7, ease: "power2.in" })
    .to(".ticket__main", { x: 4, duration: 0.08, yoyo: true, repeat: 3 }, 0)
    .to([".ticket", ".cover__studio", ".cover__hint"], { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, 0.5)
    .set(".leader", { autoAlpha: 1 }, 0.95);
  [3, 2, 1].forEach((n, i) => {
    const p = { v: 0 };
    tl.call(() => (num.textContent = n), null, 1 + i * 0.7)
      .to(p, { v: 0.999, duration: 0.7, ease: "none", onUpdate: () => arc(p.v) }, 1 + i * 0.7);
  });
  tl.to(".leader", { backgroundColor: "#fff8e6", duration: 0.15 })
    .add(enter)   // phim bắt đầu ngay dưới lớp bìa đang mờ dần
    .to(cover, { autoAlpha: 0, duration: 0.7, ease: "power1.out" });
});

// ---------- Hiện dần khi cuộn ----------
function intro() {
  if (!motion) return;
  gsap.from(".save__img", { scale: 1.25, duration: 2.6, ease: "power2.out" });
  gsap.from(".save .rv", { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.15, ease: "power3.out", delay: 0.3 });
  ScrollTrigger.refresh();
}
if (motion) {
  ScrollTrigger.batch($$(".rv").filter((el) => !el.closest(".save")), {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.from(els, { y: 36, autoAlpha: 0, duration: 1, stagger: 0.12, ease: "power3.out" }),
  });
  // phim lướt chậm: ảnh save-the-date trôi nhẹ khi cuộn
  gsap.to(".save__img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".save__frame", start: "top top", end: "bottom top", scrub: true } });
}

// Bảng clapper đập xuống khi cảnh hiện ra · credits chạy khi tới cuối phim (chỉ chạy lúc đang nhìn thấy)
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.target.classList.contains("scene")) { if (e.isIntersecting) e.target.classList.add("is-clapped"); }
  else e.target.classList.toggle("is-in", e.isIntersecting);
}), { threshold: 0.35 });
$$(".scene, .end").forEach((el) => io.observe(el));

// ---------- 6. Lịch tháng + đếm ngược ----------
const monthEl = $(".month"), wedding = new Date(monthEl.dataset.date);
{
  const y = 2026, m = 11, day = 20;   // tháng 12/2026 (tháng tính từ 0)
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  $(".month__days").innerHTML = "<span></span>".repeat(lead) +
    Array.from({ length: days }, (_, i) => `<span${i + 1 === day ? ' class="is-day"' : ""}>${i + 1}</span>`).join("");
}
const cd = Object.fromEntries($$("[data-cd]").map((el) => [el.dataset.cd, el]));
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  const left = wedding - Date.now();
  if (left <= 0) { $(".countdown").hidden = true; $(".countdown__done").hidden = false; clearInterval(timer); return; }
  const s = Math.floor(left / 1000);
  cd.d.textContent = pad(Math.floor(s / 86400)); cd.h.textContent = pad(Math.floor(s / 3600) % 24);
  cd.m.textContent = pad(Math.floor(s / 60) % 60); cd.s.textContent = pad(s % 60);
}
const timer = setInterval(tick, 1000);
tick();

// ---------- 7. Địa điểm: đổi tab → đổi bản đồ & nút chỉ đường ----------
const VENUES = [
  { name: "Tư gia nhà trai", addr: "Số 12 Hoa Sữa, phường Bến Thành, TP. Hồ Chí Minh" },
  { name: "Trung tâm tiệc cưới Kim Long", addr: "Sảnh Long Phụng · 88 Võ Văn Kiệt, TP. Hồ Chí Minh — đón khách từ 10:30" },
];
const tabs = $$(".loc__tabs [role=tab]");
tabs.forEach((t, i) => t.addEventListener("click", () => {
  if (t.getAttribute("aria-selected") === "true") return;
  tabs.forEach((b) => b.setAttribute("aria-selected", String(b === t)));
  const q = encodeURIComponent(t.dataset.q);
  $(".loc__name").textContent = VENUES[i].name;
  $(".loc__addr").textContent = VENUES[i].addr;
  $(".loc__map iframe").src = `https://maps.google.com/maps?q=${q}&z=16&output=embed`;
  $(".loc__go").href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}));

// ---------- 8. Cuộn phim: nút trước/sau, số khung, phóng ảnh ----------
const strip = $(".strip"), frames = $$("figure", strip), count = $(".strip__count");
const current = () => Math.round(strip.scrollLeft / (frames[1].offsetLeft - frames[0].offsetLeft));
const goTo = (i) => strip.scrollTo({ left: frames[Math.max(0, Math.min(frames.length - 1, i))].offsetLeft - (strip.clientWidth - frames[0].offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
$$(".strip__nav button").forEach((b) => b.addEventListener("click", () => goTo(current() + +b.dataset.dir)));
strip.addEventListener("scroll", () => (count.textContent = `${pad(current() + 1)} / ${pad(frames.length)}`), { passive: true });
strip.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); goTo(current() + (e.key === "ArrowRight" ? 1 : -1)); } });

const box = $(".lightbox"), boxImg = $("img", box);
strip.addEventListener("click", (e) => {
  const img = e.target.closest("figure")?.querySelector("img");
  if (!img || !box.showModal) return;
  boxImg.src = img.currentSrc || img.src; boxImg.alt = img.alt;
  box.showModal();
});
box.addEventListener("click", (e) => { if (e.target !== boxImg) box.close(); });

// ---------- 9. Xem lại từ đầu ----------
$(".end__replay").addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
