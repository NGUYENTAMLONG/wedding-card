// ===== Trình phát nhạc: máy hát đĩa than mini sơn son ở góc màn hình =====
// Bật nhạc: mâm đĩa quay dần lên tốc độ, cần đọc nhấc lên – xoay vào đặt kim xuống đĩa rồi mới nghe tiếng (âm lượng tăng dần).
// Tắt nhạc: tiếng nhỏ dần, cần đọc nhấc ra về chỗ gác, đĩa quay chậm dần rồi dừng.
// Gọi music.start() trong cú bấm "Mở thiệp" (trình duyệt chỉ cho phát nhạc sau thao tác của người xem), music.show() khi bìa đã mở.
window.music = (() => {
  // Danh sách phát: hết bài tự chuyển bài kế, hết danh sách quay lại bài đầu (trừ khi bật "lặp 1 bài")
  const PLAYLIST = [
    { file: "Đám Cưới Trên Đường Quê.mp3", title: "Đám Cưới Trên Đường Quê", artist: "Quách Thành Danh, Dương Hồng Loan" },
    { file: "Đám Cưới Như Mơ.mp3", title: "Đám Cưới Như Mơ", artist: "Khang Le" },
    { file: "Thuyền Hoa.mp3", title: "Thuyền Hoa", artist: "Quang Linh, Hà Phương" },
  ];
  const audio = $("#bgm"), player = $("#player"), deck = $(".player__deck"), panel = $("#playerPanel");
  const seekEl = $(".player__seek"), volEl = $(".player__vol"), curEl = $(".player__cur"), durEl = $(".player__dur");
  const btn = (act) => $(`[data-act="${act}"]`, player);
  const motion = window.gsap && !reduce;
  let broken = false, started = false, on = false, fade = null, track = 0;

  audio.volume = volEl.value / 100;
  const fmt = (t) => (Number.isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "--:--");
  const fill = (el) => el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
  fill(volEl);

  // ---------- Máy hát: đĩa quay (tốc độ 33⅓ vòng/phút ≈ 1,8 giây/vòng) & cần đọc ----------
  const arms = $$(".deck__arm", deck), shadow = $(".deck__arm--shadow", deck), ARM_ON = 15, ARM_REST = -6;   // góc cần đọc: trên rãnh ngoài của đĩa · gác bên cạnh đĩa
  const spin = window.gsap ? gsap.to(".deck__rec", { rotation: 360, svgOrigin: "28 34", duration: 1.8, repeat: -1, ease: "none" }).timeScale(0) : null;
  if (window.gsap) { gsap.set(arms, { rotation: ARM_REST, svgOrigin: "52 13" }); gsap.set(shadow, { x: 0.8, y: 1.2 }); }
  function setDeck(play) {
    if (!window.gsap || play === on) return;
    on = play;
    gsap.killTweensOf(arms);
    if (!motion) { gsap.set(arms, { rotation: play ? ARM_ON : ARM_REST, svgOrigin: "52 13" }); return; }
    gsap.to(spin, { timeScale: play ? 1 : 0, duration: play ? 0.9 : 1.8, delay: play ? 0 : 0.3, ease: play ? "power1.in" : "power2.out" });
    gsap.timeline({ delay: play ? 0.15 : 0 })
      .to(arms, { rotation: play ? ARM_ON : ARM_REST, svgOrigin: "52 13", duration: 0.75, ease: "power2.inOut" })
      .to(shadow, { x: 2.4, y: 3, duration: 0.375, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);   // bóng xa ra: cần được nhấc lên khi xoay
  }

  // ---------- Phát / dừng (âm lượng tăng – giảm dần như kim chạm / rời đĩa) ----------
  function setUI(playing) {
    player.classList.toggle("is-playing", playing);
    btn("toggle").setAttribute("aria-label", playing ? "Tạm dừng" : "Phát nhạc");
    setDeck(playing);
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }
  function play(want) {
    fade?.kill();
    const vol = volEl.value / 100;
    if (want) {
      setUI(true);
      if (motion) audio.volume = 0;
      const p = audio.play();
      if (motion) fade = gsap.to(audio, { volume: vol, duration: 1.2, delay: 0.85, ease: "power1.in" });
      return (p || Promise.resolve()).catch(() => setUI(false));   // bị chặn tự phát: máy hát về trạng thái dừng
    }
    setUI(false);
    if (!motion || audio.paused) { audio.pause(); return Promise.resolve(); }
    fade = gsap.to(audio, { volume: 0, duration: 0.35, ease: "power1.out", onComplete: () => { audio.pause(); audio.volume = vol; } });
    return Promise.resolve();
  }
  audio.addEventListener("play", () => setUI(true));
  audio.addEventListener("pause", () => setUI(false));
  audio.addEventListener("error", () => { broken = true; player.hidden = true; });
  audio.addEventListener("loadedmetadata", () => (durEl.textContent = fmt(audio.duration)));
  audio.addEventListener("timeupdate", () => {
    curEl.textContent = fmt(audio.currentTime);
    if (audio.duration && document.activeElement !== seekEl) { seekEl.value = (audio.currentTime / audio.duration) * 1000; fill(seekEl); }
  });
  seekEl.addEventListener("input", () => { fill(seekEl); if (audio.duration) audio.currentTime = (seekEl.value / 1000) * audio.duration; });
  volEl.addEventListener("input", () => {
    fade?.kill(); fill(volEl);
    audio.volume = volEl.value / 100;
    audio.muted = audio.volume === 0;
    btn("mute").setAttribute("aria-pressed", String(audio.muted));
  });

  const skip = (s) => { audio.currentTime = Math.min(Math.max(0, audio.currentTime + s), audio.duration || 0); };
  $(".player__controls", player).addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "toggle") play(audio.paused);
    if (act === "back") skip(-10);
    if (act === "fwd") skip(10);
    if (act === "mute") {
      audio.muted = !audio.muted;
      if (!audio.muted && volEl.value == 0) { volEl.value = 50; audio.volume = 0.5; fill(volEl); }
      btn("mute").setAttribute("aria-pressed", String(audio.muted));
    }
    if (act === "loop") { audio.loop = !audio.loop; btn("loop").setAttribute("aria-pressed", String(audio.loop)); }
  });

  // ---------- Mở / thu gọn bảng điều khiển ----------
  function setPanel(open) {
    if (open === !panel.hidden) return;
    deck.setAttribute("aria-expanded", String(open));
    if (!window.gsap) { panel.hidden = !open; return; }
    if (open) {
      panel.hidden = false;
      gsap.fromTo(panel, { scale: 0.6, y: 20, autoAlpha: 0, transformOrigin: "0% 100%" }, { scale: 1, y: 0, autoAlpha: 1, duration: reduce ? 0 : 0.45, ease: "back.out(1.8)" });
    } else {
      gsap.to(panel, { scale: 0.6, y: 20, autoAlpha: 0, duration: reduce ? 0 : 0.25, ease: "power2.in", onComplete: () => (panel.hidden = true) });
    }
  }
  deck.addEventListener("click", () => setPanel(panel.hidden));
  $(".player__close", player).addEventListener("click", () => { setPanel(false); deck.focus(); });
  addEventListener("keydown", (e) => e.key === "Escape" && setPanel(false));
  addEventListener("pointerdown", (e) => !player.contains(e.target) && setPanel(false));

  // ---------- Danh sách phát ----------
  const listEl = $(".player__list", player);
  listEl.innerHTML = PLAYLIST.map((t, i) => `<li><button type="button" data-track="${i}"><span>${i + 1}</span>${t.title}<small>${t.artist}</small></button></li>`).join("");
  function loadTrack(i, autoplay) {
    track = (i + PLAYLIST.length) % PLAYLIST.length;
    const t = PLAYLIST[track];
    audio.src = `../assets/musics/${encodeURIComponent(t.file)}`;
    $(".player__title", player).textContent = t.title;
    $(".player__artist", player).textContent = t.artist;
    durEl.textContent = "--:--"; curEl.textContent = "0:00"; seekEl.value = 0; fill(seekEl);
    $$("[data-track]", listEl).forEach((b, j) => b.setAttribute("aria-current", String(j === track)));
    if ("mediaSession" in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: "Bảo Lâm & Ngọc Anh · 20.12.2026" }); } catch {}
    if (autoplay) { fade?.kill(); audio.volume = volEl.value / 100; audio.play().catch(() => setUI(false)); }
  }
  audio.addEventListener("ended", () => loadTrack(track + 1, true));   // bật "lặp 1 bài" thì audio.loop = true nên không có "ended"
  listEl.addEventListener("click", (e) => { const b = e.target.closest("[data-track]"); if (b) loadTrack(+b.dataset.track, true); });
  loadTrack(0, false);

  // ---------- Nhấn giữ & kéo máy hát tới chỗ bất kỳ (để không che nội dung) ----------
  let drag = null, dragged = false;
  deck.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const r = player.getBoundingClientRect();
    drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moving: false };
    dragged = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moving) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;   // lệch dưới 6px vẫn coi là bấm
      drag.moving = true;
      deck.setPointerCapture?.(e.pointerId);
      player.classList.add("is-dragging");
      setPanel(false);
    }
    place(e.clientX - drag.dx, e.clientY - drag.dy);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    dragged = drag.moving; drag = null;
    player.classList.remove("is-dragging");
  };
  addEventListener("pointerup", endDrag);
  addEventListener("pointercancel", endDrag);
  deck.addEventListener("click", (e) => { if (dragged) { dragged = false; e.stopImmediatePropagation(); } }, true);   // vừa kéo xong thì không mở bảng
  function place(x, y) {
    const w = deck.offsetWidth, h = deck.offsetHeight;
    x = Math.min(Math.max(8, x), innerWidth - w - 8);
    y = Math.min(Math.max(8, y), innerHeight - h - 8);
    Object.assign(player.style, { left: `${x}px`, top: `${y}px`, bottom: "auto" });
    player.classList.toggle("is-top", y < innerHeight / 2);            // nửa trên: bảng mở xuống dưới
    player.classList.toggle("is-right", x + w / 2 > innerWidth / 2);   // nửa phải: bảng & nhãn tên bài canh phải
  }
  addEventListener("resize", () => { if (player.style.top) { const r = player.getBoundingClientRect(); place(r.left, r.top); } });

  // Điều khiển từ màn hình khoá / tai nghe
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    [["play", () => play(true)], ["pause", () => play(false)], ["seekbackward", () => skip(-10)], ["seekforward", () => skip(10)],
     ["previoustrack", () => loadTrack(track - 1, true)], ["nexttrack", () => loadTrack(track + 1, true)],
     ["seekto", (d) => (audio.currentTime = d.seekTime)]].forEach(([a, fn]) => { try { ms.setActionHandler(a, fn); } catch {} });
  }

  return {
    start() { if (started) return; started = true; play(true); },
    show() {
      if (broken || !player.hidden) return;
      player.hidden = false;
      if (!motion) return;
      gsap.from(deck, { y: 30, scale: 0.6, autoAlpha: 0, duration: 0.7, ease: "back.out(1.8)" });
      const now = $(".player__now", player);
      now.textContent = `♪ ${PLAYLIST[track].title}`;
      gsap.timeline({ delay: 0.8 })
        .fromTo(now, { x: -10, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5 })
        .to(now, { autoAlpha: 0, duration: 0.5 }, 4);
    },
  };
})();
