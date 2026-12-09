// ===== Hoa văn vẽ nét dùng chung: khung tiêu đề góc khuyết, góc chữ 回, gạch mây cuộn, chữ 囍 — tự vẽ dần khi cuộn tới =====

// ---------- Chữ viết nét: <svg class="draw"><text>…</text></svg> — khung SVG ôm sát chữ, đo sau khi phông tải xong ----------
function fit(svg) {
  const b = $("text", svg).getBBox();
  if (b.width) svg.setAttribute("viewBox", `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`);
}
const write = (svg, dur = 2) => gsap.timeline()
  .fromTo($("text", svg), { strokeDashoffset: 1500, fillOpacity: 0 }, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" })
  .to($("text", svg), { fillOpacity: 1, duration: 0.9, ease: "power1.out" }, dur * 0.55);
// vẽ các nét .orn từ 0 → đủ (đường khép kín: toả hai phía từ giữa)
const drawIn = (paths, dur = 1.6, stagger = 0.06) => gsap.fromTo(paths, { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: dur, ease: "power2.inOut", stagger });

(() => {
  const S = (inner, vb, extra = "") => `<svg viewBox="${vb}" ${extra} aria-hidden="true">${inner}</svg>`;

  // gradient nhũ vàng cho chữ vẽ nét
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="foil-grad" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".3" stop-color="#ecc97c"/>
      <stop offset=".55" stop-color="#c08d3e"/><stop offset=".75" stop-color="#f6dea0"/><stop offset="1" stop-color="#c99645"/></linearGradient></defs></svg>`);

  // ---------- Góc hoa văn chữ 回 (hai đường viền chữ L + vòng xoắn vuông) ----------
  const FRET = S(`<path class="orn" d="M2 60V2h58"/><path class="orn" d="M9 60V9h51"/><path class="orn" d="M16 46V16h30v22H24V24h14v8h-6"/>
    <path class="orn-fill" d="M60 -1l3 3-3 3-3-3zM-1 60l3-3 3 3-3 3z"/>`, "0 0 64 64");
  $$(".fret, .pfret").forEach((el) => (el.innerHTML = FRET));

  // ---------- Gạch phân cách: đường mảnh — mây cuộn đôi — thoi giữa (nửa phải lật gương) ----------
  const HALF = `<path class="orn" d="M106 14H74"/><path class="orn" d="M74 14c-8 0-12-6-9-11s10-3 10 2c0 3-3 5-5 3"/><path class="orn" d="M74 14c-8 0-12 6-9 11s10 3 10-2c0-3-3-5-5-3"/>
    <path class="orn" d="M62 14H12"/><circle class="orn-fill" cx="7" cy="14" r="2"/>`;
  const DIV = S(`${HALF}<g transform="matrix(-1 0 0 1 240 0)">${HALF}</g><path class="orn" d="M120 2l12 12-12 12-12-12z"/><path class="orn-fill" d="M120 8l6 6-6 6-6-6z"/>`, "0 0 240 28");
  const DIV_V = S(`<path class="orn" d="M10 2V86M10 114V198"/><path class="orn" d="M10 88l10 12-10 12-10-12z"/><path class="orn-fill" d="M10 94l5 6-5 6-5-6z"/>`, "0 0 20 200", 'preserveAspectRatio="xMidYMid meet"');
  $$(".divider").forEach((el) => (el.innerHTML = el.classList.contains("divider--v") ? DIV_V : DIV));

  // ---------- Khung tiêu đề góc khuyết (vẽ theo đúng kích thước chữ; hai nửa trái/phải chạy từ đỉnh giữa xuống) ----------
  const frame = (w, h, d, n) => {
    const c = w / 2, r = (x) => w - x;
    const right = `M${c} ${d}H${r(n + d)}V${n + d}H${r(d)}V${h - n - d}H${r(n + d)}V${h - d}H${c}`;
    const left = `M${c} ${d}H${n + d}V${n + d}H${d}V${h - n - d}H${n + d}V${h - d}H${c}`;
    return `<path class="orn" d="${right}"/><path class="orn" d="${left}"/>`;
  };
  function buildTitle(el) {
    const w = el.offsetWidth, h = el.offsetHeight, P = 8;
    if (!w) return;
    let svg = $(".ttl__frame", el);
    if (!svg) { el.insertAdjacentHTML("afterbegin", `<svg class="ttl__frame" aria-hidden="true"></svg>`); svg = $(".ttl__frame", el); }
    svg.setAttribute("viewBox", `${-P} ${-P} ${w + 2 * P} ${h + 2 * P}`);
    Object.assign(svg.style, { left: `${-P}px`, top: `${-P}px`, width: `${w + 2 * P}px`, height: `${h + 2 * P}px` });
    const m = h / 2;
    svg.innerHTML = frame(w, h, 0, 9) + frame(w, h, 4, 9).replaceAll('class="orn"', 'class="orn orn--in"') +
      `<path class="orn-fill" d="M-7 ${m}l7-6 7 6-7 6zM${w + 7} ${m}l-7-6-7 6 7 6z"/>`;
  }
  const titles = $$(".ttl");
  document.fonts.ready.then(() => titles.forEach(buildTitle));
  titles.forEach(buildTitle);
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => titles.forEach(buildTitle), 150); });

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  // ---------- Hiện dần khi cuộn tới (trừ section 2 — hero.js lo, chạy sau khi mở bìa) ----------
  const rv = $$(".page > section:not(.hero) .rv");
  gsap.set(rv, { autoAlpha: 0, y: 26 });
  ScrollTrigger.batch(rv, { start: "top 88%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12 }) });

  $$(".page > section:not(.hero)").forEach((sec) => {
    // nét trang trí của section (khung tiêu đề dựng lại khi đổi cỡ → lấy lúc chạy)
    const hy = $$(".hy, .pair__hy, .inv__hy, .thx__hy", sec);
    if (hy.length) gsap.set(hy.map((h) => $("text", h)), { fillOpacity: 0, strokeDashoffset: 600 });
    ScrollTrigger.create({
      trigger: sec, start: "top 72%", once: true,
      onEnter: () => {
        const own = $$(".orn", sec).filter((p) => !p.closest(".tl__axis, .step__dot, .day__mark, .qrcard"));   // trục thời gian & lịch tự vẽ theo nhịp riêng
        drawIn(own, 1.8, 0.03);
        gsap.from($$(".orn-fill", sec).filter((p) => !p.closest(".qrcard")), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(2)", stagger: 0.04, delay: 0.8 });
        hy.forEach((h, i) => gsap.timeline({ delay: 0.5 + i * 0.2 })
          .to($("text", h), { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" })
          .to($("text", h), { fillOpacity: 1, duration: 0.8 }, 1));
      },
    });
  });

  // ---------- Trục lịch trình: vẽ theo tiến độ cuộn, mỗi mốc sáng lên khi trục chạm tới ----------
  const axis = $(".tl__axis .orn");
  if (axis) {
    gsap.fromTo(axis, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
    $$(".step").forEach((st) => {
      const dot = $(".step__dot", st);
      gsap.set(dot, { scale: 0.4, autoAlpha: 0 });
      ScrollTrigger.create({ trigger: st, start: "top 72%", once: true, onEnter: () => {
        gsap.to(dot, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2)" });
        drawIn($$(".orn", dot), 1.4, 0.1);
      } });
    });
  }
})();
