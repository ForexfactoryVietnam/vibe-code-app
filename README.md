# FrogVu App (iOS + Android)

Ứng dụng di động cho cộng đồng trader vàng **FrogVu** (frogvu.com), viết bằng **Expo / React Native**: một mã nguồn chạy cả iOS và Android.

**Mở app là vào game:** sảnh **Đấu Trường Đầm Lầy** dựng 3D (three.js + React Three Fiber trên expo-gl) với chú ếch FrogVu, Cá Sấu Thị Trường, lá sen, xu vàng, hiệu ứng nổ xu / nước bắn / mưa chớp khi ra tin. **Học viện 100 cấp** (10 chương × 10 cấp, trùm cuối mỗi chương, bài tập tính toán tự sinh, sao/XP, đồng bộ với trang frogvu.com/hoc-vien). Mọi mục học giao dịch (Học viện, Bài học, Diễn đàn, Lịch tin, Thị trường, Tính lot, Nhật ký, Mời bạn) nằm trong **thanh menu nhỏ "Học giao dịch"** ở đáy sảnh.

> Kiên nhẫn chờ. Nhảy đúng lúc.

## Tính năng

| Màn hình | Nội dung | Dữ liệu |
|---|---|---|
| **Đấu trường** | Game chiến thuật "Đấu Trường Đầm Lầy": giao dịch vàng bằng xu ảo trên biểu đồ giả lập 40 nến, tin đỏ bất ngờ, kỹ năng Lá sen (SL về hoà vốn) và Nhảy (chốt nửa), chấm điểm lợi nhuận + kỷ luật, 6 hạng ếch, thử thách ngày, bảng xếp hạng | Máy + đồng bộ, bảng xếp hạng qua frogvu.com |
| Mời bạn bè | Mã mời riêng, chia sẻ link; bạn mới +50 điểm, người mời +100 | frogvu.com (plugin 1.2) |
| Trang chủ | Giá XAU/USD tự làm mới 30 giây, đồng hồ phiên theo giờ VN, bài mới từ frogvu.com, lối tắt Telegram/YouTube/TikTok/Thư viện MT4/Bot | frogvu.com + gold-api |
| **Diễn đàn** | Diễn đàn bbPress của frogvu.com dạng native: lọc theo chuyên mục, đọc chủ đề, **trả lời kiểu chat** (tự làm mới 15 giây), đăng chủ đề mới. Bài đăng từ app hiện ngay trên web và ngược lại | frogvu.com (plugin `frogvu-app-api`) |
| Tài khoản | Đăng nhập bằng tài khoản frogvu.com (mật khẩu, Google, X) qua trình duyệt; đồng bộ tiến độ học + nhật ký; đăng xuất; link xoá dữ liệu | frogvu.com |
| Học | Học kiểu game với chú ếch FrogVu: 10 bài, quiz, XP, cấp ếch, chuỗi ngày, nhắc học 20:00 | Máy + đồng bộ tài khoản |
| Lịch tin | Lịch kinh tế tuần theo giờ VN, lọc USD / tác động cao, nhắc 15 phút trước giờ ra tin | frogvu.com (đệm), dự phòng nguồn gốc |
| Công cụ | Tính lot theo % rủi ro, R:R; mở Nhật ký giao dịch (thống kê theo mã) | Máy + đồng bộ tài khoản |

Toàn bộ màn hình là native (không còn WebView) nên app ít rủi ro bị Apple từ chối theo mục 4.2 (app chỉ bọc website) và Google Play theo chính sách "Chức năng tối thiểu", điểm yếu của bản Android WebView hiện tại (`frogvu-android`).

## Nộp App Store / Google Play

Xem [`store/STORE.md`](store/STORE.md): việc chủ cần làm, lệnh `eas build`/`eas submit`, mô tả cửa hàng, khai báo quyền riêng tư, ghi chú cho người duyệt. Ảnh cửa hàng ở `store/ios/` và `store/android/`.

Đáp ứng quy định app có nội dung người dùng: nội quy phải đồng ý trước khi đăng, nút **…** trên mỗi bài để Báo cáo / Chặn, xoá tài khoản ngay trong app, trang Giới thiệu có liên hệ hỗ trợ.

## Ý tưởng lấy từ GitHub

| Kho | Ý tưởng dùng trong app |
|---|---|
| `maxbeizer/lot-size-calculator`, `behzadfouladi/forex-position-size-calculator` | Tính lot từ vốn, % rủi ro, stop loss → tab Công cụ |
| `HazelLemorenas/market-session`, `rashidjatoi/forex-sessions-gnome` | Đồng hồ phiên giao dịch → thẻ Phiên trên Trang chủ (viết lại theo giờ VN) |
| `uzair223/forex-app`, `gitfath/economic-calendar-app` | Lịch kinh tế + cảnh báo tin USD ảnh hưởng vàng → tab Lịch tin + nhắc giờ ra tin |
| `Bilovodskyi/ai-trading-journal`, `drozd1krystian/trading-journal` | Nhật ký lệnh + thống kê → tab Nhật ký |
| `DanielAlongE/wordpress-app-react-expo`, `mkhaledche/rnwp-template-lite` | Đọc bài WordPress qua REST API bằng Expo → "Bài mới trên FrogVu" |
| `abol4dp/PricyApp`, `ashikrahmanr24/Flutter_GoldPrice_App` | Thẻ giá vàng thời gian thực |
| `PuneetShivaay/Convert-Website-Into-React-Mobile-Mobile-App` | WebView cho diễn đàn, giữ cookie đăng nhập |

Bộ khung tham khảo thêm: `dkhamsing/open-source-ios-apps` (danh sách app mã nguồn mở), `infinitered/ignite`, `obytes/react-native-template-obytes`, `roninoss/create-expo-stack`. Kho này đã dựng sẵn bằng Expo + expo-router nên không cần đổi khung; nếu cần đăng nhập/đồng bộ dữ liệu về sau có thể thêm Supabase như `create-expo-stack` gợi ý.

Mã trong kho này viết mới, chỉ lấy ý tưởng, không chép mã từ các kho trên.

## Nguồn dữ liệu

- Diễn đàn, tài khoản, đồng bộ, lịch: `https://frogvu.com/wp-json/frogvu/v1/` — plugin trong [`server/wordpress/`](server/wordpress/README.md), **cần cài lên frogvu.com** thì diễn đàn trong app mới chạy.
- Bài viết: `https://frogvu.com/wp-json/wp/v2/posts`
- Giá vàng: `https://api.gold-api.com/price/XAU`
- Lịch kinh tế gốc (dự phòng): `https://nfs.faireconomy.media/ff_calendar_thisweek.json`

Nếu một nguồn lỗi, app báo rõ và cho thử lại; Lịch tin có nút mở bản trên frogvu.com.

## Chạy thử

```bash
npm install
npx expo start        # quét QR bằng app Expo Go trên iPhone hoặc Android
npm run web           # xem nhanh trên trình duyệt
npm test              # kiểm thử phần tính toán (lot, R:R, phiên, múi giờ)
npm run typecheck
```

## Dựng bản cài

- **Android:** GitHub Actions (`.github/workflows/build.yml`) tự kiểm thử và dựng APK mỗi lần đẩy mã; tải ở Actions → lần chạy → Artifacts `frogvu-android-apk`. APK này ký bằng khoá debug, chỉ để cài thử.
- **iOS:** cần tài khoản Apple Developer (99 USD/năm). Không cần máy Mac nếu dùng EAS Build:
  ```bash
  npm i -g eas-cli
  eas login
  eas build --platform ios      # dựng trên máy chủ Expo, ký tự động
  eas submit --platform ios     # đẩy lên TestFlight / App Store
  ```
- **Lên cửa hàng:** `eas build --platform android` tạo file `.aab` cho Google Play. Package/bundle id: `com.frogvu.app` (trùng app Android hiện tại để thay thế được về sau).

## Cấu trúc

```
app/                 màn hình (expo-router, dạng stack; index.tsx = sảnh game 3D)
src/three/Pond.tsx   cảnh 3D: ếch, cá sấu, nước, lá sen, xu, hiệu ứng (dự phòng 2D nếu máy không có WebGL)
src/game/            bộ máy game, biểu đồ nến, lưu tiến độ
src/academy/         Học viện: nội dung 10 chương, bộ sinh đề 100 cấp (engine.ts, có test), widget web (web.ts)
web/hoc-vien.html    bản web độc lập của Học viện (sinh bởi `npm run build:academy`)
  (tabs)/index.tsx   Trang chủ
  (tabs)/forum.tsx   Diễn đàn: danh sách chủ đề
  (tabs)/learn.tsx   Học (quiz, XP, chuỗi ngày)
  (tabs)/calendar.tsx Lịch tin
  (tabs)/tools.tsx   Công cụ
  topic/[id].tsx     Chủ đề + trả lời kiểu chat
  new-topic.tsx      Đăng chủ đề
  account.tsx        Đăng nhập, đồng bộ
  journal.tsx        Nhật ký giao dịch
server/wordpress/    plugin REST API cho frogvu.com
src/content/lessons.ts  nội dung 10 bài học + quiz (thêm bài mới ở đây)
src/lib/             calc, sessions, learn, sync (gộp dữ liệu), frogvu (API web), cloud (đồng bộ), notify, journal (+ test)
src/components/      thành phần giao diện, chú ếch, avatar
src/theme.ts         màu thương hiệu, chế độ sáng/tối
```

## Việc tiếp theo gợi ý

- Nhật ký: đính kèm ảnh chụp chart (expo-image-picker).
- Thêm bài học: chỉ cần thêm phần tử vào `src/content/lessons.ts` (test tự kiểm tra cấu trúc).

- Thông báo đẩy từ máy chủ (Expo Push) khi có bài mới hoặc tin CPI/NFP, kèm tuỳ chọn trong app.
- Widget màn hình chính (iOS WidgetKit / Android Glance) hiện giá vàng và phiên đang mở.
- Thông báo khi có người trả lời chủ đề của mình (Expo Push + hook `bbp_new_reply` trong plugin).
- Đính kèm ảnh vào bài diễn đàn.
- Icon và ảnh splash con ếch theo `BRAND.md` (hiện dùng ảnh mặc định của Expo).

Không làm: hiển thị tín hiệu mua/bán từ bot. Quy tắc của FrogVu là không phát tín hiệu giao dịch, và hồ sơ cửa hàng đã cam kết điều đó; app tài chính phát tín hiệu cũng bị Apple/Google xét duyệt khắt khe hơn. Có thể thay bằng trạng thái bot và kết quả backtest đã công bố.

## Lưu ý rủi ro

Giao dịch vàng và ngoại hối có đòn bẩy, có thể mất toàn bộ vốn. App mang tính giáo dục, không phát tín hiệu, không đặt lệnh, không hỏi mật khẩu MT4 hay tài khoản sàn.
