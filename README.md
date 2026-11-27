# Landing Pages — Thiệp cưới online

Mỗi mẫu thiệp là một thư mục **độc lập** (tự chứa HTML/CSS/JS/ảnh), có thể copy đi deploy riêng.

```
Landing Pages/
├── index.html            # Trang liệt kê các mẫu thiệp
├── README.md
├── _archive/             # Thiết kế cũ cất lại để tái sử dụng (không deploy)
│   └── style-1-classic/  # Bản ngà & vàng: hero, đếm ngược, sự kiện, album, RSVP, mừng cưới
├── style-1/              # Mẫu 1: Phong bì xanh sage ép nổi (animation mở thiệp, GSAP)
│   ├── index.html
│   ├── css/style.css
│   ├── js/intro.js             # màn mở phong bì
│   ├── js/page.js              # các section + animation cuộn (GSAP ScrollTrigger)
│   ├── tools/split_assets.py   # tách ảnh bộ thiệp gốc -> envelope/seal/card .webp
│   ├── tools/rsvp-apps-script.gs  # lưu RSVP & lời chúc vào Google Sheets
│   └── assets/images/          # photos/ = ảnh cưới đã tối ưu (.webp)
└── style-2/ ...          # Mẫu tiếp theo: copy cấu trúc style-1
```

## Thêm mẫu mới
1. Copy `style-1` thành `style-N`.
2. Sửa `css/style.css` (biến màu/font ở `:root`) và bố cục trong `index.html`.
3. Thêm một thẻ link vào `index.html` ở thư mục gốc.

## Style 1 — ảnh phong bì
Ảnh gốc `Bộ thiệp cưới xanh sage ép nổi.png` được tách thành:
- `envelope-closed.webp` — phong bì nguyên bản (hiển thị khi còn niêm phong)
- `envelope.webp` — phong bì đã xoá con dấu in sẵn (dùng sau khi bóc dấu)
- `seal.webp`, `card.webp` — con dấu rời và tấm thiệp

Đổi ảnh gốc thì chạy lại (cần Pillow; toạ độ cắt trong script là của ảnh hiện tại):
`python3 style-1/tools/split_assets.py "style-1/assets/images/<ảnh>.png" style-1/assets/images`

## Style 1 — sửa nội dung
Toàn bộ chữ (tên, gia đình, địa chỉ, giờ, chuyện tình, số tài khoản) nằm trong `style-1/index.html`.

| Cần sửa | Ở đâu |
|---|---|
| Ngày cưới (lịch + đếm ngược) | `data-date` của `#calendar` |
| Nút "Thêm vào Google Calendar" | `data-start` / `data-end` (giờ UTC = giờ VN − 7) của `#addCal` |
| Ảnh | `assets/images/photos/*.webp` (giữ tên file, hoặc sửa `src` + `width/height`) |
| QR mừng cưới | `data-bank` (mã VietQR: VCB, TCB, MB, ACB…), `data-account`, `data-name` của `.qr-card`; **xoá `data-demo`** để bỏ nhãn "QR MẪU" |
| Nhạc nền | thêm file `assets/music/song.mp3` (nút nhạc tự hiện) |
| Ảnh khi chia sẻ link Zalo/Facebook | `assets/images/og.jpg` (1200×630) + thẻ `og:` trong `<head>` |
| Tên khách trên thiệp | gửi link dạng `.../style-1/?to=Anh%20Tuấn` |

**Form xác nhận tham dự:** làm theo hướng dẫn trong `style-1/tools/rsvp-apps-script.gs`, rồi dán URL Web App vào `RSVP_ENDPOINT` ở đầu `style-1/js/page.js`. Chưa dán thì form chạy chế độ demo (lời chúc chỉ hiện trên máy người gửi).

## Chạy thử
`python3 -m http.server` rồi vào http://localhost:8000 (nên chạy qua server: bản đồ, sao chép số tài khoản cần http/https).
