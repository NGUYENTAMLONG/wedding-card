// ===== Section 14: Lời cảm ơn — trăng khuyết có quầng sáng, mây cát tường trắng, sao lấp lánh · khung viền vàng kim vẽ dần theo cuộn =====
(() => {
  const sec = $(".thanks");
  if (!sec) return;
  const sky = $(".sky__svg", sec), frame = $(".thanks__frame", sec);
  const motion = window.gsap && !reduce;
  const P = (v) => +v.toFixed(1), TAU = Math.PI * 2;

  // ---------- Mây cát tường (nét trắng): khối mây = hợp các vòng tròn trên một đường chân, đuôi cuộn xoáy, sợi gió thon ----------
  // Đường cong trơn qua các điểm (Catmull-Rom → Bézier), không có lệnh M đầu
  const curve = (pts) => pts.slice(0, -1).map((p1, i) => {
    const p0 = pts[i - 1] || p1, p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    return `C${P(p1[0] + (p2[0] - p0[0]) / 6)} ${P(p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6)} ${P(p2[1] - (p3[1] - p1[1]) / 6)} ${P(p2[0])} ${P(p2[1])}`;
  }).join("");
  // xoắn ốc: bán kính R → r, bắt đầu ở góc a0, quay `turns` vòng (dir 1 = theo chiều kim đồng hồ trên màn hình)
  const spiral = (cx, cy, R, r, a0, turns, dir = 1, n = 30) =>
    Array.from({ length: n + 1 }, (_, i) => { const t = i / n, rr = R + (r - R) * t, a = a0 + dir * t * turns * TAU; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });
  // giao điểm phía trên của hai vòng tròn
  function meet([x1, y1, r1], [x2, y2, r2]) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const mx = x1 + (a * dx) / d, my = y1 + (a * dy) / d, p = [mx + (h * dy) / d, my - (h * dx) / d], q = [mx - (h * dy) / d, my + (h * dx) / d];
    return p[1] < q[1] ? p : q;
  }
  const arc = ([cx, cy, r], from, to) => {                         // cung đi vòng qua đỉnh (chiều kim đồng hồ)
    let sw = Math.atan2(to[1] - cy, to[0] - cx) - Math.atan2(from[1] - cy, from[0] - cx);
    while (sw < 0) sw += TAU;
    return `A${r} ${r} 0 ${sw > Math.PI ? 1 : 0} 1 ${P(to[0])} ${P(to[1])}`;
  };
  // sợi gió: dải thon từ gốc (x, y) kéo dài `len` sang trái, uốn nhẹ, nhọn dần ở đầu
  const wisp = (x, y, len, w, bend) =>
    `<path class="cloud-wisp" d="M${P(x)} ${P(y - w / 2)}C${P(x - len * 0.35)} ${P(y - w / 2 - bend)} ${P(x - len * 0.7)} ${P(y + bend * 0.6)} ${P(x - len)} ${P(y - bend * 0.2)}` +
    `C${P(x - len * 0.7)} ${P(y + bend * 0.6 + w * 0.35)} ${P(x - len * 0.35)} ${P(y - bend + w * 0.5)} ${P(x)} ${P(y + w / 2)}Z"/>`;

  function cloud(bumps, base, wisps) {
    const b0 = bumps[0], bn = bumps[bumps.length - 1], maxR = Math.max(...bumps.map((b) => b[2]));
    const L = [b0[0] - Math.sqrt(b0[2] ** 2 - (base - b0[1]) ** 2), base], R = [bn[0] + Math.sqrt(bn[2] ** 2 - (base - bn[1]) ** 2), base];
    let top = `M${P(L[0])} ${P(L[1])}`, prev = L;
    bumps.forEach((b, i) => { const to = i < bumps.length - 1 ? meet(b, bumps[i + 1]) : R; top += arc(b, prev, to); prev = to; });
    // chân mây chạy về bên trái rồi cuộn xoáy vào trong khối mây đầu
    const cr = b0[2] * 0.44, cx = L[0] + cr + b0[2] * 0.1, cy = base - cr;
    const outline = `${top}L${P(cx)} ${P(base)}${curve(spiral(cx, cy, cr, cr * 0.16, Math.PI / 2, 1.1))}`;
    // xoắn trong các bướu lớn: mọc lên từ chân mây
    const inner = bumps.slice(1).filter((b) => b[2] >= maxR * 0.7).map(([bx, by, r], i) => {
      const dir = i % 2 ? -1 : 1, a0 = Math.PI / 2 + dir * 0.45, ccy = by + r * 0.16;
      const RR = Math.min(r * 0.6, (base - ccy) / Math.sin(a0)), ccx = bx + dir * r * 0.06;
      return `<path class="cloud-line" d="M${P(ccx + RR * Math.cos(a0))} ${P(ccy + RR * Math.sin(a0))}${curve(spiral(ccx, ccy, RR, RR * 0.14, a0, 1.15, dir))}"/>`;
    }).join("");
    const w = R[0] - L[0], h = base - Math.min(...bumps.map((b) => b[1] - b[2]));
    return `<ellipse class="cloud-haze" cx="${P((L[0] + R[0]) / 2)}" cy="${P(base - h * 0.4)}" rx="${P(w * 0.62)}" ry="${P(h * 0.62)}" fill="#fff" opacity=".2" filter="url(#skMist)"/>` +
      `<path class="cloud-fill" d="${top}Z"/>` +
      `<g filter="url(#skGlow)"><path class="cloud-line" d="${outline}"/>${inner}${wisps.map(([dx, dy, len, ww, bend]) => wisp(L[0] + dx, base + dy, len, ww, bend)).join("")}</g>`;
  }
  const CLOUDS = {
    big: [[[0, 0, 20], [28, -13, 26], [58, -5, 19], [80, 5, 13]], 15, [[10, -2, 62, 3.2, 5], [16, 4, 40, 2.2, -3]]],
    mid: [[[0, 0, 16], [24, -12, 22], [48, -1, 16]], 11, [[8, -1, 48, 2.8, 4], [12, 4, 28, 1.8, -2]]],
    small: [[[0, 0, 12], [18, -6, 15]], 8, [[6, 0, 30, 2.2, 3]]],
  };
  // [mẫu, x, y, tỉ lệ, lật ngang, nét] — mây lớn vắt ngang góc dưới vầng trăng, mây vừa bên phải, mây nhỏ rải quanh
  const PLACE = [["small", 70, 62, 1, 1, 2.4], ["mid", 294, 92, 1, -1, 2.2], ["small", 336, 178, 1.15, -1, 2.2], ["mid", 60, 196, 0.8, 1, 2.4], ["big", 128, 150, 1.15, 1, 2]];

  // ---------- Sao lấp lánh: vài ngôi lớn 4 cánh, nhiều sao nhỏ ----------
  const sparkle = (s) => `M0 ${-s}C${P(s * 0.12)} ${P(-s * 0.12)} ${P(s * 0.12)} ${P(-s * 0.12)} ${s} 0C${P(s * 0.12)} ${P(s * 0.12)} ${P(s * 0.12)} ${P(s * 0.12)} 0 ${s}` +
    `C${P(-s * 0.12)} ${P(s * 0.12)} ${P(-s * 0.12)} ${P(s * 0.12)} ${-s} 0C${P(-s * 0.12)} ${P(-s * 0.12)} ${P(-s * 0.12)} ${P(-s * 0.12)} 0 ${-s}Z`;
  const stars = [];
  for (let k = 0; stars.length < 30 && k < 600; k++) {
    const x = rand(8, 392), y = rand(6, 236);
    if (Math.hypot(x - 200, y - 105) < 62 || stars.some((s) => Math.hypot(s.x - x, s.y - y) < 26)) continue;
    const t = Math.random(), s = t < 0.12 ? rand(6, 8) : t < 0.45 ? rand(3.2, 4.6) : rand(1.4, 2.4);
    stars.push({ x, y, s });
  }
  const starSVG = stars.map(({ x, y, s }) => `<g transform="translate(${P(x)} ${P(y)})"><g class="star">` +
    (s > 2.5 ? `<circle r="${P(s * 0.5)}" fill="#fff6dc" opacity=".45" filter="url(#skGlow)"/><path d="${sparkle(s)}" fill="${Math.random() < 0.4 ? "#ffe8a6" : "#fffaf0"}"/>`
      : `<circle r="${P(s * 0.55)}" fill="#fff8e6" filter="url(#skGlow)"/>`) + `</g></g>`).join("");

  // ---------- Trăng khuyết: phần sáng = đĩa trăng trừ đĩa lệch (mép tối mềm), ánh tro mờ phần khuyết, quầng sáng hai lớp ----------
  const MX = 200, MY = 105, MR = 38;
  sky.innerHTML = `<defs>
      <radialGradient id="skHalo"><stop offset="0" stop-color="#fff4d6" stop-opacity=".55"/><stop offset=".3" stop-color="#ffe6b4" stop-opacity=".24"/><stop offset=".65" stop-color="#ffd89a" stop-opacity=".07"/><stop offset="1" stop-color="#ffd89a" stop-opacity="0"/></radialGradient>
      <radialGradient id="skLit" cx=".34" cy=".62" r=".8"><stop offset="0" stop-color="#fffef6"/><stop offset=".55" stop-color="#fbf0cf"/><stop offset="1" stop-color="#e9d39c"/></radialGradient>
      <filter id="skSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.8"/></filter>
      <filter id="skBloom" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="skGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="skMist" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      <mask id="skCut" maskUnits="userSpaceOnUse" x="${MX - 60}" y="${MY - 60}" width="120" height="120">
        <circle cx="${MX}" cy="${MY}" r="${MR}" fill="#fff"/><circle cx="${MX + 17}" cy="${MY - 12}" r="${MR - 2}" fill="#000" filter="url(#skSoft)"/>
      </mask>
    </defs>
    <g class="stars">${starSVG}</g>
    <g class="moon">
      <circle class="moon__halo" cx="${MX}" cy="${MY}" r="125" fill="url(#skHalo)"/>
      <circle class="moon__halo moon__halo--in" cx="${MX}" cy="${MY}" r="64" fill="url(#skHalo)"/>
      <circle cx="${MX}" cy="${MY}" r="${MR}" fill="#ffecc8" opacity=".045"/>
      <g filter="url(#skBloom)" opacity=".85"><g mask="url(#skCut)"><circle cx="${MX}" cy="${MY}" r="${MR}" fill="#fff1c8"/></g></g>
      <g mask="url(#skCut)">
        <circle cx="${MX}" cy="${MY}" r="${MR}" fill="url(#skLit)"/>
        <g fill="#b9a273" opacity=".2"><ellipse cx="${MX - 22}" cy="${MY + 6}" rx="6" ry="9" transform="rotate(25 ${MX - 22} ${MY + 6})"/><ellipse cx="${MX - 10}" cy="${MY + 24}" rx="8" ry="5"/><circle cx="${MX - 27}" cy="${MY - 12}" r="3.5"/></g>
        <g fill="none" stroke="#b9a273" stroke-width=".6" opacity=".3"><circle cx="${MX - 16}" cy="${MY + 30}" r="2"/><circle cx="${MX - 31}" cy="${MY + 12}" r="1.6"/><circle cx="${MX + 2}" cy="${MY + 33}" r="1.4"/></g>
      </g>
    </g>
    ${PLACE.map(([k, x, y, s, flip, sw], i) => `<g class="sk-cloud" transform="translate(${x} ${y}) scale(${s * flip} ${s})" style="--sw:${sw}"><g class="cloud__in">${cloud(...CLOUDS[k])}</g></g>`).join("")}`;
  $$(".sk-cloud", sky).forEach((c) => $$(".cloud-line", c).forEach((p) => p.setAttribute("stroke-width", c.style.getPropertyValue("--sw"))));

  // ---------- Khung viền vàng kim: hai nét đôi chạy từ giữa cạnh trên vòng xuống giữa cạnh dưới, góc khía vuông có hạt thoi ----------
  const M = 12, G = 6, C = 24;
  const diamond = (x, y, s) => `M${P(x)} ${P(y - s)}L${P(x + s)} ${P(y)}L${P(x)} ${P(y + s)}L${P(x - s)} ${P(y)}Z`;
  let frameTl = null;
  function buildFrame() {
    const W = sec.clientWidth, H = sec.clientHeight;
    frame.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const half = (k, side) => {
      const X = (x) => P(side < 0 ? x : W - x), n = C + k;
      return `M${P(W / 2)} ${k}L${X(n)} ${k}L${X(n)} ${n}L${X(k)} ${n}L${X(k)} ${P(H - n)}L${X(n)} ${P(H - n)}L${X(n)} ${P(H - k)}L${P(W / 2)} ${P(H - k)}`;
    };
    const gem = (x, y, s) => `<path class="fr-gem" d="${diamond(x, y, s)}"/>`;
    const pocket = M + C / 2;
    frame.innerHTML = `<defs><linearGradient id="frGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}">` +
      [["0", "#b8873a"], [".12", "#fbe7b0"], [".26", "#c99437"], [".42", "#f6dc94"], [".58", "#a8742a"], [".74", "#fbe7b0"], [".88", "#c99437"], ["1", "#f6dc94"]].map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("") +
      `</linearGradient></defs>` +
      [[M, -1], [M, 1]].map(([k, s]) => `<path class="fr-line" stroke="url(#frGold)" stroke-width="1.6" d="${half(k, s)}"/>`).join("") +
      [[M + G, -1], [M + G, 1]].map(([k, s]) => `<path class="fr-line" stroke="url(#frGold)" stroke-width=".8" d="${half(k, s)}"/>`).join("") +
      `<g class="fr-top">${gem(W / 2, M + G / 2, 6)}</g>` +
      `<g class="fr-corner-t">${gem(pocket, pocket, 4.5)}${gem(W - pocket, pocket, 4.5)}</g>` +
      `<g class="fr-corner-b">${gem(pocket, H - pocket, 4.5)}${gem(W - pocket, H - pocket, 4.5)}</g>` +
      `<g class="fr-bottom">${gem(W / 2, H - M - G / 2, 6)}</g>`;
    if (!motion) return;
    // vẽ theo tiến độ cuộn qua section; hạt góc hiện ra đúng lúc nét chạy tới góc
    const len = W / 2 - M + 2 * C + (H - 2 * (C + M)) + W / 2 - M;
    const fTop = (W / 2 - M) / len, fBot = (W / 2 - M + 2 * C + H - 2 * (C + M)) / len;
    frameTl?.scrollTrigger?.kill(); frameTl?.kill();
    frameTl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 85%", end: "max", scrub: 1.2 } })   // section cuối: vẽ xong đúng lúc cuộn hết trang
      .fromTo($$(".fr-line", frame), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1, ease: "none" }, 0)
      .from($$(".fr-top path", frame), { scale: 0, transformOrigin: "50% 50%", duration: 0.04 }, 0)
      .from($$(".fr-corner-t path", frame), { scale: 0, rotation: 90, transformOrigin: "50% 50%", duration: 0.05 }, fTop)
      .from($$(".fr-corner-b path", frame), { scale: 0, rotation: 90, transformOrigin: "50% 50%", duration: 0.05 }, fBot)
      .from($$(".fr-bottom path", frame), { scale: 0, transformOrigin: "50% 50%", duration: 0.04 }, 0.96);
  }
  buildFrame();
  let timer, lastSize = "";
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const size = `${sec.clientWidth}x${sec.clientHeight}`;
      if (size === lastSize) return;
      lastSize = size; buildFrame(); motion && ScrollTrigger.refresh();
    }, 150);
  }).observe(sec);

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  // Chiều cao trang còn đổi sau khi tải xong (font, ảnh lazy…) mà ScrollTrigger không tự đo lại → mốc cuộn lệch, khung không vẽ trọn.
  // Đo lại mọi ScrollTrigger mỗi khi chiều cao trang thay đổi.
  let pageH = 0, pageTimer;
  new ResizeObserver(() => {
    clearTimeout(pageTimer);
    pageTimer = setTimeout(() => { const hgt = document.documentElement.scrollHeight; if (hgt !== pageH) { pageH = hgt; ScrollTrigger.refresh(); } }, 200);
  }).observe(document.body);

  // ---------- Vào cảnh: quầng trăng toả, trăng hiện, mây tự vẽ nét, sao lần lượt nhấp nháy ----------
  const halos = $$(".moon__halo", sky), clouds = $$(".cloud__in", sky), starEls = $$(".star", sky);
  gsap.timeline({ scrollTrigger: { trigger: ".sky", start: "top 82%" } })
    .from(halos, { scale: 0.5, autoAlpha: 0, svgOrigin: `${MX} ${MY}`, duration: 2, ease: "power2.out" })
    .from(".moon > :not(.moon__halo)", { autoAlpha: 0, y: 8, duration: 1.6, ease: "power2.out" }, 0.2)
    .from($$(".cloud-line", sky), { drawSVG: 0, duration: 1.8, stagger: 0.06, ease: "power1.inOut" }, 0.4)
    .from($$(".cloud-wisp, .cloud-fill, .cloud-haze", sky), { autoAlpha: 0, duration: 1.4, stagger: 0.03 }, 1)
    .from(starEls, { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: { each: 0.05, from: "random" }, ease: "back.out(2.5)" }, 0.6)
    .add(() => {
      gsap.to(halos, { scale: 1.07, opacity: 0.82, svgOrigin: `${MX} ${MY}`, duration: 3.6, yoyo: true, repeat: -1, ease: "sine.inOut" });   // quầng trăng thở nhẹ
      clouds.forEach((c, i) => gsap.to(c, { x: (i % 2 ? -1 : 1) * rand(6, 10), duration: rand(7, 10), yoyo: true, repeat: -1, ease: "sine.inOut" }));   // mây trôi
      starEls.forEach((s) => gsap.to(s, { scale: rand(0.3, 0.6), opacity: rand(0.25, 0.6), rotation: rand(-20, 20), transformOrigin: "50% 50%",
        duration: rand(0.7, 1.8), yoyo: true, repeat: -1, delay: rand(0, 2.5), ease: "sine.inOut" }));
    }, 2.4);

  gsap.timeline({ scrollTrigger: { trigger: ".thanks .sec-title", start: "top 82%" } })
    .from(".thanks .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".thanks .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".thanks .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4)
    .from(".thanks__msg", { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.25, ease: "power2.out" }, 0.6)
    .from(".thanks__sign span", { autoAlpha: 0, duration: 0.8 }, 1.4)
    .from(".thanks__sign b", { autoAlpha: 0, y: 10, letterSpacing: ".2em", duration: 1.4, ease: "power2.out" }, 1.5);

  // đôi hạc lượn vào rồi bồng bềnh; chùm lựu vươn lên, đung đưa nhẹ
  gsap.timeline({ scrollTrigger: { trigger: ".thanks__cranes", start: "top 85%" } })
    .from(".thanks__cranes", { y: 40, scale: 0.92, autoAlpha: 0, duration: 1.6, ease: "power3.out" })
    .add(() => gsap.to(".thanks__cranes", { y: -7, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  gsap.timeline({ scrollTrigger: { trigger: ".thanks__fruit", start: "top 92%" } })
    .from(".thanks__fruit", { y: 30, scale: 0.85, autoAlpha: 0, duration: 1.4, ease: "back.out(1.4)" })
    .add(() => gsap.to(".thanks__fruit", { rotation: 1.2, duration: 3.8, yoyo: true, repeat: -1, ease: "sine.inOut" }));
})();
