// ===== Style 9 — Bìa thiệp: chạm dấu trái tim → dấu nứt đôi, vụn sáp bắn ra, hai cánh mở như cửa, lộ trang thiệp mời =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Nhạc nền lặp lại: trình duyệt chặn tự phát khi chưa có thao tác → thử phát ngay, bị chặn thì phát ở lần chạm/phím đầu tiên (thường là chạm dấu sáp) ----------
(() => {
  const bgm = $("#bgm");
  if (!bgm || self !== top) return;   // trong khung xem trước ở trang tổng hợp: không phát nhạc
  const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  let wasPlaying = false;
  const start = () => bgm.play().then(() => GESTURES.forEach((t) => removeEventListener(t, start, true))).catch(() => {});
  GESTURES.forEach((t) => addEventListener(t, start, true));
  start();
  // ẩn tab / khoá màn hình thì tạm dừng, quay lại thì phát tiếp
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { wasPlaying = !bgm.paused; bgm.pause(); } else if (wasPlaying) bgm.play().catch(() => {});
  });
})();

(() => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);
  const cover = $("#cover"), card = $(".cover__card"), art = $(".cover__art"), btn = $(".seal-btn");
  const flapL = $(".flap--l"), flapR = $(".flap--r"), halves = $$(".seal-half"), [halfL, halfR] = [$(".seal-half--l"), $(".seal-half--r")];
  const motion = window.gsap && !reduce;
  let opened = false, idle = [];

  function finish() {
    cover.classList.add("is-gone");
    document.body.classList.remove("is-locked");
    window.ScrollTrigger?.refresh();
    window.startAutoScroll?.();
  }

  // ---------- Xuất hiện: dấu sáp "đóng" xuống, chữ nhũ hiện dần, vòng sáng gợi ý chạm ----------
  if (motion) {
    gsap.timeline({ delay: 0.3 })
      .from(".flap__face, .cover__back", { autoAlpha: 0, duration: 0.8, ease: "power1.out" }, 0)
      .from(halves, { scale: 1.45, autoAlpha: 0, duration: 0.75, ease: "back.out(1.5)" }, 0.5)
      .from(".flap__who", { autoAlpha: 0, letterSpacing: "0.7em", duration: 1.1, ease: "power2.out" }, 0.9)
      .from(".flap__name", { autoAlpha: 0, y: 10, duration: 1, ease: "power2.out", stagger: 0.12 }, 1)
      .from(".flap__date", { autoAlpha: 0, y: -6, duration: 0.9, ease: "power2.out" }, 1.25)
      .from(".cover__hint", { autoAlpha: 0, duration: 0.8 }, 1.6)
      .add(() => {
        idle = [
          gsap.fromTo(".seal-ring", { scale: 1, autoAlpha: 0.85 }, { scale: 1.5, autoAlpha: 0, duration: 2.2, ease: "power1.out", repeat: -1, repeatDelay: 0.5 }),
          gsap.fromTo(".seal-shine", { backgroundPosition: "-150% 0" }, { backgroundPosition: "250% 0", duration: 1.4, ease: "power1.inOut", repeat: -1, repeatDelay: 3 }),
          gsap.to(".cover__hint", { autoAlpha: 0.45, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }),
        ];
      });
    btn.addEventListener("pointerenter", () => !opened && gsap.to(halves, { scale: 1.035, duration: 0.35, ease: "power2.out" }));
    btn.addEventListener("pointerleave", () => !opened && gsap.to(halves, { scale: 1, duration: 0.35, ease: "power2.out" }));
  }

  // vụn sáp vàng bắn ra từ vết nứt, rơi theo trọng lực
  function crumbs() {
    const box = btn.getBoundingClientRect(), a = art.getBoundingClientRect();
    const cx = box.left - a.left + box.width * 0.72, cy = box.top - a.top + box.height * 0.5, s = box.width / 100;
    for (let i = 0; i < 14; i++) {
      const c = document.createElement("i");
      const sz = rand(2, 5.5) * s;
      Object.assign(c.style, {
        position: "absolute", left: `${cx}px`, top: `${cy + rand(-38, 38) * s}px`, width: `${sz}px`, height: `${sz * rand(0.6, 1)}px`,
        borderRadius: `${rand(20, 50)}% ${rand(30, 60)}%`, pointerEvents: "none",
        background: `linear-gradient(135deg, #fbe3a6, #c8933f 55%, #8a5a1f)`, boxShadow: "0 1px 1px rgba(2,16,34,.4)",
      });
      art.appendChild(c);
      const dir = Math.random() < 0.5 ? -1 : 1;
      gsap.timeline({ onComplete: () => c.remove() })
        .to(c, { x: dir * rand(14, 70) * s, rotation: rand(-360, 360), duration: 1.1, ease: "power1.out" }, 0)
        .to(c, { y: -rand(8, 30) * s, duration: 0.28, ease: "power2.out" }, 0)
        .to(c, { y: rand(70, 160) * s, duration: 0.82, ease: "power2.in" }, 0.28)
        .to(c, { autoAlpha: 0, duration: 0.3 }, 0.8);
    }
  }

  function open() {
    if (opened) return;
    opened = true;
    btn.disabled = true;
    if (!motion) { finish(); window.revealHero?.(0); return; }
    idle.forEach((t) => t.kill());

    // bản lề nằm ở mép thật của tấm thiệp đang hiển thị (trên điện thoại ảnh bị cắt hai bên)
    const a = art.getBoundingClientRect(), c = card.getBoundingClientRect(), u = a.width / 100;   // GSAP không tween được cqw → đổi ra px
    gsap.set(flapL, { transformOrigin: `${c.left - a.left}px 50%` });
    gsap.set(flapR, { transformOrigin: `${c.right - a.left}px 50%` });
    gsap.set([halfL, halfR], { transformOrigin: "72% 50%" });
    // phần ảnh bị cắt ngoài mép thiệp không thuộc cánh → cắt bỏ, nếu không khi xoay nó sẽ quét vào màn hình
    gsap.set(".flap__front, .flap__paper", { clipPath: `inset(0 ${a.right - c.right}px 0 ${c.left - a.left}px)` });

    const T = 0.62, D = 2.3;    // lúc cánh bắt đầu mở · thời gian mở
    gsap.timeline({ onComplete: finish })
      .to(".cover__hint, .seal-ring, .seal-shine", { autoAlpha: 0, duration: 0.3 }, 0)
      // nhấn xuống rồi bật nứt
      .to(halves, { scale: 0.94, duration: 0.13, ease: "power2.in" }, 0)
      .to(halves, { scale: 1.03, duration: 0.3, ease: "back.out(3)" }, 0.13)
      .add(crumbs, 0.16)
      .to(halfL, { x: -1.1 * u, y: 0.4 * u, rotation: -7, duration: 0.55, ease: "power3.out" }, 0.16)
      .to(halfR, { x: 1.3 * u, y: -0.2 * u, rotation: 8, duration: 0.55, ease: "power3.out" }, 0.16)
      // hai cánh mở ra phía người xem; cánh trái (nằm trên) đi trước một nhịp
      .to(flapL, { rotationY: -178, duration: D, ease: "power2.inOut" }, T)
      .to(flapR, { rotationY: 178, duration: D, ease: "power2.inOut" }, T + 0.16)
      // ánh sáng: mặt ngoài tối dần khi nghiêng ra, mặt trong sáng dần khi nằm phẳng
      .to(".flap__front .flap__dim", { opacity: 0.5, duration: D / 2, ease: "power1.in", stagger: 0.16 }, T)
      .fromTo(".flap__paper .flap__dim", { opacity: 0.6 }, { opacity: 0, duration: D / 2, ease: "power1.out", stagger: 0.16 }, T + D / 2)
      .to(".cover__back", { autoAlpha: 0, duration: 1, ease: "power1.inOut" }, T + 0.2)
      .to(".cover__shade", { opacity: 1, duration: 0.8, ease: "power1.out" }, T + 0.2)
      .to(".cover__shade", { opacity: 0, duration: 1, ease: "power1.inOut" }, T + 1)
      .call(() => window.revealHero?.(0), null, T + 0.35)
      .to(".cover__mat", { autoAlpha: 0, duration: 0.9, ease: "power1.inOut" }, T + D - 0.7)
      .to(".flap", { autoAlpha: 0, duration: 0.6, ease: "power1.in" }, T + D - 0.2);
  }
  btn.addEventListener("click", open);
})();
