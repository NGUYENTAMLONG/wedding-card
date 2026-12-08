// ===== Chạm ảnh để xem phóng to dạng trình chiếu: ‹ › / phím mũi tên / vuốt để chuyển ảnh, ✕ / Esc / chạm nền để đóng =====
// Tự áp dụng cho MỌI ảnh nội dung trong trang (ảnh có alt; ảnh trang trí để alt="" nên bị bỏ qua) → section thêm sau này tự có.
(() => {
  const SEL = '.page img[alt]:not([alt=""])';
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.setAttribute("aria-label", "Xem ảnh phóng to");
  box.innerHTML = `<button class="lightbox__close" type="button" aria-label="Đóng">✕</button>
    <div class="lightbox__stage"><img class="lightbox__img" alt=""></div>
    <div class="lightbox__bar">
      <button class="lightbox__prev" type="button" aria-label="Ảnh trước">‹</button>
      <p class="lightbox__cap"><span></span><span class="lightbox__count"></span></p>
      <button class="lightbox__next" type="button" aria-label="Ảnh sau">›</button>
    </div>`;
  document.body.append(box);
  const stage = $(".lightbox__stage", box), img = $(".lightbox__img", box), cap = $(".lightbox__cap span", box), count = $(".lightbox__count", box);
  const prevBtn = $(".lightbox__prev", box), nextBtn = $(".lightbox__next", box);
  const anim = window.gsap && !reduce;
  let list = [], i = 0, busy = false;

  const fill = (el) => {
    img.src = el.currentSrc || el.src; img.alt = el.alt; cap.textContent = el.alt;
    count.textContent = list.length > 1 ? `${i + 1} / ${list.length}` : "";
    prevBtn.hidden = nextBtn.hidden = list.length < 2;
    [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach((n) => (new Image().src = n.currentSrc || n.src));   // tải trước ảnh kề
  };

  function go(dir) {
    if (busy || list.length < 2) return;
    i = (i + dir + list.length) % list.length;
    if (!anim) return fill(list[i]);
    busy = true;
    gsap.to(img, { x: -dir * 70, autoAlpha: 0, duration: 0.22, ease: "power2.in", onComplete: () => {
      fill(list[i]);
      img.decode().catch(() => {}).then(() => gsap.fromTo(img, { x: dir * 70, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", onComplete: () => (busy = false) }));
    } });
  }

  async function open(el) {
    list = $$(SEL).filter((n) => n.getClientRects().length);   // bỏ ảnh đang ẩn
    i = Math.max(0, list.indexOf(el));
    fill(list[i]);
    box.showModal();
    document.documentElement.classList.add("is-zoomed");
    if (!anim) return;
    gsap.set(img, { autoAlpha: 0 });
    await img.decode().catch(() => {});
    // bay ra từ đúng vị trí ảnh nhỏ trong trang
    const a = el.getBoundingClientRect(), b = img.getBoundingClientRect();
    gsap.timeline()
      .fromTo(box, { backgroundColor: "rgba(58, 14, 20, 0)" }, { backgroundColor: "rgba(58, 14, 20, .93)", duration: 0.4 }, 0)
      .fromTo(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: Math.min(a.width / b.width, a.height / b.height), autoAlpha: 1 },
        { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }, 0)
      .from([".lightbox__bar", ".lightbox__close"].map((s) => $(s, box)), { autoAlpha: 0, y: 10, duration: 0.35, stagger: 0.06, clearProps: "transform" }, 0.3);   // bỏ transform: nếu còn, nút ‹ › bị neo theo thanh dưới
  }

  function close() {
    if (!box.open) return;
    const done = () => { box.close(); document.documentElement.classList.remove("is-zoomed"); };
    if (!anim) return done();
    gsap.to(box, { autoAlpha: 0, duration: 0.25, onComplete: () => { done(); gsap.set([box, img], { clearProps: "all" }); } });
  }

  $(".lightbox__close", box).addEventListener("click", close);
  prevBtn.addEventListener("click", () => go(-1));
  nextBtn.addEventListener("click", () => go(1));
  stage.addEventListener("click", (e) => e.target === stage && close());     // chạm vùng nền quanh ảnh
  box.addEventListener("cancel", (e) => { e.preventDefault(); close(); });   // Esc
  document.addEventListener("keydown", (e) => { if (!box.open) return; if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  let sx = null;
  stage.addEventListener("pointerdown", (e) => (sx = e.clientX));
  stage.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 45) go(e.clientX < sx ? 1 : -1); sx = null; });

  // uỷ quyền sự kiện: ảnh thêm vào sau này cũng mở được
  const pick = (e) => e.target.closest?.(SEL);
  document.addEventListener("click", (e) => { const el = pick(e); if (el) { e.preventDefault(); open(el); } });
  document.addEventListener("keydown", (e) => { const el = pick(e); if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(el); } });
  $$(SEL).forEach((el) => { el.classList.add("is-zoomable"); el.tabIndex = 0; el.setAttribute("role", "button"); });
})();
