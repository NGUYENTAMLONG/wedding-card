// ===== Section 6: Ba tráp lễ mở ra xem từng lễ · Section 7: Kiệu hoa chạy dọc đường rước dâu theo cuộn =====
(() => {
  const motion = window.gsap && !reduce;
  if (motion) gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  const title = (sec) => motion && gsap.timeline({ scrollTrigger: { trigger: `${sec} .sec-title`, start: "top 80%" } })
    .from(`${sec} .sec-title__kicker`, { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(`${sec} .sec-title__name`, { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(`${sec} .sec-title__rule path`, { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  // ---------- 6. Tráp lễ ----------
  const trays = $$(".tray"), card = $("#eventCard"), events = $$(".event", card);
  trays.forEach((t) => $(".tray__art", t).append($("#trayTpl").content.cloneNode(true)));
  let current = -1;

  // Mở tráp: khăn trượt rơi sang bên, nắp nhấc lên, thiệp đỏ nhô khỏi hộp; đóng thì ngược lại
  function setTray(t, open) {
    const part = (c) => $(c, t), d = motion ? 0.7 : 0;
    if (!window.gsap) return;
    gsap.to(part(".tray__cloth"), open ? { x: 46, y: 26, rotation: 28, autoAlpha: 0, svgOrigin: "60 50", duration: d, ease: "power2.in" }
      : { x: 0, y: 0, rotation: 0, autoAlpha: 1, svgOrigin: "60 50", duration: d, ease: "power2.out", delay: d * 0.4 });
    gsap.to(part(".tray__lid"), { y: open ? -40 : 0, rotation: open ? -6 : 0, svgOrigin: "60 53", duration: d, ease: open ? "back.out(1.6)" : "power2.inOut", delay: open ? d * 0.4 : 0 });
    gsap.to(part(".tray__card"), { y: open ? -14 : 0, duration: d, ease: "power2.out", delay: open ? d * 0.7 : 0 });
  }

  function pointArrow() {
    if (current < 0) return;
    const a = trays[current].getBoundingClientRect(), c = card.getBoundingClientRect();
    card.style.setProperty("--arrow", `${Math.min(c.width - 20, Math.max(20, a.left + a.width / 2 - c.left))}px`);
  }

  function select(i) {
    if (i === current) return;
    const prev = current; current = i;
    trays.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    if (prev >= 0) setTray(trays[prev], false);
    setTray(trays[i], true);
    pointArrow();
    const show = () => { events.forEach((e, k) => (e.hidden = k !== i)); motion && gsap.from(events[i], { y: 14, autoAlpha: 0, duration: 0.5, ease: "power2.out" }); };
    if (motion && prev >= 0) gsap.to(events[prev], { y: -10, autoAlpha: 0, duration: 0.22, onComplete: () => { gsap.set(events[prev], { clearProps: "all" }); show(); } });
    else show();
  }

  trays.forEach((t, k) => {
    t.addEventListener("click", () => select(k));
    t.addEventListener("keydown", (e) => {          // điều hướng tab bằng phím mũi tên
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const n = (k + step + trays.length) % trays.length;
      trays[n].focus(); select(n);
    });
  });
  addEventListener("resize", pointArrow);
  trays.forEach((t) => (t.tabIndex = -1)); trays[0].tabIndex = 0;

  if (motion) {
    title(".events");
    gsap.timeline({ scrollTrigger: { trigger: ".trays", start: "top 78%" } })
      .from(".events__hint", { autoAlpha: 0, duration: 0.6 })
      .from(".tray", { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.14, ease: "back.out(1.6)" }, 0)
      .from(".event-card", { y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.3)
      .add(() => current < 0 && select(0), 0.6);   // tự mở tráp đầu tiên khi cuộn tới
  } else select(0);

  // ---------- 7. Đường rước dâu ----------
  const route = $(".route"), road = $(".route__road"), pal = $(".palanquin"), stops = $$(".stop", route);
  const NS = "http://www.w3.org/2000/svg";
  let path, trail, lamps = [], len = 0, prog = 0;

  // Đường cong trơn đi qua mọi điểm (Catmull-Rom → Bézier bậc ba, như section 4)
  function smooth(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  // Đèn lồng mốc: thân bầu dục, hai nắp, dây treo & tua — nét phẳng
  const lamp = ([x, y]) => `<g class="lamp" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="lamp__glow" r="22"/>` +
    `<path class="lamp__line" d="M0 -15V-12M0 12V19"/><rect class="lamp__cap" x="-4.5" y="-12" width="9" height="3" rx="1"/>` +
    `<ellipse class="lamp__body" rx="8.5" ry="9.5"/><ellipse class="lamp__rib" rx="3.6" ry="9.5"/><rect class="lamp__cap" x="-4.5" y="9" width="9" height="3" rx="1"/></g>`;

  function build() {
    const W = route.clientWidth, H = route.clientHeight;
    // mốc nằm giữa khoảng trống bên cạnh thẻ; xen kẽ trái/phải thành hình chữ S
    const pts = stops.map((s, i) => {
      const left = s.offsetLeft, right = W - left - s.offsetWidth, y = s.offsetTop + s.offsetHeight / 2;
      if (W - s.offsetWidth < W * 0.35) return [left / 2 + (i % 2 ? 6 : -6), y];      // màn hẹp: đường chạy dọc mép trái, lượn nhẹ
      return left > right ? [left * 0.56, y] : [W - right * 0.56, y];
    });
    const all = [[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], H]];   // đường đi thẳng xuống từ mốc đầu, ra thẳng ở mốc cuối
    const d = smooth(all);
    road.setAttribute("viewBox", `0 0 ${W} ${H}`);
    road.innerHTML = `<defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>` +
      `<path class="road__bed" d="${d}"/><path class="road__top" d="${d}"/><path class="road__dash" d="${d}"/><path class="road__trail" d="${d}"/>${pts.map(lamp).join("")}`;
    path = $(".road__dash", road); trail = $(".road__trail", road); lamps = $$(".lamp", road);
    len = path.getTotalLength();
    trail.style.strokeDasharray = len;
    lamps.forEach((l, i) => (l.dataset.y = pts[i][1]));
    place(prog);
  }

  // Đặt kiệu tại vị trí p (0→1) trên đường: đòn kiệu nằm trên mặt đường; mốc nào kiệu đã qua thì đèn sáng & thẻ hiện
  function place(p) {
    prog = p;
    const pt = path.getPointAtLength(len * p), w = pal.clientWidth;
    gsap.set(pal, { x: pt.x - w / 2, y: pt.y - w * 0.55 });
    trail.style.strokeDashoffset = len * (1 - p);
    lamps.forEach((l, i) => {
      const lit = !motion || pt.y >= +l.dataset.y - 4;
      l.classList.toggle("is-lit", lit); stops[i].classList.toggle("is-lit", lit);
    });
  }

  if (!window.gsap) return;          // không có GSAP: thẻ vẫn hiện đầy đủ, chỉ thiếu đường vẽ
  build();
  let timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { build(); motion && ScrollTrigger.refresh(); }, 150); }).observe(route);
  if (!motion) { place(1); return; }

  route.classList.add("is-live");
  title(".timeline");
  const state = { p: 0 };
  gsap.to(state, { p: 1, ease: "none", onUpdate: () => place(state.p),
    scrollTrigger: { trigger: route, start: "top 62%", end: "clamp(bottom 78%)", scrub: 0.8 } });
  // kiệu nhún nhịp nhàng như có người khiêng
  gsap.to(".palanquin__body", { y: -2.5, rotation: 1.5, svgOrigin: "60 60", duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" });
})();
