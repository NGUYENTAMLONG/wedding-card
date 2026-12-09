// ===== Tự cuộn chậm & mượt tới chân thiệp sau khi mở bìa =====
// Người xem cuộn / chạm / bấm phím → nhường quyền, ngừng tay 4 giây thì cuộn tiếp từ chỗ đang đứng.
// Tạm dừng khi xem ảnh phóng to, khi thẻ QR đang mở, khi đang thao tác trong bản đồ hoặc tab bị ẩn.
(() => {
  if (reduce) return;   // người dùng chọn giảm chuyển động: không tự cuộn
  const START = 2500, IDLE = 4000;   // ms: chờ xem hết phần mở đầu · chờ sau khi người xem ngừng tay
  const root = document.documentElement;
  const max = () => root.scrollHeight - innerHeight;
  const speed = () => Math.max(60, innerHeight * 0.1);   // px/giây ≈ 1/10 màn hình mỗi giây
  const blocked = () => document.hidden || root.classList.contains("is-zoomed") || !$("#qrcard")?.hidden ||
    document.activeElement?.tagName === "IFRAME";
  let on = false, paused = false, pos = 0, v = 0, last = 0, timer;

  function step(t) {
    if (!on) return;
    requestAnimationFrame(step);
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    if (paused) return;
    if (Math.abs(scrollY - pos) > 3) return hold();   // trang bị cuộn từ nơi khác (thanh cuộn, bàn phím, neo cuộn…)
    if (blocked()) { v = 0; return; }
    const left = max() - pos;
    if (left <= 1) { on = false; return; }             // đã tới chân thiệp
    const target = speed() * Math.min(1, left / (innerHeight * 0.6) + 0.25);   // chậm dần khi gần cuối
    v += (target - v) * Math.min(1, dt * 1.2);         // tăng tốc êm khi bắt đầu / chạy lại
    pos = Math.min(max(), pos + v * dt);
    scrollTo(0, pos);
  }

  function hold() {
    paused = true; v = 0;
    clearTimeout(timer);
    timer = setTimeout(() => { pos = scrollY; paused = false; }, IDLE);
  }
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((e) => addEventListener(e, () => on && hold(), { passive: true, capture: true }));

  window.startAutoScroll = () => setTimeout(() => {
    if (on) return;
    on = true; pos = scrollY; last = 0;
    requestAnimationFrame(step);
  }, START);
})();
