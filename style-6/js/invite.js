// ===== Section 4 — Thiệp báo hỷ: dải đỏ mở từ giữa, hoa hai bên trượt vào, chữ & hoạ tiết hiện dần; chim ruồi bay hút mật =====
(() => {
  const card = $(".invite__card");
  if (!card) return;
  const band = $(".invite__band", card), hum = $(".hummer", card);
  const motion = window.gsap && !reduce;

  // ---------- Dải hoa đủ dài theo chiều cao thẻ: nhân thêm đoạn (xen kẽ dải thường / dải lật gương) ----------
  function fillSides() {
    $$(".invite__side", card).forEach((side) => {
      while (side.offsetHeight < card.offsetHeight + 40) side.append(side.children[side.children.length - 2].cloneNode());
    });
  }
  fillSides();
  addEventListener("resize", fillSides);

  // ---------- Xuất hiện ----------
  if (motion) {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .fromTo(band, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power2.inOut", clearProps: "clipPath" }, 0)
      .from(".invite__side--l", { x: -60, autoAlpha: 0, duration: 1.6 }, 0.2)
      .from(".invite__side--r", { x: 60, autoAlpha: 0, duration: 1.6 }, 0.35)
      .from($$(".invite__band svg path", card), { drawSVG: 0, duration: 1.4, ease: "power1.inOut", stagger: 0.02 }, 0.8)
      .from($$(".invite__band > :not(svg)", card), { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.7)
      .add(() => $$(".invite__side", card).forEach((s, k) =>   // gió nhẹ
        gsap.to(s, { rotation: k ? -0.35 : 0.35, transformOrigin: k ? "100% 0%" : "0% 0%", duration: 4.5, yoyo: true, repeat: -1, ease: "sine.inOut" })));
    ScrollTrigger.create({ trigger: card, start: "top 75%", once: true, onEnter: () => tl.play() });
  }

  // ---------- Chim ruồi ----------
  // nhuỵ hoa trong ảnh dải gốc (% rộng, % cao) — đo trên strip-*.webp
  const PISTIL = {
    left: [[46.6, 29.5], [49, 49.5], [45, 76.4], [47.6, 90]],
    right: [[64.3, 18.2], [59, 49], [70, 66.4], [70.9, 82.3]],
  };
  const BEAK = [0.995, 0.206];   // mỏ chim trong khung ảnh (ảnh gốc quay mặt sang phải)
  const DIP = 4;                 // mỏ cắm sâu vào nhuỵ vài px

  function layout() {
    const c = card.getBoundingClientRect(), W = hum.offsetWidth, H = hum.offsetHeight;
    const text = [];
    $$(".invite__band > :not(svg)", card).forEach((el) => {
      const rg = document.createRange(); rg.selectNodeContents(el);
      for (const r of rg.getClientRects()) text.push([r.left - c.left - 8, r.top - c.top - 8, r.right - c.left + 8, r.bottom - c.top + 8]);
    });
    const spots = [];
    $$(".invite__side img", card).forEach((img) => {
      const r = img.getBoundingClientRect(), flip = img.classList.contains("is-flip"), key = img.src.includes("strip-left") ? "left" : "right";
      const left = !!img.closest(".invite__side--l");   // bông bên trái: chim đứng bên phải bông, quay mặt sang trái
      PISTIL[key].forEach(([px, py]) => {
        const fx = r.left - c.left + ((flip ? 100 - px : px) / 100) * r.width, fy = r.top - c.top + (py / 100) * r.height;
        const face = left ? -1 : 1;
        const x = face > 0 ? fx - BEAK[0] * W + DIP : fx - (1 - BEAK[0]) * W - DIP, y = fy - BEAK[1] * H;
        const box = [x, y, x + W, y + H];
        const inside = box[0] > 2 && box[1] > 2 && box[2] < c.width - 2 && box[3] < c.height - 2;
        const clear = !text.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
        if (inside && clear) spots.push({ x, y, face, pageY: c.top + fy });
      });
    });
    return spots;
  }

  let spots = [], cur = null, onScreen = false;
  const visible = (s) => s.pageY > innerHeight * 0.08 && s.pageY < innerHeight * 0.92;
  let stay = 0;   // số bông đã ghé liên tiếp ở cùng một dải hoa
  function pick() {
    spots = layout();
    if (!spots.length) return null;
    const pool = spots.filter((s) => s !== cur && (!cur || Math.abs(s.x - cur.x) > 1 || Math.abs(s.y - cur.y) > 1));
    const seen = pool.filter(visible), base = seen.length ? seen : pool;
    // ở càng lâu một bên càng dễ "đổi ý" bay sang dải hoa bên kia (~1/3 lần ghé đầu, gần như chắc chắn sau 3–4 bông)
    const other = cur ? base.filter((s) => s.face !== cur.face) : [];
    const cross = other.length > 0 && Math.random() < Math.min(0.9, 0.3 + stay * 0.2);
    let list = cross ? other : base.filter((s) => !cur || s.face === cur.face);
    if (!list.length) list = base;
    if (cur) list = list.slice().sort(cross ? (a, b) => Math.abs(a.y - cur.y) - Math.abs(b.y - cur.y)       // sang ngang: bông cùng tầm cao
                                            : (a, b) => Math.hypot(a.x - cur.x, a.y - cur.y) - Math.hypot(b.x - cur.x, b.y - cur.y));
    const s = list[Math.floor(Math.random() * Math.min(cross ? 2 : 3, list.length))] || null;
    stay = s && cur && s.face === cur.face ? stay + 1 : 0;
    return s;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function visit(s) {
    const crossing = cur && s.face !== cur.face;
    cur = s;
    const from = { x: gsap.getProperty(hum, "x"), y: gsap.getProperty(hum, "y") };
    const near = { x: s.x - s.face * 22, y: s.y + 4 };
    const dist = Math.hypot(near.x - from.x, near.y - from.y);
    const dir = near.x >= from.x ? 1 : -1;
    const lift = Math.min(crossing ? 70 : 90, dist * 0.35) + rnd(0, 20);
    // sang ngang: lượn sóng nhẹ (lên – chúi – lên) thay vì một cung tròn đều
    const path = crossing
      ? [from, { x: from.x + (near.x - from.x) * 0.3, y: Math.min(from.y, near.y) - lift },
         { x: from.x + (near.x - from.x) * 0.65, y: Math.min(from.y, near.y) - lift * 0.35 }, near]
      : [from, { x: (from.x + near.x) / 2, y: Math.min(from.y, near.y) - lift }, near];
    const tl = gsap.timeline({ onComplete: sip })
      .to(hum, { x: from.x - dir * 8, y: from.y - 6, duration: 0.22, ease: "power2.out" })     // lùi ra khỏi bông, lấy đà
      .to(hum, { scaleX: dir, duration: 0.14 }, "<0.08")
      .to(hum, { rotation: dir * (crossing ? 12 : 7), duration: 0.25, ease: "power1.out" })      // chúi mình theo hướng bay
      .to(hum, { motionPath: { path, curviness: crossing ? 1.4 : 1.1 },
        duration: crossing ? Math.min(1.9, Math.max(1, dist / 300)) : Math.min(1.5, Math.max(0.55, dist / 380)), ease: "power1.inOut" }, "<")
      .to(hum, { rotation: 0, duration: 0.3, ease: "power2.out" }, ">-0.25");
    if (crossing) tl.to(hum, { y: "+=4", duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" });   // dừng lơ lửng ngắm bông mới
    tl.to(hum, { scaleX: s.face, duration: 0.12 })                                                     // quay đầu khi đã lơ lửng trước bông
      .to(hum, { x: s.x, y: s.y, duration: 0.35, ease: "power2.out" });
  }
  function sip() {
    const s = cur, n = Math.floor(Math.random() * 2) + 2;
    const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(0.2, next) });
    tl.to(hum, { yPercent: -3, rotation: -s.face * 3, duration: 0.2, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0);
    let t = 0.9;
    for (let k = 1; k < n; k++) {                                                    // rút mỏ ra rồi cắm lại
      tl.to(hum, { x: s.x - s.face * 9, duration: 0.28, ease: "power2.out" }, t)
        .to(hum, { x: s.x, duration: 0.3, ease: "power2.in" }, t + 0.55);
      t += Math.random() * 0.8 + 1.1;
    }
    tl.to(hum, { yPercent: 0, rotation: 0, duration: 0.2 }, t);
  }
  function next() {
    if (!onScreen) return gsap.delayedCall(1, next);                                  // khuất màn hình: chờ
    const s = pick();
    s ? visit(s) : gsap.delayedCall(1, next);
  }

  function start() {
    spots = layout();
    const s = pick();
    if (!s) return;
    if (!motion) return Object.assign(hum.style, { opacity: 1, transform: `translate(${s.x}px, ${s.y}px) scaleX(${s.face})` });
    // bay vào từ mép thiệp phía bông hoa
    gsap.set(hum, { x: s.face < 0 ? card.offsetWidth + 20 : -hum.offsetWidth - 20, y: s.y - 120, scaleX: -s.face, opacity: 1 });
    visit(s);
  }
  const begin = () => (hum.complete ? start() : hum.addEventListener("load", start, { once: true }));
  if (window.ScrollTrigger) {
    ScrollTrigger.create({ trigger: card, start: "top 60%", end: "bottom 30%", onToggle: (st) => (onScreen = st.isActive) });
    ScrollTrigger.create({ trigger: card, start: "top 60%", once: true, onEnter: () => gsap.delayedCall(motion ? 2 : 0, begin) });
  } else begin();
})();
