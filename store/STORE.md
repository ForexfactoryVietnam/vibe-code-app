# Hồ sơ nộp App Store & Google Play — FrogVu 1.0.0

> Cập nhật 29/11: app mở vào sảnh game 3D; các mục học nằm trong menu "Học giao dịch"; thêm Mời bạn bè; plugin web cần bản **1.2**.

Ảnh: `store/ios/` (1320×2868, iPhone 6.9") và `store/android/` (1080×2400 + feature graphic 1024×500). Icon 1024: `store/ios/app-icon-1024.png`.
Ảnh được dựng từ app với dữ liệu minh hoạ; khi đã có bản TestFlight/Internal testing, nên chụp lại trên máy thật bằng dữ liệu thật của diễn đàn.

---

## 0. Việc chủ phải làm trước (Claude không làm thay được)

| # | Việc | Ghi chú |
|---|---|---|
| 1 | **Cài plugin web bản 1.2** (`server/wordpress/frogvu-app-api.php`) | Bản 1.1 thêm Báo cáo, Xoá tài khoản (bắt buộc để được duyệt); 1.2 thêm mời bạn, điểm thưởng, bảng xếp hạng. File `.php` đặt thẳng trong `wp-content/mu-plugins/` (không zip, không thư mục con). Kiểm tra: `https://frogvu.com/wp-json/frogvu/v1/forums` ra JSON. |
| 2 | Tài khoản **Apple Developer** (99 USD/năm) | Nếu có pháp nhân (công ty/hộ kinh doanh) nên đăng ký dạng **Organization**: Apple 5.1.1(ix) yêu cầu app lĩnh vực tài chính do pháp nhân nộp; FrogVu là giáo dục/cộng đồng nhưng có nội dung forex nên có thể bị hỏi. |
| 3 | Tài khoản **Google Play Console** (25 USD một lần) | Tài khoản cá nhân mới: phải **chạy thử kín ≥12 người trong 14 ngày** trước khi phát hành công khai. |
| 4 | Tài khoản **Expo** (miễn phí) | `npm i -g eas-cli && eas login && eas init` (ghi `owner` + `projectId` vào app.json). |
| 5 | **Tài khoản demo** cho người duyệt | Tạo user thường (Subscriber) trên frogvu.com, ví dụ `appreview`, mật khẩu riêng; điền vào App Review / Play "App access". KHÔNG commit mật khẩu. |
| 6 | Quy trình **xử lý báo cáo trong 24 giờ** | Plugin gửi email về admin mỗi khi có báo cáo; bài bị 3 người báo cáo tự ẩn. Cam kết này là điều kiện duyệt app có nội dung người dùng. |
| 7 | Hộp thư hỗ trợ `lienhe@frogvu.com` hoạt động | Đã có (CLAUDE.md). |

## 1. Dựng & nộp

```bash
npm install
eas build --platform ios --profile production      # dựng trên máy chủ Expo, tự ký
eas submit --platform ios --latest                  # đẩy lên App Store Connect / TestFlight
eas build --platform android --profile production  # file .aab, Expo tự quản lý khoá ký
eas submit --platform android --latest              # đẩy lên track internal (nháp)
```
Thử trước trên máy: `eas build --profile preview --platform android` (APK cài thẳng), hoặc `--profile development` để thử luồng đăng nhập `frogvu://`.

**Khoá ký Android:** để Expo tạo và giữ (khuyên dùng), bật Play App Signing. Nếu tự tạo keystore thì cất ngoài git (`.gitignore` đã chặn `*.jks`, `*.keystore`… ).

---

## 2. App Store Connect

| Trường | Nội dung |
|---|---|
| Tên (≤30) | **FrogVu: Trader vàng Việt** |
| Phụ đề (≤30) | **Diễn đàn, học forex, lịch tin** |
| Bundle ID | `com.frogvu.app` |
| Danh mục | Chính: **Education** · Phụ: **News** (tránh "Finance" vì app không cung cấp dịch vụ tài chính) |
| Ngôn ngữ chính | Tiếng Việt |
| URL hỗ trợ | https://frogvu.com/lien-he/ (hoặc trang chủ nếu chưa có) |
| URL quyền riêng tư | https://frogvu.com/chinh-sach-quyen-rieng-tu/ |
| Giá | Miễn phí, không mua trong app |
| Bản quyền | © 2026 FrogVu |

**Từ khoá (≤100 ký tự, cách bằng dấu phẩy, không dấu cách):**
```
xauusd,vàng,forex,trader,diễn đàn,lịch kinh tế,tính lot,nfp,cpi,học forex,nhật ký giao dịch
```

**Văn bản quảng bá (≤170):**
> Cộng đồng trader vàng người Việt: diễn đàn hỏi đáp, học forex kiểu game cùng chú ếch, lịch tin USD theo giờ VN và công cụ tính lot theo % rủi ro.

**Mô tả:**
```
FrogVu là cộng đồng trader vàng (XAUUSD) và forex người Việt. Kiên nhẫn chờ. Nhảy đúng lúc.

DIỄN ĐÀN TRADER VÀNG
• Hỏi đáp người mới, thảo luận XAUUSD, nhật ký giao dịch.
• Trả lời kiểu chat, đăng chủ đề mới ngay trên điện thoại.
• Dùng chung tài khoản và bài viết với frogvu.com.

ĐẤU TRƯỜNG ĐẦM LẦY (GAME CHIẾN THUẬT 3D)
• Sảnh 3D với chú ếch FrogVu và Cá Sấu Thị Trường: chốt lời là nổ xu vàng, dính stop loss là bị cá sấu đớp, tin đỏ là mưa giông chớp giật.
• Giao dịch vàng bằng xu ảo trên biểu đồ giả lập: chọn % rủi ro, stop loss, tỷ lệ R:R.
• Tin đỏ bất ngờ làm giá giật, spread giãn — học cách đứng ngoài đúng lúc.
• Kỹ năng Lá sen (dời SL về hoà vốn) và Nhảy (chốt nửa lệnh) có thời gian hồi.
• Chấm điểm lợi nhuận và kỷ luật, leo 6 hạng từ Nòng nọc tới Ếch chúa.
• Thử thách ngày: cả cộng đồng chơi cùng một biểu đồ, có bảng xếp hạng.

MỜI BẠN BÈ
• Mã mời riêng: bạn bè đăng ký được 50 điểm, bạn được 100 điểm (điểm ảo của cộng đồng).

HỌC FOREX KIỂU GAME
• Mỗi ngày một bài ngắn 2 phút cùng chú ếch FrogVu: pip và lot vàng, spread, quy tắc 1% vốn, stop loss, R:R, tin NFP/CPI/FOMC, đòn bẩy, tâm lý FOMO.
• Quiz có giải thích, điểm XP, cấp độ, chuỗi ngày học, nhắc học 20:00.

LỊCH TIN THEO GIỜ VIỆT NAM
• Lịch kinh tế tuần, lọc tin USD và tin tác động cao.
• Bấm chuông để được nhắc 15 phút trước giờ ra tin.

CÔNG CỤ
• Tính khối lượng lot theo % rủi ro cho XAUUSD và các cặp tiền chính.
• Tính tỷ lệ R:R và tỷ lệ thắng cần để hoà vốn.
• Giá vàng giao ngay, đồng hồ phiên Sydney, Tokyo, London, New York theo giờ VN.
• Nhật ký giao dịch: thống kê tỷ lệ thắng theo mã, đồng bộ riêng tư với tài khoản.

AN TOÀN
FrogVu là cộng đồng thảo luận và giáo dục, không phải sàn giao dịch. App không đặt lệnh, không giữ tiền, không phát tín hiệu mua bán, không hỏi mật khẩu MT4 hay tài khoản sàn. Có nút báo cáo nội dung và chặn người dùng; ban quản trị xử lý báo cáo trong 24 giờ.

LƯU Ý RỦI RO
Giao dịch vàng và ngoại hối có đòn bẩy, có thể mất toàn bộ vốn. Nội dung trên FrogVu không phải lời khuyên đầu tư.
```

**Xếp hạng độ tuổi (bảng câu hỏi):** Nội dung do người dùng tạo: **Có**. Cờ bạc mô phỏng: **Không** (game luyện kỷ luật giao dịch bằng xu ảo, không cược, không giải thưởng). Trò chuyện/nhắn tin không kiểm soát: **Không** (diễn đàn công khai có kiểm duyệt). Cờ bạc: **Không**. Truy cập web không giới hạn: **Không**. Nội dung y tế, bạo lực, khiêu dâm: **Không**. Apple sẽ tự tính hạng (dự kiến 16+/18+ do nội dung người dùng + chủ đề tài chính).

**Quyền riêng tư (App Privacy):** Không theo dõi (no tracking). Dữ liệu thu thập, đều **gắn với danh tính**, mục đích **Chức năng app**:
- Thông tin liên hệ: Tên, Địa chỉ email (khi đăng nhập tài khoản frogvu.com).
- Nội dung người dùng: Bài đăng diễn đàn; Nội dung khác (nhật ký giao dịch, tiến độ học — chỉ khi đăng nhập, để đồng bộ).
- Định danh: User ID.
- KHÔNG thu thập: vị trí, danh bạ, ảnh, dữ liệu tài chính, dữ liệu sử dụng/quảng cáo, chẩn đoán.

**Ghi chú cho người duyệt (App Review Notes):**
```
FrogVu is a Vietnamese-language community and education app for gold (XAUUSD) traders.
It is NOT a brokerage: no trading, no payments, no signals, no in-app purchases.

Sign-in: tap the person icon (top right) → "Đăng nhập / Đăng ký". The app opens frogvu.com
in a system browser sheet (ASWebAuthenticationSession) with PKCE; on iOS only the site's own
username/password login is shown (no third-party sign-in), so guideline 4.8 does not apply.
Demo account: <điền tên đăng nhập> / <điền mật khẩu>

User-generated content (guideline 1.2):
- Users must accept the community rules (Nội quy) before posting.
- Every topic and reply has a "…" menu → "Báo cáo nội dung" (report) and "Chặn <tên>" (block).
- Blocked users' posts are hidden immediately; unblock in Account.
- Reports email the moderators, who act within 24 hours; content reported by 3 users is hidden automatically.

Account deletion (5.1.1(v)): Account → "Xoá tài khoản" deletes the account in-app.

Game ("Đấu trường" tab): a trading-discipline simulator using virtual coins on generated charts.
No real money, no real market data, no prizes. Points from the game and from inviting friends are
community points with no cash value and cannot be bought or exchanged.

Notifications are local reminders only (economic calendar events and a daily study reminder).
```

---

## 3. Google Play Console

| Trường | Nội dung |
|---|---|
| Tên ứng dụng (≤30) | **FrogVu: Trader vàng Việt** |
| Mô tả ngắn (≤80) | **Diễn đàn trader vàng, học forex kiểu game, lịch tin giờ VN, tính lot.** |
| Mô tả đầy đủ | Dùng lại mô tả App Store ở trên |
| Gói | `com.frogvu.app` |
| Danh mục | **Giáo dục** (Education). Thẻ: Giáo dục, Cộng đồng, Tin tức tài chính |
| Email liên hệ | lienhe@frogvu.com |
| Chính sách quyền riêng tư | https://frogvu.com/chinh-sach-quyen-rieng-tu/ |
| Đồ hoạ | `store/android/feature-graphic-1024x500.png`, 7 ảnh `store/android/0*.png`, icon 512 (xuất từ `assets/icon.png`) |

**Quyền truy cập ứng dụng (App access):** Một số chức năng cần đăng nhập → cung cấp tài khoản demo như mục 2 kèm hướng dẫn.

**Quảng cáo:** Không có quảng cáo.

**An toàn dữ liệu (Data safety):**
- Thu thập: Thông tin cá nhân → Tên, Email, User ID (Bắt buộc khi đăng nhập; Chức năng app, Quản lý tài khoản). Hoạt động trong app → Nội dung do người dùng tạo khác (bài diễn đàn, nhật ký, tiến độ học; Chức năng app).
- Không chia sẻ với bên thứ ba. Mã hoá khi truyền: **Có** (HTTPS). Người dùng yêu cầu xoá: **Có**.
- URL xoá tài khoản (bắt buộc): `https://frogvu.com/chinh-sach-quyen-rieng-tu/#xoa-du-lieu` — và có nút Xoá tài khoản trong app.

**Tính năng tài chính (Financial features declaration):** Chọn **"Ứng dụng của tôi không cung cấp tính năng tài chính nào"** (chỉ nội dung giáo dục và cộng đồng, không giao dịch, không cho vay, không ví).

**Xếp hạng nội dung (IARC):** Danh mục: Mạng xã hội/Cộng đồng hoặc Tham khảo/Giáo dục. Người dùng tương tác: **Có** (diễn đàn), chia sẻ vị trí: Không, mua hàng số: Không. Cờ bạc: Không.

**Đối tượng mục tiêu:** 18+ (không nhắm trẻ em).

**Thông báo:** Android 13+ hỏi quyền thông báo khi người dùng bấm chuông nhắc tin lần đầu.

---

## 4. Rủi ro bị từ chối đã xử lý trong mã

| Quy định | Cách xử lý |
|---|---|
| Apple 4.2 / Play "Chức năng tối thiểu" | Toàn bộ màn hình native, không còn WebView bọc web |
| Apple 1.2 / Play UGC | Nội quy phải đồng ý trước khi đăng; Báo cáo; Chặn; tự ẩn khi 3 báo cáo; email cho quản trị |
| Apple 5.1.1(v) | Xoá tài khoản ngay trong app (API `DELETE /me`) |
| Apple 4.8 | Trên iOS chỉ hiện đăng nhập bằng tài khoản FrogVu; plugin ẩn nút Google/X khi đăng nhập từ app iOS |
| Apple 3.2.2 / Play "Real-money gambling" | Game dùng xu ảo, không mua được, không đổi thưởng; điểm mời bạn không quy đổi tiền |
| Apple 3.1.1 / Play Payments | Bỏ link cửa hàng bot / gói VIP trong app (không dẫn người dùng đi mua hàng số bên ngoài) |
| Apple privacy manifest | `app.json` → `ios.privacyManifests` khai báo API dùng (UserDefaults…) và dữ liệu thu thập |
| Quyền Android | Chỉ INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, VIBRATE; chặn camera/micro/bộ nhớ |
| Mã hoá xuất khẩu | `ITSAppUsesNonExemptEncryption: false` (chỉ HTTPS) |

**Còn rủi ro:**
- Plugin web chưa từng chạy trên WordPress thật: phải cài bản 1.1 và thử hết các luồng (đọc, đăng nhập, đăng bài, báo cáo, xoá tài khoản thử) trước khi nộp. Người duyệt sẽ thử thật.
- CSS ẩn nút Google/X trên trang đăng nhập dùng bộ chọn chung (`[class*="social"]`); cần mở thử `https://frogvu.com/?frogvu_app_login=1&challenge=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA&state=testtesttesttest&platform=ios` khi đã ĐĂNG XUẤT để xác nhận không còn nút Google/X.
- Nguồn lịch kinh tế (Fair Economy / Forex Factory) là nguồn công khai nhưng điều khoản sử dụng lại chưa rõ; nếu bị hỏi có thể chuyển sang lịch tự nhập trên frogvu.com.
