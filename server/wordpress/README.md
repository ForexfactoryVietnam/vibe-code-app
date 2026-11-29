# Plugin `frogvu-app-api.php` cho frogvu.com (bản 1.3)

Cầu nối giữa app FrogVu và website. Không tạo bảng mới, chỉ dùng dữ liệu bbPress và user meta có sẵn.

## Cài đặt

1. cPanel → File Manager → `public_html/wp-content/mu-plugins/` (nơi đã có `frogvu-tweaks.php`).
2. Tải **file** `frogvu-app-api.php` lên thư mục đó (không tải .zip, không để trong thư mục con: mu-plugins không đọc thư mục con và không tự giải nén). mu-plugin tự chạy, không cần bật.
3. Kiểm tra: mở `https://frogvu.com/wp-json/frogvu/v1/forums` → phải ra danh sách chuyên mục dạng JSON.
4. LiteSpeed Cache: loại trừ đường dẫn `/wp-json/frogvu/v1/` khỏi cache (trừ `/calendar` có thể cache).
5. Nếu bật tường lửa / bảo mật REST API (Loginizer, Wordfence…): cho phép namespace `frogvu/v1`.

Gỡ: xoá file. Token app và dữ liệu đồng bộ nằm trong user meta `_frogvu_app_tokens`, `_frogvu_app_sync`.

## API

| Phương thức | Đường dẫn | Cần đăng nhập | Việc |
|---|---|---|---|
| GET | `/forums` | | Danh sách chuyên mục công khai |
| GET | `/topics?forum=&page=` | | Chủ đề, mới hoạt động trước |
| GET | `/topics/{id}` | | Nội dung chủ đề |
| GET | `/topics/{id}/replies?page=` hoặc `?after={replyId}` | | Trả lời (làm mới kiểu chat) |
| POST | `/topics` `{forum,title,content}` | ✓ | Đăng chủ đề |
| POST | `/topics/{id}/replies` `{content}` | ✓ | Trả lời |
| GET | `/me` | ✓ | Thông tin tài khoản |
| DELETE | `/me` `{confirm:"XOA"}` | ✓ | Xoá tài khoản (bài diễn đàn chuyển thành "Thành viên đã xoá"); không xoá được tài khoản quản trị |
| POST | `/referral/claim` `{code}` | ✓ | Nhập mã mời (tài khoản ≤ 7 ngày, 1 lần): người được mời +50, người mời +100 (tối đa 50 lượt). Link `frogvu.com/?ref=MA` lưu cookie 30 ngày, tự áp dụng khi đăng ký trên web |
| POST | `/game/score` `{rank_points}` | ✓ | Điểm hạng Đấu Trường (tối đa +300/lần, 20 giây/lần) |
| GET | `/leaderboard` | | Top 20 điểm hạng (tên hiển thị, avatar) |
| POST | `/report` `{id,reason}` | ✓ | Báo cáo chủ đề/trả lời: email cho admin, 3 người báo cáo thì tự ẩn chờ duyệt |
| GET/PUT/DELETE | `/me/sync` | ✓ | Đồng bộ tiến độ học + nhật ký (riêng tư) |
| GET | `/calendar` | | Lịch kinh tế tuần, đệm 30 phút |
| POST | `/auth/token` `{code,verifier}` | | Đổi mã đăng nhập lấy token |
| DELETE | `/auth/token` | ✓ | Đăng xuất (thu hồi token) |

## Bảo mật

- Đăng nhập: app mở `https://frogvu.com/?frogvu_app_login=1&challenge=…&state=…` trong trình duyệt hệ thống. Người dùng đăng nhập như trên web (mật khẩu, Google, X qua Loginizer), bấm **Cho phép**, web chuyển về `frogvu://auth?code=…`. App đổi `code` + `verifier` (PKCE) lấy token. App không bao giờ thấy mật khẩu.
- Token 48 ký tự, chỉ lưu bản băm SHA-256 trên web; tối đa 10 thiết bị/tài khoản; chỉ có hiệu lực với `/wp-json/frogvu/v1/`. Trên điện thoại lưu trong Keychain/Keystore.
- Đăng bài đi qua kiểm tra của bbPress: chống gửi dồn (flood), từ khoá cấm, từ khoá cần duyệt (bài vào hàng chờ). Quyền theo vai trò bbPress (`publish_topics`, `publish_replies`); chuyên mục/chủ đề đóng thì không đăng được.
- Chỉ đọc được diễn đàn công khai.
- Đăng nhập từ app iOS (`platform=ios`): trang wp-login ẩn nút Google/X để đáp ứng App Store 4.8.

## Chưa kiểm thử trên WordPress thật

Môi trường dựng app không tải được WordPress/bbPress, nên plugin mới được kiểm tra cú pháp (`php -l`) và đối chiếu PKCE với app. Nên thử trên bản staging hoặc kiểm tra kỹ ngay sau khi cài: đọc diễn đàn, đăng nhập app, đăng 1 chủ đề thử rồi xoá.

## Điểm thưởng

- Lưu ở user meta `_frogvu_points`; `/me` trả `points`, `ref_code`, `ref_count`, `can_claim`, `rank_points`.
- Nếu GamiPress có loại điểm slug `exp` (kế hoạch Học viện FrogVu), điểm mời bạn được cộng luôn vào GamiPress. Đổi slug bằng filter `frogvu_app_gamipress_points_type`.
- Điểm là điểm ảo của cộng đồng, không quy đổi tiền (quan trọng với Apple/Google).

## Học viện FrogVu 100 cấp (bản 1.3)

- Shortcode **`[frogvu_hoc_vien]`**: chèn Học viện (bản đồ 100 lá sen, 10 chương, bài tập tính giờ, sao, XP, bảng xếp hạng) vào trang bất kỳ. Trang nháp **/hoc-vien/ (ID 310)** đã có sẵn shortcode — chỉ cần duyệt và Đăng.
- Khách chưa đăng nhập: tiến độ lưu trên trình duyệt + nút "Đăng nhập để lưu & xếp hạng". Đã đăng nhập: tiến độ lưu ở user meta `_frogvu_academy`, dùng chung với app FrogVu.
- REST: `GET/PUT /me/academy` (gộp lấy kết quả tốt hơn, chặn nhảy > 15 cấp mỗi lần gửi), `GET /academy/leaderboard` (top 20 theo cấp rồi số sao).
- Mã JS của widget được sinh từ `src/academy/web.ts` bằng `npm run build:academy` và nhúng vào file PHP giữa hai dấu `FROGVU_ACADEMY_BUNDLE_START/END` — **không sửa tay đoạn đó**.
