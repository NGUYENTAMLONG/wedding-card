// ===== Trình phát nhạc dạng sticker ở góc màn hình =====
// Danh sách phát: hết bài tự chuyển bài kế, hết danh sách quay lại bài đầu (trừ khi bật "lặp 1 bài")
const PLAYLIST = [
  { src: "../assets/musics/a%20thousand%20years.mp3", title: "A Thousand Years", artist: "Christina Perri" },
  { src: "../assets/musics/Until%20You.mp3", title: "Until You", artist: "Shayne Ward" },
];
const audio = $("#bgm"), player = $("#player"), sticker = $(".player__sticker"), panel = $("#playerPanel");
const seekEl = $(".player__seek"), volEl = $(".player__vol"), curEl = $(".player__cur"), durEl = $(".player__dur");
const btn = (act) => $(`[data-act="${act}"]`, player);
let audioBroken = false;
audio.volume = volEl.value / 100;

const fmt = (t) => (Number.isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "--:--");

// Gọi từ intro.js khi khách bóc con dấu (cú chạm cho phép trình duyệt phát nhạc)
function playMusic(on) {
  return (on ? audio.play() : Promise.resolve(audio.pause())).catch(() => {});
}
function showPlayer() {
  player.hidden = audioBroken;
  if (!audio.paused && !reduce) {
    gsap.fromTo(".player__now", { x: -10, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, delay: 0.6 });
    gsap.to(".player__now", { autoAlpha: 0, duration: 0.5, delay: 4 });
  }
}

audio.addEventListener("error", () => { audioBroken = true; player.hidden = true; });
audio.addEventListener("play", syncPlaying);
audio.addEventListener("pause", syncPlaying);
function syncPlaying() {
  const playing = !audio.paused;
  player.classList.toggle("is-playing", playing);
  btn("toggle").setAttribute("aria-label", playing ? "Tạm dừng" : "Phát nhạc");
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
}
audio.addEventListener("loadedmetadata", () => (durEl.textContent = fmt(audio.duration)));
audio.addEventListener("timeupdate", () => {
  curEl.textContent = fmt(audio.currentTime);
  if (audio.duration && document.activeElement !== seekEl) seekEl.value = (audio.currentTime / audio.duration) * 1000;
});
seekEl.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (seekEl.value / 1000) * audio.duration;
});
volEl.addEventListener("input", () => {
  audio.volume = volEl.value / 100;
  audio.muted = audio.volume === 0;
  btn("mute").setAttribute("aria-pressed", String(audio.muted));
});

const skip = (s) => { audio.currentTime = Math.min(Math.max(0, audio.currentTime + s), audio.duration || 0); };
$(".player__controls").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "toggle") playMusic(audio.paused);
  if (act === "back") skip(-10);
  if (act === "fwd") skip(10);
  if (act === "mute") {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) { audio.volume = 0.5; volEl.value = 50; }
    btn("mute").setAttribute("aria-pressed", String(audio.muted));
  }
  if (act === "loop") {
    audio.loop = !audio.loop;
    btn("loop").setAttribute("aria-pressed", String(audio.loop));
  }
});

// Mở/thu gọn bảng điều khiển
function setPanel(open) {
  if (open === !panel.hidden) return;
  sticker.setAttribute("aria-expanded", String(open));
  if (open) {
    panel.hidden = false;
    gsap.fromTo(panel, { scale: 0.6, y: 20, autoAlpha: 0, transformOrigin: "0% 100%" }, { scale: 1, y: 0, autoAlpha: 1, duration: reduce ? 0 : 0.45, ease: "back.out(1.8)" });
  } else {
    gsap.to(panel, { scale: 0.6, y: 20, autoAlpha: 0, duration: reduce ? 0 : 0.25, ease: "power2.in", onComplete: () => (panel.hidden = true) });
  }
}
sticker.addEventListener("click", () => setPanel(panel.hidden));
$(".player__close").addEventListener("click", () => { setPanel(false); sticker.focus(); });
addEventListener("keydown", (e) => e.key === "Escape" && setPanel(false));
addEventListener("pointerdown", (e) => !player.contains(e.target) && setPanel(false));

// ---------- Danh sách phát ----------
const listEl = $(".player__list");
let track = 0;
listEl.innerHTML = PLAYLIST.map((t, i) => `<li><button data-track="${i}"><span>${i + 1}</span>${t.title}<small>${t.artist}</small></button></li>`).join("");
function loadTrack(i, play) {
  track = (i + PLAYLIST.length) % PLAYLIST.length;
  const t = PLAYLIST[track];
  audio.src = t.src;
  $(".player__title").textContent = t.title;
  $(".player__artist").textContent = t.artist;
  $(".player__now").textContent = "♪ " + t.title;
  durEl.textContent = "--:--"; curEl.textContent = "0:00"; seekEl.value = 0;
  $$("[data-track]", listEl).forEach((b, j) => b.setAttribute("aria-current", String(j === track)));
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: "Bảo Lâm & Ngọc Anh · 20.12.2026" });
  if (play) playMusic(true);
}
audio.addEventListener("ended", () => loadTrack(track + 1, true)); // khi bật lặp 1 bài, audio.loop = true nên không có "ended"
listEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-track]");
  if (b) loadTrack(+b.dataset.track, true);
});
loadTrack(0, false);

// Điều khiển từ màn hình khoá / tai nghe
if ("mediaSession" in navigator) {
  const ms = navigator.mediaSession;
  [["play", () => playMusic(true)], ["pause", () => playMusic(false)],
   ["previoustrack", () => loadTrack(track - 1, true)], ["nexttrack", () => loadTrack(track + 1, true)],
   ["seekbackward", () => skip(-10)], ["seekforward", () => skip(10)],
   ["seekto", (d) => (audio.currentTime = d.seekTime)]].forEach(([a, fn]) => { try { ms.setActionHandler(a, fn); } catch {} });
}
