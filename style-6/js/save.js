// ===== Section 2 — Save the Date: cành hoa nét mảnh ở góc thiệp, cánh hoa rơi, hiệu ứng xuất hiện khi bìa mở =====
(() => {
  // ---------- Cành hoa đào nét mảnh (vẽ cho góc dưới-trái, CSS lật cho các góc khác) ----------
  const leaf = (x, y, a, l) =>
    `<path class="sp-line sp-leaf" transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${l * 0.3} ${-l * 0.32} ${l * 0.72} ${-l * 0.3} ${l} 0C${l * 0.72} ${l * 0.3} ${l * 0.3} ${l * 0.32} 0 0ZM${l * 0.1} 0H${l * 0.78}"/>`;
  const petal = "M0 0C-5 -3 -7.5 -11 -3.5 -14.5C-1.8 -15.6 -.6 -14.6 0 -13.4C.6 -14.6 1.8 -15.6 3.5 -14.5C7.5 -11 5 -3 0 0Z";
  const bloom = (x, y, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="sp-bloom">${[0, 72, 144, 216, 288]
      .map((a) => `<path class="sp-line sp-petal" transform="rotate(${a})" d="${petal}"/>`).join("")}${[18, 90, 162, 234, 306]
      .map((a) => `<path class="sp-line" transform="rotate(${a})" d="M0 0V-6.5"/><circle class="sp-dot" transform="rotate(${a})" cx="0" cy="-7.2" r=".9"/>`).join("")}<circle class="sp-dot" r="2"/></g></g>`;
  const bud = (x, y, r, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="sp-bloom"><path class="sp-line sp-petal" d="M0 0C-3.4 -3 -3.6 -8.5 0 -12C3.6 -8.5 3.4 -3 0 0Z"/><path class="sp-line" d="M0 1C-2.6 -1 -3.4 -3.6 -2.6 -5.6M0 1C2.6 -1 3.4 -3.6 2.6 -5.6"/></g></g>`;
  const SPRIG = `<svg viewBox="0 0 100 100">
    <path class="sp-line sp-stem" d="M3 97C22 93 42 91 62 85S88 72 98 64"/>
    <path class="sp-line sp-stem" d="M3 97C5 78 9 58 15 40S25 12 30 3"/>
    <path class="sp-line sp-stem" d="M40 90C45 82 50 78 57 75"/>
    <path class="sp-line sp-stem" d="M10 63C16 59 21 54 24 47"/>
    ${leaf(27, 93, -28, 14)}${leaf(50, 88, 22, 12)}${leaf(76, 79, -52, 11)}${leaf(87, 71, 8, 9)}
    ${leaf(8, 74, -118, 13)}${leaf(12, 52, -48, 11)}${leaf(20, 27, -128, 10)}${leaf(25, 16, -58, 8)}
    ${bloom(20, 80, 1.05, 10)}${bloom(57, 74, 0.72, -20)}${bloom(24, 46, 0.6, 30)}
    ${bud(98, 64, 62, 0.9)}${bud(30, 3, 18, 0.8)}${bud(44, 84, -10, 0.6)}
  </svg>`;
  $$(".sprig").forEach((el) => (el.innerHTML = SPRIG));

  if (!window.gsap) return;
  gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);
  const lines = (sel) => $$(`${sel} .sp-line`);

  // ---------- Cánh hoa rơi chậm trong section ----------
  const save = $(".save");
  const PETAL = `<svg viewBox="0 0 20 20"><path d="M10 1C15 3 18 8 16 14C14 18.5 8 19.5 5 16C1.5 12 3 4 10 1Z" fill="#f4bfc4"/><path d="M10 1C9 7 8.5 12 5 16" stroke="#e39aa1" stroke-width=".8" fill="none"/></svg>`;
  // dùng chung: section nào muốn có cánh hoa rơi thì gọi window.fallPetals(khung, số cánh)
  function petals(box = save, n = 9) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div");
      p.className = "petal"; p.innerHTML = PETAL; p.setAttribute("aria-hidden", "true");
      box.appendChild(p);
      const fall = () => {
        const w = box.clientWidth, h = box.clientHeight, s = rand(0.6, 1.15);
        gsap.set(p, { x: rand(0, w), y: -30, scale: s, rotation: rand(0, 360), autoAlpha: rand(0.55, 0.9) });
        const dur = rand(14, 22) * (h / 1400);
        gsap.to(p, { y: h + 30, duration: dur, ease: "none", onComplete: fall });
        gsap.to(p, { x: `+=${rand(-80, 80)}`, rotation: `+=${rand(-260, 260)}`, duration: dur, ease: "sine.inOut" });
        gsap.to(p, { rotationX: rand(140, 320), duration: rand(2.5, 4), ease: "sine.inOut", yoyo: true, repeat: Math.ceil(dur / 3) });
      };
      gsap.delayedCall(rand(0, 12), fall);
    }
  }
  window.fallPetals = petals;

  // ---------- Trạng thái chờ (trước khi mở bìa) ----------
  if (!reduce) {
    gsap.set(lines(".save__card > .sprig"), { drawSVG: 0 });
    gsap.set(".save__card > .sprig .sp-petal, .save__card > .sprig .sp-leaf", { fillOpacity: 0 });
    gsap.set(".save__card > .sprig .sp-bloom", { scale: 0, transformOrigin: "50% 100%" });
    gsap.set([".save__kicker", ".save__parents", ".save__invite", ".when > *", ".when__month", ".when__lunar"], { autoAlpha: 0 });
    gsap.set(".wreath__img", { autoAlpha: 0, scale: 0.82, rotation: -10, transformOrigin: "53% 49%" });
    gsap.set(".wreath__names > *", { autoAlpha: 0 });
  }

  // gọi từ cover.js lúc hai cánh bắt đầu mở
  window.revealSave = (delay = 0) => {
    if (reduce) return;
    gsap.timeline({ delay, defaults: { ease: "power3.out" } })
      .from(".save__card", { scale: 0.955, duration: 2.4, ease: "power2.out", transformOrigin: "50% 30vh", clearProps: "transform" }, 0)
      .to(".wreath__img", { autoAlpha: 1, scale: 1, rotation: 0, duration: 2.2, ease: "power2.out" }, 0.3)
      .fromTo(".save__kicker", { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1 }, 0.6)
      .fromTo(".save__parents", { autoAlpha: 0, letterSpacing: "0.6em" }, { autoAlpha: 1, letterSpacing: "0.3em", duration: 1.4 }, 0.75)
      .fromTo(".wreath__names span", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.35 }, 1.1)
      .fromTo(".wreath__names i", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(2)" }, 1.35)
      .to(lines(".save__card > .sprig"), { drawSVG: "100%", duration: 2.2, ease: "power1.inOut", stagger: { each: 0.015, from: "start" } }, 0.5)
      .to(".save__card > .sprig .sp-petal, .save__card > .sprig .sp-leaf", { fillOpacity: 1, duration: 1.2, ease: "power1.out" }, 1.8)
      .to(".save__card > .sprig .sp-bloom", { scale: 1, duration: 1, ease: "back.out(2)", stagger: 0.06 }, 1.4)
      .fromTo(".save__invite", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 1.6)
      .fromTo(".when > *", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.14 }, 1.8)
      .fromTo([".when__month", ".when__lunar"], { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12 }, 2.1)
      .add(() => {
        gsap.to(".wreath__img", { rotation: 0.9, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 });   // gió nhẹ, vẫn không chạm chữ
        petals();
      }, 2.4);
  };

  // ---------- Phần dưới: hiện khi cuộn tới ----------
  if (reduce) return;
  const onView = (trigger, tl) => ScrollTrigger.create({ trigger, start: "top 82%", once: true, onEnter: () => tl.play() });
  onView(".divider", gsap.timeline({ paused: true }).from(".divider path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut", stagger: 0.1 }));
  onView(".arch", gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
    .from(".arch__photo", { clipPath: "inset(100% 0 0 0 round 999px 999px 4px 4px)", duration: 1.5, ease: "power2.inOut" }, 0)
    .from(".arch__photo img", { scale: 1.25, duration: 2.2 }, 0)
    .from(".arch__line path", { drawSVG: "50% 50%", duration: 1.8, ease: "power2.inOut", stagger: 0.2 }, 0.3)
    .from(lines(".arch .sprig"), { drawSVG: 0, duration: 1.8, ease: "power1.inOut", stagger: 0.012 }, 0.7)
    .from(".arch .sp-petal, .arch .sp-leaf", { fillOpacity: 0, duration: 1 }, 1.6)
    .from(".arch .sp-bloom", { scale: 0, transformOrigin: "50% 100%", duration: 0.9, ease: "back.out(2)", stagger: 0.05 }, 1.3)
    .from(".arch figcaption", { y: 14, autoAlpha: 0, duration: 1 }, 1.5));
  onView(".venue", gsap.timeline({ paused: true }).from(".venue > *", { y: 16, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }));
})();
