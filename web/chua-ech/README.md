# Chùa Ếch Đào Coin ($FROG)

Game gõ mõ tích công đức của FrogVu, chơi miễn phí trên web và trong Telegram.

- Trang thật: https://frogvu.com/chua-ech/
- Telegram Mini App: [@ChuaEchFrogBot](https://t.me/ChuaEchFrogBot)

> $FROG trong game chỉ là điểm để vui. Nó không phải tiền điện tử, không quy đổi ra tiền hay token nào và không có airdrop. Các nhiệm vụ đối tác (Exness, Binance) là link giới thiệu; giao dịch có rủi ro cao, đây không phải lời khuyên đầu tư.

## Tính năng

- Gõ mõ (chạm hoặc phím Space), combo, âm mõ tự tổng hợp bằng Web Audio, nhạc thiền tự sinh (`fv-nhac-thien.js`).
- Đào điểm tự động, gieo quẻ, nhiệm vụ hằng ngày, danh hiệu.
- Ghi danh bằng tên + mật khẩu, hoặc tự đăng nhập trong Telegram (xác thực `initData` bằng HMAC).
- Bảng Vàng thật theo Hôm nay / Tuần / Mọi lúc, tự làm mới 10 giây.
- Mời bạn (`?ref=<id>` hoặc `startapp=<id>`), Lộc Khóa 7 ngày, Hồ Sen stake (chỉ là điểm).
- Nhiệm vụ theo dõi kênh FrogVu và nhiệm vụ đối tác.
- Chăm chùa (`fv-cham-chua.js`): thắp hương theo chuỗi ngày, tưới cây bồ đề, thả đèn hoa đăng có thả tim, sự kiện Tâm Ma.
- Hòm Công Đức: mã VietQR ủng hộ thật; ủng hộ không cộng điểm hay thứ hạng.
- Hiệu ứng (`fv-hieu-ung.js`): dải số liệu trực tiếp, Sư Thầy Ếch tiến hóa 4 cấp, ngày/đêm theo giờ Việt Nam, mưa lộc, gõ nhịp Perfect x3–x5.
- Mini-game (`fv-mini-game.js`): Lắc Ống Xăm (cảm biến chuyển động, vuốt khi không có), Thả Cá Vũ Môn, Vòng Quay Bát Quái (100 tiếng mõ = 1 lượt). Lượt miễn phí mỗi ngày, +1 lượt cho mỗi bạn đã mời.
- Voucher 1 giờ chơi net FrogGaming: máy chủ cấp mã (giới hạn `VOUCHER_DAY`/ngày, 1 mã/người/7 ngày), quán kiểm tra tại `kiem-tra-voucher.html`. Tắt bằng `VOUCHER_ON = false` trong `api.php`; danh sách mã ở `~/fv-data/chua-ech/vouchers.json`.
- Am Tu bạn bè (`fv-am-tu.js`): Thắp Hương Hộ (cả hai +500/ngày) và Bắt Cóc Con Cóc Vàng (10% công đức hôm nay, tối đa 300, mỗi người bị bắt tối đa 2 lần/ngày), chỉ giữa người mời và người được mời.
- Mục SEO và tóm tắt sách trắng FrogVu PQC-BTC ở cuối trang (JSON-LD VideoGame, FAQPage, TechArticle).

## Cấu trúc

| File | Vai trò |
|---|---|
| `index.html` | Toàn bộ game (Tailwind CDN), mục giới thiệu/SEO |
| `api.php` | API PHP: register, login, tg, sync, board, act, lantern, like, lanterns, care, friends, social, voucher, vcheck |
| `fv-online.js` | Đăng nhập, đồng bộ điểm, Bảng Vàng, link mời |
| `fv-cham-chua.js` | Nhiệm vụ chăm chùa |
| `fv-nhac-thien.js` | Nhạc thiền tự sinh |
| `fv-hieu-ung.js` | Hiệu ứng hình ảnh, số liệu trực tiếp, gõ nhịp |
| `fv-mini-game.js` | 3 mini-game ở sảnh chùa |
| `fv-am-tu.js` | Am Tu bạn bè |
| `fv-giao-dien.js` | Màn hình bước vào chùa, lịch âm, câu chánh niệm, kiểu chữ |
| `kiem-tra-voucher.html` | Trang quán kiểm tra mã voucher |
| `anh-chia-se.jpg`, `qr-ung-ho.jpg` | Ảnh chia sẻ và mã QR ủng hộ |

## Cài lên hosting PHP (cPanel)

1. Chép cả thư mục này vào `public_html/chua-ech/`.
2. API lưu dữ liệu ở `~/fv-data/chua-ech/` (hai cấp trên thư mục `chua-ech`, nằm ngoài `public_html`). Thư mục này tự tạo; cần PHP 7.4+ có quyền ghi.
3. Đăng nhập Telegram (tùy chọn): tạo file `~/fv-data/chua-ech/setup-key.txt` chứa một chuỗi ngẫu nhiên, mở `https://<tên-miền>/chua-ech/api.php?setup=<chuỗi đó>` và dán token bot từ BotFather. Token được lưu vào `bot-token.txt` (quyền 0600) và file khóa tự xóa. **Không bao giờ commit token hay thư mục dữ liệu lên GitHub.**
4. Trong BotFather, đặt Menu Button / Main Mini App trỏ về `https://<tên-miền>/chua-ech/`.

Chạy thử trên máy:

```bash
mkdir -p /tmp/t/public_html && cp -r web/chua-ech /tmp/t/public_html/
cd /tmp/t/public_html && php -S 127.0.0.1:8099
# mở http://127.0.0.1:8099/chua-ech/  (dữ liệu nằm ở /tmp/t/fv-data/chua-ech)
```

## Chống gian lận

Máy chủ giới hạn điểm mỗi lần đồng bộ: `min(thời gian, 900) × 25 + thời gian × 0.5 + 300`, cộng thêm phần thưởng do chính máy chủ cấp (hương, cây, đèn, thả tim). Mỗi phần thưởng chăm chùa được máy chủ kiểm tra thời gian chờ.

Tác giả: Phùng Văn Vũ (FrogVu) · https://frogvu.com/
