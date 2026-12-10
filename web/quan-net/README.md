# Vua Lướt Sóng Vàng 2.0 (game quán net của frogvu.com)

Game lướt sóng giá vàng XAU/USD bằng **tiền ảo**, chơi trên trình duyệt hoặc trong **Telegram Mini App**.
Chỉ gồm 3 file tĩnh (`index.html`, `style.css`, `game.js`), không cần build, không cần máy chủ riêng.

> Game giải trí, không có nạp/rút tiền thật, không phải lời khuyên đầu tư.

## Khu Đào vàng (lối chơi kiểu game Telegram)

Lấy cảm hứng từ cách các mini game trên hệ Telegram/Gram (TON) giữ chân người chơi, nhưng tự thiết kế và **không có token, không quy ra tiền**:

- Chạm cục vàng để đào **gram**, mỗi chạm tốn năng lượng, năng lượng tự hồi.
- Nâng cấp Cuốc vàng (gram mỗi chạm), Bình năng lượng, Hồi sức.
- 6 **thẻ thợ mỏ** đào tự động theo giờ, kể cả khi đóng game (tính tối đa 3 giờ).
- Mỗi ngày 3 lần 🔋 Đầy năng lượng và 1 lần 🚀 Turbo (15 giây x5).
- 6 **giải đấu** theo tổng gram: Đồng → Bạc → Vàng → Bạch Kim → Kim Cương → Huyền Thoại.
- Đổi 500 gram = 10 xu (tối đa 10 lần/ngày) để mua vật phẩm cho game lướt sóng.
- Nhiệm vụ ngày có thêm "chạm 300 lần", "nâng 1 thẻ".

Muốn góp code hoặc ý tưởng: xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Có gì mới so với bản 1 (frogvu.com/quan-net/)

| Bản 1 | Bản 2.0 |
|---|---|
| Thị trường "gài bẫy": sau 3 lệnh đầu, 52–65% lệnh bị kéo ngược hướng người chơi | Thị trường **công bằng**: xu hướng kéo dài 5–15 giây + nhiễu ngẫu nhiên, đọc nến đúng là thắng |
| Tin nóng nổ bất ngờ | Tin nóng **báo trước 3 giây** (đếm ngược), có thể dùng 🔮 Tiên tri để biết hướng |
| Biểu đồ đường | Biểu đồ **nến**, vẽ sẵn đường vào lệnh, chốt lời, cắt lỗ |
| Chỉ chốt tay | **Tự chốt lời** (+30/60/100%) và **tự cắt lỗ** (-25/50%) |
| 1 chế độ | **Leo Mốc** ($1,000 → $25,000 → $100,000) và **Blitz 60 giây** có bảng vàng |
| Điểm thưởng | Xu + **combo chuỗi thắng** (tối đa x3), **cấp độ/XP** 6 danh hiệu |
| — | **Vật phẩm**: 🛡️ Khiên (hoàn lỗ), 🔮 Tiên tri, ⚡ x2 Lời; cửa hàng đổi xu |
| — | **3 nhiệm vụ mỗi ngày** (đổi lúc 0h giờ VN), **điểm danh** 7 ngày, **10 thành tích** |
| Copy link = +hồi sinh không giới hạn | Chia sẻ thưởng 1 lần/ngày; mỗi ngày tặng lại 1 hồi sinh |
| Giá thật bị trộn nhiễu ngẫu nhiên (lỗi) | Giá thật PAXG/USDT chạy riêng, nến 1 phút |
| — | Rung (haptic), đồng bộ tiến độ qua Telegram CloudStorage, nút Back, chia sẻ qua Telegram |

Phiếu đổi quà tại quầy quán net vẫn còn khi chơi trên web; trong Telegram thì ẩn (không có quầy).

Phím tắt trên máy quán net: **B** mua, **S** bán, **Space** chốt.

## Chạy thử trên máy

```bash
cd web/quan-net
python3 -m http.server 8080
# mở http://localhost:8080
```

`?mode=blitz` mở thẳng chế độ Blitz. `?ref=ma-cua-ban` ghi nhận người mời.

## Đưa lên frogvu.com

Tải 3 file vào một thư mục trong `public_html`, ví dụ `public_html/quan-net/choi-thu/` (bản chơi thử, không đè bản cũ).
Có sẵn script FTP: `python upload_ftp.py` (hỏi tài khoản và mật khẩu FTP khi chạy, không lưu vào file).

## Đưa lên Telegram (Mini App)

Telegram chỉ cần một **đường link HTTPS** tới trang game. Không cần viết code bot, không cần đưa token cho ai.

1. Mở Telegram, chat với **@BotFather**, gõ `/newbot`, đặt tên (ví dụ `Vua Lướt Sóng Vàng`) và username kết thúc bằng `bot` (ví dụ `FrogvuGameBot`).
2. Gõ `/mybots` → chọn bot → **Bot Settings** → **Configure Mini App** → **Enable Mini App** → dán link `https://frogvu.com/quan-net/choi-thu/`.
3. (Nên làm) `/mybots` → bot → **Bot Settings** → **Menu Button** → dán cùng link, đặt chữ `🎮 Chơi`.
4. (Tuỳ chọn) `/newapp` → chọn bot → đặt tên ngắn, ví dụ `play`, để có link `https://t.me/FrogvuGameBot/play`.
   Điền link này vào `CONFIG.TG_APP_LINK` đầu file `game.js` để nút "Chia sẻ" gửi thẳng link mở game trong Telegram.
5. Mở bot, bấm nút **🎮 Chơi** là vào game. Ghim link bot vào nhóm t.me/Forexfactoryvietnam.

Token bot do BotFather cấp là bí mật, **không** dán vào code hay gửi cho người khác. Bản Mini App này không cần token.

## Cấu trúc mã

`game.js` chia theo khối có tiêu đề: CẤU HÌNH, TELEGRAM, LƯU TIẾN ĐỘ, NHIỆM VỤ, THÀNH TÍCH, THỊ TRƯỜNG, BLITZ, VÒNG LẶP, BIỂU ĐỒ, GIAO DIỆN.
Muốn chỉnh độ khó: sửa `synthStep()` (độ dốc xu hướng, độ nhiễu) và `RISKS` (đòn bẩy từng mức).
Muốn thêm nhiệm vụ: thêm vào `MISSION_POOL` và gọi `track("loại", giá_trị)` ở chỗ phù hợp.

## Việc có thể làm tiếp

- Bảng xếp hạng chung cho mọi người chơi Telegram: cần một API nhỏ trên frogvu.com kiểm tra chữ ký `initData` bằng token bot (token chỉ nằm trên máy chủ).
- Giải đấu tuần giữa các quán net.

Giấy phép MIT (xem `LICENSE` ở gốc kho).
