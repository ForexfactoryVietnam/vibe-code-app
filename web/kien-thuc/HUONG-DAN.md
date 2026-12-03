# Chuỗi bài Kiến thức bảo mật + Công cụ hash (frogvu.com)

Trang tĩnh, không cần WordPress. Sau khi tải lên:

| Đường dẫn | Nội dung |
|---|---|
| /kien-thuc/ | Mục lục chuỗi bài |
| /kien-thuc/sha-256-la-gi/ | Bài 1: SHA-256 trong Bitcoin & bảo mật web |
| /kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/ | Bài 2: Máy tính lượng tử có phá được ví BTC không |
| /kien-thuc/ma-hoa-khang-luong-tu-cho-website/ | Bài 3: Bật mã hóa kháng lượng tử cho website |
| /cong-cu-hash/ | Công cụ SHA-256 / SHA-512 / SHA-3 / HMAC / checksum tệp / độ mạnh mật khẩu / thử đào |

## Tải lên
1. Tải cả thư mục này về máy (giữ nguyên cấu trúc thư mục con).
2. Chạy `python upload_kienthuc.py`, nhập tên đăng nhập và mật khẩu FTP Namecheap.
3. Nếu dùng LiteSpeed Cache và trang chưa đổi: xoá cache trong wp-admin.
4. Google Search Console → Sơ đồ trang web → thêm `sitemap-kien-thuc.xml`.
5. Gắn link `/cong-cu-hash/` vào trang /tien-ich/ và menu chính để Google tìm thấy nhanh.

## Sửa nội dung
Mã nguồn trong kho `vibe-code-app/web/kien-thuc/src/`. Sửa rồi chạy `python3 web/kien-thuc/src/build.py`.
