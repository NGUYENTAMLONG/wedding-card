// ===== Chạm ảnh để phóng lớn (bìa, khung cửa cô dâu chú rể, ảnh chuyện tình); chạm lần nữa / Esc / nút ✕ để đóng =====
(() => {
  const SEL = ".gate__photo img, .window__img, .chapter__photo img, [data-zoom]";
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = `<button class="lightbox__close" aria-label="Đóng ảnh">✕</button><figure><img alt=""><figcaption></figcaption></figure>`;
  document.body.append(box);
  const img = $("img", box), cap = $("figcaption", box);
  const anim = window.gsap && !reduce;

  function open(el) {
    img.src = el.currentSrc || el.src || el.getAttribute("href");
    img.alt = el.alt || el.getAttribute("aria-label") || "";
    cap.textContent = img.alt;
    const vid = el.dataset.video;                             // ảnh bìa phim cưới: phát YouTube thay cho ảnh
    img.hidden = !!vid;
    if (vid) img.insertAdjacentHTML("afterend", `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0" title="${img.alt}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`);
    box.showModal();
    document.documentElement.classList.add("is-zoomed");      // khoá cuộn trang phía sau
    if (anim) gsap.fromTo(img, { scale: 0.86, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
  }
  function close() {
    if (!box.open) return;
    const done = () => { $("iframe", box)?.remove(); box.close(); document.documentElement.classList.remove("is-zoomed"); };
    anim ? gsap.to(box, { autoAlpha: 0, duration: 0.25, onComplete: () => { done(); gsap.set(box, { clearProps: "opacity,visibility" }); } }) : done();
  }
  box.addEventListener("click", close);                          // chạm bất cứ đâu (cả nút ✕) để đóng
  box.addEventListener("cancel", (e) => { e.preventDefault(); close(); });   // phím Esc

  $$(SEL).forEach((el) => {
    // ảnh trong khung cửa SVG không có alt: lấy tên trong chú thích kế bên
    if (!el.alt && !el.getAttribute("aria-label")) {
      const name = el.closest("figure")?.querySelector(".person__name")?.textContent.trim();
      if (name) el.setAttribute("aria-label", name);
    }
    el.classList.add("is-zoomable");
    el.setAttribute("tabindex", "0"); el.setAttribute("role", "button");
    el.addEventListener("click", (e) => { e.stopPropagation(); open(el); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); } });
  });
})();
