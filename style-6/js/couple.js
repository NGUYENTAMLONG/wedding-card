// ===== Section 3 — Cô dâu & Chú rể =====
// Nền: bóng khu rừng (thân cây mờ, tán lá & dây leo đung đưa, cành ngang hai bên, bụi cỏ lá lớn), 3 chú chim chuyền cành, 4 bướm lượn.
// Nội dung: khung ảnh vuông hoạ tiết vẽ nét, chữ hiện kiểu gõ máy.
// ---------- Bướm (dùng chung cho section 3 & 5) ----------
// layer: khung chứa (position: absolute/relative); spot(): chỗ đậu còn trống {x, y, fly} hoặc null
function butterfly(layer, i, spot) {
  const WING = `<path d="M-1 -2C-5 -14 -18 -18 -18.5 -9C-19 -2.5 -10 .8 -1 0Z"/><path d="M-1 1C-10 2 -15.5 8 -12.5 13.2C-9.5 16.6 -3 11.5 -1 4Z"/>
    <circle cx="-11.5" cy="-8.5" r="2.3" fill="#fff" fill-opacity=".45"/><circle cx="-7.5" cy="7.5" r="1.4" fill="#fff" fill-opacity=".35"/>`;
  const TINTS = ["#af4248", "#c9626a", "#d98a8f", "#b5525a"];
  const el = document.createElement("div");
  el.className = "fly"; el.setAttribute("aria-hidden", "true"); el.style.color = TINTS[i % TINTS.length];
  el.innerHTML = `<svg viewBox="-20 -18 40 34"><g fill="currentColor"><g class="f-l">${WING}</g><g class="f-r"><g transform="scale(-1 1)">${WING}</g></g>
      <path d="M0 -6C1.3 -6 1.3 8 0 9.5C-1.3 8 -1.3 -6 0 -6Z"/><path d="M0 -6C-1 -10 -3 -12.5 -4.6 -13.6M0 -6C1 -10 3 -12.5 4.6 -13.6" fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round"/></g></svg>`;
  layer.append(el);
  if (!window.gsap) return;
  const wings = $$(".f-l, .f-r", el), svg = $("svg", el), st = { el };
  gsap.set(el, { xPercent: -50, yPercent: -50, x: rand(0.15, 0.85) * layer.clientWidth, y: rand(0.3, 0.9) * layer.clientHeight, scale: rand(0.75, 1.05), rotation: rand(-40, 40) });
  if (reduce) return;
  let flap;
  const flapAt = (sp, lo) => { flap?.kill(); gsap.set(wings, { scaleX: 1 }); flap = gsap.to(wings, { scaleX: lo, svgOrigin: "0 0", duration: sp, yoyo: true, repeat: -1, ease: "sine.inOut" }); };
  flapAt(rand(0.09, 0.13), 0.15);
  gsap.to(svg, { y: -3, duration: 0.11, yoyo: true, repeat: -1, ease: "sine.inOut" });   // nảy nhẹ theo nhịp đập cánh
  const wander = () => {
    const x0 = gsap.getProperty(el, "x"), y0 = gsap.getProperty(el, "y"), W = layer.clientWidth, H = layer.clientHeight;
    const pt = (x, y) => ({ x: Math.min(W - 20, Math.max(20, x)), y: Math.min(H - 40, Math.max(H * 0.12, y)) });
    const rest = Math.random() < 0.3 && spot();
    const end = rest ? { x: rest.x, y: rest.y - 4 } : pt(x0 + rand(-170, 170), y0 + rand(-190, 190));
    const path = [pt(x0 + rand(-90, 90), y0 + rand(-90, 90)), pt((x0 + end.x) / 2 + rand(-80, 80), (y0 + end.y) / 2 + rand(-80, 80)), end];
    if (rest) rest.fly = st;
    gsap.to(el, { motionPath: { path, curviness: 1.6, autoRotate: 90 }, duration: rand(4, 7), ease: "sine.inOut", onComplete: () => {
      if (!rest) return wander();
      // đậu: khép cánh chậm, xoay đầu nhẹ, rồi bay tiếp
      flapAt(rand(0.7, 1.1), 0.35);
      gsap.to(el, { rotation: rand(-25, 25), duration: 0.6, ease: "power2.out" });
      gsap.delayedCall(rand(2.5, 5), () => { rest.fly = null; flapAt(rand(0.09, 0.13), 0.15); wander(); });
    } });
  };
  gsap.delayedCall(rand(0, 1.5), wander);
}

(() => {
  const card = $(".couple__card");
  if (!card) return;
  const NS = "http://www.w3.org/2000/svg";
  const motion = window.gsap && !reduce;
  if (window.gsap) gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, MotionPathPlugin);

  // ngẫu nhiên có hạt giống: khu rừng lần nào mở cũng giống nhau
  let seed = 20122026;
  const rnd = (a, b) => { seed = (seed * 1664525 + 1013904223) % 4294967296; return a + (seed / 4294967296) * (b - a); };
  const f = (n) => Math.round(n * 10) / 10;
  // lá hình hạt đậu, gốc ở (x,y), hướng theo góc a (độ)
  const leaf = (x, y, a, l, w = 0.36) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" d="M0 0Q${f(l / 2)} ${f(-l * w)} ${f(l)} 0Q${f(l / 2)} ${f(l * w)} 0 0Z"/>`;
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const ang = (p, t) => { const a = bez(p, Math.max(0, t - 0.01)), b = bez(p, Math.min(1, t + 0.01)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };

  // ---------- Thân cây xa ----------
  $(".forest__trunks", card).innerHTML = [[2, 34, 0.12], [24, 15, 0.07], [68, 20, 0.08], [84, 40, 0.12]]
    .map(([l, w, o]) => `<i class="trunk" style="left:${l}%;width:${w}px;opacity:${o}"></i>`).join("");

  // ---------- Tán lá & dây leo phía trên ----------
  const canopy = $(".forest__canopy", card);
  let back = "", front = "";
  for (let x = -20; x < 420; x += 6) {
    const droop = Math.max(0, 1 - Math.abs(((x + 400) % 115) - 57) / 40) * 55;   // vài chùm lá rủ xuống sâu hơn
    for (let k = 0; k < 2; k++) back += leaf(x + rnd(-4, 4), rnd(-6, 34 + droop), rnd(55, 125), rnd(18, 32));
    if (x % 12 === 0) front += leaf(x + rnd(-5, 5), rnd(-12, 18 + droop * 0.5), rnd(40, 140), rnd(22, 36), 0.4);
  }
  const vines = [];
  const vine = (p, sway) => {
    const P = p.map((q) => q.map(f).join(" ")), d = `M${P[0]}C${P[1]} ${P[2]} ${P[3]}`;
    let leaves = "";
    for (let t = 0.06, side = 1; t < 0.98; t += rnd(0.035, 0.06), side = -side) {
      const [x, y] = bez(p, t), a = ang(p, t);
      leaves += leaf(x, y, a + side * rnd(40, 70), rnd(7, 12) * (1.15 - t * 0.5), 0.4);
    }
    vines.push(sway);
    return `<g class="vine" data-o="${p[0].map(f).join(" ")}"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.3"/>${leaves}</g>`;
  };
  const hang = (x, len, dx) => vine([[x, 18], [x + dx * 0.2, 18 + len * 0.35], [x - dx * 0.6, 18 + len * 0.7], [x + dx, 18 + len]], true);
  const loop = (x1, x2, sag) => vine([[x1, 22], [x1 + (x2 - x1) * 0.25, sag], [x1 + (x2 - x1) * 0.75, sag], [x2, 26]], false);
  canopy.innerHTML = `<g fill="currentColor" opacity=".13">${back}</g>
    <g fill="currentColor" opacity=".22">${loop(70, 215, 150)}${loop(250, 345, 110)}</g>
    <g fill="currentColor" opacity=".28">${hang(18, 330, 8)}${hang(46, 190, -6)}${hang(122, 120, 5)}${hang(286, 150, -5)}${hang(356, 250, 7)}${hang(384, 380, -8)}</g>
    <g fill="currentColor" opacity=".2">${front}</g>`;

  // ---------- Cành ngang hai bên (chỗ chim đậu) ----------
  const BR = [[-2, 40], [50, 27], [102, 50], [160, 33]];
  const branchSVG = () => {
    const up = [], dn = [];
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const [x, y] = bez(BR, t), a = ang(BR, t) * Math.PI / 180, w = (7.5 * (1 - t) + 1.4) / 2;
      up.push(`${f(x + Math.sin(a) * w)} ${f(y - Math.cos(a) * w)}`);
      dn.unshift(`${f(x - Math.sin(a) * w)} ${f(y + Math.cos(a) * w)}`);
    }
    let leaves = "";
    [[0.55, -1], [0.78, 1], [0.97, -1], [0.9, 1], [0.66, 1], [0.35, 1]].forEach(([t, s]) => {
      const [x, y] = bez(BR, t), a = ang(BR, t);
      for (let k = 0; k < 3; k++) leaves += leaf(x + k * 4, y + s * 2, a + s * rnd(35, 75), rnd(11, 17), 0.38);
    });
    return `<g fill="currentColor"><path opacity=".22" d="M${up.join("L")}L${dn.join("L")}Z"/>
      <path opacity=".2" d="M58 31C66 22 72 18 82 15M96 45C104 52 112 55 122 55" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <g opacity=".17">${leaves}${leaf(82, 15, -20, 14)}${leaf(80, 16, -80, 12)}${leaf(122, 55, 10, 14)}${leaf(118, 55, 70, 11)}</g></g>`;
  };
  const branches = $$(".forest__branch", card);
  branches.forEach((b) => (b.innerHTML = branchSVG()));

  // ---------- Bụi cỏ, dương xỉ & lá lớn dưới cùng ----------
  let bush = "", grass = "", big = "", fern = "";
  for (let x = -20; x < 430; x += 24) bush += `<circle cx="${f(x + rnd(-6, 6))}" cy="${f(rnd(120, 140))}" r="${f(rnd(20, 34))}"/>`;
  for (let x = -6; x < 410; x += 3.2) { const h = rnd(22, 62), lean = rnd(-9, 9); grass += `<path d="M${f(x - 1.6)} 190Q${f(x + lean * 0.4)} ${f(190 - h * 0.6)} ${f(x + lean)} ${f(190 - h)}Q${f(x + lean * 0.3)} ${f(190 - h * 0.5)} ${f(x + 1.6)} 190Z"/>`; }
  const bigLeaf = (x, y, a, l) => {
    const w = l * 0.32;
    let veins = "";
    for (let k = 0.2; k < 0.9; k += 0.14) veins += `M${f(l * k)} 0L${f(l * k + w * 0.5)} ${f(-w * 0.8 * (1 - k))}M${f(l * k)} 0L${f(l * k + w * 0.5)} ${f(w * 0.8 * (1 - k))}`;
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${f(l * 0.2)} ${f(-w)} ${f(l * 0.75)} ${f(-w * 1.05)} ${l} 0C${f(l * 0.75)} ${f(w * 1.05)} ${f(l * 0.2)} ${f(w)} 0 0Z"/>
      <path d="M2 0H${f(l * 0.92)}${veins}" fill="none" stroke="#fbeeee" stroke-width="1.1" opacity=".75"/></g>`;
  };
  const frond = (x, y, a, l, s) => {
    const p = [[0, 0], [l * 0.35, -l * 0.25 * s], [l * 0.7, -l * 0.2 * s], [l, l * 0.1 * s]];
    let d = "";
    for (let t = 0.08; t < 0.97; t += 0.06) { const [px, py] = bez(p, t), q = ang(p, t), len = 13 * (1 - t) + 3; d += leaf(px, py, q - 62, len, 0.3) + leaf(px, py, q + 62, len, 0.3); }
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${p.slice(1).map((q) => q.map(f).join(" ")).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.4"/>${d}</g>`;
  };
  [[-6, 192, -62, 130], [-8, 196, -34, 150], [4, 196, -12, 110], [26, 194, -80, 90]].forEach((v) => (big += bigLeaf(...v)));
  [[406, 192, -118, 130], [408, 196, -146, 150], [396, 196, -168, 110], [374, 194, -100, 90]].forEach((v) => (big += bigLeaf(...v)));
  fern = frond(60, 186, -70, 120, 1) + frond(84, 190, -40, 95, 1) + frond(340, 186, -110, 120, -1) + frond(316, 190, -140, 95, -1);
  $(".forest__ground", card).innerHTML = `<g fill="currentColor"><g opacity=".09">${bush}</g><g opacity=".16">${grass}</g><g opacity=".2">${fern}</g><g opacity=".26">${big}</g></g>`;

  // ---------- Khung ảnh vuông: viền đôi, hoa văn góc & giữa cạnh ----------
  const corner = (r) => `<g transform="rotate(${r} 150 150)">
      <path d="M3 52V3H52"/><path class="pd-soft" d="M24 9C15 10 10 15 9 24"/>
      <path d="M58 3C64 3 66 7 63 10C60 12 57 9 59 7"/><path d="M3 58C3 64 7 66 10 63C12 60 9 57 7 59"/>
      <path class="pd-fill" d="M3 -6L12 3L3 12L-6 3Z"/>
      <path class="pd-fill" d="M70 3Q78 -3 86 3Q78 9 70 3Z"/><path class="pd-fill" d="M3 70Q-3 78 3 86Q9 78 3 70Z"/></g>`;
  const mid = (r) => `<g transform="rotate(${r} 150 150)"><path class="pd-fill" d="M150 -3L156 3L150 9L144 3Z"/><path d="M128 3H138M162 3H172"/></g>`;
  $$(".person__deco", card).forEach((s) => (s.innerHTML = `<path class="pd-soft" d="M12 12H288V288H12Z"/><path d="M52 3H248M297 52V248M248 297H52M3 248V52"/>${[0, 90, 180, 270].map(corner).join("")}${[0, 90, 180, 270].map(mid).join("")}`));

  // ---------- Chữ gõ: tách từng ký tự (giữ thẻ <b>), bản đọc màn hình giữ nguyên câu ----------
  function split(el) {
    const sr = document.createElement("span"), vis = document.createElement("span"), chars = [];
    sr.className = "sr-only"; sr.textContent = (el.innerText || el.textContent).replace(/\s+/g, " ").trim();   // innerText: <br> thành dấu cách
    vis.setAttribute("aria-hidden", "true");
    while (el.firstChild) vis.append(el.firstChild);
    el.append(vis, sr);
    (function walk(n) {
      for (const c of [...n.childNodes]) {
        if (c.nodeType !== 3) { walk(c); continue; }
        const frag = document.createDocumentFragment();
        for (const ch of c.data) {
          const s = document.createElement("span");
          s.className = "ch"; s.textContent = ch; frag.append(s);
          ch.trim() ? chars.push(s) : s.classList.add("on");
        }
        c.replaceWith(frag);
      }
    })(vis);
    return chars;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function type(chars, ms, caret) {
    for (const c of chars) {
      c.classList.add("on", "fresh");
      c.after(caret);
      setTimeout(() => c.classList.remove("fresh"), 260);
      await wait(ms * rnd(0.55, 1.45) + (/[,.·&]/.test(c.textContent) ? ms * 4 : 0));
    }
  }
  const SPEED = { person__role: 60, person__name: 90, person__parents: 26, person__bio: 19 };

  // ---------- Vào khung hình: vẽ khung, hiện ảnh, gõ chữ ----------
  $$(".person", card).forEach((p) => {
    if (!motion) return;
    const lines = $$("[data-type]", p).map((el) => ({ el, chars: split(el), ms: SPEED[el.classList[0]] || 30 }));
    const caret = document.createElement("span");
    caret.className = "caret"; caret.setAttribute("aria-hidden", "true");
    gsap.set($$(".person__deco path", p), { drawSVG: 0 });
    gsap.set($$(".pd-fill", p), { fillOpacity: 0 });
    gsap.set($(".person__img", p), { clipPath: "inset(50% 50% 50% 50%)" });
    ScrollTrigger.create({
      trigger: p, start: "top 72%", once: true,
      onEnter: () => {
        gsap.timeline()
          .to($$(".person__deco path", p), { drawSVG: "100%", duration: 1.6, ease: "power1.inOut", stagger: 0.03 }, 0)
          .to($$(".pd-fill", p), { fillOpacity: 1, duration: 0.8 }, 1.1)
          .to($(".person__img", p), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut" }, 0.3)
          .from($(".person__img", p), { scale: 1.12, duration: 2, ease: "power2.out" }, 0.3)
          .add(async () => {
            for (const l of lines) { await type(l.chars, l.ms, caret); await wait(240); }
            caret.classList.add("is-done");
            setTimeout(() => caret.remove(), 3200);
          }, 0.9);
      },
    });
  });
  if (motion) {
    gsap.from(".couple__head > *", { scrollTrigger: { trigger: ".couple__head", start: "top 82%" }, y: 16, autoAlpha: 0, duration: 1, stagger: 0.15, ease: "power3.out" });
    gsap.from(".couple__and path", { scrollTrigger: { trigger: ".couple__and", start: "top 85%" }, drawSVG: "50% 50%", duration: 1.2, stagger: 0.1, ease: "power2.inOut" });
  }

  // ---------- Chỗ đậu: điểm trên mép trên của mỗi cành, đổi ra toạ độ trong thẻ ----------
  const fauna = $(".forest__fauna", card);
  const perches = [];
  branches.forEach((b) => [0.45, 0.7, 0.9].forEach((t) => {
    const [x, y] = bez(BR, t), w = (7.5 * (1 - t) + 1.4) / 2;
    perches.push({ b, vx: x, vy: y - w + 0.6, bird: null, fly: null });
  }));
  function measure() {
    const fr = fauna.getBoundingClientRect();
    perches.forEach((p) => {
      const r = p.b.getBoundingClientRect(), mirror = p.b.classList.contains("forest__branch--r");
      p.x = r.left - fr.left + (mirror ? 1 - p.vx / 160 : p.vx / 160) * r.width;
      p.y = r.top - fr.top + (p.vy / 70) * r.height;
    });
    return fr;
  }
  let box = measure();

  // ---------- Chim ----------
  const BIRD = `<div class="bird__flip"><svg viewBox="0 0 40 30"><g class="b-body" fill="currentColor">
      <path d="M2 17.5L9.5 15.5C12 11.5 18 10 24.5 11C26 7.6 31.5 7 34 10.4L39 12.2L34.6 13.6C33.6 18 29.5 21.4 23.5 22C17.5 22.6 12 20.6 9 18.6Z"/>
      <path class="b-fold" d="M10.5 16C15 12.4 21.5 12.2 26.5 14.4C22 18.2 15 18.6 10.5 16Z" fill="#fff" fill-opacity=".16"/>
      <g class="b-legs" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><path d="M19.5 22L19 27M23.5 21.6L24 27M17 27H21.5M21.8 27H26.4"/></g>
      <circle cx="31" cy="10.4" r=".95" fill="#fbe9ea"/>
      <path class="b-flap" d="M13.5 15C12 9 8.5 4 2.5 1.2C8 2.4 16 6 22.5 13Z"/></g></svg></div>`;
  const free = (key, not) => perches.filter((p) => !p[key] && p !== not);
  const pickFree = (key, not) => { const l = free(key, not); return l[Math.floor(Math.random() * l.length)]; };

  function makeBird(i) {
    const el = document.createElement("div");
    el.className = "bird"; el.innerHTML = BIRD; fauna.append(el);
    const flip = $(".bird__flip", el), svg = $("svg", el), wing = $(".b-flap", el), body = $(".b-body", el);
    const st = { el, perch: pickFree("bird") };
    st.perch.bird = st;
    gsap.set(el, { xPercent: -52, yPercent: -90, x: st.perch.x, y: st.perch.y, scale: rnd(0.85, 1.1) });
    gsap.set(flip, { scaleX: Math.random() < 0.5 ? -1 : 1 });
    if (!motion) return;

    const fidget = () => {   // gật đầu mổ, vẫy đuôi, quay đầu
      if (el.classList.contains("is-flying")) return;
      const r = Math.random();
      if (r < 0.4) gsap.to(body, { rotation: rnd(8, 16), svgOrigin: "21 22", duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" });
      else if (r < 0.7) gsap.to(body, { rotation: -6, svgOrigin: "21 22", duration: 0.09, yoyo: true, repeat: 3, ease: "sine.inOut" });
      else gsap.to(flip, { scaleX: -gsap.getProperty(flip, "scaleX"), duration: 0.12 });
    };
    const loop = () => {
      const stay = rnd(2.2, 6);
      for (let t = rnd(0.4, 1); t < stay - 0.4; t += rnd(0.7, 1.6)) gsap.delayedCall(t, fidget);
      gsap.delayedCall(stay, () => (Math.random() < 0.8 ? fly() : loop()));
    };
    function fly() {
      const to = pickFree("bird", st.perch);
      if (!to) return loop();
      const from = st.perch;
      from.bird = null; to.bird = st; st.perch = to;
      const dir = to.x >= from.x ? 1 : -1, dist = Math.hypot(to.x - from.x, to.y - from.y);
      gsap.timeline({ onComplete: land })
        .to(svg, { scaleY: 0.8, transformOrigin: "50% 100%", duration: 0.12, ease: "power1.in" })   // nhún lấy đà
        .set(flip, { scaleX: dir })
        .add(() => { el.classList.add("is-flying"); st.flap = gsap.to(wing, { scaleY: -0.9, svgOrigin: "18 14", duration: 0.075, yoyo: true, repeat: -1, ease: "sine.inOut" }); })
        .to(svg, { scaleY: 1, duration: 0.15 })
        .to(el, { motionPath: { path: [{ x: from.x, y: from.y }, { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - rnd(40, 110) }, { x: to.x, y: to.y }], curviness: 1.3 },
          duration: Math.min(2.6, Math.max(1, dist / 230)), ease: "power1.inOut" }, "<");
    }
    function land() {
      st.flap?.kill(); gsap.set(wing, { scaleY: 1 });
      el.classList.remove("is-flying");
      gsap.fromTo(svg, { scaleY: 0.82 }, { scaleY: 1, transformOrigin: "50% 100%", duration: 0.35, ease: "back.out(3)" });
      loop();
    }
    st.place = () => !el.classList.contains("is-flying") && gsap.set(el, { x: st.perch.x, y: st.perch.y });
    gsap.delayedCall(i * 1.3 + rnd(0.5, 2), loop);
    return st;
  }

  const birds = [0, 1, 2].map(makeBird);
  [0, 1, 2, 3].forEach((i) => butterfly(fauna, i, () => pickFree("fly")));
  if (window.ScrollTrigger) ScrollTrigger.addEventListener("refresh", () => { box = measure(); birds.forEach((b) => b?.place?.()); });

  // ---------- Dây leo đung đưa ----------
  if (motion) $$(".vine", canopy).forEach((v, k) => {
    if (!vines[k]) return;
    gsap.fromTo(v, { rotation: -rnd(0.8, 1.6), svgOrigin: v.dataset.o }, { rotation: rnd(0.8, 1.6), svgOrigin: v.dataset.o, duration: rnd(3.5, 5.5), yoyo: true, repeat: -1, ease: "sine.inOut" });
  });
})();
