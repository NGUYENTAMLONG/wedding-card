// ===== Section 8: Tường cổ & hai tờ cáo thị bản đồ — tường hiện lên, giấy "dán" vào, dấu son đóng xuống =====
(() => {
  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  gsap.timeline({ scrollTrigger: { trigger: ".location .sec-title", start: "top 80%" } })
    .from(".location .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".location .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".location .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  gsap.timeline({ scrollTrigger: { trigger: ".wall", start: "top 75%" } })
    .from(".wall", { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out" })
    // giấy áp vào tường: hơi to & nghiêng hơn rồi miết phẳng xuống
    .from(".notice", { scale: 1.12, rotation: (i) => (i ? "+=6" : "-=6"), y: -16, autoAlpha: 0, duration: 0.7, stagger: 0.25, ease: "power3.out" }, 0.5)
    .from(".notice__seal", { scale: 2.4, autoAlpha: 0, duration: 0.35, stagger: 0.25, ease: "power4.in" }, 1.3)
    .from(".location__hint", { autoAlpha: 0, duration: 0.8 }, 1.6);
})();
