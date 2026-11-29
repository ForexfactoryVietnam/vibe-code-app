# Plugin `frogvu-app-api.php` cho frogvu.com (bản 1.1)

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
