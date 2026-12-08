// ===== Section 6 — Lịch ngày cưới: lịch tháng dựng từ data-date, đôi môi son màu nước đánh dấu ngày cưới, đếm ngược trên vệt màu nước =====
(() => {
  const card = $(".cal__card");
  if (!card) return;
  const month = $(".month", card), when = month.dataset.date;
  const [y, m, d] = when.slice(0, 10).split("-").map(Number);
  const motion = window.gsap && !reduce;

  // ---------- Bộ lọc màu nước: mép loang + sắc tố đậm nhạt không đều ----------
  const wc = (id, freq, amt, grain, k = 0.9) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="${amt}" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="3" seed="9" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -${k} ${0.3 + k}" result="ga"/>
      <feComposite in="d" in2="ga" operator="in"/></filter>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    ${wc("c6-wcl", 0.9, 1.6, 0.16)}${wc("c6-wcb", 0.05, 6, 0.035, 0.5)}
    <linearGradient id="c6-lip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9283f"/><stop offset=".5" stop-color="#cf3a50"/><stop offset="1" stop-color="#a81f36"/></linearGradient>
    <radialGradient id="c6-blob" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#fff7f7"/><stop offset=".65" stop-color="#fbe2e4"/><stop offset="1" stop-color="#f4c9ce"/></radialGradient>
    <filter id="c6-halo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter></defs></svg>`;

  // ---------- Đôi môi son (thay trái tim đánh dấu ngày) ----------
  const UP = "M4 21C9 15 15 9 21 8.5C25 8.2 28.5 10 32 12.5C35.5 10 39 8.2 43 8.5C49 9 55 15 60 21C51 20.4 41 21.4 32 22.2C23 21.4 13 20.4 4 21Z";
  const LO = "M4 21C13 21.6 23 23 32 23C41 23 51 21.6 60 21C55 29.5 45 35 32 35C19 35 9 29.5 4 21Z";
  const LIPS = `<svg class="lips" viewBox="0 0 64 40">
    <path d="${UP}${LO}" fill="#c7384e" opacity=".35" filter="url(#c6-halo)"/>
    <g filter="url(#c6-wcl)" fill="url(#c6-lip)"><path d="${UP}"/><path d="${LO}"/></g>
    <path d="M5 21C14 21.4 23 22.6 32 22.6C41 22.6 50 21.4 59 21" fill="none" stroke="#7c1427" stroke-width=".9" stroke-linecap="round" opacity=".75"/>
    <g fill="#fff"><ellipse cx="26" cy="29" rx="6" ry="1.6" opacity=".32" transform="rotate(-4 26 29)"/><ellipse cx="38.5" cy="29.2" rx="3.6" ry="1.2" opacity=".24"/><ellipse cx="23" cy="13.4" rx="3.4" ry=".9" opacity=".22" transform="rotate(-22 23 13.4)"/></g></svg>`;

  // ---------- Lịch tháng (tuần bắt đầu Thứ Hai) ----------
  const first = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
  const cells = Array.from({ length: first }, () => `<span class="day day--blank"></span>`);
  for (let i = 1; i <= days; i++) {
    const cls = i === d ? " day--wed" : (first + i - 1) % 7 === 6 ? " day--sun" : "";
    cells.push(`<span class="day${cls}">${i === d ? LIPS : ""}${i === d ? `<b>${i}</b>` : i}</span>`);
  }
  month.insertAdjacentHTML("beforeend", `${DEFS}<div aria-hidden="true">
    <p class="month__title">Tháng ${String(m).padStart(2, "0")} · ${y}</p>
    <div class="month__dow">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t) => `<span>${t}</span>`).join("")}</div>
    <svg class="month__brush" viewBox="0 0 300 10" preserveAspectRatio="none"><path filter="url(#c6-wcl)" d="M3 5.5C60 3.6 120 6.4 180 4.6S268 4.2 297 5.4"/></svg>
    <div class="month__grid">${cells.join("")}</div></div>`);

  // ---------- Vệt màu nước sau mỗi ô đếm ngược (đường cong kín qua 9 điểm lệch bán kính) ----------
  const blob = (s) => {
    const P = Array.from({ length: 9 }, (_, k) => {
      const a = (k / 9) * Math.PI * 2, r = 41 + Math.sin(k * 2.1 + s * 1.3) * 3.4 + Math.cos(k * 3.7 + s) * 2;
      return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
    });
    const f = (p) => p.map((v) => v.toFixed(1)).join(" ");
    return `M${f(P[0])}` + P.map((b, k) => {   // Catmull-Rom → Bézier
      const a = P[(k + 8) % 9], c = P[(k + 1) % 9], e = P[(k + 2) % 9];
      return `C${f([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${f([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${f(c)}`;
    }).join("") + "Z";
  };
  $$(".count__unit", card).forEach((u, i) => u.insertAdjacentHTML("afterbegin",
    `<svg class="count__blob" viewBox="0 0 100 100" aria-hidden="true"><path class="wash" d="${blob(i + 7)}" transform="rotate(${40 + i * 33} 50 50) translate(3 2)" filter="url(#c6-wcb)"/><path class="paint" d="${blob(i)}" transform="rotate(${i * 50} 50 50)" filter="url(#c6-wcb)"/></svg>`));

  // ---------- Đếm ngược ----------
  const target = new Date(when).getTime(), nums = $$(".count__num", card);
  let live = false;   // chỉ chạy hiệu ứng đổi số khi section đã hiện
  function tick() {
    const t = Math.max(0, target - Date.now()) / 1000;
    const v = { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: Math.floor(t) % 60 };
    nums.forEach((el) => {
      const txt = String(v[el.dataset.k]).padStart(2, "0");
      if (el.textContent === txt) return;
      el.textContent = txt;
      if (motion && live) gsap.fromTo(el, { yPercent: -40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" });
    });
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Xuất hiện khi cuộn tới ----------
  if (!motion) return (live = true);
  gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);
  const lips = $(".lips", card);
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
    .from(".cal__plant", { y: -26, autoAlpha: 0, rotation: -2.5, transformOrigin: "100% 0%", duration: 1.7 }, 0)
    .from(".cal__bloom", { x: -26, autoAlpha: 0, rotation: 2.5, transformOrigin: "0% 100%", duration: 1.7 }, 0.15)
    .from(".cal__head > *", { y: 16, autoAlpha: 0, duration: 1, stagger: 0.14 }, 0.35)
    .from(".month", { y: 34, autoAlpha: 0, duration: 1.2 }, 0.5)
    .from(".month__title", { y: 10, autoAlpha: 0, duration: 0.9 }, 0.85)
    .from(".month__dow span", { y: 8, autoAlpha: 0, duration: 0.6, stagger: 0.05 }, 1)
    .from(".month__brush path", { drawSVG: 0, duration: 1, ease: "power2.inOut" }, 1.05)
    .from(".day:not(.day--blank)", { y: 8, autoAlpha: 0, duration: 0.5, stagger: 0.02 }, 1.2)
    .from(lips, { scale: 1.8, rotation: -14, autoAlpha: 0, duration: 0.75, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, 2)   // in dấu son
    .from(".day--wed b", { scale: 0.5, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, 2.35)
    .from(".count__unit", { scale: 0.7, autoAlpha: 0, duration: 0.9, ease: "back.out(1.7)", stagger: 0.12 }, 1.7)
    .from(".cal__bird", { x: -46, y: -18, autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 1.1)   // bay vào, dừng trước miệng bình
    .from(".cal__fly", { scale: 0.5, autoAlpha: 0, duration: 1, ease: "power2.out" }, 1.4)
    .from(".cal__foot", { y: 14, autoAlpha: 0, duration: 1 }, 2.2)
    .add(() => {
      live = true;
      // gió nhẹ: cây (cùng chú chim) và cành hoa đung đưa lệch nhịp; đôi môi "chụt" nhẹ định kỳ
      gsap.to(".cal__plant", { rotation: 0.6, transformOrigin: "100% 0%", duration: 5, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".cal__bloom", { rotation: -0.6, transformOrigin: "0% 100%", duration: 5.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.timeline({ repeat: -1, repeatDelay: 2.6 }).to(lips, { scale: 1.1, duration: 0.32, yoyo: true, repeat: 1, ease: "sine.inOut" });
    }, 2.9);
  ScrollTrigger.create({ trigger: card, start: "top 75%", once: true, onEnter: () => tl.play() });
})();
