// ===== Section 5 — Lịch trình: vòng hoa trên/dưới rủ vào, biểu tượng vẽ nét rồi hiện chữ, cánh hoa rơi, bướm đậu trên hoa =====
(() => {
  const sec = $(".sched");
  if (!sec || !window.gsap) return;
  const card = $(".sched__card", sec), fauna = $(".sched__fauna", sec);

  // tâm các bông lớn trong ảnh vòng hoa (% rộng, % cao) — chỗ bướm đậu
  const BLOOMS = { "garland-top": [[43.9, 33.1], [64.3, 36.1]], "garland-bottom": [[40.1, 65.1], [60.8, 68.3]] };
  const spots = [];
  const place = () => {
    const c = card.getBoundingClientRect();
    spots.length = 0;
    $$(".sched__garland", card).forEach((img) => {
      const r = img.getBoundingClientRect(), key = img.src.includes("garland-top") ? "garland-top" : "garland-bottom";
      BLOOMS[key].forEach(([px, py]) => spots.push({ x: r.left - c.left + (px / 100) * r.width, y: r.top - c.top + (py / 100) * r.height, fly: null }));
    });
  };
  const freeSpot = () => {
    place();
    const free = spots.filter((s) => !s.fly);
    return free[Math.floor(Math.random() * free.length)];
  };

  if (reduce) return [0, 1, 2].forEach((i) => butterfly(fauna, i, freeSpot));
  gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, MotionPathPlugin);

  // ---------- Vòng hoa + tiêu đề ----------
  const head = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
    .from(".sched__garland--top", { y: -50, autoAlpha: 0, rotation: -2, duration: 1.8, ease: "power2.out" }, 0)
    .from(".sched__garland--bottom", { y: 50, autoAlpha: 0, rotation: 2, duration: 1.8, ease: "power2.out" }, 0.15)
    .from(".sched__title", { y: 20, autoAlpha: 0, duration: 1.2 }, 0.5)
    .fromTo(".sched__sub", { autoAlpha: 0, letterSpacing: "0.55em" }, { autoAlpha: 1, letterSpacing: "0.3em", duration: 1.3 }, 0.75)
    .add(() => {
      // gió nhẹ: hai vòng hoa đung đưa lệch pha
      gsap.to(".sched__garland--top", { rotation: 0.6, transformOrigin: "50% 0%", duration: 5, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".sched__garland--bottom", { rotation: -0.6, transformOrigin: "50% 100%", duration: 5.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
      window.fallPetals?.(card, 8);
      [0, 1, 2].forEach((i) => butterfly(fauna, i, freeSpot));
    }, 1.2);
  ScrollTrigger.create({ trigger: card, start: "top 75%", once: true, onEnter: () => head.play() });

  // ---------- Từng mục: biểu tượng nảy + vẽ nét, tô màu, rồi chữ trượt lên ----------
  $$(".ev", card).forEach((ev) => {
    const icon = $(".ev__icon", ev), strokes = $$("path, circle", icon);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .from(icon, { scale: 0.6, rotation: -12, autoAlpha: 0, duration: 1, ease: "back.out(1.8)", transformOrigin: "50% 60%" }, 0)
      .from(strokes, { drawSVG: 0, duration: 1.3, ease: "power1.inOut", stagger: 0.08 }, 0.1)
      .from($$(".ev-fill", icon), { fillOpacity: 0, duration: 0.8, ease: "power1.out" }, 0.9)
      .from([...ev.children].filter((n) => n !== icon), { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.5);
    ScrollTrigger.create({ trigger: ev, start: "top 85%", once: true, onEnter: () => tl.play() });
  });
})();
