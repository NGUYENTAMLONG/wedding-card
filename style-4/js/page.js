// ===== Nội dung trang =====
// Dán URL Web App của Google Apps Script (xem tools/rsvp-apps-script.gs) để lưu xác nhận & lời chúc vào Google Sheets
const RSVP_ENDPOINT = "";

const SAMPLE_WISHES = [
  { name: "Minh Thư", message: "Chúc hai bạn trăm năm hạnh phúc, mãi yêu thương nhau như ngày đầu!" },
  { name: "Hội bạn cấp 3", message: "Cuối cùng cũng đợi được ngày này! Chúc Lâm & Anh luôn nắm tay nhau thật chặt." },
  { name: "Chị Hạnh", message: "Chúc cô dâu chú rể sớm có tin vui, nhà cửa lúc nào cũng rộn tiếng cười." },
  { name: "Tuấn Anh", message: "Happy wedding! Mong hai bạn cùng nhau đi qua thật nhiều mùa yêu thương." },
  { name: "Anh Khoa", message: "Đẹp đôi quá trời! Chúc hai em bách niên giai lão, sắt son trọn đời." },
];

gsap.registerPlugin(ScrollTrigger);

// ---------- Dựng nội dung (chạy ngay, không phụ thuộc animation) ----------
const calEl = $("#calendar");
const weddingAt = new Date(calEl.dataset.date);
buildCalendar(calEl);
startCountdown();
buildCalendarLink();
const wishes = [...SAMPLE_WISHES];
renderWishes();
loadWishes();
setupAlbum();
GLightbox({ selector: ".glightbox", loop: true, openEffect: "zoom", closeEffect: "fade", touchNavigation: true });

// Lịch tháng cưới, ngày cưới được khoanh tròn
function buildCalendar(el) {
  // Lấy ngày theo chuỗi gốc (giờ VN), tránh lệch ngày khi khách xem ở múi giờ khác
  const [y, m, d] = el.dataset.date.slice(0, 10).split("-").map(Number);
  const blanks = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // tuần bắt đầu thứ Hai
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => `<b>${w}</b>`);
  for (let i = 0; i < blanks; i++) cells.push("<span></span>");
  for (let i = 1; i <= days; i++) {
    cells.push(i === d
      ? `<span class="is-day"><svg class="calendar__ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>${i}</span>`
      : `<span>${i}</span>`);
  }
  el.innerHTML = `<p class="calendar__head">Tháng ${m} · ${y}</p><div class="calendar__grid" role="img" aria-label="Ngày ${d} tháng ${m} năm ${y}">${cells.join("")}</div>`;
}

function startCountdown() {
  const box = $("#countdown");
  const els = Object.fromEntries($$("[data-unit]", box).map((e) => [e.dataset.unit, e]));
  const tick = () => {
    const s = Math.max(0, Math.floor((weddingAt - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) els[k].textContent = String(v[k]).padStart(2, "0");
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

// Lời chúc trôi chậm lên trên; nhân đôi danh sách để vòng lặp liền mạch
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
  $(".wishes__track").replaceChildren(...[...wishes, ...wishes].map(card));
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

// Album trượt ngang: nút ‹ › và chấm vị trí
function setupAlbum() {
  const track = $(".album__track"), slides = $$(".album__slide", track), dots = $(".album__dots");
  dots.innerHTML = slides.map(() => "<i></i>").join("");
  const step = () => slides[0].offsetWidth + 12;
  $(".album__nav--prev").addEventListener("click", () => track.scrollBy({ left: -step() }));
  $(".album__nav--next").addEventListener("click", () => track.scrollBy({ left: step() }));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) $$("i", dots).forEach((d, i) => d.classList.toggle("is-on", slides[i] === e.target));
  }), { root: track, threshold: 0.6 });
  slides.forEach((s) => io.observe(s));
}

// ---------- Mừng cưới ----------
const giftBtn = $(".giftcard"), giftPanel = $("#giftPanel");
giftBtn.addEventListener("click", () => {
  const open = giftPanel.hidden;
  giftBtn.setAttribute("aria-expanded", String(open));
  if (!open) { giftPanel.hidden = true; return; }
  $$(".qr-card").forEach((c) => {
    const img = $("img", c);
    if (!img.src) {
      const { bank, account, name } = c.dataset;
      img.src = `https://img.vietqr.io/image/${bank}-${account}-compact2.png?addInfo=${encodeURIComponent("Mung cuoi Lam Anh")}&accountName=${encodeURIComponent(name)}`;
    }
  });
  giftPanel.hidden = false;
  if (!reduce) gsap.from(".qr-card", { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.15, ease: "power3.out", onComplete: () => ScrollTrigger.refresh() });
});

// Lưu QR thành ảnh PNG: VietQR trả SVG (cho phép CORS) → vẽ lên canvas để điện thoại lưu vào thư viện ảnh được
async function saveQR(card) {
  const src = $("img", card).src;
  try {
    const url = URL.createObjectURL(await (await fetch(src)).blob());
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = 900, h = Math.round(w * ((img.naturalHeight || 1) / (img.naturalWidth || 1)));
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    Object.assign(document.createElement("a"), { href: c.toDataURL("image/png"), download: `QR-mung-cuoi-${card.dataset.name.replace(/\s+/g, "-")}.png` }).click();
    toast("Đã lưu mã QR");
  } catch {
    open(src, "_blank", "noopener"); // dự phòng: mở ảnh QR để khách tự giữ và lưu
  }
}
$$(".qr-card__save").forEach((b) => b.addEventListener("click", () => saveQR(b.closest(".qr-card"))));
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
const form = $("#rsvpForm"), status = $(".form__status");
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
  } catch {
    status.textContent = "Gửi chưa thành công, bạn thử lại giúp chúng mình nhé.";
  } finally {
    btn.disabled = false;
  }
});

// ---------- Animation nhẹ nhàng (gọi từ cover.js khi mở thiệp) ----------
function initPage() {
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  if (reduce) return;

  // Hiện dần khi cuộn tới
  gsap.set("[data-reveal]", { y: 28, autoAlpha: 0 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 90%", once: true,
    onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.12, ease: "power2.out" }),
  });

  // Ảnh khung vòm hé mở từ dưới lên, ảnh bên trong trôi chậm khi cuộn
  $$(".arch img").forEach((img) => {
    gsap.fromTo(img, { clipPath: "inset(100% 0% 0% 0% round 999px 999px 6px 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 999px 999px 6px 6px)", duration: 1.6, ease: "power3.inOut", scrollTrigger: { trigger: img, start: "top 88%" } });
    gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img, scrub: true } });
  });

  // Đường thời gian dài ra theo cuộn
  gsap.fromTo(".timeline", { "--line-p": 0 }, { "--line-p": 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true } });

  // Vòng tròn khoanh ngày cưới tự vẽ
  gsap.fromTo(".calendar__ring circle", { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ".calendar", start: "top 70%" } });
}
