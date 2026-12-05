// ===== Section 5: Đồng hồ cổ chạy theo giờ máy người xem + đếm ngược tới giờ lành =====
(() => {
  // ---------- Đồng hồ ----------
  const hands = { h: $(".clock__hand--hour"), m: $(".clock__hand--min"), s: $(".clock__hand--sec") };
  const localMs = () => Date.now() - new Date().getTimezoneOffset() * 60000; // mốc thời gian theo giờ địa phương
  // Góc tăng dần mãi (không quay lại 0) để kim luôn đi theo chiều kim đồng hồ khi sang phút/giờ mới;
  // tính lệch so với lúc mở trang cho số nhỏ (CSS rotate với số quá lớn sẽ mất chính xác)
  const t0 = localMs(), s0 = Math.floor(t0 / 1000);
  const base = { s: (s0 % 60) * 6, m: ((t0 / 60000) % 60) * 6, h: ((t0 / 3600000) % 12) * 30 };
  const last = {};
  function setHand(k, deg) {
    const el = hands[k];
    el.classList.toggle("no-tween", last[k] !== undefined && deg - last[k] > 30); // quay lại tab sau lâu: nhảy thẳng, không xoay tít
    el.style.transform = `rotate(${deg}deg)`;
    last[k] = deg;
  }
  function tick() {
    const t = localMs();
    setHand("s", base.s + (Math.floor(t / 1000) - s0) * 6);            // kim giây nhảy từng giây
    setHand("m", base.m + ((t - t0) / 60000) * 6);                     // kim phút trôi liên tục
    setHand("h", base.h + ((t - t0) / 3600000) * 30);                  // kim giờ trôi liên tục
  }
  tick();
  setTimeout(() => { tick(); setInterval(tick, 1000); }, 1000 - (Date.now() % 1000)); // khớp đúng nhịp giây
  document.addEventListener("visibilitychange", () => !document.hidden && tick());

  // ---------- Đếm ngược ----------
  const box = $("#counter"), target = new Date(box.dataset.date);
  const nums = Object.fromEntries($$("[data-unit]", box).map((e) => [e.dataset.unit, e]));
  const flip = window.gsap && !reduce;
  function count() {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, "0");
      if (nums[k].textContent === txt) continue;
      nums[k].textContent = txt;
      if (flip) gsap.fromTo(nums[k], { rotationX: -90, autoAlpha: 0 }, { rotationX: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" });
    }
    if (s === 0) { clearInterval(timer); $(".counter__units", box).hidden = true; $(".counter__lead", box).hidden = true; $(".counter__done", box).hidden = false; }
  }
  const timer = setInterval(count, 1000);
  count();

  // ---------- Hoạ tiết vẽ & xuất hiện khi cuộn tới ----------
  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  const once = (trigger, start = "top 80%") => ({ trigger, start });

  gsap.timeline({ scrollTrigger: once(".countdown .sec-title") })
    .from(".countdown .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".countdown .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".countdown .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  // Đồng hồ hiện ra, cành mai tự vẽ, hoa mai nở lần lượt
  gsap.timeline({ scrollTrigger: once(".clock-wrap", "top 78%") })
    .from(".clock", { scale: 0.7, autoAlpha: 0, duration: 1.2, ease: "back.out(1.5)" })
    .from(".plum__branch", { drawSVG: 0, duration: 1.6, stagger: 0.15, ease: "power1.inOut" }, 0.3)
    .from(".plum__flower", { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.08, ease: "back.out(2.5)" }, 1.2)
    // lắc tương đối (+=/-=): cành phải đã lật gương bằng CSS, đặt góc tuyệt đối sẽ làm nó xoay ngược 180°
    .add(() => gsap.to(".plum", { rotation: (i) => (i ? "-=1.5" : "+=1.5"), transformOrigin: "50% 100%", duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut" }));

  // Khung đếm ngược: góc mây tự vẽ, các ô số lần lượt hiện
  gsap.timeline({ scrollTrigger: once("#counter", "top 82%") })
    .from("#counter", { y: 30, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
    .from(".counter__corner path", { drawSVG: 0, duration: 1.1, stagger: 0.06, ease: "power1.inOut" }, 0.2)
    .from(".unit", { y: 24, rotationX: -60, autoAlpha: 0, duration: 0.7, stagger: 0.12, ease: "back.out(1.7)" }, 0.4)
    .from([".counter__lead", ".counter__note"], { autoAlpha: 0, duration: 0.8 }, 0.9);
})();
