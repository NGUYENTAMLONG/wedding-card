// ===== Section 7 — Địa điểm: mảng màu nước loang dần trên nền, dải hoa treo đung đưa, chữ viết nét, bản đồ theo từng nơi =====
// ---------- Chữ vẽ nét (dùng chung, section 9 cũng gọi): <svg class="draw"><text>…</text></svg> — khung SVG ôm sát chữ, đo sau khi phông tải xong ----------
function fit(svg) {
  const b = $("text", svg).getBBox();
  if (b.width) svg.setAttribute("viewBox", `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`);
}
const write = (svg, dur = 2) => gsap.timeline()
  .fromTo($("text", svg), { strokeDashoffset: 1500, fillOpacity: 0 }, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" })
  .to($("text", svg), { fillOpacity: 1, duration: 0.9, ease: "power1.out" }, dur * 0.55);

(() => {
  const card = $(".loc__card");
  if (!card) return;
  const motion = window.gsap && !reduce;

  // ---------- Mảng màu nước: đường cong kín lồi lõm ngẫu nhiên, mép đậm (sắc tố đọng), lòng nhạt ----------
  const shape = (n = 14) => {
    const P = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2, r = 42 + rand(-9, 7);
      return [r * Math.cos(a), r * Math.sin(a)];
    });
    const f = (p) => p.map((v) => v.toFixed(1)).join(" ");
    return `M${f(P[0])}` + P.map((b, k) => {   // Catmull-Rom → Bézier
      const a = P[(k + n - 1) % n], c = P[(k + 1) % n], e = P[(k + 2) % n];
      return `C${f([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${f([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${f(c)}`;
    }).join("") + "Z";
  };
  const TONES = ["#af4248", "#b5525a", "#c9626a", "#d98a8f", "#e8a5ab", "#f4bfc4"];
  // [x %, y %, rộng (% thẻ), sắc độ, độ đậm] — dồn về mép & góc, giữa thẻ chỉ phớt nhẹ để chữ dễ đọc
  const SPOTS = [[4, 16, 70, 2, 0.75], [96, 30, 60, 0, 0.5], [2, 50, 56, 3, 0.85], [98, 60, 64, 1, 0.6], [50, 46, 100, 5, 0.55],
    [8, 80, 62, 0, 0.45], [92, 88, 70, 3, 0.7], [70, 70, 46, 4, 0.4], [30, 30, 40, 4, 0.3], [62, 8, 44, 5, 0.5]];
  const wash = $(".loc__wash", card);
  wash.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
    <filter id="c7-wc" x="-25%" y="-25%" width="150%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="3" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1.3" result="ga"/>
      <feComposite in="d" in2="ga" operator="in" result="p"/>
      <feGaussianBlur in="p" stdDeviation=".35"/></filter>
    <filter id="c7-bleed" x="-40%" y="-40%" width="180%" height="180%">
      <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="11" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="4.5"/></filter></defs></svg>` +
    SPOTS.map(([x, y, w, t, o], i) => {
      const c = TONES[t], body = shape(), bloom = shape(11);
      const bx = rand(-12, 12).toFixed(1), by = rand(-12, 12).toFixed(1);
      return `<svg viewBox="-60 -60 120 120" style="left:${x}%;top:${y}%;width:${w}cqw;opacity:${o}" data-o="${o}">
        <defs><radialGradient id="c7-g${i}" cx="${rand(0.35, 0.65).toFixed(2)}" cy="${rand(0.35, 0.65).toFixed(2)}" r=".6">
          <stop offset="0" stop-color="${c}" stop-opacity=".12"/><stop offset=".6" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity=".7"/></radialGradient></defs>
        <path d="${body}" transform="scale(1.06)" fill="${c}" fill-opacity=".28" filter="url(#c7-bleed)"/>
        <g filter="url(#c7-wc)">
          <path d="${body}" fill="url(#c7-g${i})" stroke="${c}" stroke-width="1.2" stroke-opacity=".7"/>
          <path d="${bloom}" transform="translate(${bx} ${by}) scale(.5)" fill="#fff" fill-opacity=".14" stroke="${c}" stroke-width="1.6" stroke-opacity=".45"/></g></svg>`;
    }).join("");
  const blots = $$(":scope > svg[viewBox]", wash);

  // ---------- Chọn nơi: đổi nội dung, bản đồ và nút chỉ đường ----------
  const tabs = $$(".loc__tab", card), panels = $$(".place", card), map = $(".loc__map", card), frame = $("iframe", map), go = $(".loc__go", card);
  let cur = 0, busy = false;
  function reveal(p) {
    fit($(".draw", p));
    if (!motion) return;
    return gsap.timeline({ defaults: { ease: "power3.out" } })
      .from($(".place__kicker", p), { y: 10, autoAlpha: 0, duration: 0.7 }, 0)
      .add(write($(".draw", p), 1.6), 0.1)
      .from([$(".place__addr", p), $(".place__note", p)], { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.15 }, 0.6);
  }
  function show(i, focus) {
    if (i === cur || busy) return;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    if (focus) tabs[i].focus();
    const old = panels[cur], p = panels[i], q = encodeURIComponent(p.dataset.q);
    cur = i;
    const swap = () => {
      old.hidden = true; p.hidden = false;
      frame.src = `https://maps.google.com/maps?q=${q}&z=16&output=embed`;
      go.href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
      go.setAttribute("aria-label", `Chỉ đường tới ${$(".place__name .sr-only", p).textContent}`);
      reveal(p);
      if (motion) gsap.fromTo(map, { autoAlpha: 0.25, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out", onComplete: () => (busy = false) });
      else busy = false;
    };
    busy = true;
    if (!motion) return swap();
    gsap.to([old, map], { autoAlpha: 0, y: -6, duration: 0.28, ease: "power2.in", onComplete: () => { gsap.set(old, { clearProps: "all" }); swap(); } });
  }
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
  $(".loc__tabs", card).addEventListener("keydown", (e) => {   // ← → Home End như tablist chuẩn
    const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    show((k + tabs.length) % tabs.length, true);
  });

  // ---------- Xuất hiện khi cuộn tới ----------
  document.fonts.ready.then(() => {
    fit($(".loc__title .draw", card));
    fit($(".draw", panels[0]));
    if (!motion) return;
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      // dải hoa thả xuống, đung đưa rồi dừng như vật treo thật
      .from(".loc__hang", { y: -70, rotation: -4, autoAlpha: 0, duration: 2.6, ease: "elastic.out(0.9, 0.45)" }, 0)
      .from(".loc__garland", { y: 50, autoAlpha: 0, duration: 1.8, ease: "power2.out" }, 0.2)
      // màu nước chạm giấy rồi loang rộng dần
      .fromTo(blots, { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: (i, el) => +el.dataset.o, duration: () => rand(4, 6), ease: "expo.out", stagger: { each: 0.3, from: "random" } }, 0)
      .add(write($(".loc__title .draw", card), 2.2), 0.6)
      .from(".loc__intro", { y: 14, autoAlpha: 0, duration: 1 }, 1.5)
      .from(".loc__tab", { y: 12, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 1.7)
      .add(reveal(panels[0]), 1.9)
      .fromTo(map, { clipPath: "inset(0% 0% 100% 0% round 20px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.3, ease: "power2.inOut", clearProps: "clipPath" }, 2.2)
      .from(go, { y: 12, autoAlpha: 0, duration: 0.8 }, 2.8)
      .add(() => {
        gsap.to(".loc__hang", { rotation: 0.8, duration: 4.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.to(".loc__garland", { rotation: -0.6, transformOrigin: "50% 100%", duration: 5.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
        blots.forEach((b) => gsap.to(b, { scale: rand(1.03, 1.07), rotation: rand(-4, 4), duration: rand(8, 13), yoyo: true, repeat: -1, ease: "sine.inOut" }));   // màu còn ướt, loang thêm chút
        window.fallPetals?.(card, 8);
      }, 2.6);
    ScrollTrigger.create({ trigger: card, start: "top 75%", once: true, onEnter: () => tl.play() });
  });
})();
