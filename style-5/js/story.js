// ===== Section 4: Chuyện tình — đường mây trời uốn lượn qua từng chương, tự vẽ theo cuộn =====
(() => {
  const journey = $(".journey"), svg = $(".journey__path"), chapters = $$(".chapter", journey);
  const motion = window.gsap && !reduce;
  if (motion) gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  let triggers = [];

  // Đường cong trơn đi qua mọi điểm (Catmull-Rom → Bézier bậc ba)
  function smooth(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  // Mây tường vân (cùng mẫu section 3), tâm tại (x, y), rộng ~130·s px
  const CLOUD = ['<path class="cloud__body" d="M14 50C4 50 2 36 12 33C8 21 24 13 34 21C38 8 60 5 67 19C75 10 93 14 93 27C105 24 115 35 108 44C104 50 96 51 90 50Z"/>',
    '<path d="M24 41C17 40 18 31 25 32C30 33 29 39 25 38"/>', '<path d="M50 28C47 19 60 16 62 25C63 31 56 32 55 27"/>',
    '<path d="M80 34C79 27 90 26 91 33C91 38 85 39 84 35"/>', '<path d="M90 50C104 52 120 50 124 40C126 34 120 30 116 34"/>'].join("");
  const cloud = (x, y, s, flip) =>
    `<g class="jp-cloud" data-y="${y.toFixed(0)}" style="stroke-width:${(1.5 / s).toFixed(2)}" transform="translate(${(x + (flip ? 65 : -65) * s).toFixed(1)} ${(y - 32 * s).toFixed(1)}) scale(${flip ? -s : s} ${s})">${CLOUD}</g>`;

  // Dựng đường mây theo vị trí thật của các chương (gọi lại khi đổi cỡ màn hình)
  function build() {
    const W = journey.clientWidth, H = journey.clientHeight, L = 14, R = W - 14;
    const top0 = journey.getBoundingClientRect().top;
    const box = chapters.map((c) => { const b = c.getBoundingClientRect(); return { top: b.top - top0, bottom: b.bottom - top0 }; });
    const last = box[box.length - 1];
    // Dọc mép mỗi chương thì hơi phình vào trong; giữa hai chương thì vắt chéo qua giữa thành chữ S
    const pts = [[W / 2, 0], [W / 2, 16]], gaps = [];
    box.forEach((b, i) => {
      const x = i % 2 ? L : R, bulge = i % 2 ? 5 : -5;
      pts.push([x, b.top + 40], [x + bulge, (b.top + b.bottom) / 2], [x, b.bottom - 6]);   // rẽ sớm, phình nhẹ → khúc vắt chéo êm
      if (i < box.length - 1) { const gy = (b.bottom + box[i + 1].top) / 2; gaps.push(gy); pts.push([W / 2, gy]); }
    });
    pts.push([W / 2, last.bottom + 40], [W / 2, H]);
    const d = smooth(pts);

    // 5 đám mây điểm xuyết dọc đường: đầu, cạnh khung ảnh ở mỗi khúc vắt chéo, cuối
    const s = Math.min(0.92, W / 450), SIZES = [1.1, 0.7, 1, 0.75];          // to nhỏ xen kẽ
    const clouds = [cloud(W * 0.22, 30, s * 0.8, false)]
      .concat(gaps.map((gy, i) => cloud(i % 2 ? W * 0.22 : W * 0.78, gy - 26, s * SIZES[i % SIZES.length], i % 2 === 0)))
      .concat(cloud(box.length % 2 ? W * 0.8 : W * 0.2, last.bottom + 34, s * 0.95, box.length % 2 === 1)).join("");

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `${clouds}<path class="jp-outer" d="${d}"/><path class="jp-inner" d="${d}"/>`;
    if (!motion) return;

    triggers.forEach((t) => t.kill()); triggers = [];
    // Dải mây tự vẽ theo cuộn (cuộn ngược thì lùi lại)
    const line = gsap.fromTo($$(".jp-outer, .jp-inner", svg), { drawSVG: "0%" }, { drawSVG: "100%", ease: "none",
      scrollTrigger: { trigger: journey, start: "top 72%", end: "bottom 70%", scrub: 0.8 } });
    triggers.push(line.scrollTrigger);
    // Mây hiện ra khi đường vẽ tới: nét tự vẽ, màu thấm vào, rồi trôi nhẹ qua lại
    $$(".jp-cloud", svg).forEach((g, i) => {
      const t = gsap.timeline({ scrollTrigger: { trigger: journey, start: `top+=${g.dataset.y} 74%`, toggleActions: "play none none reverse" } })
        .from($$("path", g), { drawSVG: 0, duration: 1.1, stagger: 0.1, ease: "power1.inOut" })
        .from($(".cloud__body", g), { fillOpacity: 0, duration: 0.7 }, "-=0.4");
      triggers.push(t.scrollTrigger);
      triggers.push(gsap.to(g, { x: i % 2 ? -4 : 4, duration: rand(5, 7), yoyo: true, repeat: -1, ease: "sine.inOut" })); // trôi chậm, quãng ngắn
    });
  }

  build();
  let timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { build(); motion && ScrollTrigger.refresh(); }, 150); }).observe(journey);
  if (!motion) return;

  // Hạc bay vào đầu câu chuyện (nếu còn trong HTML)
  if ($(".story__crane--start")) {
    gsap.fromTo(".story__crane--start", { x: -140, y: 40, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, ease: "none",
      scrollTrigger: { trigger: ".story", start: "top 95%", end: "top 35%", scrub: 0.8 } });
    gsap.to(".story__crane--start", { rotation: 4, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" }); // nghiêng cánh nhẹ (y do cuộn điều khiển)
  }

  // Tiêu đề
  gsap.timeline({ scrollTrigger: { trigger: ".story .sec-title", start: "top 80%" } })
    .from(".story .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".story .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".story .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  // Từng chương: ảnh trượt vào từ phía của nó, con dấu đỏ "đóng" xuống, chữ hiện dần
  chapters.forEach((c) => {
    const photo = $(".chapter__photo", c), fromRight = getComputedStyle(photo).order === "2";
    gsap.timeline({ scrollTrigger: { trigger: c, start: "top 78%" } })
      .from(photo, { x: fromRight ? 60 : -60, rotation: fromRight ? 5 : -5, autoAlpha: 0, duration: 1.1, ease: "power3.out" })
      .from($(".seal", c), { scale: 2.4, autoAlpha: 0, duration: 0.35, ease: "power4.in" }, 0.7)
      .from($$(".chapter__text > *", c), { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.12, ease: "power2.out" }, 0.3);
  });

  gsap.set(".moon__halo", { svgOrigin: "200 150" }); // tâm phóng = tâm trăng, đặt trước mọi tween để quầng sáng không lệch
  // Kết: trăng tròn nở ra, mây trôi vào, dải mây tự vẽ, đôi hạc bay về, sao lấp lánh
  gsap.timeline({ scrollTrigger: { trigger: ".finale", start: "top 58%" }, defaults: { ease: "power3.out" } }) // trăng đã vào khung nhìn mới lóe sáng
    .from(".moon__disc", { scale: 0.4, autoAlpha: 0, svgOrigin: "200 150", duration: 1.3, ease: "back.out(1.4)" })
    .fromTo(".moon__halo", { scale: 0.5, autoAlpha: 0 }, { scale: 1.15, autoAlpha: 1, duration: 0.9, ease: "power2.out", stagger: 0.12 }, 0.35)   // lóe sáng
    .to(".moon__halo", { scale: 1, duration: 1.2, ease: "sine.inOut" }, ">-0.1")
    .from(".moon__ring", { drawSVG: 0, duration: 1.2, stagger: 0.15, ease: "power2.inOut" }, 0.3)
    .from(".moon__cloud", { x: (i) => (i % 2 ? -50 : 50), autoAlpha: 0, duration: 1.1, stagger: 0.12 }, 0.5)
    .from(".moon__band", { drawSVG: 0, duration: 1.2, stagger: 0.2, ease: "power1.inOut" }, 0.7)
    .from(".story__crane--left", { x: -160, y: 80, autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0.6)
    .from(".story__crane--right", { x: 160, y: -60, autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0.75)
    .from([".finale__text", ".finale__title", ".finale__date"], { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.15 }, 1.1)
    .add(() => {
      gsap.to(".moon__halo--outer", { scale: 1.08, opacity: 0.7, duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut" }); // quầng sáng thở nhịp nhàng
      gsap.to(".moon__star", { scale: 0.4, autoAlpha: 0.4, transformOrigin: "50% 50%", duration: 1.2, stagger: { each: 0.4, repeat: -1, yoyo: true }, ease: "sine.inOut" });
      gsap.to(".story__crane--left", { y: "-=10", rotation: -2, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".story__crane--right", { y: "+=10", rotation: 2, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
    });
})();
