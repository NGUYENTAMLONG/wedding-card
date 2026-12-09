// ===== Section 6 — Lịch ngày cưới: lịch tháng dựng từ data-date, ngày cưới đóng dấu son, đếm ngược; mặt trời & sóng chuyển động nhẹ =====
(() => {
  const sec = $(".cal");
  if (!sec) return;
  const month = $(".month", sec), when = new Date(month.dataset.date);
  const [y, m, d] = month.dataset.date.slice(0, 10).split("-").map(Number);
  const motion = window.gsap && !reduce;

  // ---------- Lịch tháng (tuần bắt đầu Thứ Hai) ----------
  const first = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
  const MARK = `<svg class="day__mark" viewBox="0 0 100 100"><circle class="disc" cx="50" cy="50" r="38"/><circle class="orn" cx="50" cy="50" r="46"/>
    <path class="orn" d="M50 2l4 4-4 4-4-4zM50 90l4 4-4 4-4-4z"/></svg>`;
  const cells = Array.from({ length: first }, () => `<span class="day"></span>`);
  for (let i = 1; i <= days; i++) {
    const sun = (first + i - 1) % 7 === 6;
    cells.push(i === d ? `<span class="day day--wed">${MARK}<b>${i}</b></span>` : `<span class="day${sun ? " day--sun" : ""}">${i}</span>`);
  }
  month.insertAdjacentHTML("beforeend", `<div aria-hidden="true">
    <p class="month__title">Tháng ${m} · ${y}</p>
    <div class="month__dow">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t) => `<span>${t}</span>`).join("")}</div>
    <div class="month__grid">${cells.join("")}</div></div>`);

  // ---------- Đếm ngược ----------
  const box = $(".count", sec), done = $(".count__done", sec), out = Object.fromEntries($$("[data-u]", box).map((b) => [b.dataset.u, b]));
  const pad = (n) => String(n).padStart(2, "0");
  let timer;
  function tick() {
    const t = Math.max(0, when - Date.now());
    if (!t) { clearInterval(timer); box.hidden = true; done.hidden = false; return; }
    const s = Math.floor(t / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const txt = pad(v[k]);
      if (out[k].textContent !== txt) {
        out[k].textContent = txt;
        if (motion && k !== "s") gsap.fromTo(out[k], { y: -6, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" });
      }
    }
  }
  tick();
  timer = setInterval(tick, 1000);

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  const mark = $(".day__mark", month), sunImg = $(".cal__sun", sec), wave = $(".cal__wave", sec);
  gsap.set($(".disc", mark), { scale: 0, transformOrigin: "50% 50%" });
  gsap.set($$(".orn", mark), { drawSVG: "50% 50%" });
  gsap.set([sunImg, wave], { autoAlpha: 0 });

  ScrollTrigger.create({ trigger: sec, start: "top 75%", once: true, onEnter: () => {
    gsap.fromTo(sunImg, { autoAlpha: 0, y: 40, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 2, ease: "power3.out" });
    gsap.to(sunImg, { y: -6, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });   // mặt trời lơ lửng giữa mây
  } });
  // ngày cưới: dấu son "đóng" xuống, vòng vàng vẽ quanh
  ScrollTrigger.create({ trigger: month, start: "top 65%", once: true, onEnter: () => gsap.timeline({ delay: 0.6 })
    .fromTo($(".disc", mark), { scale: 1.8 }, { scale: 1, duration: 0.55, ease: "back.out(2.2)" })
    .to($$(".orn", mark), { drawSVG: "0% 100%", duration: 1.2, ease: "power2.inOut", stagger: 0.1 }, 0.2)
    .from($(".day--wed b", month), { scale: 0.4, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, 0.15) });
  // sóng Seigaiha dâng lên làm chân section
  ScrollTrigger.create({ trigger: wave, start: "top 98%", once: true, onEnter: () =>
    gsap.fromTo(wave, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power2.out" }) });
})();
