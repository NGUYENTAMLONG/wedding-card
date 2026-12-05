// ===== Section 12: Phong bao đỏ trên khay gỗ — bấm để nhấc lên, mở nắp, rút thiệp mã QR của hai nhà =====
(() => {
  const scene = $(".gift__scene");
  if (!scene) return;
  const env = $(".hongbao", scene), card = $("#giftCard"), openBtn = $(".hongbao__open", env), closeBtn = $(".gift-card__close", card);
  const flap = $(".hongbao__flap", env), front = $(".hongbao__front", env), back = $(".hongbao__back", env), shade = $(".hongbao__shade", env);
  const tassel = $(".hongbao__tassel", env), veil = $(".gift__veil", scene), hint = $(".gift__hint"), status = $(".gift-card__status", card);
  const motion = window.gsap && !reduce;

  // ---------- Mã QR minh hoạ (29×29 ô, đủ 3 mắt định vị, ô căn chỉnh, vạch định thời; giữa có chữ Hỷ) ----------
  function fakeQR(seed) {
    let h = 0;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 2654435761);
    const rnd = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const N = 29, eye = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    const inBox = (x, y, x0, y0, s) => x >= x0 && x < x0 + s && y >= y0 && y < y0 + s;
    let d = eye(0, 0) + eye(N - 7, 0) + eye(0, N - 7) + `M20 20h5v5h-5zM21 21v3h3v-3zM22 22h1v1h-1z`;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (inBox(x, y, 0, 0, 8) || inBox(x, y, N - 8, 0, 8) || inBox(x, y, 0, N - 8, 8) || inBox(x, y, 20, 20, 5) || inBox(x, y, 10, 10, 9)) continue;
      const on = y === 6 || x === 6 ? (x + y) % 2 === 0 : rnd() < 0.48;
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
    return `<svg viewBox="0 0 29 29" aria-hidden="true"><path fill="#2b0a0c" fill-rule="evenodd" shape-rendering="crispEdges" d="${d}"/>` +
      `<rect x="10.6" y="10.6" width="7.8" height="7.8" rx="1.4" fill="#a3101c" stroke="#fffaf0" stroke-width=".6"/>` +
      `<text x="14.5" y="16.9" text-anchor="middle" font-size="6.2" font-family="serif" fill="#f3d58c">囍</text></svg>`;
  }
  $$(".qr", card).forEach((q) => { if (!q.children.length) q.innerHTML = fakeQR(q.dataset.seed); });

  // ---------- Tua rua đỏ buộc ở mũi nắp: nút thắt, hạt vàng, khâu vàng, chùm sợi ----------
  const strands = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, x0 = 15.6 + t * 8.8, x1 = 11 + t * 18 + rand(-1, 1), y1 = 118 + rand(-6, 5);
    return `<path d="M${x0.toFixed(1)} 58Q${((x0 + x1) / 2 + rand(-1.5, 1.5)).toFixed(1)} 90 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${["#8e0a16", "#c8141f", "#e0303a"][i % 3]}"/>`;
  }).join("");
  tassel.innerHTML =
    `<defs><linearGradient id="tsGold" x1="0" x2="1"><stop offset="0" stop-color="#9c6b22"/><stop offset=".5" stop-color="#fbe7b0"/><stop offset="1" stop-color="#a8742a"/></linearGradient>` +
    `<linearGradient id="tsRed" x1="0" x2="1"><stop offset="0" stop-color="#7a0a14"/><stop offset=".5" stop-color="#d81e2a"/><stop offset="1" stop-color="#7a0a14"/></linearGradient></defs>` +
    `<path d="M20 0V12" stroke="#b5121e" stroke-width="2.4" stroke-linecap="round"/>` +
    `<rect x="13" y="13" width="14" height="14" rx="1.5" transform="rotate(45 20 20)" fill="url(#tsRed)" stroke="#e9c068" stroke-width=".9"/>` +
    `<path d="M15.5 20h9M20 15.5v9M17 17l6 6M23 17l-6 6" stroke="#f3d58c" stroke-width=".6" opacity=".8"/>` +
    `<circle cx="20" cy="33" r="3.6" fill="url(#tsGold)"/>` +
    `<path d="M15.4 38h9.2l1.4 12h-12z" fill="url(#tsGold)"/><path d="M15 42h10M14.6 46h10.8" stroke="#9c6b22" stroke-width=".6"/>` +
    `<g fill="none" stroke-width="1.35" stroke-linecap="round">${strands}</g>` +
    `<rect x="13.6" y="55" width="12.8" height="3.4" rx="1" fill="url(#tsGold)"/>`;

  // ---------- Sao chép số tài khoản ----------
  $$(".qr-row__copy", card).forEach((b) => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.acc);
      $$(".qr-row__copy", card).forEach((o) => { o.classList.remove("is-done"); o.textContent = "Sao chép số TK"; });
      b.classList.add("is-done"); b.textContent = "Đã sao chép";
      status.textContent = "";
    } catch {
      status.textContent = "Không sao chép được — quý khách vui lòng ghi lại số tài khoản.";
    }
  }));

  if (!window.gsap) return;          // không có GSAP: phong bao chỉ để ngắm, thiệp không mở được
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  // ---------- Mở / đóng phong bao: một timeline, đóng = chạy ngược ----------
  // Toạ độ đo theo px lúc bấm (đổi kích thước khi đang mở thì dựng lại ở đúng tiến độ)
  const SI = 0.495, SH = 1.1;        // tỉ lệ thiệp khi nằm trong bao · tỉ lệ bao khi nhấc lên
  let tl = null, isOpen = false;

  function build() {
    const cq = scene.clientWidth / 100, W = env.offsetWidth, H = env.offsetHeight;
    const cx = env.offsetLeft + W / 2, cy = env.offsetTop + H / 2;     // tâm bao lúc nằm trên khay (chưa tính transform)
    const T0 = card.offsetTop, Ih = card.offsetHeight;
    const yOut = -T0 - SI * Ih - cq;                                    // thiệp rút hẳn khỏi miệng bao (vẫn nằm sau thân bao)
    const topF = 5 * cq, cyF = topF + Ih + 7 * cq - (SH * H) / 2;      // thiệp đặt trước, bao nằm sau ló mép dưới
    const yF = (topF - cyF) / SH + H / 2 - T0;
    return gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" },
      onComplete: () => { card.inert = false; closeBtn.focus({ preventScroll: true }); },
      onReverseComplete: () => { scene.classList.remove("is-open"); openBtn.setAttribute("aria-expanded", "false"); } })
      // 1. nhấc bao khỏi khay, xoay thẳng, đưa ra giữa; bóng đổ xa & nhạt dần theo độ cao
      .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
      .to(veil, { autoAlpha: 1, duration: 0.9, ease: "power1.inOut" }, 0)
      .to(shade, { x: 3.2 * cq, y: 7.5 * cq, opacity: 0.45, scale: 1.03, duration: 1 }, 0)
      .to(env, { x: 50 * cq - cx, y: 62 * cq - cy, rotation: 0, scale: SH, duration: 1, ease: "power3.inOut" }, 0)
      .to(tassel, { rotation: 7, transformOrigin: "50% 0%", duration: 0.32, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.15)
      // 2. lật nắp quanh mép trên; qua 90° thì thấy mặt trong đỏ trơn, nắp lùi ra sau thiệp
      .to(flap, { rotationX: 180, transformPerspective: 900, duration: 0.9 }, 1)
      .to(front, { filter: "brightness(.62)", duration: 0.45, ease: "power1.in" }, 1)
      .fromTo(back, { filter: "brightness(.62)" }, { filter: "brightness(1)", duration: 0.45, ease: "power1.out", immediateRender: false }, 1.45)
      .set(front, { autoAlpha: 0 }, 1.45).set(back, { autoAlpha: 1 }, 1.45).set(flap, { zIndex: 0 }, 1.45)
      // 3. rút thiệp: thiệp trồi lên trong khi bao hạ xuống
      .to(card, { y: yOut, duration: 1, ease: "power2.inOut" }, 1.75)
      .to(env, { y: 100 * cq - cy, duration: 1, ease: "power2.inOut" }, 1.75)
      // 4. thiệp ra hẳn → đặt ra trước, phóng đủ cỡ; bao trượt về nằm sau thiệp
      .set(card, { zIndex: 4 }, 2.75)
      .to(card, { y: yF, scale: 1 / SH, duration: 0.95, ease: "power3.inOut" }, 2.75)
      .to(env, { y: cyF - cy, duration: 0.95, ease: "power3.inOut" }, 2.75);
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    if (!tl) {                                                         // lần đầu: bấm khi bao còn đang rơi xuống khay thì đặt ngay về chỗ
      const cq = scene.clientWidth / 100;
      gsap.killTweensOf([env, shade]);
      gsap.set(env, { x: 0, y: 0, rotation: -9, scale: 1, autoAlpha: 1 }); gsap.set(shade, { x: 1.2 * cq, y: 2 * cq, opacity: 1, scale: 1 });
      tl = build();
    }
    scene.classList.add("is-open"); openBtn.setAttribute("aria-expanded", "true");
    const r = scene.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) scene.scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "center" });
    motion ? tl.timeScale(1).play() : tl.progress(1);
  }
  function close() {
    if (!isOpen || !tl) return;
    isOpen = false; card.inert = true;
    status.textContent = "";
    openBtn.focus({ preventScroll: true });
    motion ? tl.timeScale(1.35).reverse() : tl.progress(0);
  }
  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  veil.addEventListener("click", close);
  addEventListener("keydown", (e) => e.key === "Escape" && close());

  let timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!tl || tl.isActive()) return;
      const p = tl.progress(); tl.revert(); tl = build(); tl.progress(p, true);
    }, 150);
  }).observe(scene);

  if (!motion) return;

  // ---------- Xuất hiện khi cuộn tới: khay trượt vào, cành đào đông, phong bao được đặt nhẹ xuống khay ----------
  gsap.timeline({ scrollTrigger: { trigger: ".gift .sec-title", start: "top 80%" } })
    .from(".gift .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".gift .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".gift .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4)
    .from(".gift__lead", { autoAlpha: 0, y: 14, duration: 0.9, ease: "power2.out" }, 0.6);

  gsap.timeline({ scrollTrigger: { trigger: scene, start: "top 75%" } })
    .from(".gift__tray", { x: 40, y: 30, autoAlpha: 0, duration: 1.2, ease: "power3.out" })
    .from(".gift__berry", { x: -50, autoAlpha: 0, duration: 1.2, stagger: 0.18, ease: "power3.out" }, 0.2)
    .from(env, { x: -24, y: -70, rotation: -24, scale: 1.12, autoAlpha: 0, duration: 1.15, ease: "power3.out" }, 0.55)
    .from(shade, { x: () => scene.clientWidth * 0.04, y: () => scene.clientWidth * 0.1, opacity: 0.3, scale: 1.05, duration: 1.15, ease: "power3.out" }, 0.55)
    .from(hint, { autoAlpha: 0, y: 8, duration: 0.6 }, 1.4);
})();
