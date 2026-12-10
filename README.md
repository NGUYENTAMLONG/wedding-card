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
├── style-2/              # Mẫu 2: clone style-1 + màu nước loang, bướm bay, cuộn phim, trình phát nhạc
│   ├── js/player.js            # trình phát nhạc dạng sticker góc màn hình
│   └── assets/images/wc-*.svg  # vệt màu nước & mặt nạ viền loang (SVG feTurbulence)
├── style-3/              # Mẫu 3: giấy cắt xếp lớp + sổ cắt dán (scrapbook), mọi hoạ tiết dựng bằng code
│   ├── tools/paper.py          # sinh vân giấy (ngà, kraft, giấy báo, sage) ra webp
│   └── (nhạc dùng chung ../assets/musics/)
├── style-4/              # Mẫu 4: Minimalism Nâu — tối giản be/nâu, cành hoa khô SVG, album trượt, nút "Lưu QR"
├── style-5/              # Mẫu 5: Truyền thống Á Đông (đỏ son, vàng kim) — đang làm theo Dàn_ý_các_section.md
├── style-6/              # Mẫu 6: Hồng phấn & đỏ hồng #AF4248 — theo Dàn_ý_các_section_rút_gọn.md (đang làm)
├── style-8/              # Mẫu 8: Golden Hour — thiệp như thước phim (vé xé cuống, leader 3·2·1, clapper, cuộn phim); ảnh xuất bằng tools/images.sh
├── assets/               # Ảnh/nhạc gốc bạn tải về (nguồn để tối ưu, không dùng trực tiếp)
└── style-N/ ...          # Mẫu tiếp theo: copy cấu trúc style-1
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

## Style 2 — khác gì style-1
- Vệt màu nước (`wc-green/beige/white.svg`) loang ra khi cuộn tới; ảnh, hero, section sage có viền loang (`wc-mask.svg`, `wc-edge*.svg`).
- Hình vẽ tay tự vẽ theo thao tác cuộn: sợi chỉ đỏ nối cô dâu – chú rể, đôi nhẫn, dây leo trong "Chuyện tình yêu".
- "Chuyện tình yêu" cuộn ngang (ghim section) trên màn hình cao ≥ 620px; màn hình thấp tự về bố cục xếp dọc.
- Album dạng hai dải cuộn phim trượt ngược chiều; bươm bướm bay thay lá rơi.
- Nhạc: `assets/music/a-thousand-years.mp3`; đổi bài thì thay file và sửa tên bài trong `index.html` (`.player__title`, `.player__artist`) + `js/player.js` (MediaMetadata).

## Style 3 — giấy cắt & cắt dán
- Màn mở thiệp: 5 lớp giấy cắt khoét lỗ + cảnh cô dâu chú rể bằng giấy, sinh từ code (`js/intro.js`); nghiêng theo chuột / con quay điện thoại, chạm để "chui" qua các lớp.
- Trang: tờ báo tin vui (ảnh in chấm báo), polaroid + băng dính washi, mảnh giấy xé (mép xé ngẫu nhiên — thuộc tính `data-tear="tblr"`), lịch xé, tem + dấu bưu điện, nhãn Dymo đếm ngược, vé mời có cuống xé, phong bì kraft, trang vở RSVP, giấy nhớ lời chúc.
- Trên máy tính có thể kéo ảnh trong "Góc kỷ niệm" để sắp xếp lại (GSAP Draggable).

## Style 4 — Minimalism Nâu
- Bìa thiệp ngà với cành hoa khô sinh bằng SVG (`js/cover.js`), lá khô rơi; bấm "Mở thiệp" thì tấm thiệp phóng ra phủ kín màn hình rồi tan vào trang.
- Album trượt ngang (vuốt hoặc nút ‹ ›), hộp quà "Nhấn để mở" với nút **Lưu QR** (lưu thành ảnh PNG) và sao chép số tài khoản.
- Nhạc: danh sách phát dùng chung với style-3 (`js/player.js`, file trong `assets/musics/`).

## Style 5 — Truyền thống Á Đông (đang hoàn thiện)
- Đã có: 1. Bìa (cửa trăng, Song Hỷ, mẫu đơn & hạc) · 2. Lời mời (bút viết tên) · 3. Cô dâu & Chú rể (ô cửa vòm, pháo hoa) · 4. Chuyện tình (đường mây tự vẽ, trăng đoàn viên).
- Nền `bg-pattern.webp` là ô lát 930×1436 cắt đúng chu kỳ hoa văn → lặp liền mạch.
- `tools/handwriting.py`: sinh nét chữ tên viết tay (cần `fonttools` + font Pinyon Script, Imperial Script).

## Style 6 — Hồng phấn (đang làm, theo dàn ý rút gọn)
- Đã có: 1. Bìa hai cánh gập + dấu sáp (chạm dấu → nứt đôi, hai cánh mở) · 2. Save the Date (vòng hoa, ảnh vòm, ngày giờ, địa điểm).
- `tools/cover.py`: tách `Bìa_1.png` thành cánh trái/phải, ruột thiệp & dấu sáp (vá giấy dưới dấu, xoá bóng cánh trái đổ lên cánh phải).
- `tools/images.py`: cắt sát vòng hoa, thu nhỏ ảnh cưới.

## Chạy thử
`python3 -m http.server` rồi vào http://localhost:8000 (nên chạy qua server: bản đồ, sao chép số tài khoản cần http/https).

## Style 8 — Golden Hour
- Toàn bộ nội dung trong `style-8/index.html`, logic trong `style-8/js/main.js` (vé, nhạc, lịch, đếm ngược, bản đồ, cuộn phim).
- Tên khách trên vé: `.../style-8/?to=Anh%20Tuấn`.
- Ảnh: `sh style-8/tools/images.sh` (cần ffmpeg) xuất từ `assets/wedding_images/`.
