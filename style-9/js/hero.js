// ===== Section 2 — Thiệp mời: chạy ngay khi bìa mở. Đôi én bay vào, vầng mặt trời toả tia quanh ảnh, hướng dương nở, chữ viết nét =====
(() => {
  const hero = $(".hero");
  if (!hero) return;
  const title = $(".hero__title .draw"), raysSvg = $(".sunframe__rays");
  const motion = window.gsap && !reduce;

  // tia nắng quanh ảnh: 60 tia dài ngắn xen kẽ
  raysSvg.innerHTML = Array.from({ length: 60 }, (_, i) => {
    const a = (i * Math.PI) / 30, r2 = i % 5 === 0 ? 98 : i % 2 ? 86 : 91, f = (r, t) => (100 + r * t).toFixed(2);
    return `<path class="orn" d="M${f(80, Math.cos(a))} ${f(80, Math.sin(a))}L${f(r2, Math.cos(a))} ${f(r2, Math.sin(a))}"/>`;
  }).join("");

  document.fonts.ready.then(() => fit(title));
  if (!motion) return;
  gsap.registerPlugin(DrawSVGPlugin);

  const birds = $(".hero__birds"), photo = $(".sunframe__photo"), blooms = $$(".bloom"), aisle = $(".hero__aisle");
  const rays = $$(".orn", raysSvg), heart = $(".hero__names .orn"), body = $$(".hero__body > *:not(.hero__names)");
  gsap.set([birds, photo, blooms, ".hero__kicker", ".hero__lead", ".hero__names span", body, aisle], { autoAlpha: 0 });
  gsap.set([rays, heart], { drawSVG: "0%" });
  gsap.set($("text", title), { fillOpacity: 0, strokeDashoffset: 1500 });

  let played = false;
  window.revealHero = () => {
    if (played) return;
    played = true;
    document.fonts.ready.then(() => {
      fit(title);
      const u = hero.offsetWidth / 100;   // 1cqw tính ra px (GSAP không tween được cqw)
      gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: idle })
        .fromTo(photo, { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
        // đôi én lượn vào từ góc trên trái
        .fromTo(birds, { autoAlpha: 0, x: -30 * u, y: 10 * u, rotation: 10, scale: 0.8 }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 2.4, ease: "power2.out" }, 0.2)
        .to(rays, { drawSVG: "0% 100%", duration: 0.9, ease: "power2.out", stagger: 0.025 }, 0.6)
        .fromTo(blooms, { autoAlpha: 0, scale: 0.5, rotation: (i) => (i ? 30 : -30) }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.8, ease: "back.out(1.3)", stagger: 0.2 }, 0.8)
        .fromTo(".hero__kicker", { autoAlpha: 0, letterSpacing: "0.9em" }, { autoAlpha: 1, letterSpacing: "0.5em", duration: 1.4 }, 0.8)
        .add(write(title, 2.4), 1)
        .fromTo(".hero__lead", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1 }, 2.2)
        .fromTo(".hero__names span", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.2 }, 2)
        .to(heart, { drawSVG: "0% 100%", duration: 1.4, ease: "power1.inOut" }, 2.2)
        .fromTo(body, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.18 }, 2.6);
      // lễ đường hiện khi cuộn tới
      ScrollTrigger.create({ trigger: aisle, start: "top 92%", once: true, onEnter: () =>
        gsap.fromTo(aisle, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 2, ease: "power3.out" }) });
    });
  };

  // tia nắng xoay chậm, én liệng, hoa đung đưa — chỉ chạy khi section còn trên màn hình
  function idle() {
    const u = hero.offsetWidth / 100;
    const loops = [
      gsap.to(birds, { y: -1.8 * u, x: 1.2 * u, rotation: -1.6, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" }),
      gsap.to(raysSvg, { rotation: 360, transformOrigin: "50% 50%", duration: 140, repeat: -1, ease: "none" }),
      ...blooms.map((b, i) => gsap.to(b, { rotation: i ? -2.5 : 3, duration: 4 + i, yoyo: true, repeat: -1, ease: "sine.inOut" })),
    ];
    ScrollTrigger.create({ trigger: hero, start: "top bottom", end: "bottom top", onToggle: (st) => loops.forEach((t) => (st.isActive ? t.resume() : t.pause())) });
  }
})();
