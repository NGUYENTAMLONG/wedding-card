// Tên khách mời cá nhân hoá qua URL: index.html?to=Anh%20Tuấn
const guest = new URLSearchParams(location.search).get("to");
if (guest) document.getElementById("guestName").textContent = guest;

// ===== Mở thiệp =====
const envelope = document.getElementById("envelope");
const audio = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");

function setMusic(on) {
  // play() bị từ chối nếu chưa có file nhạc hoặc trình duyệt chặn — bỏ qua im lặng
  (on ? audio.play() : Promise.resolve(audio.pause()))
    .then(() => musicBtn.setAttribute("aria-pressed", String(on)))
    .catch(() => musicBtn.setAttribute("aria-pressed", "false"));
}

document.getElementById("openBtn").addEventListener("click", () => {
  envelope.classList.add("is-open");
  document.body.classList.remove("locked");
  setMusic(true); // click của người dùng cho phép autoplay
  startPetals();
  // Khởi tạo hiệu ứng scroll sau khi mở để animation hero chạy khi khách nhìn thấy
  window.AOS?.init({ duration: 900, once: true, offset: 60 });
}, { once: true });

musicBtn.addEventListener("click", () => setMusic(audio.paused));

// ===== Đếm ngược =====
const cd = document.getElementById("countdown");
const target = new Date(cd.dataset.date).getTime();
const units = Object.fromEntries([...cd.querySelectorAll("[data-unit]")].map(el => [el.dataset.unit, el]));

function tick() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const vals = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  for (const k in vals) units[k].textContent = String(vals[k]).padStart(2, "0");
  if (s === 0) clearInterval(timer);
}
const timer = setInterval(tick, 1000);
tick();

// ===== Cánh hoa rơi =====
function startPetals() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.querySelector(".petals");
  setInterval(() => {
    if (document.hidden || box.childElementCount > 25) return;
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
    p.style.animationDuration = 6 + Math.random() * 6 + "s";
    p.style.scale = 0.6 + Math.random() * 0.8;
    p.addEventListener("animationend", () => p.remove());
    box.appendChild(p);
  }, 600);
}

// ===== RSVP (gửi tới Formspree) =====
const form = document.getElementById("rsvpForm");
const status = document.getElementById("rsvpStatus");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.action.includes("YOUR_FORM_ID")) {
    status.textContent = "Form chưa được cấu hình (thay YOUR_FORM_ID trong index.html).";
    return;
  }
  const btn = form.querySelector("button");
  btn.disabled = true;
  status.textContent = "Đang gửi...";
  try {
    const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = "Cảm ơn bạn! Chúng mình đã nhận được xác nhận ♥";
  } catch {
    status.textContent = "Gửi chưa thành công, bạn thử lại giúp mình nhé.";
  } finally {
    btn.disabled = false;
  }
});
