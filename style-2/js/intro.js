// ===== Màn mở thiệp: bóc con dấu → lật nắp → thiệp trồi ra → "Xem thiệp" =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const intro = $("#intro"), scene = $(".scene"), seal = $(".seal"), flap = $(".flap"), card = $(".card"),
      pocket = $(".pocket"), back = $(".back"), hint = $(".hint"), ground = $(".ground"), enterBtn = $(".enter");

// Tên khách mời cá nhân hoá qua link: index.html?to=Anh%20Tuấn
const guest = new URLSearchParams(location.search).get("to")?.trim().slice(0, 40);
if (guest) Object.assign($(".card__guest"), { textContent: guest, hidden: false });

// Không tải được GSAP (mất mạng CDN) → bỏ màn mở thiệp, hiện trang luôn
if (!window.gsap) { intro.remove(); document.body.classList.remove("is-locked"); }
gsap.registerPlugin(MotionPathPlugin);

gsap.set(seal, { xPercent: -50, yPercent: -50 });
gsap.set(flap, { transformOrigin: "50% 0%", transformPerspective: 1400 });
const idle = gsap.to(scene, { y: -12, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

scene.addEventListener("click", openCard, { once: true });

function openCard() {
  idle.kill();
  playMusic(true); // cú chạm của khách cho phép trình duyệt phát nhạc
  const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
  tl.to(scene, { y: 0, duration: 0.3 })
    .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
    // 1. Con dấu rung rồi bật ra
    .to(seal, { rotation: 8, duration: 0.06, repeat: 5, yoyo: true, ease: "none" }, 0)
    .to(seal, { rotation: 0, scale: 1.18, duration: 0.25, ease: "back.out(3)" })
    .add(() => {
      scene.classList.add("is-unsealed");
      burstFrom(seal, 22);
      if (reduce) return;
      const r = seal.getBoundingClientRect();
      for (let i = 0; i < 7; i++) butterfly({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); // đàn bướm bay ra từ phong bì
    })
    .to(seal, { y: innerHeight * 0.7, rotation: 160, scale: 0.8, autoAlpha: 0, duration: 1, ease: "power2.in" })
    // 2. Lật nắp phong bì
    .to(flap, { rotationX: 180, duration: 1.1 }, "<0.1")
    .set(flap, { zIndex: 1 }, "<0.55") // quá 90° thì nắp nằm sau thiệp
    // 3. Thiệp trồi lên
    .to(card, { yPercent: -52, duration: 1.2, ease: "power3.out" }, "-=0.25")
    // 4. Phong bì rơi xuống, thiệp ra giữa màn hình, hiện nút "Xem thiệp"
    .add(() => {
      gsap.to([back, flap, pocket, ground], { y: innerHeight * 0.6, autoAlpha: 0, duration: 1.1, ease: "power2.in" });
      fitCard(1.4).then(() => {
        card.classList.add("is-shown");
        enterBtn.hidden = false;
        gsap.from(enterBtn, { y: 30, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" });
        butterflies();
        addEventListener("wheel", (e) => e.deltaY > 0 && enterPage(), { passive: true });
        addEventListener("touchstart", (e) => (touchY = e.touches[0].clientY), { passive: true });
        addEventListener("touchend", (e) => touchY - e.changedTouches[0].clientY > 40 && enterPage(), { passive: true });
      });
    });
  if (reduce) tl.timeScale(20);
}
let touchY = 0;

// Đặt thiệp giữa màn hình (chừa chỗ cho nút "Xem thiệp" bên dưới); gọi lại khi xoay/resize
function fitCard(duration = 0) {
  const r = card.getBoundingClientRect();
  const s = gsap.getProperty(card, "scale");
  const w = r.width / s, h = r.height / s;
  return gsap.to(card, {
    x: `+=${innerWidth / 2 - (r.left + r.width / 2)}`,
    y: `+=${innerHeight * 0.46 - (r.top + r.height / 2)}`,
    scale: Math.min((innerHeight * 0.8) / h, (innerWidth * 0.92) / w),
    zIndex: 10,
    duration: reduce ? 0 : duration,
    ease: "power3.inOut",
  });
}
const onResize = () => card.classList.contains("is-shown") && fitCard();
addEventListener("resize", onResize);

enterBtn.addEventListener("click", enterPage);
let entered = false;
function enterPage() {
  if (entered) return;
  entered = true;
  removeEventListener("resize", onResize);
  gsap.timeline({ onComplete: () => intro.remove() })
    .to(enterBtn, { autoAlpha: 0, y: 20, duration: 0.3 })
    .to(card, { y: "-=80", scale: gsap.getProperty(card, "scale") * 0.85, autoAlpha: 0, duration: 0.9, ease: "power2.in" }, 0)
    .to(intro, { autoAlpha: 0, duration: 0.9 }, 0.35)
    .add(() => {
      document.body.classList.remove("is-locked");
      scrollTo(0, 0);
      showPlayer(); // js/player.js
      initPage(); // js/page.js
    }, 0.5);
}

// ===== Hiệu ứng hạt dùng chung (cả trang) =====
// Bung hạt lấp lánh / lá / tim từ tâm một phần tử
function burstFrom(el, count = 24, kinds = ["spark", "spark", "spark leaf"]) {
  if (reduce) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = kinds[i % kinds.length];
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

// ===== Bươm bướm =====
const BF_COLORS = [["#eef5e6", "#a9c294"], ["#fbf3e4", "#dcc396"], ["#ffffff", "#cfdcc2"], ["#fcebe7", "#e2aaa2"]];
const rand = (a, b) => a + Math.random() * (b - a);

// Một con bướm bay chập chờn theo đường cong; from = {x,y} để bay ra từ một điểm, bỏ trống = bay từ dưới màn hình lên.
// Không xoay theo hướng bay (dễ bị lộn vòng); thay vào đó thân nghiêng nhẹ qua lại + nhấp nhô như bướm thật.
function butterfly(from) {
  const b = document.createElement("i");
  const [c1, c2] = BF_COLORS[Math.floor(Math.random() * BF_COLORS.length)];
  b.className = "bf";
  b.style.cssText = `--c1:${c1};--c2:${c2};--flap:${rand(0.9, 1.5).toFixed(2)}s;--delay:-${rand(0, 1.5).toFixed(2)}s`;
  b.innerHTML = '<i class="bf__w bf__w--l"></i><i class="bf__w bf__w--r"></i>';
  document.body.append(b);
  const W = innerWidth, H = innerHeight, start = from || { x: rand(0, W), y: H + 30 };
  const path = [start];
  for (let i = 1; i <= 4; i++) {
    path.push({ x: Math.min(W - 10, Math.max(10, start.x + rand(-140, 140))), y: start.y - ((start.y + 60) * i) / 5 + rand(-30, 30) });
  }
  path.push({ x: rand(0, W), y: -60 });
  const dur = from ? rand(4, 6) : rand(12, 18);
  const sway = gsap.fromTo(b, { rotation: rand(-18, -6) }, { rotation: rand(6, 18), duration: rand(1.4, 2.2), yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.fromTo(b, { x: start.x, y: start.y, scale: from ? 0.3 : rand(0.75, 1.05) }, {
    motionPath: { path, curviness: 1.25 },
    scale: from ? rand(0.85, 1.1) : "+=0",
    duration: dur, ease: "sine.inOut",
    onComplete: () => { sway.kill(); b.remove(); },
  });
}

// Bướm bay nhẹ nhàng suốt trang (giới hạn số lượng để mượt trên điện thoại)
function butterflies() {
  if (reduce) return;
  setInterval(() => !document.hidden && $$(".bf").length < 5 && butterfly(), 3000);
}
