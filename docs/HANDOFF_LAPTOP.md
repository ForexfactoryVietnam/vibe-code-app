# Bàn giao cho phiên Claude trên laptop

Phiên cloud không điều khiển được laptop, nên các bước cần trình duyệt của chủ (wp-admin, Namecheap) làm ở phiên chạy trên laptop.

## Bối cảnh

- Kho `ForexfactoryVietnam/vibe-code-app`, nhánh `claude/zen-tesla-6degn0`: app FrogVu (Expo / React Native) cho iOS + Android. Đọc `README.md`.
- Plugin web: `server/wordpress/frogvu-app-api.php` (REST `/wp-json/frogvu/v1/`), cầu nối diễn đàn bbPress, đăng nhập app, đồng bộ dữ liệu, lịch kinh tế. Đọc `server/wordpress/README.md`.
- Ghi chú vận hành chung của FrogVu: kho `ForexfactoryVietnam/frogvu-workspace`, file `CLAUDE.md` (quy tắc: không lưu mật khẩu/token vào mã, không phát tín hiệu giao dịch, hỏi trước khi đổi DNS/OAuth/đăng mạng xã hội).
- Plugin này CHƯA từng chạy trên WordPress thật (mới kiểm tra cú pháp + thử với máy chủ giả).

## Việc cần làm (theo thứ tự, dừng lại báo chủ nếu bước nào lỗi)

1. **Đóng gói plugin:**
   ```bash
   mkdir -p /tmp/pkg/frogvu-app-api && cp server/wordpress/frogvu-app-api.php /tmp/pkg/frogvu-app-api/
   (cd /tmp/pkg && zip -r ~/Desktop/frogvu-app-api.zip frogvu-app-api)
   ```
2. **Sao lưu:** wp-admin (Namecheap → cPanel → WordPress Manager → Login) → JetBackup → tạo bản sao lưu (file + database). Chờ xong.
3. **Cài:** wp-admin → Plugin → Thêm mới → Tải plugin lên → `frogvu-app-api.zip` → Cài đặt → Kích hoạt. Nếu báo lỗi nghiêm trọng: KHÔNG thử lại, chép nguyên thông báo lỗi để sửa mã.
4. **Kiểm tra API** (mở trên trình duyệt, ghi lại kết quả):
   - `https://frogvu.com/wp-json/frogvu/v1/forums` → mảng JSON các chuyên mục.
   - `https://frogvu.com/wp-json/frogvu/v1/topics` → `{"items":[...],"page":1,"pages":N}`.
   - `https://frogvu.com/wp-json/frogvu/v1/calendar` → mảng sự kiện lịch.
   - `https://frogvu.com/wp-json/frogvu/v1/me` → phải trả lỗi 401 "Bạn cần đăng nhập." (đúng như thiết kế).
5. **LiteSpeed Cache** → Cài đặt → Loại trừ (Excludes) → "Do Not Cache URIs": thêm `/wp-json/frogvu/v1/`. Lưu.
6. **Thử luồng đăng nhập trên trình duyệt** (khi đang đăng nhập wp-admin):
   `https://frogvu.com/?frogvu_app_login=1&challenge=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA&state=testtesttesttest`
   → phải hiện trang "Đăng nhập ứng dụng FrogVu" với nút Cho phép / Huỷ. Bấm **Huỷ** (trình duyệt sẽ báo không mở được `frogvu://`, như vậy là đúng).
7. **Chạy app thử trên điện thoại:** trong thư mục kho: `npm install` rồi `npx expo start`, quét QR bằng Expo Go. Lưu ý: luồng đăng nhập `frogvu://` cần bản dựng phát triển (`npx expo run:android` / `run:ios`) hoặc bản EAS; trên Expo Go có thể không quay về app được.
8. Nếu sửa mã: commit lên nhánh `claude/zen-tesla-6degn0` và push.

## Gỡ nếu có sự cố

wp-admin → Plugin → FrogVu App API → Tắt → Xoá. Hoặc cPanel → File Manager → xoá `wp-content/plugins/frogvu-app-api/`. Khôi phục bằng JetBackup nếu cần.
