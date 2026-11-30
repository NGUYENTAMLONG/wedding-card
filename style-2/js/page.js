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
    .from(".hero__cue", { autoAlpha: 0, y: -12, duration: 0.6 }, 2.4)
    .from(".hero__rose", { scale: 0.3, rotation: -70, autoAlpha: 0, duration: 1.8, ease: "back.out(1.4)" }, 0.8)
    .to(".hero__rose", { rotation: "-=5", duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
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
    const tl = gsap.timeline({ scrollTrigger: onEnter(h, "top 85%") })
      .from($(".sec__kicker", h), { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
      .fromTo($(".sec__title", h), wipeFrom, wipeTo, 0.15);
    // section "Ngày chung đôi" dùng hình đôi nhẫn thay cho nhành lá
    if ($(".sprig", h)) tl.from($$(".sprig path", h), { drawSVG: 0, duration: 1.4, stagger: 0.05, ease: "power1.inOut" }, 0.6);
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
  // Ảnh cô dâu, chú rể loang ra như giọt màu nước
  $$(".duo__person").forEach((person, i) => {
    gsap.timeline({ scrollTrigger: onEnter(person, "top 85%") })
      .fromTo($(".duo__photo", person), { scale: 0.4, rotation: i ? 10 : -10, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.8, ease: "expo.out" })
      .from($(".duo__role", person), { autoAlpha: 0, y: 10, duration: 0.6 }, 0.6)
      .fromTo($(".duo__name", person), wipeFrom, wipeTo, 0.7);
  });
  gsap.from(".xi", { scale: 0, rotation: -120, autoAlpha: 0, duration: 1.3, ease: "back.out(1.7)", scrollTrigger: onEnter(".xi", "top 90%") });
  gsap.to(".xi", { textShadow: "0 0 34px rgba(168,138,85,.8)", duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.timeline({ scrollTrigger: onEnter(".families", "top 85%") })
    .from(".family--groom", { x: -60, autoAlpha: 0, duration: 1, ease: "power3.out" })
    .from(".family--bride", { x: 60, autoAlpha: 0, duration: 1, ease: "power3.out" }, 0);
  // --- Lịch & đếm ngược: các ô ngày lan ra từ ngày cưới, trái tim tự vẽ rồi đập ---
  gsap.timeline({ scrollTrigger: onEnter(".calendar", "top 80%") })
    .from(".calendar__grid span", { scale: 0.3, autoAlpha: 0, duration: 0.5, ease: "back.out(2)", stagger: { each: 0.03, from: dayIndex, grid: "auto" } }, 0.3)
    .from(".calendar__heart path", { drawSVG: 0, fillOpacity: 0, duration: 1.2, ease: "power2.inOut" }, "-=0.3")
    .to(".calendar__heart", { scale: 1.15, transformOrigin: "50% 55%", duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" });

  // --- Hình vẽ tay tự vẽ theo thao tác cuộn (cuộn ngược thì nét lùi lại) ---
  $$(".draw-scrub").forEach((svg) => {
    gsap.from($$("path, circle", svg), { drawSVG: 0, stagger: 0.15, ease: "none",
      scrollTrigger: { trigger: svg, start: "top 92%", end: "center 45%", scrub: 0.6 } });
  });

  // --- Vệt màu nước loang ra khi cuộn tới, rồi trôi chậm theo cuộn ---
  $$(".page .wc").forEach((wc) => {
    gsap.fromTo(wc, { scale: 0.15, rotation: -25, autoAlpha: 0 },
      { scale: 1, rotation: 0, autoAlpha: getComputedStyle(wc).opacity, duration: 2.6, ease: "expo.out", scrollTrigger: onEnter(wc, "top 92%") });
    gsap.to(wc, { yPercent: -15, ease: "none", scrollTrigger: { trigger: wc.parentElement, scrub: true } });
  });

  // --- Chuyện tình yêu ---
  storyAnimation(onEnter);

  // --- Sự kiện: thẻ lật lên, biểu tượng tự vẽ ---
  $$(".event").forEach((ev) => {
    gsap.timeline({ scrollTrigger: onEnter(ev, "top 85%") })
      .from(ev, { y: 70, rotationX: -18, autoAlpha: 0, transformPerspective: 900, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out" })
      .from($$(".event__icon path, .event__icon circle", ev), { drawSVG: 0, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0.3)
      .from($(".event__time strong", ev), { scale: 0.5, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" }, 0.5);
  });

  // --- Cuộn phim: hai dải phim trượt ngược chiều nhau theo cuộn, ảnh "tráng" dần ---
  $$(".film").forEach((film, i) => {
    const span = () => film.scrollWidth - film.parentElement.clientWidth;
    gsap.fromTo(film, { x: () => (i ? -span() : 0) }, { x: () => (i ? 0 : -span()), ease: "none",
      scrollTrigger: { trigger: ".film-sec", start: "top bottom", end: "bottom top", scrub: 0.5, invalidateOnRefresh: true } });
  });
  gsap.fromTo(".film__frame img", { filter: "brightness(2.4) sepia(1) saturate(.85) contrast(1.05)" },
    { filter: "brightness(1) sepia(.3) saturate(.85) contrast(1.05)", duration: 1.6, stagger: 0.08, ease: "power2.out",
      clearProps: "filter", scrollTrigger: onEnter(".film-sec", "top 70%") }); // clearProps: trả lại hiệu ứng hover của CSS

  // --- Mừng cưới, RSVP ---
  gsap.from(".giftbox", { y: -120, autoAlpha: 0, duration: 1.1, ease: "bounce.out", scrollTrigger: onEnter(".giftbox", "top 90%") });
  gsap.from(".rsvp__form > *", { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: onEnter(".rsvp__form") });

  // --- Lời cảm ơn ---
  gsap.fromTo(".thanks__media img", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".thanks", start: "top bottom", end: "bottom bottom", scrub: true } });
  gsap.timeline({ scrollTrigger: onEnter(".thanks", "top 55%") })
    .fromTo(".thanks__script", wipeFrom, { ...wipeTo, duration: 1.6 })
    .from(".thanks__content p:not(.thanks__script)", { y: 20, autoAlpha: 0, stagger: 0.15, duration: 0.8 }, 0.8)
    .from(".thanks__rose", { scale: 0.3, rotation: -50, autoAlpha: 0, duration: 1.4, ease: "back.out(1.5)" }, 0.2);
}

// Chuyện tình: khi màn hình đủ cao thì ghim section, cuộn dọc = trượt ngang, dây leo tự vẽ theo cuộn.
// Màn hình thấp (điện thoại xoay ngang) giữ bố cục xếp dọc.
function storyAnimation(onEnter) {
  gsap.matchMedia().add("(min-height: 620px)", () => {
    const story = $(".story"), track = $(".story__track"), vine = $(".story__vine");
    story.classList.add("is-horizontal");
    // shortcut: dây leo dựng theo bề rộng lúc tải trang; đổi cỡ cửa sổ thì dây có thể ngắn/dài hơn track — tải lại trang để vẽ lại
    buildVine(vine, track.scrollWidth, 70);
    const dist = () => track.scrollWidth - story.clientWidth;
    const tl = gsap.timeline({ scrollTrigger: { trigger: story, pin: true, scrub: 0.8, start: "top top", end: () => "+=" + dist() * 1.2, invalidateOnRefresh: true } });
    tl.to(track, { x: () => -dist(), ease: "none", duration: 1 }, 0)
      .fromTo($(".stem", vine), { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 1 }, 0);
    $$(".leaf", vine).forEach((leaf) => tl.from(leaf, { scale: 0, transformOrigin: "0% 50%", duration: 0.04 }, +leaf.dataset.p));
    $$(".chapter").forEach((ch) => {
      const at = (ch.offsetLeft - story.clientWidth * 0.7) / dist();
      const parts = [$(".chapter__photo", ch) || $(".chapter__heart path", ch), $$("time, h3, p, .chapter__no", ch)];
      if (at <= 0) { // chương đầu đã nằm trong khung → hiện ngay khi tới section
        gsap.timeline({ scrollTrigger: onEnter(story, "top 60%") })
          .from(parts[0], { scale: 0.5, rotation: -8, autoAlpha: 0, duration: 1.4, ease: "expo.out" })
          .from(parts[1], { y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.7 }, 0.3);
        return;
      }
      if (ch.classList.contains("chapter--end")) tl.from(parts[0], { drawSVG: 0, duration: 0.12 }, at);
      else tl.from(parts[0], { scale: 0.5, rotation: -8, autoAlpha: 0, duration: 0.1, ease: "back.out(1.6)" }, at);
      tl.from(parts[1], { y: 30, autoAlpha: 0, stagger: 0.02, duration: 0.08 }, at + 0.04);
    });
    return () => { story.classList.remove("is-horizontal"); vine.innerHTML = ""; };
  });
}

// Dây leo hình sin chạy dọc track, mỗi khúc có một chiếc lá (data-p = vị trí 0..1 để hiện lá đúng lúc nét vẽ tới)
function buildVine(svg, w, h) {
  const mid = h / 2, step = 120;
  let d = `M0 ${mid}`, leaves = "";
  for (let x = 0, i = 0; x < w; x += step, i++) {
    const up = i % 2 ? 1 : -1;
    d += ` Q${x + step / 2} ${mid + up * 30} ${x + step} ${mid}`;
    const lx = x + step / 2, ly = mid + up * 15;
    leaves += `<path class="leaf" data-p="${(lx / w).toFixed(3)}" d="M${lx} ${ly}c6 ${up * 14} 20 ${up * 18} 26 ${up * 14}c-4 ${-up * 10} -16 ${-up * 16} -26 ${-up * 14}z"/>`;
  }
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("width", w);
  svg.innerHTML = `<path class="stem" d="${d}"/>${leaves}`;
}
