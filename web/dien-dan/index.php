<?php
// Diễn đàn hỏi đáp frogvu.com — lưu dữ liệu trong ~/fv-data (ngoài public_html).
// Quản trị: mở /dien-dan/?admin=KHÓA (khóa nằm trong ~/fv-data/forum-admin-key.txt, tự tạo lần chạy đầu).
declare(strict_types=1);
mb_internal_encoding('UTF-8');
$DATA_DIR = dirname(__DIR__, 2) . '/fv-data';
$DB = $DATA_DIR . '/forum.json';
$KEYF = $DATA_DIR . '/forum-admin-key.txt';
if (!is_dir($DATA_DIR)) { @mkdir($DATA_DIR, 0700, true); }
if (!is_file($KEYF)) { @file_put_contents($KEYF, bin2hex(random_bytes(16))); @chmod($KEYF, 0600); }
$ADMIN_KEY = trim((string)@file_get_contents($KEYF));
$CATS = ['vang' => 'Vàng XAU/USD', 'crypto' => 'Crypto & Bitcoin', 'web' => 'Làm web & AI', 'bao-mat' => 'Bảo mật', 'thai-nguyen' => 'Thái Nguyên', 'khac' => 'Khác'];

function db_load(string $f): array { if (!is_file($f)) return ['threads' => [], 'rl' => []]; $j = json_decode((string)file_get_contents($f), true); return is_array($j) ? $j + ['threads' => [], 'rl' => []] : ['threads' => [], 'rl' => []]; }
function db_update(string $f, callable $fn) { $h = fopen($f, 'c+'); if (!$h) return null; flock($h, LOCK_EX); $raw = stream_get_contents($h); $d = json_decode($raw ?: '', true); if (!is_array($d)) $d = []; $d += ['threads' => [], 'rl' => []]; $res = $fn($d); ftruncate($h, 0); rewind($h); fwrite($h, json_encode($d, JSON_UNESCAPED_UNICODE)); fflush($h); flock($h, LOCK_UN); fclose($h); return $res; }
function e(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
function clean(string $s, int $max): string { $s = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? ''); return mb_substr($s, 0, $max); }
function has_link(string $s): bool { return (bool)preg_match('~(https?://|www\.|\b[a-z0-9-]+\.(com|net|org|io|vn|xyz|top|me|ly|co)\b|t\.me/|zalo\.me)~iu', $s); }
function ago(int $t): string { $d = time() - $t; if ($d < 60) return 'vừa xong'; if ($d < 3600) return intdiv($d, 60) . ' phút trước'; if ($d < 86400) return intdiv($d, 3600) . ' giờ trước'; return date('d/m/Y', $t); }

$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $ADMIN_KEY);
$isAdmin = isset($_GET['admin']) && hash_equals($ADMIN_KEY, (string)$_GET['admin']);
$msg = ''; $err = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $act = $_POST['act'] ?? '';
    if ($act === 'del' && isset($_POST['key']) && hash_equals($ADMIN_KEY, (string)$_POST['key'])) {
        $tid = (string)($_POST['tid'] ?? ''); $rid = (string)($_POST['rid'] ?? '');
        db_update($DB, function (&$d) use ($tid, $rid) {
            foreach ($d['threads'] as $i => &$t) { if ($t['id'] !== $tid) continue;
                if ($rid === '') { array_splice($d['threads'], $i, 1); return; }
                $t['replies'] = array_values(array_filter($t['replies'], fn($r) => $r['id'] !== $rid)); return; }
        });
        header('Location: ?admin=' . rawurlencode($ADMIN_KEY)); exit;
    }
    $name = clean((string)($_POST['name'] ?? ''), 40) ?: 'Ẩn danh';
    $body = clean((string)($_POST['body'] ?? ''), 2000);
    $title = clean((string)($_POST['title'] ?? ''), 120);
    $cat = array_key_exists($_POST['cat'] ?? '', $CATS) ? $_POST['cat'] : 'khac';
    $tid = (string)($_POST['tid'] ?? '');
    $started = (int)($_POST['ts'] ?? 0);
    if (($_POST['website'] ?? '') !== '' || time() - $started < 4) { $err = 'Gửi quá nhanh, vui lòng thử lại.'; }
    elseif (mb_strlen($body) < 10) { $err = 'Nội dung cần ít nhất 10 ký tự.'; }
    elseif ($act === 'new' && mb_strlen($title) < 8) { $err = 'Tiêu đề cần ít nhất 8 ký tự.'; }
    elseif (has_link($body . ' ' . $title . ' ' . $name)) { $err = 'Diễn đàn không nhận đường link để chống spam. Hãy mô tả bằng chữ.'; }
    else {
        $res = db_update($DB, function (&$d) use ($ip, $act, $name, $body, $title, $cat, $tid) {
            $now = time(); $d['rl'] = array_filter($d['rl'], fn($t) => $t > $now - 3600);
            if (isset($d['rl'][$ip]) && $d['rl'][$ip] > $now - 60) return 'rate';
            $id = bin2hex(random_bytes(5));
            if ($act === 'new') { array_unshift($d['threads'], ['id' => $id, 'cat' => $cat, 'title' => $title, 'name' => $name, 'body' => $body, 't' => $now, 'replies' => []]); $d['threads'] = array_slice($d['threads'], 0, 500); }
            elseif ($act === 'reply') { $ok = false; foreach ($d['threads'] as &$t) { if ($t['id'] === $tid && count($t['replies']) < 200) { $t['replies'][] = ['id' => $id, 'name' => $name, 'body' => $body, 't' => $now]; $ok = true; break; } } if (!$ok) return 'nf'; }
            else return 'bad';
            $d['rl'][$ip] = $now; return 'ok';
        });
        if ($res === 'ok') { header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?') . ($act === 'reply' ? '#t-' . rawurlencode($tid) : '?da-gui=1')); exit; }
        $err = $res === 'rate' ? 'Bạn vừa gửi bài, vui lòng chờ 1 phút.' : 'Không gửi được, vui lòng thử lại.';
    }
}
if (isset($_GET['da-gui'])) $msg = 'Đã đăng câu hỏi. Cảm ơn bạn!';
$d = db_load($DB);
$filter = array_key_exists($_GET['chu-de'] ?? '', $CATS) ? $_GET['chu-de'] : '';
$threads = array_values(array_filter($d['threads'], fn($t) => $filter === '' || $t['cat'] === $filter));
$ts = time();
$ld = ['@context' => 'https://schema.org', '@graph' => array_map(fn($t) => ['@type' => 'DiscussionForumPosting', 'headline' => $t['title'], 'text' => mb_substr($t['body'], 0, 300), 'datePublished' => date('c', $t['t']), 'author' => ['@type' => 'Person', 'name' => $t['name']], 'url' => 'https://frogvu.com/dien-dan/#t-' . $t['id'], 'commentCount' => count($t['replies'])], array_slice($threads, 0, 20))];
?><!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Diễn đàn hỏi đáp Frogvu: vàng XAU/USD, Crypto, làm web, Thái Nguyên | frogvu.com</title>
<meta name="description" content="Diễn đàn hỏi đáp miễn phí của Frogvu: hỏi về giao dịch vàng XAU/USD, Bitcoin và crypto, bảo mật, làm website, AI và đời sống Thái Nguyên. Không cần đăng ký.">
<link rel="canonical" href="https://frogvu.com/dien-dan/"><meta name="theme-color" content="#0d1117">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="icon" href="/img/frogvu-avatar.jpg">
<style>
:root{--bg:#0d1117;--card:#161b22;--line:#30363d;--tx:#e6edf3;--mu:#8b949e;--blue:#58a6ff;--gold:#f0b90b}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.6 'Be Vietnam Pro',system-ui,Arial,sans-serif}a{color:var(--blue);text-decoration:none}
.top{background:#010409;border-bottom:1px solid #21262d}.top .w{display:flex;align-items:center;gap:14px;height:58px}
.w{max-width:900px;margin:0 auto;padding:0 16px}.logo{display:flex;align-items:center;gap:10px;color:var(--tx);font-weight:800}.logo img{width:32px;height:32px;border-radius:50%}
h1{font-size:26px;margin:24px 0 4px}.mu{color:var(--mu)}.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:14px 0}
input,select,textarea{width:100%;background:var(--bg);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:9px 12px;font:inherit;margin:4px 0 10px}textarea{min-height:110px;resize:vertical}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btn{display:inline-block;background:#238636;border:1px solid #2ea043;color:#fff;border-radius:8px;padding:8px 18px;font-weight:700;cursor:pointer;font:inherit}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.chips a{border:1px solid var(--line);border-radius:999px;padding:3px 12px;font-size:13px;color:var(--tx)}.chips a.on{border-color:var(--gold);color:var(--gold)}
.t h2{font-size:17px;margin:4px 0}.meta{font-size:13px;color:var(--mu)}.tag{color:var(--gold);font-size:12.5px}.body{white-space:pre-wrap;word-wrap:break-word;margin:8px 0}
.rep{border-left:2px solid var(--line);margin:10px 0 0 6px;padding:2px 0 2px 14px}.ok{background:rgba(46,160,67,.15);border:1px solid #2ea043;padding:10px;border-radius:8px}.err{background:rgba(248,81,73,.12);border:1px solid #f85149;padding:10px;border-radius:8px}
details summary{cursor:pointer;color:var(--blue);font-size:14px;margin-top:8px}.hp{position:absolute;left:-9999px}.del{background:none;border:1px solid #f85149;color:#f85149;border-radius:6px;font-size:12px;cursor:pointer}
footer{color:var(--mu);font-size:13px;border-top:1px solid #21262d;margin-top:30px;padding:20px 0 40px}@media(max-width:600px){.row{grid-template-columns:1fr}}
</style>
<script type="application/ld+json"><?= json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
</head><body>
<header class="top"><div class="w"><a class="logo" href="/"><img src="/img/frogvu-avatar.jpg" alt="">frogvu.com</a><span class="mu">/ Diễn đàn</span></div></header>
<main class="w">
<h1>Diễn đàn hỏi đáp</h1>
<p class="mu" style="margin:0">Hỏi gì cũng được về vàng XAU/USD, Bitcoin, bảo mật, làm web, AI hay chuyện Thái Nguyên. Không cần đăng ký. Frogvu và mọi người sẽ trả lời.</p>
<?php if ($msg): ?><p class="ok"><?= e($msg) ?></p><?php endif; ?>
<?php if ($err): ?><p class="err"><?= e($err) ?></p><?php endif; ?>
<?php if ($isAdmin): ?><p class="ok">Đang ở chế độ quản trị: có nút Xóa cạnh mỗi bài.</p><?php endif; ?>
<details class="card" <?= $err ? 'open' : '' ?>><summary style="font-size:16px;font-weight:700;color:var(--tx)">✍️ Đặt câu hỏi mới</summary>
<form method="post" style="margin-top:12px"><input type="hidden" name="act" value="new"><input type="hidden" name="ts" value="<?= $ts ?>"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="row"><label>Tên hiển thị<input name="name" maxlength="40" placeholder="Ví dụ: Tuấn Sông Công"></label><label>Chủ đề<select name="cat"><?php foreach ($CATS as $k => $v): ?><option value="<?= $k ?>"<?= $k === $filter ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?></select></label></div>
<label>Tiêu đề<input name="title" maxlength="120" required minlength="8" placeholder="Câu hỏi ngắn gọn"></label>
<label>Nội dung<textarea name="body" maxlength="2000" required minlength="10" placeholder="Mô tả chi tiết. Không dán đường link."></textarea></label>
<button class="btn">Đăng câu hỏi</button>
<p class="meta" style="margin-top:10px">Quy tắc: lịch sự, không quảng cáo, không dán link, không mời gọi đầu tư, gọi vốn hay bán tín hiệu. Bài vi phạm sẽ bị xóa. Nội dung tài chính trên diễn đàn là ý kiến cá nhân, không phải lời khuyên đầu tư.</p></form></details>
<nav class="chips"><a href="/dien-dan/"<?= $filter === '' ? ' class="on"' : '' ?>>Tất cả</a><?php foreach ($CATS as $k => $v): ?><a href="?chu-de=<?= $k ?>"<?= $k === $filter ? ' class="on"' : '' ?>><?= e($v) ?></a><?php endforeach; ?></nav>
<?php if (!$threads): ?><div class="card mu">Chưa có câu hỏi nào<?= $filter ? ' trong chủ đề này' : '' ?>. Hãy là người đầu tiên đặt câu hỏi!</div><?php endif; ?>
<?php foreach ($threads as $t): ?>
<article class="card t" id="t-<?= e($t['id']) ?>">
<span class="tag"><?= e($CATS[$t['cat']] ?? 'Khác') ?></span>
<h2><?= e($t['title']) ?></h2>
<div class="meta"><?= e($t['name']) ?> · <?= ago((int)$t['t']) ?> · <?= count($t['replies']) ?> trả lời
<?php if ($isAdmin): ?><form method="post" style="display:inline"><input type="hidden" name="act" value="del"><input type="hidden" name="key" value="<?= e($ADMIN_KEY) ?>"><input type="hidden" name="tid" value="<?= e($t['id']) ?>"><button class="del">Xóa chủ đề</button></form><?php endif; ?></div>
<div class="body"><?= e($t['body']) ?></div>
<?php foreach ($t['replies'] as $r): ?><div class="rep"><div class="meta"><b style="color:var(--tx)"><?= e($r['name']) ?></b> · <?= ago((int)$r['t']) ?>
<?php if ($isAdmin): ?><form method="post" style="display:inline"><input type="hidden" name="act" value="del"><input type="hidden" name="key" value="<?= e($ADMIN_KEY) ?>"><input type="hidden" name="tid" value="<?= e($t['id']) ?>"><input type="hidden" name="rid" value="<?= e($r['id']) ?>"><button class="del">Xóa</button></form><?php endif; ?></div><div class="body"><?= e($r['body']) ?></div></div><?php endforeach; ?>
<details><summary>Trả lời</summary><form method="post" style="margin-top:8px"><input type="hidden" name="act" value="reply"><input type="hidden" name="tid" value="<?= e($t['id']) ?>"><input type="hidden" name="ts" value="<?= $ts ?>"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<input name="name" maxlength="40" placeholder="Tên hiển thị"><textarea name="body" maxlength="2000" required minlength="10" placeholder="Câu trả lời của bạn"></textarea><button class="btn">Gửi trả lời</button></form></details>
</article>
<?php endforeach; ?>
</main>
<footer><div class="w">© 2026 frogvu.com · <a href="/">Trang chủ</a> · <a href="/dieu-khoan-su-dung/">Điều khoản</a> · <a href="https://t.me/Forexfactoryvietnam" rel="noopener" target="_blank">Nhóm Telegram</a><br>Giao dịch có đòn bẩy rủi ro cao, có thể mất toàn bộ vốn. Frogvu không bán tín hiệu, không nhận ủy thác, không gọi vốn.</div></footer>
</body></html>
