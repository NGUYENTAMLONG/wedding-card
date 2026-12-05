// ===== Section 13: Cuộn thư trục tre — lời chúc chạy dọc trang giấy · 3 chú chuồn chuồn bay lượn, đậu trên tre & cuộn thư =====
(() => {
  const scroll = $(".scroll");
  if (!scroll) return;
  const view = $(".scroll__view", scroll), track = $(".scroll__track", view), list = $(".wishes", track);
  const motion = window.gsap && !reduce;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Lời chúc chạy dọc (vòng lặp liền mạch bằng một bản sao nối đuôi) ----------
  if (!motion) view.classList.add("is-native");          // giảm chuyển động / không GSAP: tự cuộn bằng tay
  else {
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(copy);
    let off = 0, setH = 1, paused = false, hover = false, inView = false;
    const move = (d) => { off = (((off + d) % setH) + setH) % setH; track.style.transform = `translate3d(0, ${(-off).toFixed(2)}px, 0)`; };
    new ResizeObserver(() => { setH = copy.offsetTop || 1; move(0); }).observe(list);
    gsap.ticker.add((t, dt) => { if (!paused && !hover && inView) move(view.clientHeight * 0.045 * Math.min(dt, 100) / 1000); });
    view.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && (hover = true));   // rê chuột vào để đọc
    view.addEventListener("pointerleave", () => (hover = false));
    view.addEventListener("click", () => { paused = !paused; scroll.classList.toggle("is-paused", paused); });
    view.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); view.click(); }
      const step = { ArrowDown: 40, ArrowUp: -40 }[e.key];
      if (step) { e.preventDefault(); move(step); }
    });
    ScrollTrigger.create({ trigger: scroll, start: "top bottom", end: "bottom top", onToggle: (s) => (inView = s.isActive) });
  }

  if (!window.gsap) return;

  // ---------- Điểm đậu: ngẫu nhiên trong phạm vi hình cuộn thư (toạ độ trên ảnh 741×1160) ----------
  const IW = 741, IH = 1160;
  const LEAVES = [[274, 249, -16], [237, 322, 33], [299, 819, -19], [279, 857, 9]];   // gần đầu lá tre, hướng dọc theo lá
  const jit = (v, a = 12) => v + rand(-a, a);
  const ZONES = [                                                       // [trọng số, sinh điểm → [x, y, góc đầu]]
    [3, () => [jit(138, 6), rand(70, 1110), jit(pick([-90, 90]))]],         // thân tre: mình dọc theo cây, đầu lên hoặc xuống
    [2, () => [rand(215, 640), jit(63, 5), jit(pick([0, 180]))]],           // trục cuộn trên
    [2, () => [rand(215, 640), jit(1088, 5), jit(pick([0, 180]))]],         // trục cuộn dưới
    [3, () => [rand(250, 610), rand(150, 1000), rand(0, 360)]],             // mặt giấy
    [1.5, () => { const [x, y, r] = pick(LEAVES); return [jit(x, 4), jit(y, 3), jit(r, 6)]; }],   // lá tre
  ];
  const TOTAL = ZONES.reduce((s, [w]) => s + w, 0);
  const perchFrom = ([x, y, r]) => ({ fx: x / IW, fy: y / IH, r });
  function randomPerch(avoid) {                                        // tránh chỗ con khác đang đậu / sắp đậu
    let p;
    for (let k = 0; k < 24; k++) {
      let t = Math.random() * TOTAL;
      p = perchFrom(ZONES.find(([w]) => (t -= w) < 0)[1]());
      if (avoid.every((q) => !q || Math.hypot((q.fx - p.fx) * IW, (q.fy - p.fy) * IH) > 180)) break;
    }
    return p;
  }

  // ---------- Ba chú chuồn chuồn (hình vẽ dùng chung với section 11) ----------
  const NS = "http://www.w3.org/2000/svg";
  const REST = "drop-shadow(1px 3px 2px rgba(40, 0, 5, 0.35))", AIR = "drop-shadow(6px 16px 5px rgba(40, 0, 5, 0.16))";   // bóng xa & nhạt khi bay cao
  const flies = [20, 18, 16].map((w, i) => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("class", "gb-fly"); el.setAttribute("viewBox", "-52 -44 78 88"); el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--w", `${w}cqw`);
    el.innerHTML = dragonflySVG(`gbf${i}`) + '<ellipse class="gb-fly__hit" cx="-12" cy="0" rx="40" ry="34"/>';
    scroll.append(el);
    gsap.set(el, { xPercent: -66.667, yPercent: -50, transformOrigin: "66.667% 50%" });   // gốc = tâm ngực
    return { el, fore: $$(".rw-fore", el), hind: $$(".rw-hind", el), wings: $$(".rw-fore, .rw-hind", el), busy: false, perch: null };
  });
  const px = (p) => ({ x: p.fx * scroll.clientWidth, y: p.fy * scroll.clientHeight });
  const turnTo = (from, to) => from + ((((to - from) % 360) + 540) % 360) - 180;   // quay theo cung ngắn
  const others = (d) => flies.filter((o) => o !== d).map((o) => o.perch);

  // tư thế cánh khi đậu: mỗi lần đậu một khác (cánh trước / sau xoè lệch vài độ, hơi khép xuống)
  const pose = () => ({ fa: rand(-9, 5), ha: rand(-5, 8), s: rand(0.8, 1) });
  function wingsTo(d, { fa, ha, s }, duration = 0.3) {
    [[d.fore, fa], [d.hind, ha]].forEach(([[a, b], ang]) => {
      gsap.to(a, { rotation: ang, scaleY: s, svgOrigin: "0 0", duration, ease: "sine.out" });
      gsap.to(b, { rotation: -ang, scaleY: s, svgOrigin: "0 0", duration, ease: "sine.out" });   // bên kia đối xứng
    });
  }
  function flapOn(d) {                                                  // vỗ cánh: đôi trước – đôi sau lệch nhịp
    gsap.killTweensOf(d.wings);
    gsap.set(d.wings, { rotation: 0, scaleY: 1, svgOrigin: "0 0" });
    d.flap = gsap.timeline({ repeat: -1 })
      .to(d.fore, { scaleY: 0.25, svgOrigin: "0 0", duration: 0.04, yoyo: true, repeat: 1, ease: "none" })
      .to(d.hind, { scaleY: 0.25, svgOrigin: "0 0", duration: 0.04, yoyo: true, repeat: 1, ease: "none" }, 0.035);
  }

  // Bay tới chỗ đậu: cất cánh (nổi lên), lượn qua 1–2 điểm trung gian có khựng lơ lửng, quay mình theo tư thế đậu rồi đáp
  function fly(d, perch) {
    d.busy = true; d.perch = perch;
    d.idle?.kill(); gsap.killTweensOf(d.el);
    flapOn(d);
    const W = scroll.clientWidth, H = scroll.clientHeight, end = px(perch);
    let cur = { x: gsap.getProperty(d.el, "x"), y: gsap.getProperty(d.el, "y"), r: gsap.getProperty(d.el, "rotation") };
    const dist = Math.hypot(end.x - cur.x, end.y - cur.y) || 1, nx = -(end.y - cur.y) / dist, ny = (end.x - cur.x) / dist;
    const n = dist > W * 0.6 ? 2 : 1, pts = [];
    for (let i = 1; i <= n; i++) {                                      // điểm lượn lệch ngang khỏi đường thẳng
      const t = i / (n + 1), k = rand(-0.32, 0.32) * W;
      pts.push({ x: gsap.utils.clamp(-0.1 * W, 1.1 * W, cur.x + (end.x - cur.x) * t + nx * k), y: gsap.utils.clamp(0.03 * H, 0.97 * H, cur.y + (end.y - cur.y) * t + ny * k) });
    }
    pts.push(end);
    const tl = gsap.timeline({ onComplete: () => land(d) })
      .to(d.el, { scale: 1.12, filter: AIR, y: cur.y - W * 0.03, duration: 0.3, ease: "power1.out" });
    cur.y -= W * 0.03;
    pts.forEach((p, i) => {
      const dx = p.x - cur.x, dy = p.y - cur.y, r = turnTo(cur.r, Math.atan2(dy, dx) * 180 / Math.PI);
      tl.to(d.el, { rotation: r, duration: 0.2, ease: "sine.inOut" })
        .to(d.el, { x: p.x, y: p.y, duration: gsap.utils.clamp(0.35, 1.3, Math.hypot(dx, dy) / (W * 1.1)), ease: "power2.inOut" });
      if (i < pts.length - 1) tl.to(d.el, { y: p.y - 4, duration: 0.16, yoyo: true, repeat: Math.random() < 0.5 ? 3 : 1, ease: "sine.inOut" });
      cur = { ...p, r };
    });
    tl.to(d.el, { rotation: turnTo(cur.r, perch.r), duration: 0.35, ease: "sine.inOut" })
      .to(d.el, { scale: 1, filter: REST, duration: 0.3, ease: "power2.in" }, "-=0.15");
  }

  function land(d) {
    d.flap?.kill();
    const p = px(d.perch);
    gsap.set(d.el, { x: p.x, y: p.y });                                 // khớp lại nếu khung vừa đổi cỡ giữa chừng
    gsap.to(d.el, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" });   // nhún khi bám
    wingsTo(d, pose(), 0.25);
    d.busy = false;
    idle(d);
  }
  // Đậu yên: thỉnh thoảng rung cánh, xoay mình chỉnh lại chỗ bám, đổi dáng cánh
  function idle(d) {
    d.idle = gsap.delayedCall(rand(1.8, 4.2), () => {
      const k = Math.random();
      if (k < 0.4) gsap.to(d.wings, { scaleY: 0.55, svgOrigin: "0 0", duration: 0.07, yoyo: true, repeat: 3, ease: "none" });
      else if (k < 0.75) {                                                // xoay mình, nhích chân bám lại quanh chỗ đậu (không trôi dần)
        const p = px(d.perch);
        gsap.to(d.el, { rotation: turnTo(gsap.getProperty(d.el, "rotation"), d.perch.r + rand(-10, 10)), x: p.x + rand(-2, 2), y: p.y + rand(-2, 2), duration: rand(0.4, 0.7), ease: "sine.inOut" });
      }
      else wingsTo(d, pose(), 0.45);
      idle(d);
    });
  }

  // chạm / rê chuột vào thì giật mình bay sang chỗ khác
  flies.forEach((d) => {
    const scare = () => { if (!d.busy && d.perch) fly(d, randomPerch([...others(d), d.perch])); };
    const hit = $(".gb-fly__hit", d.el);
    hit.addEventListener("pointerdown", scare);
    hit.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && scare());
  });
  new ResizeObserver(() => flies.forEach((d) => { if (!d.busy && d.perch) gsap.set(d.el, px(d.perch)); })).observe(scroll);

  // chỗ đậu đầu tiên: một con trên thân tre, một con trên trục cuộn trên, một con trên mặt giấy
  const firsts = [perchFrom(ZONES[0][1]()), perchFrom(ZONES[1][1]()), perchFrom([rand(330, 560), rand(700, 950), rand(0, 360)])];

  if (!motion) {                                                        // giảm chuyển động: đậu sẵn, không bay
    flies.forEach((d, i) => { d.perch = firsts[i]; gsap.set(d.el, { ...px(d.perch), rotation: d.perch.r, visibility: "visible" }); });
    return;
  }

  // ---------- Vào cảnh ----------
  gsap.timeline({ scrollTrigger: { trigger: ".guestbook .sec-title", start: "top 80%" } })
    .from(".guestbook .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".guestbook .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".guestbook .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4)
    .from(".guestbook__lead", { autoAlpha: 0, y: 14, duration: 0.9, ease: "power2.out" }, 0.6);

  gsap.timeline({ scrollTrigger: { trigger: scroll, start: "top 72%" } })
    .from(".scroll__img", { y: 40, scale: 0.94, autoAlpha: 0, duration: 1.2, ease: "power3.out" })
    .from(view, { autoAlpha: 0, duration: 1 }, 0.6)
    .from(".guestbook__hint", { autoAlpha: 0, y: 8, duration: 0.6 }, 1)
    .add(() => {
      const W = scroll.clientWidth, H = scroll.clientHeight, starts = [[-0.4, 0.2, -10], [1.4, 0.02, 190], [1.35, 0.95, 160]];
      flies.forEach((d, i) => gsap.delayedCall(i * 0.8, () => {        // bay vào từ ngoài khung, lần lượt
        gsap.set(d.el, { x: starts[i][0] * W, y: starts[i][1] * H, rotation: starts[i][2], visibility: "visible" });
        fly(d, firsts[i]);
      }));
      // thỉnh thoảng một con tự chuyển chỗ đậu
      const wander = () => gsap.delayedCall(rand(7, 13), () => {
        const free = flies.filter((d) => !d.busy && d.perch);
        if (free.length) { const d = pick(free); fly(d, randomPerch([...others(d), d.perch])); }
        wander();
      });
      gsap.delayedCall(6, wander);
    }, 0.8);
})();
