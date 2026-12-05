// ===== Chuồn chuồn kim xanh nhìn từ trên — dùng chung cho section 11 (đậu vành cửa) & 13 (sổ lưu bút) =====
// Hệ toạ độ: tâm ngực ở (0,0), đầu hướng +x; vừa khung viewBox="-52 -44 78 88"
const dfF = (v) => +v.toFixed(1);
// cánh hình mái chèo: gốc hẹp, phình dần, đầu cánh tròn
const dfWing = (L, W) => `M-1 0C-1.5 ${dfF(L * 0.3)} ${dfF(-W * 0.8)} ${dfF(L * 0.55)} ${dfF(-W * 0.72)} ${dfF(L * 0.8)}C${dfF(-W * 0.66)} ${dfF(L * 0.98)} ${dfF(W * 0.15)} ${dfF(L * 1.03)} ${dfF(W * 0.48)} ${dfF(L * 0.9)}C${dfF(W * 0.72)} ${dfF(L * 0.78)} ${dfF(W * 0.45)} ${dfF(L * 0.4)} 1 0Z`;
const dfVein = (L, W) => `M0 2Q${dfF(-W * 0.2)} ${dfF(L * 0.5)} ${dfF(-W * 0.45)} ${dfF(L * 0.86)}M0 2Q${dfF(W * 0.12)} ${dfF(L * 0.5)} ${dfF(W * 0.2)} ${dfF(L * 0.88)}`;

// Bản có màu: màng cánh ánh xanh – tím, gân, chấm pterostigma; thân 6 đốt; hai mắt kép lớn.
// id: tiền tố cho gradient (mỗi hình một bộ id riêng). Nhóm cánh: .rw-fore / .rw-hind (thứ tự: bên +y rồi bên −y)
function dragonflySVG(id) {
  const lin = (n, stops, attrs = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}${n}" ${attrs}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const wing = ([x, y, r, L, W], side, cls) => `<g class="${cls}"><g transform="translate(${x} ${y * side}) scale(1 ${side}) rotate(${r})">` +
    `<path d="${dfWing(L, W)}" fill="url(#${id}Wing)" stroke="#2a6f66" stroke-width=".55"/>` +
    `<path d="${dfVein(L, W)}M0 2Q${dfF(-W * 0.5)} ${dfF(L * 0.45)} ${dfF(-W * 0.7)} ${dfF(L * 0.78)}" fill="none" stroke="#2a6f66" stroke-opacity=".55" stroke-width=".35"/>` +
    `<path d="M${dfF(-W * 0.62)} ${dfF(L * 0.62)}L${dfF(W * 0.2)} ${dfF(L * 0.6)}M${dfF(-W * 0.7)} ${dfF(L * 0.72)}L${dfF(W * 0.3)} ${dfF(L * 0.72)}" stroke="#2a6f66" stroke-opacity=".3" stroke-width=".3"/>` +
    `<ellipse cx="${dfF(W * 0.42)}" cy="${dfF(L * 0.84)}" rx="1" ry="2.2" transform="rotate(-20 ${dfF(W * 0.42)} ${dfF(L * 0.84)})" fill="#123f3a"/></g></g>`;
  const FORE = [5, 2.6, -10, 38, 8.4], HIND = [-1, 3, 16, 33, 9];
  return `<defs>
      ${lin("Wing", [[0, "rgba(60,150,140,.75)"], [0.5, "rgba(190,235,228,.42)"], [0.85, "rgba(210,200,240,.45)"], [1, "rgba(150,210,205,.6)"]], 'x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse"')}
      ${lin("Body", [[0, "#0a3f39"], [0.45, "#2aa58f"], [0.6, "#1f8a78"], [1, "#083530"]])}
      <radialGradient id="${id}Eye" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#b9fff2"/><stop offset=".35" stop-color="#3fb7a6"/><stop offset="1" stop-color="#0b4a43"/></radialGradient>
    </defs>
    ${wing(HIND, 1, "rw-hind")}${wing(HIND, -1, "rw-hind")}${wing(FORE, 1, "rw-fore")}${wing(FORE, -1, "rw-fore")}
    <g fill="url(#${id}Body)">
      ${[[-6, 3.2], [-13.5, 2.8], [-21, 2.5], [-28.5, 2.3], [-36, 2.1], [-43, 1.8]].map(([x, ry]) => `<ellipse cx="${x}" cy="0" rx="4.1" ry="${ry}"/><path d="M${x - 3.6} ${-ry + 0.3}V${ry - 0.3}" stroke="#062b27" stroke-width=".7"/>`).join("")}
      <path d="M-46.5-1.4L-52 0L-46.5 1.4Z"/>
      <ellipse cx="5" cy="0" rx="7.8" ry="5.4"/><path d="M1-3.2L8-1.6M1 3.2L8 1.6" stroke="#0a3f39" stroke-width=".8"/>
      <ellipse cx="13" cy="0" rx="2.2" ry="2.8"/>
    </g>
    <circle cx="16.2" cy="-3" r="3.6" fill="url(#${id}Eye)"/><circle cx="16.2" cy="3" r="3.6" fill="url(#${id}Eye)"/>
    <circle cx="15.4" cy="-4" r=".9" fill="#fff" fill-opacity=".85"/><circle cx="15.4" cy="2" r=".9" fill="#fff" fill-opacity=".85"/>`;
}
