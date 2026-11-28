# FrogVu App (iOS + Android)

Ứng dụng di động cho cộng đồng trader vàng **FrogVu** (frogvu.com), viết bằng **Expo / React Native**: một mã nguồn chạy cả iOS và Android.

> Kiên nhẫn chờ. Nhảy đúng lúc.

## Tính năng

| Tab | Nội dung | Gốc (native) hay web |
|---|---|---|
| Trang chủ | Giá XAU/USD tự làm mới 30 giây, đồng hồ phiên Sydney/Tokyo/London/New York theo giờ VN (tự tính giờ mùa hè), giờ giao phiên London–NY, bài mới từ frogvu.com (WordPress REST API), lối tắt Telegram/YouTube/TikTok/Thư viện MT4/Bot | Native |
| Công cụ | Tính lot theo % rủi ro (XAUUSD, EURUSD, GBPUSD, AUDUSD; làm tròn xuống để không vượt rủi ro), tính R:R và tỷ lệ thắng hoà vốn | Native |
| Lịch tin | Lịch kinh tế tuần theo giờ VN, lọc USD / tác động cao, **bấm chuông để nhắc 15 phút trước giờ ra tin** (thông báo cục bộ, không cần máy chủ) | Native |
| Nhật ký | Ghi lệnh, thống kê tỷ lệ thắng, lãi/lỗ ròng, % lệnh đúng kế hoạch. Chỉ lưu trên máy | Native |
| Diễn đàn | Diễn đàn frogvu.com trong WebView, giữ đăng nhập; link ngoài mở bằng app tương ứng | Web |

Phần lớn tính năng là native nên app ít rủi ro bị Apple từ chối theo mục 4.2 (app chỉ bọc website) và Google Play theo chính sách "Chức năng tối thiểu", điểm yếu của bản Android WebView hiện tại (`frogvu-android`).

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

Mã trong kho này viết mới, chỉ lấy ý tưởng, không chép mã từ các kho trên.

## Nguồn dữ liệu (công khai, không cần khoá API)

- Giá vàng: `https://api.gold-api.com/price/XAU`
- Bài viết: `https://frogvu.com/wp-json/wp/v2/posts`
- Lịch kinh tế: `https://nfs.faireconomy.media/ff_calendar_thisweek.json`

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
app/                 màn hình (expo-router)
  (tabs)/index.tsx   Trang chủ
  (tabs)/tools.tsx   Công cụ
  (tabs)/calendar.tsx Lịch tin
  (tabs)/journal.tsx Nhật ký
  (tabs)/forum.tsx   Diễn đàn
src/lib/             logic thuần: calc, sessions, api, notify, journal (+ test)
src/components/      thành phần giao diện, SiteView (WebView / iframe trên web)
src/theme.ts         màu thương hiệu, chế độ sáng/tối
```

## Việc tiếp theo gợi ý

- Thông báo đẩy từ máy chủ (Expo Push) khi có bài mới hoặc tin CPI/NFP, kèm tuỳ chọn trong app.
- Widget màn hình chính (iOS WidgetKit / Android Glance) hiện giá vàng và phiên đang mở.
- Đăng nhập diễn đàn bằng tài khoản frogvu.com để đồng bộ nhật ký lên máy chủ (cần API riêng).
- Icon và ảnh splash con ếch theo `BRAND.md` (hiện dùng ảnh mặc định của Expo).

## Lưu ý rủi ro

Giao dịch vàng và ngoại hối có đòn bẩy, có thể mất toàn bộ vốn. App mang tính giáo dục, không phát tín hiệu, không đặt lệnh, không hỏi mật khẩu MT4 hay tài khoản sàn.
