// ===== Nội dung trang sau khi mở thiệp =====
// Dán URL Web App của Google Apps Script (xem tools/rsvp-apps-script.gs) để lưu xác nhận & lời chúc vào Google Sheets
const RSVP_ENDPOINT = "";

const SAMPLE_WISHES = [
  { name: "Minh Thư", message: "Chúc hai bạn trăm năm hạnh phúc, mãi yêu thương nhau như ngày đầu!" },
  { name: "Hội bạn cấp 3", message: "Cuối cùng cũng đợi được ngày này! Chúc Lâm & Anh luôn nắm tay nhau thật chặt." },
  { name: "Chị Hạnh", message: "Chúc cô dâu chú rể sớm có tin vui, nhà cửa lúc nào cũng rộn tiếng cười." },
  { name: "Tuấn Anh", message: "Happy wedding! Mong hai bạn cùng nhau đi qua thật nhiều mùa yêu thương." },
  { name: "Team Marketing", message: "Chúc mừng hạnh phúc! Cả team hẹn gặp ở tiệc cưới nha 🎉" },
  { name: "Anh Khoa", message: "Đẹp đôi quá trời! Chúc hai em bách niên giai lão, sắt son trọn đời." },
];

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

// ---------- Dựng nội dung (chạy ngay, không phụ thuộc animation) ----------
$$(".sprig").forEach((el) => el.append($("#sprigTpl").content.cloneNode(true)));

const calEl = $("#calendar");
const weddingAt = new Date(calEl.dataset.date);
const dayIndex = buildCalendar(calEl);
startCountdown();
buildCalendarLink();
const wishes = [...SAMPLE_WISHES];
renderWishes();
loadWishes();
GLightbox({ selector: ".glightbox", loop: true, openEffect: "zoom", closeEffect: "fade", touchNavigation: true });

// Lịch tháng cưới, đánh dấu ngày cưới bằng trái tim. Trả về vị trí ô ngày cưới.
function buildCalendar(el) {
  // Lấy ngày theo chuỗi gốc (giờ VN), tránh lệch ngày khi khách xem ở múi giờ khác
  const [y, m, d] = el.dataset.date.slice(0, 10).split("-").map(Number);
  const blanks = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // tuần bắt đầu thứ Hai
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => `<b>${w}</b>`);
  for (let i = 0; i < blanks; i++) cells.push("<span></span>");
  for (let i = 1; i <= days; i++) {
    cells.push(i === d
      ? `<span class="is-day"><svg class="calendar__heart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 21 2 16 2 10A7 7 0 0 1 16 7A7 7 0 0 1 30 10C30 16 26 21 16 28Z"/></svg>${i}</span>`
      : `<span>${i}</span>`);
  }
  el.innerHTML = `<p class="calendar__head"><small>${y}</small>Tháng ${m}</p><div class="calendar__grid" role="img" aria-label="Ngày ${d} tháng ${m} năm ${y}">${cells.join("")}</div>`;
  return blanks + d - 1;
}

function startCountdown() {
  const box = $("#countdown");
  const els = Object.fromEntries($$("[data-unit]", box).map((e) => [e.dataset.unit, e]));
  const tick = () => {
    const s = Math.max(0, Math.floor((weddingAt - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, "0");
      if (els[k].textContent === txt) continue;
      els[k].textContent = txt;
      if (!reduce) gsap.fromTo(els[k], { rotationX: -90, autoAlpha: 0 }, { rotationX: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" });
    }
    if (s === 0) { clearInterval(timer); box.hidden = true; $(".countdown__done").hidden = false; }
  };
  const timer = setInterval(tick, 1000);
  tick();
}

function buildCalendarLink() {
  const a = $("#addCal"), q = a.dataset;
  a.href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(q.title)}&dates=${q.start}/${q.end}`
    + `&location=${encodeURIComponent(q.location)}&details=${encodeURIComponent(location.href.split("?")[0])}`;
}

// Hai hàng lời chúc chạy ngang; mỗi hàng nhân đôi nội dung để vòng lặp liền mạch
function renderWishes() {
  const card = (w) => {
    const el = document.createElement("figure");
    el.className = "wish";
    const p = document.createElement("p"), b = document.createElement("strong");
    p.textContent = `“${w.message}”`; // textContent: lời chúc của khách không bao giờ được chèn như HTML
    b.textContent = w.name;
    el.append(p, b);
    return el;
  };
  $$(".wishes__track").forEach((track, row) => {
    const list = wishes.filter((_, i) => i % 2 === row);
    track.replaceChildren(...[...list, ...list].map(card));
  });
}

async function loadWishes() {
  if (!RSVP_ENDPOINT) return;
  try {
    const rows = await (await fetch(RSVP_ENDPOINT)).json();
    if (Array.isArray(rows) && rows.length) {
      wishes.splice(0, wishes.length, ...rows.filter((r) => r.message).map((r) => ({ name: String(r.name), message: String(r.message) })));
      renderWishes();
    }
  } catch { /* giữ lời chúc mẫu nếu không tải được */ }
}

// ---------- Hộp mừng cưới ----------
const giftBtn = $(".giftbox"), giftPanel = $("#giftPanel");
const wobble = gsap.to(giftBtn, { keyframes: { rotation: [0, -7, 7, -5, 5, 0] }, duration: 0.8, repeat: -1, repeatDelay: 2.2, paused: reduce });

giftBtn.addEventListener("click", () => {
  wobble.kill();
  giftBtn.setAttribute("aria-expanded", "true");
  $$(".qr-card").forEach((c) => {
    const { bank, account, name } = c.dataset;
    $("img", c).src = `https://img.vietqr.io/image/${bank}-${account}-compact2.png?addInfo=${encodeURIComponent("Mung cuoi Lam Anh")}&accountName=${encodeURIComponent(name)}`;
  });
  giftPanel.hidden = false;
  burstFrom(giftBtn, 30, ["spark", "spark heart", "spark leaf"]);
  if (reduce) { giftBtn.hidden = true; $(".giftbox__hint").hidden = true; return; }
  gsap.timeline()
    .to(".giftbox__lid", { y: -150, x: 70, rotation: 45, autoAlpha: 0, duration: 0.9, ease: "power2.out" })
    .to(".giftbox__body", { scaleY: 0.85, duration: 0.15, yoyo: true, repeat: 1, transformOrigin: "bottom" }, 0)
    .to([giftBtn, ".giftbox__hint"], { height: 0, marginTop: 0, marginBottom: 0, autoAlpha: 0, duration: 0.6, ease: "power2.inOut" }, 0.5)
    .from(giftPanel, { height: 0, duration: 0.8, ease: "power2.inOut" }, 0.5)
    .from(".qr-card", { rotationY: -80, autoAlpha: 0, transformPerspective: 900, duration: 0.9, stagger: 0.2, ease: "back.out(1.4)" }, 0.8)
    .add(() => ScrollTrigger.refresh());
});

$$(".qr-card__copy").forEach((btn) => btn.addEventListener("click", () => {
  const acc = $(".qr-card__acc", btn.closest(".qr-card")).textContent.replace(/\s/g, "");
  navigator.clipboard?.writeText(acc)
    .then(() => toast(`Đã sao chép số tài khoản ${acc}`))
    .catch(() => toast("Không sao chép được — bạn giữ vào số tài khoản để sao chép nhé"))
    ?? toast("Trình duyệt không hỗ trợ sao chép — bạn giữ vào số tài khoản để sao chép nhé");
}));

function toast(msg) {
  const t = $(".toast");
  t.textContent = msg;
  t.classList.add("is-on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("is-on"), 2600);
}

// ---------- Xác nhận tham dự ----------
const form = $("#rsvpForm"), status = $(".rsvp__status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameInput = form.elements.name;
  const data = new FormData(form);
  const name = String(data.get("name")).trim();
  nameInput.setAttribute("aria-invalid", String(!name));
  if (!name) { status.textContent = "Bạn cho chúng mình biết tên nhé!"; nameInput.focus(); return; }
  data.set("name", name);
  const message = String(data.get("message")).trim();

  const btn = $("button[type=submit]", form);
  btn.disabled = true;
  status.textContent = "Đang gửi…";
  try {
    if (RSVP_ENDPOINT) {
      const res = await fetch(RSVP_ENDPOINT, { method: "POST", body: new URLSearchParams(data) });
      if (!res.ok) throw new Error(res.status);
      status.textContent = data.get("attend") === "Có"
        ? `Cảm ơn ${name}! Hẹn gặp bạn trong ngày vui nhé ♥`
        : `Cảm ơn ${name} đã gửi lời chúc, chúng mình rất trân trọng ♥`;
    } else {
      status.textContent = "Bản demo: lời chúc chỉ hiển thị trên máy bạn (chưa kết nối Google Sheets).";
    }
    if (message) { wishes.unshift({ name, message }); renderWishes(); }
    form.reset();
    burstFrom(btn, 26, ["spark heart", "spark", "spark heart"]);
  } catch {
    status.textContent = "Gửi chưa thành công, bạn thử lại giúp chúng mình nhé.";
  } finally {
    btn.disabled = false;
  }
});

// ---------- Animation (gọi từ intro.js khi khách bấm "Xem thiệp") ----------
function initPage() {
  if (reduce) return;
  heroIn();
  scrollAnimations();
  // ảnh/font tải xong làm đổi chiều cao trang → tính lại vị trí kích hoạt
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

// Chữ viết tay: cắt khung từ trái sang phải như đang viết
const wipeFrom = { clipPath: "inset(-30% 100% -30% -10%)" };
const wipeTo = { clipPath: "inset(-30% -10% -30% -10%)", duration: 1.3, ease: "power2.inOut" };

function heroIn() {
  const date = new SplitText(".hero__date", { type: "chars" });
  gsap.timeline()
    .from(".hero__img", { scale: 1.25, duration: 2.8, ease: "power2.out" })
    .from(".hero__eyebrow", { autoAlpha: 0, letterSpacing: "1.2em", duration: 1.3, ease: "power3.out" }, 0.3)
    .fromTo(".hero__name", wipeFrom, { ...wipeTo, stagger: 0.55 }, 0.5)
    .from(".hero__amp", { scale: 0, rotation: -40, autoAlpha: 0, duration: 0.8, ease: "back.out(2.5)" }, 1.1)
    .from(date.chars, { y: 24, autoAlpha: 0, stagger: 0.04, duration: 0.6, ease: "power3.out" }, 1.8)
    .from(".hero__cue", { autoAlpha: 0, y: -12, duration: 0.6 }, 2.4);
}

function scrollAnimations() {
  const onEnter = (trigger, start = "top 82%") => ({ trigger, start, toggleActions: "play none none none" });

  // Thanh tiến trình đọc
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // Hero: ảnh trôi chậm hơn nội dung, chữ mờ dần khi cuộn qua
  gsap.to(".hero__img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__content", { y: -90, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true } });

  // Tiêu đề mỗi section: chữ nhỏ giãn ra, tiêu đề viết tay, nhành lá tự vẽ
  $$(".sec__head").forEach((h) => {
    gsap.timeline({ scrollTrigger: onEnter(h, "top 85%") })
      .from($(".sec__kicker", h), { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
      .fromTo($(".sec__title", h), wipeFrom, wipeTo, 0.15)
      .from($$(".sprig path", h), { drawSVG: 0, duration: 1.4, stagger: 0.05, ease: "power1.inOut" }, 0.6);
  });

  // Hiện dần chung
  gsap.set("[data-reveal]", { y: 40, autoAlpha: 0 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: "power3.out" }),
  });

  // --- Lời mời & gia đình ---
  const quote = new SplitText(".invite__quote p", { type: "words" });
  gsap.timeline({ scrollTrigger: onEnter(".invite__quote", "top 88%") })
    .fromTo(quote.words, { autoAlpha: 0, y: 14, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", stagger: 0.05, duration: 0.7, ease: "power2.out" })
    .from(".invite__quote cite", { autoAlpha: 0, duration: 0.8 }, "-=0.3");
  gsap.fromTo(".arch", { clipPath: "inset(100% 0% 0% 0% round 999px 999px 18px 18px)" },
    { clipPath: "inset(0% 0% 0% 0% round 999px 999px 18px 18px)", duration: 1.6, ease: "power3.inOut", scrollTrigger: onEnter(".arch") });
  gsap.from(".arch img", { scale: 1.3, duration: 2.2, ease: "power2.out", scrollTrigger: onEnter(".arch") });
  gsap.from(".xi", { scale: 0, rotation: -120, autoAlpha: 0, duration: 1.3, ease: "back.out(1.7)", scrollTrigger: onEnter(".xi", "top 90%") });
  gsap.to(".xi", { textShadow: "0 0 34px rgba(168,138,85,.8)", duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.timeline({ scrollTrigger: onEnter(".families", "top 85%") })
    .from(".family--groom", { x: -60, autoAlpha: 0, duration: 1, ease: "power3.out" })
    .from(".family--bride", { x: 60, autoAlpha: 0, duration: 1, ease: "power3.out" }, 0);
  gsap.timeline({ scrollTrigger: onEnter(".couple", "top 85%") })
    .from(".couple__role", { autoAlpha: 0, y: 10, stagger: 0.2, duration: 0.6 })
    .fromTo(".couple__name", wipeFrom, { ...wipeTo, stagger: 0.4 }, 0.2)
    .from(".couple__amp", { scale: 0, rotation: 90, autoAlpha: 0, duration: 0.8, ease: "back.out(2.5)" }, 0.6);

  // --- Lịch & đếm ngược: các ô ngày lan ra từ ngày cưới, trái tim tự vẽ rồi đập ---
  gsap.timeline({ scrollTrigger: onEnter(".calendar", "top 80%") })
    .from(".calendar__grid span", { scale: 0.3, autoAlpha: 0, duration: 0.5, ease: "back.out(2)", stagger: { each: 0.03, from: dayIndex, grid: "auto" } }, 0.3)
    .from(".calendar__heart path", { drawSVG: 0, fillOpacity: 0, duration: 1.2, ease: "power2.inOut" }, "-=0.3")
    .to(".calendar__heart", { scale: 1.15, transformOrigin: "50% 55%", duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" });

  // --- Chuyện tình yêu ---
  gsap.fromTo(".timeline", { "--line": 0 }, { "--line": 1, ease: "none",
    scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true } });
  $$(".moment").forEach((m, i) => {
    const dir = i % 2 ? 1 : -1;
    gsap.timeline({ scrollTrigger: onEnter(m, "top 78%") })
      .from($(".polaroid", m), { y: 90, x: dir * -40, rotation: dir * -18, autoAlpha: 0, duration: 1.2, ease: "power3.out" })
      // ghi rõ giá trị đích: tween filter về "none" sẽ thành brightness(0) → ảnh đen
      .fromTo($(".polaroid img", m), { scale: 1.3, filter: "sepia(1) brightness(1.2)" }, { scale: 1, filter: "sepia(0) brightness(1)", duration: 1.8, ease: "power2.out" }, 0.1)
      .fromTo($(".polaroid figcaption", m), wipeFrom, wipeTo, 0.6)
      .from($(".moment__text", m), { y: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out" }, 0.5);
    gsap.fromTo($(".moment__year", m), { yPercent: 60 }, { yPercent: -60, ease: "none", scrollTrigger: { trigger: m, scrub: true } });
  });

  // --- Sự kiện: thẻ lật lên, biểu tượng tự vẽ ---
  $$(".event").forEach((ev) => {
    gsap.timeline({ scrollTrigger: onEnter(ev, "top 85%") })
      .from(ev, { y: 70, rotationX: -18, autoAlpha: 0, transformPerspective: 900, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out" })
      .from($$(".event__icon path, .event__icon circle", ev), { drawSVG: 0, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0.3)
      .from($(".event__time strong", ev), { scale: 0.5, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" }, 0.5);
  });

  // --- Album: ảnh mở ra như kéo rèm ---
  gsap.set(".gallery a", { clipPath: "inset(100% 0% 0% 0%)" });
  ScrollTrigger.batch(".gallery a", {
    start: "top 90%", once: true,
    onEnter: (els) => {
      gsap.to(els, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, stagger: 0.15, ease: "power3.inOut" });
      gsap.from(els.map((a) => $("img", a)), { scale: 1.35, duration: 1.8, stagger: 0.15, ease: "power2.out", clearProps: "transform" });
    },
  });

  // --- Mừng cưới, RSVP ---
  gsap.from(".giftbox", { y: -120, autoAlpha: 0, duration: 1.1, ease: "bounce.out", scrollTrigger: onEnter(".giftbox", "top 90%") });
  gsap.from(".rsvp__form > *", { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: onEnter(".rsvp__form") });

  // --- Lời cảm ơn ---
  gsap.fromTo(".thanks__media img", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".thanks", start: "top bottom", end: "bottom bottom", scrub: true } });
  gsap.timeline({ scrollTrigger: onEnter(".thanks", "top 55%") })
    .fromTo(".thanks__script", wipeFrom, { ...wipeTo, duration: 1.6 })
    .from(".thanks__content p:not(.thanks__script)", { y: 20, autoAlpha: 0, stagger: 0.15, duration: 0.8 }, 0.8);
}
