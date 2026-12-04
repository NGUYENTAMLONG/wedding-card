// ===== Section 2: Lời mời — cây bút lướt viết tên, rồi chữ nhỏ hiện dần =====
// Gọi startInvitation() từ cover.js khi bìa đã mở.
const startInvitation = (() => {
  const letter = $(".letter"), pen = $(".pen");
  $(".names-slot").innerHTML = NAMES_SVG; // js/names-svg.js
  const svg = $(".names-ink"), strokes = $$("path", svg);
  const small = $$(".ink-after", letter);
  const PEN_TIP = { x: 0.0023, y: 0.9947 }; // vị trí ngòi bút trong ảnh pen.webp (tỉ lệ rộng/cao)
  const rest = () => pen.classList.add("is-resting"); // CSS đặt bút ở góc phải dưới, không che chữ

  if (!window.gsap || reduce) { rest(); return () => {}; }

  // Trạng thái ban đầu: nét ẩn, mực chưa tô, chữ nhỏ ẩn
  strokes.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; p.style.fillOpacity = 0; });
  gsap.set(small, { autoAlpha: 0, y: 14 });
  gsap.set([".letter__hi", ".letter__kicker"], { autoAlpha: 0, y: 10 });
  gsap.set(letter, { autoAlpha: 0, y: 40 });

  // Đổi toạ độ SVG → toạ độ trong tấm thiệp (nơi đặt bút)
  const toLetter = (x, y) => {
    const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()), r = letter.getBoundingClientRect();
    return { x: p.x - r.left - letter.clientLeft, y: p.y - r.top - letter.clientTop };
  };
  let cur = { x: 0, y: 0 }; // vị trí ngòi bút hiện tại
  const penAt = (pt) => { cur = pt; gsap.set(pen, { x: pt.x - pen.offsetWidth * PEN_TIP.x, y: pt.y - pen.offsetHeight * PEN_TIP.y }); };

  // Gom nét theo dòng (data-line do tools/handwriting.py ghi), lấy khung bao từng chữ cái
  const lines = [];
  strokes.forEach((p) => {
    const b = p.getBBox();
    (lines[+p.dataset.line] ||= []).push({ p, b });
  });

  return function start() {
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.to(letter, { autoAlpha: 1, y: 0, duration: 0.9 })
      .to([".letter__hi", ".letter__kicker"], { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12 }, "-=0.3");

    lines.forEach((glyphs, li) => {
      const left = Math.min(...glyphs.map((g) => g.b.x)), right = Math.max(...glyphs.map((g) => g.b.x + g.b.width));
      const top = Math.min(...glyphs.map((g) => g.b.y)), bottom = Math.max(...glyphs.map((g) => g.b.y + g.b.height));
      const midY = top + (bottom - top) * 0.62, amp = (bottom - top) * 0.12;
      const dur = 0.4 + glyphs.length * 0.15; // dòng nhiều chữ viết lâu hơn chút
      const at = `line${li}`;

      // Bút đặt vào đầu dòng (lướt nhẹ từ chỗ cũ), rồi đi đều sang phải, nhấp nhô như tay viết
      const pos = { t: 0 };
      const pt = (t) => toLetter(left + (right - left) * t, midY + Math.sin(t * Math.PI * glyphs.length * 1.1) * amp);
      if (li === 0) tl.add(() => penAt(pt(0))).to(pen, { autoAlpha: 1, duration: 0.3 });
      else { // nhấc bút, lướt cong xuống đầu dòng mới
        const k = { v: 0 }; let from, to;
        tl.to(k, { v: 1, duration: 0.3, ease: "power1.inOut",
          onStart: () => { from = cur; to = pt(0); },
          onUpdate: () => penAt({ x: from.x + (to.x - from.x) * k.v, y: from.y + (to.y - from.y) * k.v - Math.sin(k.v * Math.PI) * 18 }) });
      }
      tl.addLabel(at)
        .to(pos, { t: 1, duration: dur, ease: "sine.inOut", onUpdate: () => penAt(pt(pos.t)) }, at);

      // Mỗi chữ cái hiện ra khi ngòi bút đi tới; các chữ chồng nhịp lên nhau nên không bị khựng
      glyphs.forEach(({ p, b }) => {
        const start = ((b.x - left) / (right - left || 1)) * dur * 0.85;
        tl.to(p, { strokeDashoffset: 0, duration: Math.max(0.35, (b.width / (right - left || 1)) * dur * 1.4), ease: "power1.inOut" }, `${at}+=${start}`)
          .to(p, { fillOpacity: 1, duration: 0.45, ease: "power1.out" }, `${at}+=${start + 0.25}`);
      });
    });

    // Viết xong: chữ nhỏ hiện lần lượt, bút lướt về góc phải dưới
    tl.to(small, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12 }, "-=0.2")
      .to(pen, { x: () => letter.clientWidth - pen.offsetWidth + 14, y: () => letter.clientHeight - pen.offsetHeight + 22, rotation: -8, duration: 1.1, ease: "power2.inOut",
        onComplete: () => { gsap.set(pen, { clearProps: "x,y,rotation" }); rest(); } }, "<");
  };
})();

// Đèn lồng đung đưa, hoa khẽ lay
if (window.gsap && !reduce) {
  gsap.fromTo(".lantern", { rotation: -4 }, { rotation: 4, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".flower-bl", { rotation: 1.5, duration: 4.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
}
