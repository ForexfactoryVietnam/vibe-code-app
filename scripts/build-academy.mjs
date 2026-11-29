// Đóng gói Học viện bản web (src/academy/web.ts) thành 1 file JS và:
//  1. web/hoc-vien.html  – trang độc lập (xem thử / Artifact)
//  2. nhúng vào server/wordpress/frogvu-app-api.php giữa 2 dấu mốc (shortcode [frogvu_hoc_vien])
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const out = await build({
  entryPoints: ['src/academy/web.ts'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  write: false,
  legalComments: 'none',
});
const js = out.outputFiles[0].text.trim();
if (js.includes('FROGVU_JS;')) throw new Error('bundle chứa dấu kết thúc heredoc');
writeFileSync('server/wordpress/academy.min.js', js + '\n');

const html = `<title>Học viện FrogVu</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="100 cấp bài tập giao dịch vàng XAUUSD kiểu game: lý thuyết, tính lot, pip, R:R, giờ phiên, tin đỏ, đọc nến, chỉ báo, tâm lý.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>
/* VOICE occasion: game học giao dịch cho cộng đồng trader vàng
   IDEA đầm sen: mỗi cấp là một lá sen, ếch nhảy dần tới cấp 100
   PICTURE bản đồ 100 lá sen chia 10 vùng chương, ếch đứng ở cấp hiện tại
   COLOUR nền jade sâu #0e3b2d, lá sen xanh ngọc, vàng XAU #f0bc4a làm nhấn, đỏ cho trùm
   TYPE Be Vietnam Pro 900 cho tiêu đề và số cấp, 600 cho nội dung
   LAYOUT laptop: tiêu đề + Lv lớn trên, bản đồ 10 lá mỗi hàng; điện thoại: 5 lá mỗi hàng */
:root{color-scheme:dark;--bg:#061a14}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark}
html,body{background:var(--bg);margin:0}
body{padding-block:16px;padding-left:max(2vw,12px,env(safe-area-inset-left,0px));padding-right:max(2vw,12px,env(safe-area-inset-right,0px));overflow-x:clip}
</style>
<div id="frogvu-academy"></div>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
`;
writeFileSync('web/hoc-vien.html', html);

const php = 'server/wordpress/frogvu-app-api.php';
const src = readFileSync(php, 'utf8');
const start = '/* FROGVU_ACADEMY_BUNDLE_START */';
const end = '/* FROGVU_ACADEMY_BUNDLE_END */';
if (src.includes(start)) {
  const before = src.slice(0, src.indexOf(start) + start.length);
  const after = src.slice(src.indexOf(end));
  writeFileSync(php, `${before}\n\t$js = <<<'FROGVU_JS'\n${js}\nFROGVU_JS;\n\t${after}`);
}
console.log(`academy bundle ${(js.length / 1024).toFixed(1)} KB`);
