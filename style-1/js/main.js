const $ = (s) => document.querySelector(s);
const scene = $(".scene"), seal = $(".seal"), flap = $(".flap"), card = $(".card"),
      pocket = $(".pocket"), back = $(".back"), hint = $(".hint"), ground = $(".ground"), replay = $(".replay");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

gsap.set(seal, { xPercent: -50, yPercent: -50 });
gsap.set(flap, { transformOrigin: "50% 0%", transformPerspective: 1400 });

// Trạng thái chờ: phong bì bồng bềnh nhẹ
const idle = gsap.to(scene, { y: -12, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

scene.addEventListener("click", openCard, { once: true });
replay.addEventListener("click", () => location.reload());

function openCard() {
  idle.kill();
  const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });

  tl.to(scene, { y: 0, duration: 0.3 })
    .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
    // 1. Con dấu rung rồi bật ra
    .to(seal, { rotation: 8, duration: 0.06, repeat: 5, yoyo: true, ease: "none" }, 0)
    .to(seal, { rotation: 0, scale: 1.18, duration: 0.25, ease: "back.out(3)" })
    .add(() => { scene.classList.add("is-unsealed"); burst(); })
    .to(seal, { y: innerHeight * 0.7, rotation: 160, scale: 0.8, autoAlpha: 0, duration: 1, ease: "power2.in" })
    // 2. Lật nắp phong bì
    .to(flap, { rotationX: 180, duration: 1.1 }, "<0.1")
    .set(flap, { zIndex: 1 }, "<0.55")   // quá 90° thì nắp nằm sau thiệp
    // 3. Thiệp trồi lên
    .to(card, { yPercent: -52, duration: 1.2, ease: "power3.out" }, "-=0.25")
    // 4. Phong bì rơi xuống, thiệp ra giữa màn hình
    .add(() => {
      gsap.to([back, flap, pocket, ground], { y: innerHeight * 0.6, autoAlpha: 0, duration: 1.1, ease: "power2.in" });
      fitCard(1.4).then(() => {
        card.classList.add("is-shown");
        replay.hidden = false;
        petals();
      });
    });

  if (reduce) tl.timeScale(20);
}

// Đặt thiệp vào giữa màn hình, lớn nhất có thể (gọi lại khi xoay/resize)
function fitCard(duration = 0) {
  const r = card.getBoundingClientRect();
  const s = gsap.getProperty(card, "scale");
  const w = r.width / s, h = r.height / s;
  return gsap.to(card, {
    x: `+=${innerWidth / 2 - (r.left + r.width / 2)}`,
    y: `+=${innerHeight / 2 - (r.top + r.height / 2)}`,
    scale: Math.min((innerHeight * 0.92) / h, (innerWidth * 0.94) / w),
    zIndex: 10,
    duration: reduce ? 0 : duration,
    ease: "power3.inOut",
  });
}
addEventListener("resize", () => card.classList.contains("is-shown") && fitCard());

// Hạt lấp lánh + lá bung ra từ con dấu
function burst() {
  if (reduce) return;
  const r = seal.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("i");
    p.className = i % 3 ? "spark" : "spark leaf";
    document.body.append(p);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150;
    gsap.fromTo(p, { x: cx, y: cy, scale: 0 }, {
      x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d + 50,
      scale: 0.6 + Math.random(), rotation: Math.random() * 360, autoAlpha: 0,
      duration: 1.2 + Math.random() * 0.8, ease: "power3.out",
      onComplete: () => p.remove(),
    });
  }
}

// Lá rơi nhẹ sau khi thiệp hiện ra
function petals() {
  if (reduce) return;
  setInterval(() => {
    if (document.hidden) return;
    const p = document.createElement("i");
    p.className = Math.random() < 0.6 ? "spark leaf" : "spark";
    document.body.append(p);
    const x = Math.random() * innerWidth;
    gsap.fromTo(p, { x, y: -20, rotation: Math.random() * 360 }, {
      x: x + (Math.random() * 200 - 100), y: innerHeight + 20, rotation: "+=360",
      duration: 6 + Math.random() * 5, ease: "none",
      onComplete: () => p.remove(),
    });
  }, 450);
}
