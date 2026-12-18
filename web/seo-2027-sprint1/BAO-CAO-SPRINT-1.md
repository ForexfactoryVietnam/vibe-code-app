# Sprint 1 SEO 2027 frogvu.com: báo cáo và checklist (18/12/2026)

## 1. Hiện trạng đã kiểm tra trên site live

| Hạng mục | Kết quả |
|---|---|
| robots.txt | Bản 13/12, đã mở cho bot AI. Thiếu các luật cho bbPress (tìm kiếm, hồ sơ, trang sửa bài) và các file .zip/.bak/.php.txt. |
| llms.txt | Có, nhưng thiếu toàn bộ mảng Trading (blog WordPress, diễn đàn, bot, MT4), Chùa Ếch, VietNet, /tools/, /app/. |
| sitemap.xml | Khoảng 140 URL (trang tĩnh, khoảng 90 bài WordPress, /zenfrogtemple/). Không có sitemap riêng cho chủ đề diễn đàn. |
| /forums/, /tin-tuc/, /dang-nhap/, bài blog | Trả về 200. MU-plugin chuyển hướng 10/12 không còn chuyển các trang này nữa (WordPress đã được mở lại). |
| JSON-LD trên trang tĩnh | Có 2 @id khác nhau cho cùng một người: `/#person` (trang chủ) và `/#frogvu` (trang /thiet-ke-web/, /cong-cu-hash/, /tao-ma-qr/, /tram-bieu-do/). Tên Organization lúc là "FrogVu", lúc là "Frogvu". Nhiều trang có 2 khối Organization trùng nhau. |
| JSON-LD trên trang WordPress | BeyondSEO 1.3.13 xuất Organization và WebSite rút gọn. Còn một khối Organization thứ hai (tên khác "FrogVu FX", "Forex Factory Việt Nam", logo frogvu-app-512.png). Tác giả bài viết là `/author/pbcgz/#author` ("pbcgz"), không gắn với Phùng Văn Vũ. Chưa có Person, dịch vụ, ứng dụng hay schema cho diễn đàn. |
| File lộ ra công khai | `/index.php.txt` (lộ mã nguồn PHP trang chủ), `/index.php.bak`, `/index copy 1.php`, `/frogvu_index_v15.zip` (và v9, v10) đều tải được. |
| Bài thử | `/forums/topic/test-temple/` đang mở công khai (nội dung mỏng). |

## 2. Nội dung gói zip `frogvu-sprint1-public_html.zip`

Giải nén thẳng vào `public_html`:

- `llms.txt`: phần thực thể Phùng Văn Vũ / FrogVu, 4 trụ cột (Trading XAU/USD & Crypto, Thiết kế Web AI, Game & cộng đồng, Bảo mật Crypto & PQC) và mục Optional. 62 liên kết đã kiểm tra, tất cả trả về 200.
- `robots.txt`: giữ cách mở cho Googlebot, Bingbot, CoccocBot, OAI-SearchBot, GPTBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot... Thêm luật chặn tìm kiếm, hồ sơ thành viên và trang sửa bài của bbPress, `?replytocom=`, wp-signup/activate, các file `.bak`, `.zip`, `.php.txt`.
- `wp-content/mu-plugins/frogvu-entity-graph.php`: chỉ chạy trên các trang do WordPress tạo ra (blog, diễn đàn, /app/, /bot-giao-dich/...). Trang tĩnh không bị ảnh hưởng.
  - Trên mọi trang WordPress: Person `/#person`, Organization `/#organization` (founder là Person), ProfessionalService `/thiet-ke-web/#dich-vu` (thuộc loại LocalBusiness), WebSite `/#website` với `hasPart` trỏ tới các ứng dụng.
  - Trên /app/ và /bot-giao-dich/: thêm SoftwareApplication đầy đủ.
  - Trên từng chủ đề diễn đàn: DiscussionForumPosting (tiêu đề, nội dung, tác giả, ngày đăng, số trả lời).
  - Dùng cùng @id với khối trên trang tĩnh nên Google gộp thành một thực thể và không sinh thực thể trùng. Không đặt cookie, không gọi nocache, không phân nhánh theo người đăng nhập, nên LiteSpeed vẫn cache bình thường. Thẻ script có `data-no-optimize` nên LiteSpeed không gộp hay hoãn JSON-LD.
  - Muốn gỡ: xóa file này rồi Purge All.

## 3. Các bước triển khai

1. cPanel → File Manager → `public_html`: đổi tên `robots.txt` thành `robots.backup-2026-12-18.txt` và `llms.txt` thành `llms.backup-2026-12-18.txt`.
2. Upload `frogvu-sprint1-public_html.zip` vào `public_html` → Extract. Kiểm tra file nằm ở `public_html/wp-content/mu-plugins/frogvu-entity-graph.php`.
3. Xóa file zip vừa upload. Đồng thời xóa `index.php.txt`, `index.php.bak`, `index copy 1.php`, `frogvu_index_v9.zip`, `frogvu_index_v10.zip`, `frogvu_index_v15.zip`.
4. WP Admin → LiteSpeed Cache → Toolbox → **Purge All**. Nếu dùng Cloudflare thì purge thêm ở đó.

## 4. Checklist LiteSpeed Cache (ngay sau khi triển khai)

- [ ] Mở `https://frogvu.com/robots.txt?v=1` và `https://frogvu.com/llms.txt?v=1`, thấy dòng "Sprint 1 SEO 2027" / "# FrogVu — Phùng Văn Vũ".
- [ ] Mở một bài blog (ví dụ /xauusd-la-gi/) → Xem nguồn trang (Ctrl+U) → tìm `frogvu-entity-graph`. Phải có đúng 1 khối.
- [ ] Mở trang ở cửa sổ ẩn danh 2 lần. Header `x-litespeed-cache` lần 2 phải là `hit`, chứng tỏ plugin không làm mất cache.
- [ ] LiteSpeed → Page Optimization → JS: nếu bật "JS Delay/Defer", kiểm tra JSON-LD vẫn còn nguyên `type="application/ld+json"` (không bị đổi thành `litespeed/javascript`).
- [ ] LiteSpeed → Cache → Excludes: không cần thêm gì cho plugin này.
- [ ] Trang tĩnh (/, /chua-ech/, /thiet-ke-web/) vẫn hiển thị bình thường (gói này không đụng tới chúng).

## 5. Checklist Google Search Console

- [ ] **Cài đặt → robots.txt**: bấm "Yêu cầu thu thập lại" cho robots.txt mới, xác nhận trạng thái "Đã tìm nạp".
- [ ] **Kiểm tra URL** với `/xauusd-la-gi/`, `/forums/`, một chủ đề diễn đàn, `/app/`, `/bot-giao-dich/` → "Kiểm tra URL đang hoạt động" → Xem trang đã kiểm tra → mục dữ liệu có cấu trúc. Không có lỗi phân tích cú pháp JSON-LD.
- [ ] Chạy thêm https://search.google.com/test/rich-results và https://validator.schema.org cho một chủ đề diễn đàn: mục **Bài đăng trên diễn đàn thảo luận** phải hợp lệ.
- [ ] /app/ và /bot-giao-dich/ có thể bị báo "Ứng dụng phần mềm: thiếu aggregateRating/review". Đây là cảnh báo đúng vì site chưa có đánh giá thật. Không thêm đánh giá giả.
- [ ] **Sơ đồ trang web**: gửi lại `https://frogvu.com/sitemap.xml`, kiểm tra số URL đã khám phá (khoảng 140).
- [ ] **Trang → Không được lập chỉ mục**: theo dõi trong 7–14 ngày. Các URL `/forums/users/`, `/forums/search/`, `?replytocom=` chuyển sang "Bị chặn bởi robots.txt" là đúng ý.
- [ ] **Cải tiến → Bài đăng trên diễn đàn thảo luận**: báo cáo mới sẽ xuất hiện sau vài ngày khi Google thu thập lại.
- [ ] **Hiệu suất**: lưu mốc truy vấn thương hiệu "frogvu", "phùng văn vũ", "chùa ếch" của 28 ngày gần nhất để so sánh sau Sprint 1.
- [ ] Bing Webmaster: gửi lại sitemap và dùng IndexNow cho các URL trên (Bing cung cấp dữ liệu cho ChatGPT Search và Copilot).

## 6. Việc cần anh làm trong WP Admin (không đóng được vào zip)

1. **Users → pbcgz → Profile**: đặt First/Last name "Phùng Văn Vũ", "Display name publicly as" chọn "Phùng Văn Vũ", điền Biographical Info, Website `https://frogvu.com/gioi-thieu/`. Việc này đổi tác giả "pbcgz" trên khoảng 90 bài thành tên thật (quan trọng cho E-E-A-T).
2. **BeyondSEO → Knowledge Graph/Organization**: đặt tên "FrogVu", logo giống trang tĩnh (`photo_2026-08-01_13-28-01.jpg`). Tìm nguồn của khối Organization thứ hai ("FrogVu FX", logo frogvu-app-512.png) trong theme hoặc plugin khác rồi tắt nó, để chỉ còn một tên và một logo.
3. **BeyondSEO**: đặt noindex cho trang `/dang-nhap/`, `/dang-ky/` và trang tác giả. Không chặn các trang này trong robots.txt, vì Google cần thu thập được thì mới đọc được noindex.
4. Xóa hoặc chuyển sang nháp chủ đề `/forums/topic/test-temple/`.

## 7. Đề xuất cho Sprint 2

- Thống nhất @id Person trên trang tĩnh: đổi `/#frogvu` thành `/#person`, bỏ khối Organization trùng, thêm @id `/tram-bieu-do/#app`, `/cong-cu-hash/#app`, `/tao-ma-qr/#app` cho node WebApplication sẵn có (WebSite.hasPart trong plugin đã trỏ tới các @id này). Có thể chạy lại bằng script marker giống seo_frogvu.py.
- Thêm sitemap cho chủ đề diễn đàn (BeyondSEO hoặc WP core sitemap) vào robots.txt khi diễn đàn có nội dung thật.
