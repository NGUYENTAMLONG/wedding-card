// ===== Section 3: Cô dâu & Chú rể — chuyển động theo cuộn + pháo hoa nhẹ =====
(() => {
  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  const once = (trigger, start = "top 80%") => ({ trigger, start, toggleActions: "play none none none" });
  const scrub = (trigger, start = "top 90%", end = "center 45%") => ({ trigger, start, end, scrub: 0.6 });

  // Tiêu đề
  gsap.timeline({ scrollTrigger: once(".couple .sec-title") })
    .from(".couple .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".couple .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".couple .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  // Mây cát tường: tự vẽ rồi trôi ngang ngược chiều nhau khi cuộn
  $$(".couple .cloud").forEach((c, i) => {
    gsap.timeline({ scrollTrigger: once(c, "top 90%") })
      .from($$("path", c), { drawSVG: 0, duration: 1.4, stagger: 0.15, ease: "power1.inOut" })
      .from($(".cloud__body", c), { fillOpacity: 0, duration: 0.8 }, "-=0.4");
    gsap.fromTo(c, { x: i % 2 ? 40 : -40 }, { x: i % 2 ? -40 : 40, ease: "none", scrollTrigger: { trigger: ".couple", start: "top bottom", end: "bottom top", scrub: true } });
  });

  // Hai ô cửa trượt vào từ hai bên; khung vàng & hoa văn tự vẽ theo cuộn; ảnh thu dần về đúng cỡ
  $$(".couple .person").forEach((p, i) => {
    const dir = i ? 1 : -1;
    gsap.from($(".window", p), { x: dir * 70, rotation: dir * 4, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: once(p, "top 85%") });
    gsap.from($$(".window__lines path", p), { drawSVG: 0, stagger: 0.12, ease: "none", scrollTrigger: scrub(p) });
    gsap.fromTo($(".window__img", p), { scale: 1.2, svgOrigin: "150 202" }, { scale: 1, svgOrigin: "150 202", ease: "none", scrollTrigger: scrub(p, "top bottom", "bottom 40%") }); // tâm vùng ảnh trong khung
    gsap.from($$("figcaption > *", p), { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: "power2.out", scrollTrigger: once($("figcaption", p), "top 88%") });
  });

  // Nút thắt đồng tâm tự vẽ từ trên xuống
  gsap.from(".couple .knot path", { drawSVG: 0, stagger: 0.15, ease: "none", scrollTrigger: scrub(".couple .pair", "top 75%", "center 50%") });
  gsap.from(".couple__wish", { autoAlpha: 0, letterSpacing: "0.8em", duration: 1.2, ease: "power3.out", scrollTrigger: once(".couple__wish", "top 92%") });

  addEventListener("load", () => ScrollTrigger.refresh());
})();

// ---------- Pháo hoa nhẹ nhàng (canvas), chỉ chạy khi section đang hiện trên màn hình ----------
(() => {
  if (reduce) return;
  const sec = $(".couple"), cv = $(".fireworks"), ctx = cv.getContext("2d");
  const COLORS = [["#ffe3a0", "#f6c25a"], ["#ffd1da", "#ff8fa3"], ["#fff4d6", "#ffe3a0"], ["#f6c25a", "#ff8fa3"]];
  let W = 0, H = 0, rockets = [], sparks = [], visible = false, raf = 0, timer = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = sec.clientWidth; H = sec.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(sec);

  // Bắn một quả: bay lên từ mép dưới phần đang nhìn thấy, nổ ở nửa trên khung nhìn
  function launch() {
    const r = sec.getBoundingClientRect();
    const top = Math.max(0, -r.top), bottom = Math.min(H, innerHeight - r.top);
    if (bottom - top < 120) return;
    const x = W * rand(0.12, 0.88), ty = top + (bottom - top) * rand(0.12, 0.42);
    rockets.push({ x, y: bottom, x0: x, y0: bottom, ty, t: 0, dur: rand(45, 60), drift: rand(-30, 30) });
  }
  function burst(x, y) {
    const [c1, c2] = COLORS[Math.floor(rand(0, COLORS.length))], n = Math.round(rand(46, 64));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.06, 0.06), sp = rand(1.4, 3);
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: rand(0.008, 0.013), r: rand(1.3, 2.4), c: i % 3 ? c1 : c2, tw: Math.random() < 0.3 });
    }
  }
  function frame() {
    // xoá mờ khung trước → vệt đuôi mềm
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    rockets = rockets.filter((k) => {
      k.t++;
      const e = 1 - Math.pow(1 - k.t / k.dur, 3); // chậm dần khi lên cao
      k.x = k.x0 + k.drift * e; k.y = k.y0 + (k.ty - k.y0) * e;
      ctx.globalAlpha = 0.9; ctx.fillStyle = "#ffe9b8";
      ctx.beginPath(); ctx.arc(k.x, k.y, 1.6, 0, Math.PI * 2); ctx.fill();
      if (k.t >= k.dur) { burst(k.x, k.y); return false; }
      return true;
    });
    sparks = sparks.filter((s) => {
      s.vx *= 0.985; s.vy = s.vy * 0.985 + 0.03; s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      if (s.life <= 0) return false;
      ctx.globalAlpha = s.tw ? s.life * (0.5 + 0.5 * Math.sin(s.life * 40)) : s.life;
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      return true;
    });
    ctx.globalAlpha = 1;
    raf = visible || rockets.length || sparks.length ? requestAnimationFrame(frame) : 0;
    if (!raf) ctx.clearRect(0, 0, W, H);
  }
  function schedule() {
    clearTimeout(timer);
    if (!visible) return;
    if (!document.hidden) launch();
    timer = setTimeout(schedule, rand(1300, 2300));
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { resize(); schedule(); if (!raf) raf = requestAnimationFrame(frame); }
  }, { threshold: 0.2 }).observe(sec);
})();
