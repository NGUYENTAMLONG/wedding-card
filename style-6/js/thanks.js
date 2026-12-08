// ===== Section 9 — Quà mừng & lời cảm ơn: hộp quà mở nắp lộ thiệp mã QR, chữ cảm ơn viết nét, hoa nét mảnh hai bên, cánh hoa rơi =====
(() => {
  const card = $(".thx__card");
  if (!card) return;
  const stage = $(".gift__stage", card), box = $(".gift__box", stage), body = $(".gift__body", box), lid = $(".gift__lid", box), glow = $(".gift__glow", box);
  const qr = $("#qrcard"), openBtn = $(".gift__open", stage), closeBtn = $(".qrcard__close", qr), hint = $(".gift__hint", card), status = $(".qrcard__status", qr);
  const motion = window.gsap && !reduce;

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
    return `<svg viewBox="0 0 29 29" aria-hidden="true"><path fill="#4a1218" fill-rule="evenodd" shape-rendering="crispEdges" d="${d}"/>` +
      `<rect x="10.6" y="10.6" width="7.8" height="7.8" rx="1.6" fill="#fff" stroke="#af4248" stroke-width=".5"/>` +
      `<path d="M14.5 17.2C13.3 16.3 11.9 15.4 11.9 14.1C11.9 13.3 12.5 12.7 13.2 12.7C13.8 12.7 14.2 13 14.5 13.5C14.8 13 15.2 12.7 15.8 12.7C16.5 12.7 17.1 13.3 17.1 14.1C17.1 15.4 15.7 16.3 14.5 17.2Z" fill="#af4248"/></svg>`;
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

  // lòng hộp (lộ ra khi nắp bật): miệng hộp ở đúng mép dưới nắp
  box.insertAdjacentHTML("afterbegin", `<svg class="gift__inside" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="c9-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e1d26"/><stop offset="1" stop-color="#c0606a"/></linearGradient></defs>
    <polygon points="14.5,49 48,32.5 83.5,47.5 50,64" fill="url(#c9-in)"/></svg>`);
  const inside = $(".gift__inside", box);

  if (!window.gsap) return;   // không có GSAP: hộp quà chỉ để ngắm
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  // ---------- Mở / đóng hộp quà: dựng timeline theo kích thước lúc mở, đóng = chạy ngược ----------
  let tl = null, float = null, pulse = null;
  function build() {
    const bh = box.offsetHeight, ch = qr.offsetHeight;
    return gsap.timeline({ paused: true, defaults: { ease: "power2.out" }, onReverseComplete: () => { gsap.set(stage, { clearProps: "height" }); gsap.set(qr, { autoAlpha: 0 }); float?.play(); pulse?.play(); } })
      .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
      .to(box, { rotation: 3, transformOrigin: "50% 90%", duration: 0.09, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0)   // lắc nhẹ
      .fromTo(inside, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.55)
      .to(lid, { y: -bh * 0.55, x: bh * 0.2, rotation: 18, duration: 0.95, ease: "power3.out" }, 0.55)       // nắp bật lên, nghiêng sang
      .to(lid, { autoAlpha: 0, duration: 0.5, ease: "power1.in" }, 1.05)
      .fromTo(glow, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1.2, duration: 0.8 }, 0.65)
      // thiệp nhô lên từ lòng hộp (nằm sau thân hộp), rồi ra trước, lớn dần thành thiệp đầy đủ
      .fromTo(qr, { autoAlpha: 1, y: bh * 0.42, scale: 0.3, transformOrigin: "50% 0%", zIndex: 1 }, { y: bh * 0.42 - ch * 0.3 - 18, duration: 0.8 }, 0.85)
      .set(qr, { zIndex: 5 }, 1.65)
      .to(qr, { y: 0, scale: 1, duration: 1, ease: "power3.inOut" }, 1.65)
      .to([body, inside], { autoAlpha: 0, scale: 0.9, transformOrigin: "50% 60%", duration: 0.7 }, 1.65)
      .to(glow, { autoAlpha: 0, duration: 0.8 }, 1.8)
      .to(stage, { height: Math.max(bh, ch), duration: 1, ease: "power3.inOut" }, 1.65);
  }
  function open() {
    float?.pause(); pulse?.pause();
    gsap.set(box, { y: 0 });
    tl = build();
    openBtn.setAttribute("aria-expanded", "true");
    qr.inert = false;
    openBtn.hidden = true;
    if (reduce) tl.progress(1); else tl.play();
    gsap.delayedCall(reduce ? 0 : 2.4, () => { qr.tabIndex = -1; qr.focus({ preventScroll: true }); });
  }
  function close() {
    if (!tl) return;
    qr.inert = true;
    openBtn.hidden = false;
    openBtn.setAttribute("aria-expanded", "false");
    if (reduce) { tl.progress(0); gsap.set(stage, { clearProps: "height" }); gsap.set(qr, { autoAlpha: 0 }); } else tl.timeScale(1.4).reverse();
    openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  qr.addEventListener("keydown", (e) => e.key === "Escape" && close());

  // ---------- Thiệp chữ "Thank you" + chữ ký: khung ôm sát chữ sau khi phông tải xong ----------
  const draws = $$(".ty .draw", card);
  document.fonts.ready.then(() => {
    draws.forEach(fit);
    if (!motion) return;

    // phần đầu: hoa nét mảnh hiện như đang vẽ, dải hoa đáy trồi lên, hộp quà rơi xuống nảy nhẹ
    const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .fromTo(".thx__line--l", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 3.2, ease: "power1.inOut" }, 0)
      .fromTo(".thx__line--r", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 3.2, ease: "power1.inOut" }, 0.4)
      .from(".thx__kicker", { y: 16, autoAlpha: 0, duration: 1 }, 0.2)
      .fromTo(".thx__title", { autoAlpha: 0, letterSpacing: "0.5em" }, { autoAlpha: 1, letterSpacing: "0.24em", duration: 1.3 }, 0.35)
      .from(".thx__lead", { y: 14, autoAlpha: 0, duration: 1 }, 0.6)
      .from(box, { y: -70, rotation: -6, autoAlpha: 0, duration: 1.3, ease: "bounce.out" }, 0.8)
      .from(hint, { autoAlpha: 0, duration: 0.8 }, 1.8)
      .add(() => {
        float = gsap.to(box, { y: -6, duration: 2, yoyo: true, repeat: -1, ease: "sine.inOut" });   // hộp quà bồng bềnh, mời chạm
        pulse = gsap.to(hint, { autoAlpha: 0.45, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
        window.fallPetals?.(card, 9);
      }, 2.1);
    ScrollTrigger.create({ trigger: card, start: "top 75%", once: true, onEnter: () => intro.play() });
    gsap.from(".thx__strip", { y: 60, autoAlpha: 0, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: ".thx__strip", start: "top 98%", once: true } });

    // lời cảm ơn: chữ viết nét uốn lượn, nét hoa văn hai bên, trái tim, rồi chữ ký
    const [title, sign] = draws;
    const ty = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .add(write(title, 3), 0)
      .from(".ty__swash path:not(.ty__heart)", { drawSVG: "100% 100%", duration: 1.6, ease: "power2.inOut" }, 1.6)
      .from(".ty__heart", { scale: 0, transformOrigin: "50% 60%", duration: 0.7, ease: "back.out(2.4)" }, 2.8)
      .from(".ty__msg", { y: 14, autoAlpha: 0, duration: 1.1 }, 2.6)
      .from(".ty__see", { y: 10, autoAlpha: 0, duration: 0.9 }, 3.1)
      .add(write(sign, 2.6), 3.4);
    ScrollTrigger.create({ trigger: ".ty", start: "top 80%", once: true, onEnter: () => ty.play() });
  });
})();
