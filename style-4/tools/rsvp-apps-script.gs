/**
 * Lưu xác nhận tham dự & lời chúc vào Google Sheets (miễn phí).
 *
 * Cài đặt:
 * 1. Tạo một Google Sheet mới → menu Tiện ích mở rộng → Apps Script.
 * 2. Xoá code mẫu, dán toàn bộ file này vào, bấm Lưu.
 * 3. Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *      - Thực thi dưới dạng: Tôi
 *      - Người có quyền truy cập: Bất kỳ ai
 * 4. Sao chép URL Web App (dạng https://script.google.com/macros/s/.../exec)
 *    và dán vào hằng số RSVP_ENDPOINT ở đầu file style-1/js/page.js.
 */
const SHEET_NAME = "RSVP";
const HEADERS = ["Thời gian", "Họ tên", "Khách của", "Tham dự", "Số người", "Lời chúc"];

function doPost(e) {
  const p = e.parameter || {};
  const row = [
    new Date(),
    clean_(p.name, 80),
    clean_(p.side, 20),
    clean_(p.attend, 10),
    clean_(p.guests, 5),
    clean_(p.message, 300),
  ];
  if (!row[1]) return json_({ ok: false, error: "missing name" });
  sheet_().appendRow(row);
  return json_({ ok: true });
}

// Trả về 50 lời chúc mới nhất cho "Sổ lưu bút"
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1)
    .filter((r) => r[5])
    .slice(-50).reverse()
    .map((r) => ({ name: String(r[1]), message: String(r[5]) }));
  return json_(rows);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); }
  return sh;
}

// Cắt độ dài và chặn chèn công thức: ô bắt đầu bằng = + - @ sẽ bị Sheets hiểu là công thức
function clean_(v, max) {
  const s = String(v || "").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
