// ===== Section 9 — Quà mừng & lời cảm ơn: chạm cặp bao lì xì → rung nhẹ, bung ánh kim tuyến, phong bao lùi lại nhường chỗ thẻ mã QR =====
(() => {
  const sec = $(".gift");
  if (!sec) return;
  const stage = $(".lixi__stage", sec), btn = $(".lixi__open", stage), img = $(".lixi__img", btn), glow = $(".lixi__glow", stage), hint = $(".lixi__hint", stage);
  const qr = $("#qrcard"), closeBtn = $(".qrcard__close", qr), status = $(".qrcard__status", qr);
  const motion = window.gsap && !reduce;

  // ---------- Mã QR minh hoạ (29×29 ô, 3 mắt định vị, vạch định thời, giữa là chữ 囍) ----------
  function fakeQR(seed) {
    let h = 0;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 2654435761);
    const rnd = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const N = 29, eye = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    const inBox = (x, y, x0, y0, s) => x >= x0 && x < x0 + s && y >= y0 && y < y0 + s;
    let d = eye(0, 0) + eye(N - 7, 0) + eye(0, N - 7) + "M20 20h5v5h-5zM21 21v3h3v-3zM22 22h1v1h-1z";
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (inBox(x, y, 0, 0, 8) || inBox(x, y, N - 8, 0, 8) || inBox(x, y, 0, N - 8, 8) || inBox(x, y, 20, 20, 5) || inBox(x, y, 10, 10, 9)) continue;
      if (y === 6 || x === 6 ? (x + y) % 2 === 0 : rnd() < 0.48) d += `M${x} ${y}h1v1h-1z`;
    }
    return `<svg viewBox="0 0 29 29" aria-hidden="true"><path fill="#4a0a0e" fill-rule="evenodd" shape-rendering="crispEdges" d="${d}"/>` +
      `<rect x="10.6" y="10.6" width="7.8" height="7.8" rx="1.2" fill="#b3242a"/>` +
      `<text x="14.5" y="17.4" text-anchor="middle" font-size="6.4" font-weight="900" fill="#fbe3a6" font-family="Noto Serif TC, Noto Serif CJK TC, serif">囍</text></svg>`;
  }
  $$(".qr", qr).forEach((q) => { if (!q.children.length) q.innerHTML = fakeQR(q.dataset.seed); });

  // ---------- Sao chép số tài khoản ----------
  $$(".qr-row__copy", qr).forEach((b) => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.acc);
      $$(".qr-row__copy", qr).forEach((o) => { o.classList.remove("is-done"); o.textContent = "Sao chép số TK"; });
      b.classList.add("is-done"); b.textContent = "Đã sao chép";
      status.textContent = "";
    } catch {
      status.textContent = "Không sao chép được, quý khách vui lòng ghi lại số tài khoản.";
    }
  }));

  // kim tuyến vàng bắn ra từ phong bao
  function sparkle() {
    const r = btn.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height * 0.45, k = r.width / 100;
    for (let i = 0; i < 22; i++) {
      const p = document.createElement("i"), sz = rand(1.4, 3.4) * k, a = rand(0, Math.PI * 2), dist = rand(30, 70) * k;
      Object.assign(p.style, { position: "absolute", zIndex: 4, left: `${cx}px`, top: `${cy}px`, width: `${sz}px`, height: `${sz}px`, pointerEvents: "none",
        background: "radial-gradient(circle, #fff6d8, #f0c862 55%, rgba(240,200,98,0) 72%)", borderRadius: "50%" });
      stage.appendChild(p);
      gsap.timeline({ onComplete: () => p.remove() })
        .to(p, { x: Math.cos(a) * dist, y: Math.sin(a) * dist - 10 * k, duration: rand(0.8, 1.3), ease: "power3.out" }, 0)
        .to(p, { y: `+=${rand(10, 25) * k}`, autoAlpha: 0, duration: 0.7, ease: "power1.in" }, 0.7);
    }
  }

  const open = () => { qr.hidden = false; btn.setAttribute("aria-expanded", "true"); };
  const shut = () => { qr.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus({ preventScroll: true }); };

  if (!motion) {
    btn.addEventListener("click", () => { open(); btn.hidden = hint.hidden = true; qr.focus(); });
    closeBtn.addEventListener("click", () => { btn.hidden = hint.hidden = false; shut(); });
    return;
  }
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  // chờ: phong bao bồng bềnh, quầng sáng thở
  const float = gsap.to(img, { y: -8, rotation: -1, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  const breathe = gsap.to(glow, { scale: 1.12, autoAlpha: 0.8, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  const pulse = gsap.to(hint, { autoAlpha: 0.45, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" });

  const hy = $(".qrcard__hy text", qr), rows = $$(".qr-row, .qrcard__status, .qrcard__close", qr);
  let tl = null;
  function build() {
    return gsap.timeline({ paused: true, defaults: { ease: "power2.out" }, onReverseComplete: () => { shut(); float.play(); breathe.play(); pulse.play(); } })
      .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
      .to(img, { y: 0, rotation: 4, transformOrigin: "50% 85%", duration: 0.08, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0)
      .to(glow, { scale: 1.7, autoAlpha: 1, duration: 0.7 }, 0.45)
      .add(sparkle, 0.55)
      // phong bao "bung" ra: phồng lên rồi tan vào ánh sáng
      .to(img, { scale: 1.12, rotation: 0, duration: 0.25, ease: "power2.out" }, 0.5)
      .to(btn, { y: -30, scale: 0.7, autoAlpha: 0, duration: 0.55, ease: "power2.in" }, 0.75)
      .to(glow, { autoAlpha: 0, scale: 2.2, duration: 0.8 }, 0.9)
      .set([btn, hint], { display: "none" }, 1.3)
      .call(open, null, 1.3)
      .fromTo(qr, { autoAlpha: 0, y: 40, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.3)", immediateRender: false }, 1.3)
      .fromTo(hy, { strokeDashoffset: 600, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 1.4, ease: "power1.inOut", immediateRender: false }, 1.5)
      .fromTo(rows, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, immediateRender: false }, 1.6);
  }
  btn.addEventListener("click", () => {
    if (tl?.isActive()) return;
    float.pause(); breathe.pause(); pulse.pause();
    tl?.kill();
    tl = build();
    tl.eventCallback("onComplete", () => qr.focus({ preventScroll: true }));
    tl.play(0);
  });
  closeBtn.addEventListener("click", () => {
    if (!tl || tl.isActive()) return;
    tl.timeScale(1.6).reverse();
  });
  qr.addEventListener("keydown", (e) => e.key === "Escape" && closeBtn.click());

  // lời cảm ơn: chữ viết nét khi cuộn tới, mặt trời lơ lửng
  const thx = $(".thx"), title = $(".thx__title .draw"), sun = $(".thx__sun"), wave = $(".thx__wave");
  if (!thx) return;
  document.fonts.ready.then(() => {
    fit(title);
    gsap.set($("text", title), { fillOpacity: 0, strokeDashoffset: 1500 });
    gsap.set([sun, wave], { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: thx, start: "top 72%", once: true, onEnter: () => gsap.timeline({ defaults: { ease: "power3.out" } })
      .fromTo(sun, { autoAlpha: 0, y: 40, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 2 }, 0)
      .add(write(title, 2.4), 0.6)
      .add(() => gsap.to(sun, { y: -6, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut" }), 2) });
    ScrollTrigger.create({ trigger: wave, start: "top 100%", once: true, onEnter: () =>
      gsap.fromTo(wave, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power2.out" }) });
  });
})();
