# Tiến độ FrogVu App (cập nhật 29/11/2026, tối)

Nhánh làm việc: `claude/zen-tesla-6degn0` (kho ForexfactoryVietnam/vibe-code-app). Mọi thứ dưới đây đã commit + push.

## Đã xong
- App Expo (iOS + Android): sảnh game 3D "Đấu Trường Đầm Lầy" (three.js / React Three Fiber), trận đấu chiến thuật xu ảo, 6 hạng ếch, thử thách ngày, bảng xếp hạng.
- Menu nhỏ "Học giao dịch": Học viện, Bài học, Diễn đàn (bbPress native), Lịch tin, Thị trường, Tính lot, Nhật ký, Mời bạn.
- **Học viện 100 cấp** (`src/academy/`): 10 chương × 10 cấp, trùm mỗi 10 cấp, 60 câu lý thuyết + 18 dạng bài tự sinh, có test. Có trên app (`app/academy*.tsx`) và web (`src/academy/web.ts` → `web/hoc-vien.html`, nhúng vào plugin).
- Trang xem trực tiếp (Artifact): https://claude.ai/artifact/TTtWcoRQshP3xNij11rrkV — cập nhật bằng cách publish lại `web/hoc-vien.html`.
- Plugin WordPress `server/wordpress/frogvu-app-api.php` **bản 1.3** (diễn đàn, đăng nhập app PKCE, đồng bộ, báo cáo/chặn, xoá tài khoản, mời bạn, bảng xếp hạng, Học viện + shortcode `[frogvu_hoc_vien]`).
- Trang WordPress **nháp** "Học viện FrogVu" ID **310**, slug `/hoc-vien/`, chứa shortcode — CHƯA đăng.
- Hồ sơ cửa hàng `store/STORE.md` + ảnh `store/ios`, `store/android`.

## Đang chờ chủ (Claude không tự làm)
1. Upload plugin 1.3 đè vào `public_html/wp-content/mu-plugins/` (trên server đang là bản 1.0; kiểm tra lần cuối: `/forums` chạy).
2. Duyệt + Đăng trang 310 `/hoc-vien/`, thêm vào menu web nếu muốn.
3. Khôi phục `mu-plugins/frogvu-tweaks.php` (bản sao trong kho frogvu-workspace) — server thiếu file này.
4. Tài khoản Apple Developer / Google Play / Expo, tài khoản demo cho người duyệt, rồi `eas build` + `eas submit` (xem `store/STORE.md`).

## Việc tiếp theo Claude tự làm được (theo thứ tự)
1. Kiểm tra CI của commit mới nhất trên nhánh; nếu đỏ thì sửa.
2. Kiểm tra trang 310 qua connector WordPress.com (site 258856727): đã đăng chưa; nếu đã đăng thì đọc trang bằng `wpcom-rendered-page-get` xem có khung Học viện.
3. Học viện: thêm câu lý thuyết cho đủ ~10 câu/chương (hiện 5–8), giữ chính xác số liệu; chạy `npm test`, `npm run build:academy`, publish lại Artifact.
4. Thêm Học viện vào ảnh cửa hàng + mô tả trong `store/STORE.md`.
5. Chạy `npm run typecheck`, `npm test`, `npx expo lint`; commit + push; báo cáo ngắn cho chủ.

Quy tắc: không đăng công khai/không đổi cài đặt web khi chưa được duyệt; không phát tín hiệu giao dịch; không lưu mật khẩu/token.
