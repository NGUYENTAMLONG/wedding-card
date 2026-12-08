// ===== Section 8 — Album ảnh: băng ảnh xoay 3D tự chạy, ‹ › / chấm / vuốt / phím mũi tên để chuyển, chạm ảnh giữa để phóng to (lightbox.js) =====
(() => {
  const root = $(".slider");
  if (!root) return;
  const card = $(".gal__card"), stage = $(".slider__stage", root), slides = $$(".slide", stage), n = slides.length;
  const cap = $(".slider__cap", root), dotsBox = $(".slider__dots", root);
  const motion = window.gsap && !reduce;
  const DELAY = 4.5;   // giây mỗi ảnh khi tự chạy
  let cur = 0, onScreen = !window.ScrollTrigger, moved = false, sx = null, timer;

  dotsBox.innerHTML = slides.map((_, i) => `<button class="slider__dot" type="button" aria-label="Ảnh ${i + 1}"></button>`).join("");
  const dots = $$(".slider__dot", dotsBox);

  // vị trí theo khoảng cách tới ảnh giữa: lệch ngang (× rộng ảnh), thu nhỏ, xoay vào trong, độ mờ, độ tối
  const SLOT = [
    { x: 0, s: 1, r: 0, o: 1, sh: 0 },
    { x: 0.52, s: 0.8, r: 30, o: 1, sh: 0.28 },
    { x: 0.88, s: 0.64, r: 40, o: 1, sh: 0.45 },
    { x: 1.14, s: 0.52, r: 46, o: 0.85, sh: 0.6 },
    { x: 1.3, s: 0.44, r: 50, o: 0, sh: 0.7 },
  ];
  function place(instant) {
    const w = slides[0].offsetWidth;
    slides.forEach((el, i) => {
      let o = (i - cur + n) % n;
      if (o > n / 2) o -= n;
      const a = Math.min(Math.abs(o), SLOT.length - 1), d = Math.sign(o), p = SLOT[a], shade = $(".slide__shade", el);
      const v = { x: d * p.x * w, scale: p.s, rotationY: d * p.r, autoAlpha: p.o };
      el.classList.toggle("is-active", o === 0);
      el.style.zIndex = 10 - a;
      if (!window.gsap) {
        Object.assign(el.style, { transform: `translateX(${v.x}px) scale(${v.scale}) rotateY(${v.rotationY}deg)`, opacity: p.o, visibility: p.o ? "" : "hidden" });
        shade.style.opacity = p.sh;
      } else if (motion && !instant) {
        gsap.to(el, { ...v, duration: 0.95, ease: "power3.out", overwrite: true });
        gsap.to(shade, { opacity: p.sh, duration: 0.95, overwrite: true });
      } else gsap.set(el, v), gsap.set(shade, { opacity: p.sh });
    });
    dots.forEach((b, i) => b.setAttribute("aria-current", String(i === cur)));
    cap.textContent = $("img", slides[cur]).alt;
    if (motion && !instant) gsap.fromTo(cap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.2 });
  }

  // ---------- Tự chạy (mỗi lần tự chuyển ảnh thì đếm lại từ đầu): dừng khi dùng bàn phím trong băng ảnh, khi khuất màn hình hoặc đang xem ảnh phóng to ----------
  const kb = () => root.contains(document.activeElement) && document.activeElement.matches(":focus-visible");   // đang dùng bàn phím trong băng ảnh
  const paused = () => kb() || !onScreen || document.documentElement.classList.contains("is-zoomed");
  function schedule() {
    if (reduce) return;
    clearTimeout(timer);
    timer = setTimeout(() => (paused() ? schedule() : go(cur + 1)), DELAY * 1000);
  }
  function go(i) {
    cur = (i + n) % n;
    place();
    schedule();
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest(".slider__btn, .slider__dot");
    if (b) go(b.dataset.dir ? cur + +b.dataset.dir : dots.indexOf(b));
  });
  // ảnh bên cạnh: chạm để đưa vào giữa (không mở phóng to); vừa vuốt xong cũng không mở
  stage.addEventListener("click", (e) => {
    const s = e.target.closest(".slide");
    if (!moved && (!s || s.classList.contains("is-active"))) return;
    e.stopPropagation(); e.preventDefault();
    if (!moved) go(slides.indexOf(s));
    moved = false;
  }, true);
  stage.addEventListener("pointerdown", (e) => { sx = e.clientX; moved = false; });
  stage.addEventListener("pointerup", (e) => {
    if (sx !== null && Math.abs(e.clientX - sx) > 40) { moved = true; go(cur + (e.clientX < sx ? 1 : -1)); }
    sx = null;
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(cur + (e.key === "ArrowRight" ? 1 : -1)); }
  });
  addEventListener("resize", () => place(true));

  // ---------- Xuất hiện: góc hoa "ép" nổi lên, chữ hiện, các ảnh xoè ra từ chồng ảnh giữa ----------
  window.ScrollTrigger?.create({ trigger: root, start: "top 90%", end: "bottom 10%", onToggle: (st) => (onScreen = st.isActive) });
  if (!motion) return place(true), schedule();
  gsap.set(slides, { x: 0, scale: 0.6, rotationY: 0, autoAlpha: 0 });
  cap.textContent = $("img", slides[0]).alt;
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
    .from(".emb", { autoAlpha: 0, scale: 1.05, duration: 1.8, ease: "power2.out", stagger: 0.15 }, 0)
    .from(".gal__kicker", { y: 14, autoAlpha: 0, duration: 1 }, 0.3)
    .fromTo(".gal__title", { autoAlpha: 0, letterSpacing: "0.4em" }, { autoAlpha: 1, letterSpacing: "0.16em", duration: 1.3 }, 0.45)
    .from(".gal__intro", { y: 14, autoAlpha: 0, duration: 1 }, 0.7)
    .add(() => place(), 1)
    .from(cap, { autoAlpha: 0, y: 8, duration: 0.8 }, 1.5)
    .from(".slider__btn, .slider__dot", { y: 10, autoAlpha: 0, duration: 0.6, stagger: 0.05 }, 1.6)
    .add(schedule, 2);
  ScrollTrigger.create({ trigger: card, start: "top 70%", once: true, onEnter: () => tl.play() });
})();
