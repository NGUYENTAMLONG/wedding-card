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
│   ├── js/main.js
│   ├── tools/split_assets.py   # tách ảnh bộ thiệp gốc -> envelope/seal/card .webp
│   └── assets/images/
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

Nội dung chữ trên thiệp (tên, ngày, địa điểm) sửa trong `style-1/index.html`, khối `.card__content`.

## Chạy thử
Mở `index.html` bằng trình duyệt, hoặc: `python3 -m http.server` rồi vào http://localhost:8000
