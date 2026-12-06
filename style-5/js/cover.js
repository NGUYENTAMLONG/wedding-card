// ===== Style 5 — Bìa thiệp truyền thống =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

if (window.gsap && !reduce) {
  gsap.registerPlugin(DrawSVGPlugin);

  // ---------- Xuất hiện ----------
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(".corner--tl", { scale: 0.5, rotation: -25, autoAlpha: 0, transformOrigin: "0% 0%", duration: 1.4 }, 0)
    .from(".corner--br", { scale: 0.5, rotation: 25, autoAlpha: 0, transformOrigin: "100% 100%", duration: 1.4 }, 0.1)
    .from(".corner--tr", { x: 160, y: -60, rotation: 10, autoAlpha: 0, duration: 1.8, ease: "power2.out" }, 0.2)   // hạc bay vào
    .from(".corner--bl", { x: -160, y: 60, rotation: -10, autoAlpha: 0, duration: 1.8, ease: "power2.out" }, 0.35)
    .from(".cover__frame", { clipPath: "inset(50% 50% 50% 50%)", duration: 1.2, ease: "power2.inOut" }, 0.3)
    .from(".cover__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.2 }, 0.6)
    .from(".gate__ring", { drawSVG: "50% 50%", duration: 1.6, ease: "power2.inOut", stagger: 0.2 }, 0.7)
    .from(".gate__photo", { clipPath: "circle(0% at 50% 50%)", duration: 1.4, ease: "power2.inOut" }, 0.9)
    .from(".gate__photo img", { scale: 1.3, duration: 2.4 }, 0.9)
    .from(".gate__clouds path", { drawSVG: 0, duration: 1.2, stagger: 0.12, ease: "power1.inOut" }, 1.5)
    .from(".gate__hi", { scale: 0, rotation: -90, autoAlpha: 0, duration: 1.1, ease: "back.out(1.8)" }, 1.7)
    .from(".cover__names > *", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.15 }, 1.9)
    .from(".flourish path", { drawSVG: "50% 50%", duration: 1.3, ease: "power2.inOut" }, 2.3)
    .from([".cover__date", ".cover__lunar", ".cover__invite", ".cover__invite-en", ".cover__open"], { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 2.5)
    .add(idle);

  // ---------- Chuyển động nhẹ liên tục ----------
  function idle() {
    floatCorners();
    hiGlow = gsap.to(".gate__hi", { filter: "drop-shadow(0 4px 10px rgba(40,0,5,.6)) drop-shadow(0 0 22px rgba(255,214,140,.75))", duration: 1.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
    setInterval(sparkle, 700);
    setInterval(petal, 2600);
  }
}

let hiGlow = null;   // quầng sáng Song Hỷ: animate filter rất tốn (vẽ lại mỗi khung) → dừng khi bìa ẩn

// Hoạ tiết bốn góc bồng bềnh (gọi lại khi quay về bìa)
function floatCorners() {
  gsap.to(".corner--tr", { y: -10, rotation: 2, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".corner--bl", { y: 9, rotation: -2, duration: 3.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".corner--tl", { rotation: 1.5, transformOrigin: "0% 0%", duration: 4.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".corner--br", { rotation: -1.5, transformOrigin: "100% 100%", duration: 5, yoyo: true, repeat: -1, ease: "sine.inOut" });
}

// Bụi vàng bay lên chậm
function sparkle() {
  if (document.hidden || $$(".sparkle").length > 16) return;
  const s = document.createElement("i");
  s.className = "sparkle";
  document.body.append(s);
  const x = rand(0, innerWidth);
  gsap.fromTo(s, { x, y: innerHeight * rand(0.5, 1), scale: rand(0.6, 1.6), autoAlpha: 0 },
    { y: "-=" + rand(120, 260), x: x + rand(-30, 30), autoAlpha: 1, duration: rand(3, 5), ease: "sine.out", onComplete: () => gsap.to(s, { autoAlpha: 0, duration: 0.8, onComplete: () => s.remove() }) });
}

// Cánh hoa mẫu đơn rơi lả tả
function petal() {
  if (document.hidden || $$(".petal").length > 6) return;
  const p = document.createElement("i");
  p.className = "petal";
  document.body.append(p);
  const x = rand(0, innerWidth);
  const spin = gsap.to(p, { rotationY: 360, rotation: "+=200", duration: rand(2.5, 4), repeat: -1, ease: "none" });
  gsap.fromTo(p, { x, y: -20 }, { y: innerHeight + 30, x: x + rand(-140, 140), duration: rand(10, 15), ease: "sine.in", onComplete: () => { spin.kill(); p.remove(); } });
}

// ---------- Mở thiệp: hoạ tiết bay ra & mờ dần → chữ trôi lên → cả bìa trượt lên, lộ trang 2 ----------
const cover = $("#cover");
let coverBusy = false, invited = false;
$(".cover__open").addEventListener("click", openCover);
function openCover() {
  if (coverBusy) return;
  coverBusy = true;
  window.music?.start();                                      // js/player.js — phải gọi ngay trong cú bấm để trình duyệt cho phát nhạc
  const reveal = () => {
    document.body.classList.remove("is-locked");
    window.music?.show();
    if (!invited) { invited = true; startInvitation(); }      // js/invitation.js — chỉ chạy lần mở đầu tiên
  };
  const hide = () => { cover.inert = true; window.gsap ? gsap.set(cover, { autoAlpha: 0 }) : (cover.hidden = true); hiGlow?.pause(); coverBusy = false; };
  if (!window.gsap || reduce) { hide(); reveal(); return; }

  const r = $(".gate").getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("i");
    s.className = i % 3 ? "sparkle" : "petal";
    document.body.append(s);
    const a = rand(0, Math.PI * 2), d = rand(60, 200);
    gsap.fromTo(s, { x: cx, y: cy, scale: 0 }, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, scale: rand(1, 2), autoAlpha: 0, rotation: rand(0, 360), duration: rand(1.2, 2), ease: "power3.out", onComplete: () => s.remove() });
  }
  gsap.killTweensOf(".corner"); // dừng nhịp bồng bềnh để hoạ tiết bay ra mượt
  gsap.timeline({ defaults: { ease: "power2.in" }, onComplete: hide })
    .to(".gate__photo", { scale: 1.04, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }, 0)
    .to(".corner--tl", { x: -220, y: -170, rotation: -25, autoAlpha: 0, duration: 1.1 }, 0.15)
    .to(".corner--tr", { x: 240, y: -150, rotation: 15, autoAlpha: 0, duration: 1.1 }, 0.15)
    .to(".corner--bl", { x: -240, y: 170, rotation: -15, autoAlpha: 0, duration: 1.1 }, 0.22)
    .to(".corner--br", { x: 220, y: 190, rotation: 25, autoAlpha: 0, duration: 1.1 }, 0.22)
    .to(".cover__inner", { y: -70, autoAlpha: 0, duration: 0.9, ease: "power2.inOut" }, 0.5)
    .to(".cover__frame", { autoAlpha: 0, duration: 0.6 }, 0.7)
    .to(cover, { yPercent: -100, duration: 1.1, ease: "power3.inOut" }, 0.95)
    .add(reveal, 1.35); // trang 2 bắt đầu khi bìa đang trượt lên
}

// ---------- Về bìa (nút cuối trang 2): bìa trượt xuống phủ lại, hoạ tiết bay về chỗ cũ, chữ hiện lại ----------
$(".to-cover")?.addEventListener("click", closeCover);
function closeCover() {
  if (coverBusy) return;
  coverBusy = true;
  const back = () => { document.body.classList.add("is-locked"); window.scrollTo(0, 0); cover.scrollTop = 0; };   // trang phía sau về đầu, khuất dưới bìa
  cover.hidden = false; cover.inert = false; hiGlow?.resume();
  const done = () => { coverBusy = false; $(".cover__open").focus({ preventScroll: true }); };
  if (!window.gsap || reduce) { window.gsap && gsap.set(cover, { autoAlpha: 1, yPercent: 0 }); back(); done(); return; }

  gsap.killTweensOf(".corner");
  gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => { floatCorners(); done(); } })
    .fromTo(cover, { autoAlpha: 1, yPercent: -100 }, { yPercent: 0, duration: 1.1, ease: "power3.inOut" }, 0)
    .add(back, 1.1)
    .to(".cover__frame", { autoAlpha: 1, duration: 0.7, ease: "power1.out" }, 0.9)
    .to(".corner", { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 1.3, stagger: 0.07 }, 0.95)
    .to(".cover__inner", { y: 0, autoAlpha: 1, duration: 1, ease: "power2.out" }, 1.1)
    .fromTo(".gate__photo", { scale: 0.96 }, { scale: 1, duration: 1.2, ease: "power2.out" }, 1.1);
}
