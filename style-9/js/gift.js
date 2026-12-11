// ===== Section 10 — Quà mừng & lời cảm ơn: chạm bao lì xì → nắp lật lên, tấm thiệp trồi ra, bung kim tuyến rồi nhường chỗ thẻ mã QR =====
(() => {
  const sec = $(".gift");
  if (!sec) return;
  const stage = $(".lixi__stage", sec), btn = $(".lixi__open", stage), img = $(".env", btn), flap = $(".env__flap", btn), card = $(".env__card", btn), inner = [$(".env__back", btn), card], glow = $(".lixi__glow", stage), hint = $(".lixi__hint", stage);
  const qr = $("#qrcard"), closeBtn = $(".qrcard__close", qr), status = $(".qrcard__status", qr);
  const motion = window.gsap && !reduce;
  document.fonts.ready.then(() => fit($(".thx__title .draw")));

  // ---------- Mã QR minh hoạ (29×29 ô, 3 mắt định vị, vạch định thời, giữa là trái tim) ----------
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
    return `<svg viewBox="0 0 29 29" aria-hidden="true"><path fill="#0b2f4f" fill-rule="evenodd" shape-rendering="crispEdges" d="${d}"/>` +
      `<rect x="10.6" y="10.6" width="7.8" height="7.8" rx="1.2" fill="#fff"/>` +
      `<path transform="translate(11.3 11.5) scale(.064)" fill="#cf6f3b" d="M50 86C18 60 6 44 14 27 22 12 42 14 50 34 58 14 78 12 86 27 94 44 82 60 50 86Z"/></svg>`;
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
  const float = gsap.to(img, { y: -8, rotation: -0.8, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  const breathe = gsap.to(glow, { scale: 1.12, autoAlpha: 0.8, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  const pulse = gsap.to(hint, { autoAlpha: 0.45, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" });

  const heart = $(".qrcard__heart .orn", qr), rows = $$(".qr-row, .qrcard__status, .qrcard__close", qr);
  const SHOW = 2.9;   // giây: thẻ QR hiện ra
  let tl = null;
  function build() {
    return gsap.timeline({ paused: true, defaults: { ease: "power2.out" }, onReverseComplete: () => { shut(); float.play(); breathe.play(); pulse.play(); } })
      .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
      .to(img, { y: 0, rotation: 2, transformOrigin: "50% 85%", duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0)
      .to(img, { rotation: 0, duration: 0.2 }, 0.35)
      .set(inner, { visibility: "visible" }, 0.4)
      // nắp lật lên quanh nếp gấp; qua nửa chừng thì nằm sau tấm thiệp
      .to(flap, { rotationX: 180, duration: 0.9, ease: "power2.inOut" }, 0.4)
      .to(flap, { filter: "brightness(.55)", duration: 0.3 }, 0.75)
      .set(flap, { zIndex: -1 }, 0.85)
      .to(glow, { scale: 1.5, autoAlpha: 1, duration: 0.8 }, 0.8)
      .add(sparkle, 1.1)
      .to(card, { yPercent: -42, duration: 1.1, ease: "power3.out" }, 1.05)
      .to(btn, { y: -30, scale: 0.8, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, SHOW - 0.65)
      .to(glow, { autoAlpha: 0, scale: 2, duration: 0.8 }, SHOW - 0.5)
      .set([btn, hint], { display: "none" }, SHOW)
      .call(open, null, SHOW)
      .fromTo(qr, { autoAlpha: 0, y: 40, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.3)", immediateRender: false }, SHOW)
      .fromTo(heart, { drawSVG: "0%" }, { drawSVG: "0% 100%", duration: 1.4, ease: "power1.inOut", immediateRender: false }, SHOW + 0.2)
      .fromTo(rows, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, immediateRender: false }, SHOW + 0.3);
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
  const thx = $(".thx"), title = $(".thx__title .draw"), sun = $(".thx__sun"), pearl = $(".thx__pearl");
  if (!thx) return;
  document.fonts.ready.then(() => {
    fit(title);
    gsap.set($("text", title), { fillOpacity: 0, strokeDashoffset: 1500 });
    gsap.set([sun, pearl], { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: thx, start: "top 72%", once: true, onEnter: () => gsap.timeline({ defaults: { ease: "power3.out" } })
      .fromTo(sun, { autoAlpha: 0, y: 40, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 2 }, 0)
      .add(write(title, 2.4), 0.6)
      .add(() => gsap.to(sun, { y: -6, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut" }), 2) });
    ScrollTrigger.create({ trigger: pearl, start: "top 100%", once: true, onEnter: () =>
      gsap.fromTo(pearl, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power2.out" }) });
  });
})();
