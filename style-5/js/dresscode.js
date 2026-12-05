// ===== Section 9: Quạt giấy xòe ra theo cuộn — mỗi chùm nếp là một màu; chạm nan quạt để đổi màu áo khách =====
(() => {
  const svg = $(".fan"), chips = $$(".swatch"), guests = $$(".guest"), current = $(".dress__current span");
  const COLORS = chips.map((b) => b.dataset.color);
  const N = 20, PER = N / COLORS.length, SPAN = 150, CX = 230, CY = 248, RI = 92, RO = 214, DEG = Math.PI / 180;
  const NS = "http://www.w3.org/2000/svg";
  const P = (a, r, o = [0, 0]) => `${(CX + o[0] + r * Math.sin(a)).toFixed(1)},${(CY + o[1] - r * Math.cos(a)).toFixed(1)}`;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };

  // ---- Dựng phần tĩnh: gradient, thớ giấy, nan tre, nếp giấy, nan cái, đinh tán, tua rua ----
  svg.innerHTML = `<defs>
    <radialGradient id="leafShade" gradientUnits="userSpaceOnUse" cx="${CX}" cy="${CY}" r="${RO}">
      <stop offset=".42" stop-color="#5a3010" stop-opacity=".22"/><stop offset=".7" stop-color="#5a3010" stop-opacity=".04"/><stop offset="1" stop-color="#fff8e6" stop-opacity=".12"/></radialGradient>
    <linearGradient id="lacquer" x1="0" x2="1"><stop offset="0" stop-color="#3b0a07"/><stop offset=".45" stop-color="#7a1a12"/><stop offset="1" stop-color="#2a0604"/></linearGradient>
    <radialGradient id="rivet" cx=".35" cy=".3"><stop offset="0" stop-color="#fff4c8"/><stop offset=".5" stop-color="#e2b65c"/><stop offset="1" stop-color="#7a5418"/></radialGradient>
    <filter id="paperGrain" x="0" y="0" width="1" height="1">
      <feTurbulence type="fractalNoise" baseFrequency=".035 .9" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .38  0 0 0 0 .24  0 0 0 0 .1  .7 0 0 0 -.3" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge>
    </filter></defs>`;
  const root = el("g", {}, svg);
  const ribs = el("g", {}, root), leaf = el("g", { filter: "url(#paperGrain)" }, root), guardsG = el("g", {}, root);
  const ribLines = Array.from({ length: N - 1 }, () => [el("line", { class: "rib-back" }, ribs), el("line", { class: "rib-front" }, ribs)]);
  const panels = Array.from({ length: N }, (_, i) => {
    const g = el("g", { class: "fan__panel", "data-g": Math.floor(i / PER) }, leaf);
    return { g, base: el("polygon", { fill: COLORS[Math.floor(i / PER)] }, g), sheen: el("polygon", { fill: "url(#leafShade)" }, g),
      lit: el("polygon", { fill: "#fff", "fill-opacity": ".1" }, g), shade: el("polygon", { fill: "#3a1a05" }, g),
      vein: el("line", { class: "fan__vein" }, g), rim: el("path", { class: "fan__rim" }, g) };
  });
  const guards = [0, N].map(() => ({ body: el("polygon", { class: "guard" }, guardsG), inlay: el("path", { class: "guard__inlay" }, guardsG) }));
  // tua rua treo dưới đinh tán
  const tassel = el("g", { class: "tassel" }, root);
  tassel.innerHTML = `<path class="tassel__cord" d="M${CX} ${CY} C${CX + 3} ${CY + 10} ${CX - 3} ${CY + 18} ${CX} ${CY + 26}"/>
    <path class="tassel__knot" d="M${CX} ${CY + 24}l5 5-5 5-5-5z"/><rect class="tassel__cap" x="${CX - 3.5}" y="${CY + 33}" width="7" height="4" rx="1"/>
    <path class="tassel__fringe" d="${[-3, -2, -1, 0, 1, 2, 3].map((d) => `M${CX + d * 0.8} ${CY + 37}L${CX + d * 1.9} ${CY + 64}`).join("")}"/>`;
  el("circle", { cx: CX, cy: CY, r: 7.5, fill: "url(#rivet)", stroke: "#5a3a10", "stroke-width": 1 }, root);
  el("circle", { cx: CX, cy: CY, r: 2, fill: "#7a5418" }, root);

  // ---- Vẽ theo độ mở p (0 = gập, 1 = xòe 150°) và độ nhô của từng chùm màu ----
  const state = { p: 0 }, lift = COLORS.map(() => 0);
  function draw() {
    const p = state.p, ang = Array.from({ length: N + 1 }, (_, k) => (-SPAN / 2 + (k * SPAN) / N) * p * DEG);
    const fold = 0.08 + (1 - p) * 0.3;                                    // gập càng sâu nếp càng tối
    ribLines.forEach(([b, f], k) => {
      const a = ang[k + 1], x1 = CX - 14 * Math.sin(a), y1 = CY + 14 * Math.cos(a), x2 = CX + (RI + 6) * Math.sin(a), y2 = CY - (RI + 6) * Math.cos(a);
      for (const l of [b, f]) { l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); }
    });
    panels.forEach((pn, i) => {
      const gi = Math.floor(i / PER), gc = (ang[gi * PER] + ang[(gi + 1) * PER]) / 2, o = [7 * lift[gi] * Math.sin(gc), -7 * lift[gi] * Math.cos(gc)];
      const a0 = ang[i], a1 = ang[i + 1], am = (a0 + a1) / 2;
      const full = [P(a0, RI, o), P(a0, RO - 3, o), P(am, RO, o), P(a1, RO - 3, o), P(a1, RI, o), P(am, RI + 1, o)].join(" ");
      pn.base.setAttribute("points", full); pn.sheen.setAttribute("points", full);
      pn.lit.setAttribute("points", [P(a0, RI, o), P(a0, RO - 3, o), P(am, RO, o), P(am, RI + 1, o)].join(" "));       // nửa nếp hứng sáng
      pn.shade.setAttribute("points", [P(am, RI + 1, o), P(am, RO, o), P(a1, RO - 3, o), P(a1, RI, o)].join(" "));    // nửa nếp khuất
      pn.shade.setAttribute("fill-opacity", fold.toFixed(3));
      const [vx1, vy1] = P(a0, RI, o).split(","), [vx2, vy2] = P(a0, RO - 3, o).split(",");
      Object.entries({ x1: vx1, y1: vy1, x2: vx2, y2: vy2 }).forEach(([k, v]) => pn.vein.setAttribute(k, v));   // bóng nan tre sau lớp giấy
      pn.rim.setAttribute("d", `M${P(a0, RO - 13, o)}L${P(am, RO - 10, o)}L${P(a1, RO - 13, o)}M${P(a0, RI + 8, o)}L${P(am, RI + 9, o)}L${P(a1, RI + 8, o)}`);
    });
    // hai nan cái sơn mài, thuôn dần về đầu, chỉ vàng khảm giữa
    [ang[0], ang[N]].forEach((a, k) => {
      const s = Math.sin(a), c = Math.cos(a), nx = c, ny = s;            // pháp tuyến
      const at = (r, w) => [[CX + r * s + nx * w, CY - r * c + ny * w], [CX + r * s - nx * w, CY - r * c - ny * w]];
      const [b1, b2] = at(-18, 6.5), [t1, t2] = at(RO + 5, 4);
      guards[k].body.setAttribute("points", [b1, t1, t2, b2].map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" "));
      guards[k].inlay.setAttribute("d", `M${P(a, RI + 4)}L${P(a, RO - 6)}`);
    });
  }

  function select(g) {
    chips.forEach((b, k) => b.setAttribute("aria-pressed", k === g));
    panels.forEach((pn) => pn.g.classList.toggle("is-on", +pn.g.dataset.g === g));
    guests.forEach((f) => f.style.setProperty("--dc", COLORS[g]));
    current.textContent = chips[g].dataset.name;
    if (window.gsap && !reduce) lift.forEach((_, k) => gsap.to(lift, { [k]: k === g ? 1 : 0, duration: 0.45, ease: "back.out(2)", onUpdate: draw }));
    else { lift.fill(0); lift[g] = 1; draw(); }
  }
  chips.forEach((b) => (b.style.setProperty("--c", b.dataset.color), b.addEventListener("click", () => select(chips.indexOf(b)))));
  svg.addEventListener("click", (e) => { const g = e.target.closest("[data-g]"); if (g) select(+g.dataset.g); });

  if (!window.gsap || reduce) { state.p = 1; select(0); return; }
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  draw();
  gsap.timeline({ scrollTrigger: { trigger: ".dress .sec-title", start: "top 80%" } })
    .from(".dress .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".dress .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".dress .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4)
    .from(".dress__lead", { autoAlpha: 0, y: 14, duration: 0.8 }, 0.6);

  // Quạt đang gập, nghiêng; cuộn tới thì dựng thẳng & xòe dần từng nếp
  gsap.set(root, { rotation: -24, svgOrigin: `${CX} ${CY}` });
  gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 72%" } })
    .from(svg, { y: 30, autoAlpha: 0, duration: 0.6, ease: "power2.out" })
    .to(root, { rotation: 0, svgOrigin: `${CX} ${CY}`, duration: 1.6, ease: "power2.inOut" }, 0.2)
    .to(state, { p: 1, duration: 1.6, ease: "power2.inOut", onUpdate: draw }, 0.3)
    .from(".swatch", { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 1.4)
    .add(() => select(0), 1.7);
  gsap.to(tassel, { rotation: 7, svgOrigin: `${CX} ${CY}`, duration: 1.8, yoyo: true, repeat: -1, ease: "sine.inOut" });   // tua rua đung đưa

  gsap.from(".guest", { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".dress__people", start: "top 82%" } });
  gsap.from(".dc-note", { y: 24, rotation: (i) => (i ? 4 : -4), autoAlpha: 0, duration: 0.8, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".dc-notes", start: "top 85%" } });
  gsap.from(".dc-note__seal", { scale: 2.2, autoAlpha: 0, duration: 0.35, stagger: 0.15, ease: "power4.in", delay: 0.7, scrollTrigger: { trigger: ".dc-notes", start: "top 85%" } });
})();
