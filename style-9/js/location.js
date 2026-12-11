// ===== Section 7 — Địa điểm: chọn nơi tổ chức → đổi nội dung, bản đồ và nút chỉ đường; hàng dừa cọ đung đưa dưới chân =====
(() => {
  const sec = $(".loc");
  if (!sec) return;
  const motion = window.gsap && !reduce;
  const tabs = $$(".loc__tab", sec), panels = $$(".place", sec), map = $(".loc__map", sec), frame = $("iframe", map), go = $(".loc__go", sec);
  let cur = 0, busy = false;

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
      go.setAttribute("aria-label", `Chỉ đường tới ${$(".place__name", p).textContent}`);
      if (!motion) return void (busy = false);
      gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => (busy = false) })
        .fromTo($$(":scope > *", p), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 }, 0)
        .fromTo(map, { autoAlpha: 0.25, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out" }, 0.1);
    };
    busy = true;
    if (!motion) return swap();
    gsap.to([old, map], { autoAlpha: 0, y: -6, duration: 0.28, ease: "power2.in", onComplete: () => { gsap.set(old, { clearProps: "all" }); swap(); } });
  }
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
  $(".loc__tabs", sec).addEventListener("keydown", (e) => {   // ← → Home End như tablist chuẩn
    const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    show((k + tabs.length) % tabs.length, true);
  });

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);
  const palms = $(".loc__palms", sec);
  gsap.set(palms, { autoAlpha: 0 });
  ScrollTrigger.create({ trigger: $(".loc__card", sec), start: "top 70%", once: true, onEnter: () =>
    gsap.fromTo(map, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut", delay: 0.5, clearProps: "clipPath" }) });
  ScrollTrigger.create({ trigger: palms, start: "top 98%", once: true, onEnter: () => {
    gsap.fromTo(palms, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 2, ease: "power3.out" });
    $$("img", palms).forEach((p, i) => gsap.fromTo(p, { rotation: -0.8 }, { rotation: 0.8, duration: 3.6 + i * 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  } });
})();
