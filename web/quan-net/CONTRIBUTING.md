# Góp sức cho Vua Lướt Sóng Vàng

Cảm ơn bạn muốn cùng làm game! Mọi đóng góp đều được chào đón: sửa lỗi, ý tưởng lối chơi, câu chữ tiếng Việt, hình ảnh, âm thanh.

## Góp ý không cần biết code

- Mở **Issue** trên GitHub: https://github.com/ForexfactoryVietnam/vibe-code-app/issues — ghi rõ bạn chơi trên web hay Telegram, máy gì, và ảnh chụp màn hình nếu có lỗi.
- Hoặc nhắn trong nhóm Telegram: https://t.me/Forexfactoryvietnam

## Góp code

1. Fork kho, tạo nhánh mới từ nhánh mặc định.
2. Chạy thử: `cd web/quan-net && python3 -m http.server 8080` rồi mở http://localhost:8080
   (thêm `?tab=mine` để vào thẳng khu Đào vàng, `?mode=blitz` để vào Blitz).
3. Sửa trong `game.js` / `style.css` / `index.html`. Không cần build, không thêm thư viện ngoài.
4. Kiểm tra: `node --check game.js`, mở trang trên điện thoại (màn hình ~390px) và không có lỗi trong Console.
5. Gửi Pull Request, mô tả ngắn bạn đổi gì và vì sao, kèm ảnh chụp nếu đổi giao diện.

## Nguyên tắc của game

- **Tiền ảo, xu và gram không quy ra tiền thật**, không có nạp/rút, không có token hay ví. PR thêm cá cược tiền thật hoặc mua bán token sẽ không được nhận.
- **Thị trường phải công bằng**: không gài giá ngược hướng lệnh người chơi.
- Thiết kế lối chơi tự nghĩ ra; không sao chép tên, hình, nhân vật của game khác.
- Chữ trong game bằng tiếng Việt dễ hiểu; tên biến/hàm tiếng Anh, chú thích tiếng Việt.
- Giữ chạy tốt trong Telegram Mini App (màn hình dọc, chạm, không dùng `alert()`).

## Ý tưởng đang cần người làm

- Bảng xếp hạng chung (API nhỏ trên frogvu.com, kiểm tra chữ ký `initData` của Telegram ở máy chủ).
- Mời bạn nhiều tầng: người được mời chơi tới Giải Bạc thì người mời được thưởng.
- Đội/quán net: nhiều người cộng gram vào một quán, đua top quán.
- Thêm thẻ thợ mỏ, sự kiện theo mùa (Tết, Trung thu), hiệu ứng âm thanh.
- Dịch sang tiếng Anh.
