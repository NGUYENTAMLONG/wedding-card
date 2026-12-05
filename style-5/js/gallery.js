// ===== Section 10: Bình phong sơn mài 5 cánh — xếp chữ chi 3D, mở dần theo cuộn; tranh treo đung đưa =====
(() => {
  const screen = $(".screen"), stage = $(".screen__stage"), leaves = $$(".leaf", stage), n = leaves.length;
  const OPEN = 36, FOLD = 86, DEG = Math.PI / 180;           // góc mỗi cánh so với mặt phẳng: mở 36°, gập gần vuông góc
  const st = { a: window.gsap && !reduce ? FOLD : OPEN };
  let w = 100;

  // Bề rộng cánh sao cho khi mở hết vẫn vừa khung, cao gấp ~2.9 lần
  function size() {
    w = Math.min(150, (screen.clientWidth * 0.98) / (n * Math.cos(OPEN * DEG)));
    stage.style.setProperty("--w", `${w}px`);
    stage.style.setProperty("--h", `${w * 2.9}px`);
    draw();
  }

  // Cánh chẵn xoay +a quanh mép trái (mép phải lùi sâu), cánh lẻ xuất phát từ chỗ lùi đó xoay -a quay ra → bản lề khít nhau
  function draw() {
    const a = st.a * DEG, c = Math.cos(a), s = Math.sin(a), total = n * w * c, x0 = (screen.clientWidth - total) / 2;
    leaves.forEach((l, i) => {
      const odd = i % 2;
      l.style.transform = `translate3d(${(x0 + i * w * c).toFixed(1)}px, 0, ${odd ? (-w * s).toFixed(1) : 0}px) rotateY(${odd ? -st.a : st.a}deg)`;
      l.querySelector(".leaf__shade").style.opacity = (odd ? 0.1 + 0.45 * s : 0.02 + 0.2 * s).toFixed(3);   // mặt quay khỏi nguồn sáng thì tối hơn
    });
    screen.style.setProperty("--fw", `${total + 40}px`);
  }

  size();
  let timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(size, 120); }).observe(screen);
  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  gsap.timeline({ scrollTrigger: { trigger: ".gallery .sec-title", start: "top 80%" } })
    .from(".gallery .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".gallery .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".gallery .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  // Bình phong mở theo nhịp cuộn (cuộn ngược thì gập lại); mở xong ánh sơn mài lướt qua từng cánh
  gsap.to(st, { a: OPEN, ease: "power1.inOut", onUpdate: draw,
    scrollTrigger: { trigger: screen, start: "top 88%", end: "top 30%", scrub: 0.9,
      onLeave: () => gsap.fromTo(".leaf__gloss", { backgroundPosition: "120% 0" }, { backgroundPosition: "-20% 0", duration: 1.4, stagger: 0.12, ease: "power2.inOut" }) } });
  // mây ở ô dưới vẽ bằng <use>: tween thẳng vào symbol gốc là mọi cánh cùng tự vẽ
  gsap.from("#leafCloud path", { drawSVG: 0, duration: 1.4, ease: "power1.inOut", scrollTrigger: { trigger: screen, start: "top 45%" } });

  // Tranh treo: đong đưa rơi vào chỗ, sau đó lắc nhẹ mãi như có gió
  const frames = $$(".frame");
  gsap.from(frames, { y: -30, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "elastic.out(1, 0.45)",
    scrollTrigger: { trigger: ".hang", start: "top 82%" },
    onComplete: () => frames.forEach((f, i) => gsap.to(f, { rotation: i % 2 ? 1.2 : -1.2, duration: rand(2.4, 3.4), yoyo: true, repeat: -1, ease: "sine.inOut" })) });
})();
