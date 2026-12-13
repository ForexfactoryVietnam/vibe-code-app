# Sửa SEO toàn diện frogvu.com (13/12/2026)

## Đẩy lên hosting (cách 1: FTP, khoảng 3 phút)
1. Tải file `seo_frogvu.py` về máy (ví dụ thư mục `D:\frogvu`).
2. Mở Command Prompt tại thư mục đó, chạy: `python seo_frogvu.py --chi-xem`
   - Nhập tên đăng nhập và mật khẩu FTP của cPanel (mật khẩu không bị lưu).
   - Script tải các trang đang chạy về, sửa, in danh sách thay đổi. Chưa đổi gì trên hosting.
   - Bản gốc nằm ở `ket-qua/goc/`, bản đã sửa ở `ket-qua/moi/` để anh mở ra xem.
3. Thấy ổn thì chạy: `python seo_frogvu.py` rồi gõ `CO` khi được hỏi.
   - Mỗi file được sao lưu cạnh file gốc với đuôi `.backup-2026-12-13-seo` trước khi ghi đè.
4. Xóa cache: WP Admin → LiteSpeed Cache → Toolbox → **Purge All**.
5. Google Search Console → Sơ đồ trang web → gửi lại `https://frogvu.com/sitemap.xml`,
   rồi dùng "Kiểm tra URL" → "Yêu cầu lập chỉ mục" cho trang chủ.

Muốn quay lại như cũ: `python seo_frogvu.py --khoi-phuc`

## Cách 2: không dùng FTP (cPanel File Manager)
1. cPanel → File Manager → nén thư mục `public_html` (chỉ cần các file .html/.php của trang tĩnh, robots.txt, sitemap.xml) và tải về, giải nén ra `D:\public_html`.
2. Chạy `python seo_frogvu.py --thu-muc D:\public_html` → bản sửa ghi vào `D:\public_html_moi`.
3. Tải các file trong `public_html_moi` lên đúng chỗ (ghi đè), nhớ đổi tên file cũ thành `*.backup-2026-12-13-seo.*` trước.

## Script sửa gì
| Phần | Việc làm |
|---|---|
| 1. Snippet | `data-nosnippet` cho mọi popup/modal/toast/cookie có trong HTML, kèm đoạn script nhỏ tự gắn cho popup do JS tạo sau (màn chào Chùa Ếch, cookie banner AdSense sau này). Title 50–60 ký tự, description 140–155 ký tự mới cho 35 trang; đồng bộ og:/twitter:, thêm canonical + og: cho /nghe-nhac/, /quan-net/, /tram-bieu-do/. |
| 2. On-page & Schema | H1 trang chủ thêm dòng "FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI & Game"; H1 /quan-net/ thêm "Cổng thưởng Quán Net FrogGaming Sông Công". JSON-LD mới trên mọi trang: Organization (YouTube @tradecungfrogvu, @Frogvu, TikTok @frogvufx, X @Frogvux, Telegram, GitHub, Facebook, Binance Square) + WebSite; ProfessionalService (thiết kế web AI Sông Công) ở /, /thiet-ke-web/, /gioi-thieu/, /lien-he/; InternetCafe FrogGaming ở / và /quan-net/. Ảnh thiếu alt được thêm alt. |
| 3. Crawl | robots.txt mới (mở nội dung, chặn wp-admin, wp-json, xmlrpc, trang tìm kiếm, feed, file `.backup-`). sitemap.xml 35 URL, lastmod 13/12/2026. Khối liên kết chân trang 5 cột trên 33 trang. |
| 4. Tốc độ | `loading="lazy" decoding="async"` cho ảnh dưới màn hình đầu (giữ ảnh đại diện/hero tải ngay), lazy cho iframe; `defer` cho thư viện icon Lucide (trang chủ, /nghe-nhac/). |

## Cố ý KHÔNG đổi
- Tailwind CDN, telegram-web-app.js, TradingView tv.js, js-sha3: code trong trang gọi chúng ngay khi tải, thêm defer sẽ làm vỡ giao diện/biểu đồ. Muốn nhanh hơn nữa cần build Tailwind thành file CSS tĩnh (việc riêng).
- `/tien-ich/` và `/aim-trainer/` trả lỗi 404: đó là tab bên trong /quan-net/, không phải trang riêng, nên không đưa vào sitemap.
- Cảnh báo rủi ro Exness giữ nguyên.
