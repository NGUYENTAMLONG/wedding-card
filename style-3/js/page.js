// ===== Nội dung trang sổ cắt dán =====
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

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, Draggable);

// ---------- Dựng nội dung (chạy ngay, không phụ thuộc animation) ----------
// Mép giấy xé: đa giác răng cưa ngẫu nhiên trên các cạnh chọn trong data-tear (t/b/l/r).
// Vị trí theo %, độ sâu răng theo px → co giãn theo khung mà không phải tính lại.
function tear(el) {
  const edges = el.dataset.tear, amp = 5, jag = (on) => (on ? rand(0, amp).toFixed(1) : 0);
  const nx = Math.max(10, Math.round((el.offsetWidth || 320) / 9)), ny = Math.max(8, Math.round((el.offsetHeight || 320) / 12));
  const pct = (i, n) => ((i / n) * 100).toFixed(2) + "%";
  const pts = [];
  for (let i = 0; i <= nx; i++) pts.push(`${pct(i, nx)} ${jag(edges.includes("t"))}px`);
  for (let i = 1; i < ny; i++) pts.push(`calc(100% - ${jag(edges.includes("r"))}px) ${pct(i, ny)}`);
  for (let i = nx; i >= 0; i--) pts.push(`${pct(i, nx)} calc(100% - ${jag(edges.includes("b"))}px)`);
  for (let i = ny - 1; i > 0; i--) pts.push(`${jag(edges.includes("l"))}px ${pct(i, ny)}`);
  el.style.clipPath = `polygon(${pts.join(",")})`;
}
$$("[data-tear]").forEach(tear);

// Mã vạch ngẫu nhiên trên cuống vé
$$(".barcode").forEach((b) => {
  let x = 0, bars = "";
  while (x < 96) { const w = [1, 1, 2, 3][Math.floor(rand(0, 4))]; bars += `<rect x="${x}" width="${w}" height="40"/>`; x += w + [1, 2, 2, 3][Math.floor(rand(0, 4))]; }
  b.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
});

// Khung giấy cắt quanh ảnh lời cảm ơn (dùng lại hàm của màn mở thiệp)
$(".thanks__layers").innerHTML = [["#a9bf94", 372, 486], ["#d9c196", 420, 493], ["#f4eee2", 468, 500]]
  .map(([fill, r, outer], i) => ringSVG(fill, r, i + 7, false, outer, "0 0 1000 1000")).join("");

const cd = $("#countdown");
const weddingAt = new Date(cd.dataset.date);
startCountdown();
buildCalendarLink();
const wishes = [...SAMPLE_WISHES];
renderWishes();
loadWishes();
GLightbox({ selector: ".glightbox", loop: true, openEffect: "zoom", closeEffect: "fade", touchNavigation: true });

function startCountdown() {
  const els = Object.fromEntries($$("[data-unit]", cd).map((e) => [e.dataset.unit, e]));
  const tick = () => {
    const s = Math.max(0, Math.floor((weddingAt - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, "0");
      if (els[k].textContent === txt) continue;
      els[k].textContent = txt;
      if (!reduce) gsap.fromTo(els[k], { y: -6, scale: 1.25 }, { y: 0, scale: 1, duration: 0.35, ease: "back.out(3)" }); // như vừa dập nhãn
    }
    if (s === 0) { clearInterval(timer); cd.hidden = true; $(".countdown__done").hidden = false; }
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

// Lời chúc dạng giấy nhớ, hai hàng chạy ngang; mỗi hàng nhân đôi để vòng lặp liền mạch
function renderWishes() {
  const note = (w) => {
    const el = document.createElement("figure");
    el.className = "wish";
    const p = document.createElement("p"), b = document.createElement("strong");
    p.textContent = w.message; // textContent: lời chúc của khách không bao giờ được chèn như HTML
    b.textContent = "— " + w.name;
    el.append(p, b);
    return el;
  };
  $$(".wishes__track").forEach((track, row) => {
    const list = wishes.filter((_, i) => i % 2 === row);
    track.replaceChildren(...[...list, ...list].map(note));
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

// ---------- Phong bì mừng cưới ----------
const kraft = $(".kraft"), giftPanel = $("#giftPanel");
kraft.addEventListener("click", () => {
  if (!giftPanel.hidden) return;
  kraft.setAttribute("aria-expanded", "true");
  $$(".qr-card").forEach((c) => {
    const { bank, account, name } = c.dataset;
    $("img", c).src = `https://img.vietqr.io/image/${bank}-${account}-compact2.png?addInfo=${encodeURIComponent("Mung cuoi Lam Anh")}&accountName=${encodeURIComponent(name)}`;
  });
  giftPanel.hidden = false;
  confettiFrom(kraft, 26);
  if (reduce) return;
  gsap.timeline()
    .to(".kraft__flap", { rotationX: 180, duration: 0.7, ease: "power2.inOut" })
    .set(".kraft__flap", { zIndex: 1 })
    .to(".kraft__string", { scale: 0, duration: 0.2 }, 0)
    .from(giftPanel, { height: 0, duration: 0.8, ease: "power2.inOut" }, 0.5)
    .from(".qr-card", { y: -80, autoAlpha: 0, rotation: (i) => (i ? 12 : -12), duration: 0.9, stagger: 0.2, ease: "back.out(1.5)" }, 0.6)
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
    confettiFrom(btn, 26);
  } catch {
    status.textContent = "Gửi chưa thành công, bạn thử lại giúp chúng mình nhé.";
  } finally {
    btn.disabled = false;
  }
});

// ---------- Animation (gọi từ intro.js khi khách bước vào thiệp) ----------
function initPage() {
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  enableDragging();
  if (reduce) return;
  newspaperIn();
  scrollAnimations();
}

// Tờ báo rơi xuống bàn, băng dính dán lên, con dấu "TIN NÓNG" đóng mạnh
function newspaperIn() {
  gsap.timeline({ delay: 0.2 })
    .from(".news .drop", { y: -160, rotation: -10, autoAlpha: 0, duration: 1, ease: "bounce.out" })
    .from(".news > .tape", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.35, stagger: 0.15, ease: "power2.out" }, "-=0.2")
    .fromTo(".rubber", { scale: 2.6, rotation: -40, autoAlpha: 0 }, { scale: 1, rotation: -14, autoAlpha: 0.82, duration: 0.32, ease: "power4.in" })
    .to(".news .drop", { x: 4, duration: 0.05, yoyo: true, repeat: 3 }) // rung nhẹ khi dấu đóng xuống
    .from(".scroll-note", { autoAlpha: 0, y: 10, duration: 0.5 });
}

function scrollAnimations() {
  const onEnter = (trigger, start = "top 82%") => ({ trigger, start, toggleActions: "play none none none" });

  // Đồ vật được "dán" lên trang khi cuộn tới: rơi xuống, xoay về đúng góc, rồi băng dính kéo ra
  const items = $$(".stick").filter((el) => !el.closest(".news"));
  const angle = new Map(items.map((el) => [el, gsap.getProperty(el, "rotation")]));
  gsap.set(items, { autoAlpha: 0 });
  ScrollTrigger.batch(items, {
    start: "top 90%", once: true,
    onEnter: (els) => {
      gsap.fromTo(els, { autoAlpha: 0, y: -40, scale: 1.15, rotation: (i, el) => angle.get(el) + rand(-12, 12) },
        { autoAlpha: 1, y: 0, scale: 1, rotation: (i, el) => angle.get(el), duration: 0.7, stagger: 0.12, ease: "back.out(1.7)" });
      const tapes = els.flatMap((el) => $$(".tape", el));
      if (tapes.length) gsap.from(tapes, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.35, stagger: 0.12, delay: 0.45, ease: "power2.out" });
    },
  });

  // Nét vẽ tay
  $$(".draw").forEach((svg) => gsap.from($$("path", svg), { drawSVG: 0, duration: 1, stagger: 0.3, ease: "power1.inOut", scrollTrigger: onEnter(svg, "top 85%") }));
  $$(".draw-scrub").forEach((svg) => gsap.from($$("path", svg), { drawSVG: 0, stagger: 0.3, ease: "none", scrollTrigger: { trigger: svg, start: "top 90%", end: "bottom 55%", scrub: 0.5 } }));

  // Lịch xé: tờ "19" bị xé rời bay đi, lộ ra ngày 20; dấu bưu điện đóng xuống
  gsap.timeline({ scrollTrigger: onEnter(".save__board", "top 70%") })
    .to(".tearcal__sheet--old", { rotation: -8, duration: 0.25, ease: "power1.inOut", transformOrigin: "100% 0%", delay: 0.5 })
    .to(".tearcal__sheet--old", { rotation: 28, x: 90, y: 260, autoAlpha: 0, duration: 1, ease: "power2.in" })
    .fromTo(".postmark", { scale: 2.2, rotation: -45, autoAlpha: 0 }, { scale: 1, rotation: -16, autoAlpha: 0.7, duration: 0.3, ease: "power4.in" }, "-=0.4");

  // Khung giấy cảm ơn: các lớp trôi lệch nhau khi cuộn
  $$(".thanks__layers svg").forEach((svg, i) => gsap.fromTo(svg, { y: 30 * (i + 1) }, { y: -20 * (i + 1), ease: "none", scrollTrigger: { trigger: ".thanks__frame", scrub: true } }));
  gsap.from(".thanks__frame img", { scale: 1.3, ease: "none", scrollTrigger: { trigger: ".thanks__frame", scrub: true } });
}

// Trên máy tính (chuột) có thể kéo ảnh trong "Góc kỷ niệm" để tự sắp xếp lại; điện thoại giữ cuộn bình thường
function enableDragging() {
  if (!matchMedia("(pointer: fine)").matches) return;
  Draggable.create(".clip", {
    type: "x,y", bounds: ".gallery", zIndexBoost: true, dragClickables: true, minimumMovement: 6,
    onPress() { gsap.to(this.target, { scale: 1.05, duration: 0.2 }); },
    onRelease() { gsap.to(this.target, { scale: 1, duration: 0.3, ease: "back.out(2)" }); },
  });
}
