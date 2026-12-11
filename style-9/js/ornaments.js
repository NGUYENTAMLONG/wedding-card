// ===== Nét vẽ dùng chung kiểu biển: sóng gạch chân tiêu đề, tàu lá cọ góc, gạch sóng–mặt trời, mép sóng — tự vẽ dần khi cuộn tới =====

// ---------- Chữ viết nét: <svg class="draw"><text>…</text></svg> — khung SVG ôm sát chữ, đo sau khi phông tải xong ----------
function fit(svg) {
  const b = $("text", svg).getBBox();
  if (b.width) svg.setAttribute("viewBox", `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`);
}
const write = (svg, dur = 2) => gsap.timeline()
  .fromTo($("text", svg), { strokeDashoffset: 1500, fillOpacity: 0 }, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" })
  .to($("text", svg), { fillOpacity: 1, duration: 0.9, ease: "power1.out" }, dur * 0.55);
const drawIn = (paths, dur = 1.6, stagger = 0.06) => gsap.fromTo(paths, { drawSVG: "0%" }, { drawSVG: "0% 100%", duration: dur, ease: "power2.inOut", stagger });

(() => {
  const S = (inner, vb, extra = "") => `<svg viewBox="${vb}" ${extra} aria-hidden="true">${inner}</svg>`;
  const P = (d) => `<path class="orn" d="${d}"/>`;

  // gradient nhũ vàng cho chữ vẽ nét
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="foil-grad" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset=".3" stop-color="#f0d292"/>
      <stop offset=".55" stop-color="#c99a52"/><stop offset=".75" stop-color="#f8e4ae"/><stop offset="1" stop-color="#d3a659"/></linearGradient></defs></svg>`);

  // ---------- Sóng gạch chân tiêu đề ----------
  $$(".ttl").forEach((el) => el.insertAdjacentHTML("afterend", S(P("M4 12q12-11 24 0t24 0 24 0 24 0 24 0 24 0 24 0"), "0 0 176 24", 'class="wave-line"')));

  // ---------- Gạch phân cách: sóng — mặt trời — sóng ----------
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6, p = (r) => `${(120 + r * Math.cos(a)).toFixed(1)} ${(16 + r * Math.sin(a)).toFixed(1)}`;
    return P(`M${p(9)}L${p(13)}`);
  }).join("");
  $$(".divider").forEach((el) => (el.innerHTML = S(P("M96 16q-10 9-20 0t-20 0-20 0-20 0") + P("M144 16q10 9 20 0t20 0 20 0 20 0") + rays + `<circle class="orn-fill" cx="120" cy="16" r="5.5"/>`, "0 0 240 32")));

  // ---------- Tàu lá cọ: sống lá cong từ góc, lá chét toả hai bên (mỗi lá một nét để vẽ dần) ----------
  const frond = (x1, y1, cx, cy, len) => {   // gốc (0,0) → ngọn (x1,y1), điểm uốn (cx,cy)
    let d = P(`M0 0Q${cx} ${cy} ${x1} ${y1}`);
    for (let i = 2; i <= 13; i++) {
      const t = i / 13.5, u = 1 - t;
      const x = 2 * u * t * cx + t * t * x1, y = 2 * u * t * cy + t * t * y1;
      const a = Math.atan2(2 * u * cy + 2 * t * (y1 - cy), 2 * u * cx + 2 * t * (x1 - cx));
      const L = len * Math.sin(Math.PI * (0.16 + 0.72 * t));
      [-1, 1].forEach((s) => {
        const b = a + s * 0.85, e = a + s * 0.5, f = (v) => v.toFixed(1);
        d += P(`M${f(x)} ${f(y)}Q${f(x + L * 0.6 * Math.cos(b))} ${f(y + L * 0.6 * Math.sin(b))} ${f(x + L * Math.cos(e))} ${f(y + L * Math.sin(e))}`);
      });
    }
    return d;
  };
  const FROND = S(frond(92, 30, 40, 0, 26) + frond(34, 96, 0, 40, 26), "0 0 110 110");
  $$(".frond").forEach((el) => (el.innerHTML = FROND));

  // ---------- Mép sóng: hai lớp bọt + lớp nước cùng màu đáy section ----------
  const crest = (y, h) => `M0 ${y}q60-${h} 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V120H0Z`;
  $$(".shore").forEach((el) => (el.innerHTML = S(`<path d="${crest(30, 34)}" fill="#fff" fill-opacity=".35"/><path d="${crest(44, 30)}" fill="#fff" fill-opacity=".75"/><path d="${crest(56, 26)}" style="fill:var(--b)"/>`, "0 0 1200 120", 'preserveAspectRatio="none"')));

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  // ---------- Hiện dần khi cuộn tới (trừ section 2 — hero.js lo, chạy sau khi mở bìa) ----------
  const rv = $$(".page > section:not(.hero) .rv");
  gsap.set(rv, { autoAlpha: 0, y: 26 });
  ScrollTrigger.batch(rv, { start: "top 88%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12 }) });

  $$(".page > section:not(.hero)").forEach((sec) => {
    const own = $$(".orn", sec).filter((p) => !p.closest(".tl__axis, .step__dot, .month, .qrcard"));   // trục thời gian, lịch & thẻ QR tự vẽ theo nhịp riêng
    const fills = $$(".orn-fill", sec);
    gsap.set(own, { drawSVG: "0%" });
    gsap.set(fills, { scale: 0, transformOrigin: "50% 50%" });
    const marks = [...new Set(own.map((p) => p.closest("svg")))];
    marks.forEach((svg) => ScrollTrigger.create({ trigger: svg, start: "top 88%", once: true, onEnter: () => {
      const ps = own.filter((p) => svg.contains(p)), fs = fills.filter((p) => svg.contains(p));
      drawIn(ps, 1.6, ps.length > 20 ? 0.02 : 0.06);
      if (fs.length) gsap.to(fs, { scale: 1, duration: 0.7, ease: "back.out(2)", delay: 0.5 });
    } }));
  });

  // ảnh trang trí chân section: trồi nhẹ lên khi cuộn tới
  const rise = $$(".feast__table, .feast__fruits, .invite__top, .invite__bottom, .gal__flower, .sea");
  gsap.set(rise, { autoAlpha: 0 });
  rise.forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 96%", once: true, onEnter: () =>
    gsap.fromTo(el, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power3.out" }) }));

  // ---------- Trục lịch trình: vẽ theo tiến độ cuộn, mỗi mốc sáng lên khi trục chạm tới ----------
  gsap.fromTo(".tl__axis .orn", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
  $$(".step").forEach((st) => {
    const dot = $(".step__dot", st);
    gsap.set(dot, { scale: 0.4, autoAlpha: 0 });
    ScrollTrigger.create({ trigger: st, start: "top 72%", once: true, onEnter: () => {
      gsap.to(dot, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2)" });
      drawIn($$(".orn", dot), 1.4, 0.1);
    } });
  });
})();
