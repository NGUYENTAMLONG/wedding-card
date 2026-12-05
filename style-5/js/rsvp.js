// ===== Section 11: Cửa sổ tròn nhận hồi âm · hạc đứng chầu · bóng đầm sen & chuồn chuồn phía sau =====
// Dán URL Web App của Google Apps Script (xem tools/rsvp-apps-script.gs) để lưu hồi âm vào Google Sheets
const RSVP_ENDPOINT = "";

(() => {
  const motion = window.gsap && !reduce;
  const pond = $(".pond"), NS = "http://www.w3.org/2000/svg", WATER = 630;
  const f1 = (v) => +v.toFixed(1);

  // ---------- Bóng đầm sen (nét phẳng, một màu, chỉ là bóng mờ) ----------
  // lá nổi nhìn nghiêng: hình tròn có khía chữ V, ép dẹt theo phối cảnh
  const pad = (R, k) => {
    const a1 = 100 * Math.PI / 180, a2 = 80 * Math.PI / 180;
    return `<path d="M0 0L${f1(R * Math.cos(a1))} ${f1(k * R * Math.sin(a1))}A${R} ${f1(k * R)} 0 1 1 ${f1(R * Math.cos(a2))} ${f1(k * R * Math.sin(a2))}Z"/>`;
  };
  // lá vươn cao nhìn ngang: tán như chiếc dù, mép dưới lượn sóng
  const LEAF = '<path d="M-56 6C-50-14-24-22 0-22S50-14 56 6C46 0 36-2 28 2C18-4 8-6 0-2C-8-6-18-4-28 2C-36-2-46 0-56 6Z"/>';
  // Hoa sen kiểu hoạ tiết cắt giấy: các tầng cánh tách nhau bằng khe hở (vẽ bằng mask: cánh trắng, viền đen = khe)
  const petal = (L, W) => `M0 0C${-W} ${f1(-L * 0.22)} ${f1(-W * 0.85)} ${f1(-L * 0.68)} 0 ${-L}C${f1(W * 0.85)} ${f1(-L * 0.68)} ${W} ${f1(-L * 0.22)} 0 0Z`;
  const cut = (d, t = "") => `<path fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke"${t && ` transform="${t}"`} d="${d}"/>`;
  const pair = ([a, L, W, x, y]) => cut(petal(L, W), `translate(${-x} ${y}) rotate(${-a})`) + cut(petal(L, W), `translate(${x} ${y}) rotate(${a})`);
  // tầng ngoài cùng vẽ trước, cánh giữa vẽ sau cùng (khe hở của lớp trên khoét vào lớp dưới)
  const FLOWER_MASK = [[86, 56, 13, 56, 4], [68, 72, 17, 44, 0], [46, 86, 21, 33, -3], [24, 98, 24, 21, -5]].map(pair).join("") +
    cut("M0-122C18-92 34-62 34-32C34-8 18 8 0 8C-18 8-34-8-34-32C-34-62-18-92 0-122ZM0-103C12-80 26-56 26-32C26-13 14 0 0 0C-14 0-26-13-26-32C-26-56-12-80 0-103Z") +
    cut("M0-94C13-72 20-50 20-31C20-14 11-5 0-5C-11-5-20-14-20-31C-20-50-13-72 0-94Z");
  const BUD_MASK = [[62, 30, 10, 12, 4]].map(pair).join("") +
    cut(petal(86, 22), "translate(-6 0) rotate(-15)") + cut(petal(86, 22), "translate(6 0) rotate(15)") +
    cut("M0-110C16-80 24-50 24-30C24-10 12 0 0 0C-12 0-24-10-24-30C-24-50-16-80 0-110Z");
  const shape = (id, mask, [x, y, w, h]) =>
    `<mask id="${id}M" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">${mask}</mask><g id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" mask="url(#${id}M)"/></g>`;
  const DEFS = `<defs>${shape("lotusF", FLOWER_MASK, [-170, -135, 340, 150])}${shape("lotusB", BUD_MASK, [-60, -120, 120, 135])}</defs>`;
  const FLOWER = '<use href="#lotusF" transform="scale(.36)"/>';
  const BUD = '<use href="#lotusB" transform="scale(.45)"/>';
  const POD = '<path d="M-12-15Q0-19 12-15L6 0H-6Z"/><path d="M-8 2H8V5H-8Z"/>';

  // một cây sen: thân cong mọc từ mặt nước + phần ngọn (lá/hoa/nụ/gương)
  const plant = (x0, x, y, head, { s = 1, r = 0, w = 3, bend = 0, sway = true } = {}) =>
    `<g class="plant${sway ? " sway" : ""}" data-x="${x0}"><path class="stem" stroke-width="${w}" d="M${x0} ${WATER}Q${f1((x0 + x) / 2 + bend)} ${f1((WATER + y) / 2)} ${x} ${y}"/>` +
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${head}</g></g>`;
  const floating = (x, y, R, k, r = 0) => `<g class="plant pad" data-x="${x}" transform="translate(${x} ${y}) rotate(${r})">${pad(R, k)}</g>`;

  // toạ độ theo khung 600×660 phủ trùm cả cửa sổ: cây trong lòng cửa in bóng qua giấy, cây ở mép & góc thì lấp ló ra ngoài
  const far = [
    floating(170, 618, 80, 0.2, -4), floating(440, 622, 95, 0.2, 5), floating(300, 642, 130, 0.14),
    plant(190, 200, 400, LEAF, { s: 0.9, r: -8, w: 2, bend: -12 }),
    plant(430, 420, 380, LEAF, { s: 0.95, r: 9, w: 2, bend: 14 }),
    plant(240, 250, 300, FLOWER, { s: 0.75, r: 6, w: 1.8, bend: -16 }),
    plant(360, 370, 250, BUD, { s: 0.7, r: -6, w: 1.6, bend: 14 }),
    plant(320, 310, 470, LEAF, { s: 0.8, r: 4, w: 1.8 }),
  ].join("");
  const near = [
    floating(60, 612, 110, 0.22, 4), floating(545, 606, 120, 0.22, -5),
    plant(70, 30, 440, LEAF, { s: 1.2, r: -14, w: 3.2, bend: -20 }),
    plant(540, 575, 420, LEAF, { s: 1.25, r: 12, w: 3.4, bend: 18 }),
    plant(500, 500, 520, LEAF, { s: 1, r: 8, w: 3, bend: -10 }),
    plant(30, 40, 520, BUD, { s: 0.8, r: -10, w: 2.2, bend: 10 }),
    plant(120, 160, 262, FLOWER, { s: 1.05, r: 0, w: 2.8, bend: 30, sway: false }),   // hoa cho chuồn chuồn đậu
    plant(560, 540, 112, BUD, { s: 1.2, r: 0, w: 2.6, bend: -24, sway: false }),      // nụ vươn lên góc phải trên
    plant(452, 440, 202, POD, { s: 0.95, r: 0, w: 2.4, bend: 16, sway: false }),       // gương sen
  ].join("");
  pond.innerHTML = `${DEFS}<g id="pondRoot"><g class="pond__far">${far}</g><g class="pond__near">${near}</g><g class="pond__near dfs"></g></g>`;
  const PERCH = { flower: { x: 160, y: 227, r: -90 }, bud: { x: 540, y: 55, r: -80 }, pod: { x: 440, y: 186, r: -8 } };   // đỉnh cánh giữa hoa, đầu nụ, mặt gương sen

  // ---------- Chuồn chuồn ----------
  // Chuồn chuồn nhìn từ trên: 4 cánh hình mái chèo tách rời (2 cánh trước dài, 2 cánh sau ngắn hơn) có gân, thân chia đốt, đầu hai mắt to
  const wing = dfWing, vein = dfVein;                          // dáng cánh mái chèo dùng chung (js/dragonfly.js)
  const WINGS = [[4.5, 2.2, -10, 29, 6.4], [-0.5, 2.6, 16, 25, 6.8]]   // [x gốc, y gốc, góc vát, dài, rộng]: cánh trước vát về đầu, cánh sau vát về đuôi
    .flatMap(([x, y, r, L, W]) => [1, -1].map((side) => `<g transform="translate(${x} ${y * side}) scale(1 ${side}) rotate(${r})"><path class="wing" d="${wing(L, W)}"/><path class="vein" d="${vein(L, W)}"/></g>`)).join("");
  const DF = `<g class="df-wings">${WINGS}</g>` +
    [[-4, 1.7], [-10.6, 1.45], [-17.2, 1.3], [-23.8, 1.15], [-30.4, 1.05]].map(([x, ry]) => `<ellipse cx="${x}" cy="0" rx="3.4" ry="${ry}"/>`).join("") +
    '<path d="M-33.4-.9L-41 0L-33.4 .9Z"/><ellipse cx="3.5" cy="0" rx="5.2" ry="3"/><ellipse cx="9" cy="0" rx="1.8" ry="2.2"/><circle cx="11.8" cy="-2.3" r="2.5"/><circle cx="11.8" cy="2.3" r="2.5"/>';
  const dfs = $(".dfs", pond);
  function dragonfly(x, y, scale) {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = DF; dfs.append(g);
    const d = { g, st: { x, y, r: 0 }, scale, wings: $(".df-wings", g) };
    d.apply = () => g.setAttribute("transform", `translate(${f1(d.st.x)} ${f1(d.st.y)}) rotate(${f1(d.st.r)}) scale(${scale})`);
    d.apply();
    return d;
  }

  // Bay tới (x, y): quay đầu về hướng bay trước rồi lướt tới, có lúc khựng lại lơ lửng như chuồn chuồn thật
  function hop(d, x, y, then, finalR) {
    const dx = x - d.st.x, dy = y - d.st.y, dist = Math.hypot(dx, dy);
    const turn = (to) => d.st.r + ((((to - d.st.r) % 360) + 540) % 360) - 180;       // quay theo cung ngắn
    gsap.timeline({ onComplete: then })
      .to(d.st, { r: turn(Math.atan2(dy, dx) * 180 / Math.PI), duration: 0.25, ease: "sine.inOut", onUpdate: d.apply })
      .to(d.st, { x, y, duration: Math.max(0.5, dist / 150), ease: "power2.inOut", onUpdate: d.apply })
      .to(d.st, { r: finalR ?? d.st.r, duration: 0.3, ease: "sine.out", onUpdate: d.apply });
  }
  const buzz = (d, on) => {                                                    // vỗ cánh nhanh khi bay, đứng yên khi đậu
    d.flap?.kill();
    d.flap = on ? gsap.to(d.wings, { scaleY: 0.35, transformOrigin: "50% 50%", duration: 0.045, repeat: -1, yoyo: true, ease: "none" })
      : gsap.to(d.wings, { scaleY: 1, transformOrigin: "50% 50%", duration: 0.15 });
  };
  function roam(d, box, perches = []) {
    buzz(d, true);
    let hops = Math.round(rand(2, 4));
    const next = () => {
      const perch = perches[Math.floor(Math.random() * perches.length)];
      if (perch && hops-- <= 0) {                                                // đáp xuống đậu một lúc rồi bay tiếp
        hop(d, perch.x, perch.y, () => {
          buzz(d, false);
          const twitch = gsap.to(d.wings, { scaleY: 0.6, duration: 0.08, yoyo: true, repeat: 3, repeatDelay: 1.6, delay: 1.2 });
          gsap.delayedCall(rand(3.5, 6.5), () => { twitch.kill(); hops = Math.round(rand(2, 4)); buzz(d, true); next(); });
        }, perch.r);
        return;
      }
      hop(d, rand(box[0], box[2]), rand(box[1], box[3]), () => gsap.delayedCall(rand(0.15, 0.9), next));
    };
    next();
  }

  // ---------- Chuồn chuồn thật bay tới đậu trên vành cửa ----------
  const real = $(".dragonfly");
  real.innerHTML = dragonflySVG("df");                         // hình vẽ dùng chung: js/dragonfly.js

  // bay theo các điểm (tỉ lệ theo bề rộng khung, so với điểm đậu): quay đầu theo hướng bay, có quãng khựng lơ lửng rồi đáp
  function landReal() {
    const W = $(".moonwin").clientWidth, LAND_R = 128;           // đậu quay đầu nhìn vào lòng cửa
    const fore = $$(".rw-fore", real), hind = $$(".rw-hind", real);
    const flap = gsap.timeline({ repeat: -1 })
      .to(fore, { scaleY: 0.25, svgOrigin: "0 0", duration: 0.04, yoyo: true, repeat: 1, ease: "none" })
      .to(hind, { scaleY: 0.25, svgOrigin: "0 0", duration: 0.04, yoyo: true, repeat: 1, ease: "none" }, 0.035);   // cánh trước – sau lệch nhịp
    const pts = [[0.62, -0.5], [0.3, -0.3], [0.38, -0.12], [0.16, -0.2], [0.07, -0.06], [0, 0]];
    gsap.set(real, { x: pts[0][0] * W, y: pts[0][1] * W, rotation: 150, autoAlpha: 1 });
    const tl = gsap.timeline();
    let cur = { x: pts[0][0] * W, y: pts[0][1] * W, r: 150 };
    pts.slice(1).forEach(([px, py], i) => {
      const x = px * W, y = py * W, dx = x - cur.x, dy = y - cur.y;
      const head = Math.atan2(dy, dx) * 180 / Math.PI, r = cur.r + ((((head - cur.r) % 360) + 540) % 360) - 180;
      tl.to(real, { rotation: r, duration: 0.22, ease: "sine.inOut" })
        .to(real, { x, y, duration: Math.max(0.35, Math.hypot(dx, dy) / (W * 0.9)), ease: "power2.inOut" })
        .to(real, { y: y - 3, duration: 0.18, yoyo: true, repeat: i === 2 ? 3 : 1, ease: "sine.inOut" });   // khựng lơ lửng
      cur = { x, y, r };
    });
    const last = cur.r + ((((LAND_R - cur.r) % 360) + 540) % 360) - 180;
    tl.to(real, { rotation: last, duration: 0.35, ease: "sine.inOut" })
      .add(() => { flap.kill(); gsap.to([fore, hind], { scaleY: 1, svgOrigin: "0 0", duration: 0.2 }); })
      .to(real, { scale: 0.96, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" })      // nhún nhẹ khi chạm vành
      .add(() => {
        // đậu yên: thỉnh thoảng rung cánh, nghiêng mình chút xíu
        gsap.to(fore, { scaleY: 0.82, svgOrigin: "0 0", duration: 0.07, yoyo: true, repeat: 3, repeatDelay: 0.05, ease: "none", delay: 2, repeatRefresh: true,
          onComplete() { this.delay(rand(3, 6)).restart(true); } });
        gsap.to(real, { rotation: `+=${3}`, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
  }

  // ---------- Form hồi âm ----------
  const form = $("#rsvpForm"), done = $(".rsvp-done"), status = $(".rsvp-form__status", form);
  const guests = form.elements.guests, stepper = $(".stepper", form);
  $$(".stepper__btn", form).forEach((b) => b.addEventListener("click", () => {
    guests.value = Math.min(10, Math.max(1, +guests.value + +b.dataset.step));
  }));
  form.addEventListener("change", () => stepper.classList.toggle("is-off", form.elements.attend.value === "Không"));

  const swap = (from, to) => {
    if (!motion) { from.hidden = true; to.hidden = false; return; }
    gsap.to(from, { autoAlpha: 0, y: -10, duration: 0.3, onComplete: () => {
      from.hidden = true; gsap.set(from, { clearProps: "all" }); to.hidden = false;
      gsap.from(to.children, { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.1, ease: "power2.out" });
    } });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = form.elements.name, name = nameInput.value.trim();
    nameInput.setAttribute("aria-invalid", String(!name));
    if (!name) { status.textContent = "Xin quý khách cho biết quý danh"; nameInput.focus(); return; }
    const data = new FormData(form);
    const coming = data.get("attend") === "Có";
    data.set("name", name);
    if (!coming) data.set("guests", "0");
    const btn = $(".rsvp-form__send", form);
    btn.disabled = true; status.textContent = "Đang gửi hồi âm…";
    try {
      if (RSVP_ENDPOINT) {
        const res = await fetch(RSVP_ENDPOINT, { method: "POST", body: new URLSearchParams(data) });
        if (!res.ok) throw new Error(res.status);
      }
      $(".rsvp-done__msg", done).textContent = (coming
        ? `Cảm ơn ${name}! Gia đình rất mong được đón ${+data.get("guests") > 1 ? `${data.get("guests")} vị` : "quý khách"} trong ngày vui.`
        : `Cảm ơn ${name} đã hồi âm. Tiếc vì chưa thể gặp, mong quý khách luôn an vui.`) +
        (RSVP_ENDPOINT ? "" : " (Bản demo — chưa kết nối Google Sheets)");
      status.textContent = "";
      swap(form, done);
    } catch {
      status.textContent = "Gửi chưa thành công, quý khách thử lại giúp nhé";
    } finally { btn.disabled = false; }
  });
  $(".rsvp-done__edit", done).addEventListener("click", () => swap(done, form));

  if (!motion) { window.gsap && gsap.set(real, { rotation: 128 }); return; }   // không chuyển động: đậu sẵn trên vành
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  gsap.set(real, { autoAlpha: 0 });

  // ---------- Vào cảnh ----------
  gsap.timeline({ scrollTrigger: { trigger: ".rsvp .sec-title", start: "top 80%" } })
    .from(".rsvp .sec-title__kicker", { autoAlpha: 0, letterSpacing: "1em", duration: 1.1, ease: "power3.out" })
    .from(".rsvp .sec-title__name", { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.2)
    .from(".rsvp .sec-title__rule path", { drawSVG: "50% 50%", duration: 1.2, ease: "power2.inOut" }, 0.4);

  const plants = $$(".plant", pond);
  // sen mọc dần từ mặt nước (lá nổi thì loang ra), rồi đung đưa trong gió
  plants.forEach((p) => gsap.set(p, { svgOrigin: `${p.dataset.x} ${WATER}` }));
  const dfList = [];
  gsap.timeline({ scrollTrigger: { trigger: ".rsvp__scene", start: "top 75%" } })
    .from(".moonwin__paper", { scale: 0.6, autoAlpha: 0, duration: 1.1, ease: "power3.out" })
    .from(".moonwin__frame", { scale: 0.86, rotation: -8, autoAlpha: 0, duration: 1.4, ease: "back.out(1.4)" }, 0.1)
    .from(plants.filter((p) => !p.classList.contains("pad")), { scaleY: 0, duration: 1.4, stagger: 0.07, ease: "power2.out" }, 0.3)
    .from(".pad", { scaleX: 0.2, autoAlpha: 0, duration: 1.2, stagger: 0.08, ease: "power2.out" }, 0.3)
    .from(".rsvp__crane", { x: -60, autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0.7)
    .from(form.children, { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.09, ease: "power2.out" }, 0.9)
    .from(".rsvp__note", { autoAlpha: 0, y: 10, duration: 0.8 }, 1.4)
    .add(() => {
      $$(".sway", pond).forEach((p, i) => gsap.to(p, { rotation: i % 2 ? 1.6 : -1.6, svgOrigin: `${p.dataset.x} ${WATER}`, duration: rand(2.8, 4.2), yoyo: true, repeat: -1, ease: "sine.inOut" }));
      gsap.to(".rsvp__crane", { rotation: 1.2, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
      // 4 chú chuồn chuồn: 2 con hay đáp xuống hoa / nụ / gương sen, 2 con lượn quanh hai bên
      dfList.push(dragonfly(-30, 200, 1), dragonfly(640, 80, 0.95), dragonfly(-40, 420, 0.85), dragonfly(650, 460, 0.7));
      roam(dfList[0], [60, 150, 300, 480], [PERCH.flower]);
      roam(dfList[1], [380, 40, 580, 300], [PERCH.bud, PERCH.pod]);
      roam(dfList[2], [20, 300, 250, 560]);
      roam(dfList[3], [350, 330, 590, 580]);
      landReal();
    }, 1.2);
})();
