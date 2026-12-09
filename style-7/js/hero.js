// ===== Section 2 — Thiệp mời: chạy ngay khi bìa mở. Cửa sổ trăng hiện, phượng sà vào, rồng trồi lên, mây vàng trôi, chữ viết nét =====
(() => {
  const hero = $(".hero");
  if (!hero) return;
  const title = $(".hero__title .draw"), hy = $(".hero__names .hy text");
  const motion = window.gsap && !reduce;
  document.fonts.ready.then(() => fit(title));
  if (!motion) return;
  gsap.registerPlugin(DrawSVGPlugin);

  const phoenix = $(".hero__phoenix"), dragon = $(".hero__dragon"), clouds = $$(".cloud", hero), moon = $(".moon");
  const body = $$(".hero__body > *:not(.hero__names)");
  gsap.set([phoenix, dragon, clouds, moon, ".hero__kicker", ".hero__lead", ".hero__names span", body], { autoAlpha: 0 });
  gsap.set(hy, { strokeDashoffset: 600, fillOpacity: 0 });
  gsap.set($$(".orn", hero), { drawSVG: "50% 50%" });
  gsap.set($("text", title), { fillOpacity: 0, strokeDashoffset: 1500 });

  let played = false;
  window.revealHero = () => {
    if (played) return;
    played = true;
    document.fonts.ready.then(() => {
      fit(title);
      const u = hero.offsetWidth / 100;   // 1cqw tính ra px (GSAP không tween được cqw)
      gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: idle })
        .fromTo(moon, { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
        .to($$(".moon__halo .orn", hero), { drawSVG: "0% 100%", duration: 2.2, ease: "power2.inOut", stagger: 0.25 }, 0.3)
        // phượng sà xuống từ góc trên trái theo đường cong, rồng trồi lên từ mép phải
        .fromTo(phoenix, { autoAlpha: 0, x: -26 * u, y: -14 * u, rotation: -14, scale: 0.85 }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 2.2, ease: "power2.out" }, 0.2)
        .fromTo(dragon, { autoAlpha: 0, x: 14 * u, y: 18 * u }, { autoAlpha: 1, x: 0, y: 0, duration: 2.2, ease: "power2.out" }, 0.4)
        .fromTo(clouds, { autoAlpha: 0, x: (i) => (i % 2 ? 1 : -1) * 16 * u }, { autoAlpha: 1, x: 0, duration: 2.4, stagger: 0.15, ease: "power2.out" }, 0.5)
        .to($$(".fret .orn", hero), { drawSVG: "0% 100%", duration: 1.8, ease: "power2.inOut", stagger: 0.08 }, 0.6)
        .fromTo(".hero__kicker", { autoAlpha: 0, letterSpacing: "0.9em" }, { autoAlpha: 1, letterSpacing: "0.5em", duration: 1.4 }, 0.8)
        .add(write(title, 2.4), 1)
        .fromTo(".hero__lead", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1 }, 2.2)
        .fromTo(".hero__names span", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.2 }, 2)
        .to(hy, { strokeDashoffset: 0, duration: 1.5, ease: "power1.inOut" }, 2.2)
        .to(hy, { fillOpacity: 1, duration: 0.8 }, 3.1)
        .fromTo(body, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.18 }, 2.6);
    });
  };

  // nhịp "thở" nhẹ: phượng lượn, rồng uốn, mây trôi qua lại — chỉ chạy khi section còn trên màn hình
  function idle() {
    const u = hero.offsetWidth / 100;
    const loops = [
      gsap.to(phoenix, { y: -1.6 * u, rotation: 2, duration: 3.6, yoyo: true, repeat: -1, ease: "sine.inOut" }),
      gsap.to(dragon, { y: 1.4 * u, rotation: -1.5, duration: 4.4, yoyo: true, repeat: -1, ease: "sine.inOut" }),
      ...clouds.map((c, i) => gsap.to(c, { x: (i % 2 ? -1 : 1) * rand(2.5, 4) * u, duration: rand(6, 9), yoyo: true, repeat: -1, ease: "sine.inOut" })),
    ];
    window.ScrollTrigger && ScrollTrigger.create({ trigger: hero, start: "top bottom", end: "bottom top", onToggle: (st) => loops.forEach((t) => (st.isActive ? t.resume() : t.pause())) });
  }
})();
