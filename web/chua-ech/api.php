<?php
/*
 * Chùa Ếch Đào Coin - API người chơi (đăng nhập, ghi danh, bảng xếp hạng thật)
 * Dữ liệu lưu ngoài public_html: ~/fv-data/chua-ech/
 *   players.json      danh sách người chơi
 *   state/<pid>.json  bản lưu game của từng người
 *   bot-token.txt     token bot Telegram (chỉ máy chủ đọc)
 *   setup-key.txt     khóa dùng 1 lần để dán token (tự xóa sau khi dùng)
 * $FROG chỉ là điểm trong game, không phải tiền thật.
 */
date_default_timezone_set('Asia/Ho_Chi_Minh');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$DIR = dirname(__DIR__, 2) . '/fv-data/chua-ech';
if (!is_dir($DIR)) { @mkdir($DIR, 0700, true); }
if (!is_dir("$DIR/state")) { @mkdir("$DIR/state", 0700, true); }
$DB_FILE = "$DIR/players.json";

const MAX_RATE_PER_SEC = 25;   // trần $FROG tăng mỗi giây giữa 2 lần đồng bộ
const GRACE = 300;             // dư thêm mỗi lần đồng bộ
const ONLINE_SEC = 300;
const MAX_REF = 8;
const WATER_SEC = 4 * 3600;
const CATCH_GAP = 90;
const CATCH_DAY = 40;
const LAN_DAY = 3;
const LIKE_DAY = 15;
const HH_REWARD = 500;        // Thắp Hương Hộ: mỗi bên +500, 1 lần / bạn / ngày
const STEAL_PCT = 0.10;        // Bắt Cóc Con Cóc Vàng: 10% công đức hôm nay của bạn
const STEAL_MAX = 300;         // tối đa mỗi lần
const STEAL_MIN_GAIN = 50;     // bạn phải có >= 50 công đức hôm nay mới bắt được
const STOLEN_DAY = 2;          // mỗi người bị bắt tối đa 2 lần / ngày
const WELCOME_GIFT = 100;     // quà mở màn cho người chơi mới (1 lần / người)
const WELCOME_SINCE = 1797188400; // 13/12/2026: người chơi tạo trước mốc này là người cũ, không tính "lần đầu"
const QUE_DAY = 5;             // Lắc Quẻ Ngay: tối đa 5 lần / ngày
const VOUCHER_ON = true;       // đặt false để tắt voucher quán net FrogGaming
const VOUCHER_DAY = 3;         // tối đa số voucher phát ra mỗi ngày (toàn chùa)
const VOUCHER_GAP = 7 * 86400; // mỗi người tối đa 1 voucher / 7 ngày
const VOUCHER_DAYS_VALID = 14;
$VOU_FILE = "$DIR/vouchers.json";
$LAN_FILE = "$DIR/lanterns.json";

function care_view($p) {
    $c = $p['care'] ?? [];
    return ['inc_day' => $c['inc_day'] ?? '', 'streak' => $c['streak'] ?? 0, 'w_last' => $c['w_last'] ?? 0,
            'stage' => $c['stage'] ?? 0, 'lvl' => $c['lvl'] ?? 0, 'now' => time()];
}
function grant(&$p, $amt) { $p['bonus'] = ($p['bonus'] ?? 0) + $amt; return $amt; }
function bad_text($t) {
    if (preg_match('~(https?:|www\.|\.(com|net|vn|org|io|xyz|me|link|info)\b|t\.me|@\w|zalo|\d{8,})~iu', $t)) return 'Lời chúc không được chứa link, số điện thoại hay tài khoản';
    $low = mb_strtolower($t);
    $plain = preg_replace('/[^\p{L}\p{N} ]/u', '', $low);
    $bad = ['địt','đụ','lồn','cặc','buồi','đéo','đĩ','fuck','shit','bitch','vcl','vkl','clm','dmm','đmm','đcm','dcm','con chó','óc chó','ngu như','súc vật','đm','dm','cc','vl','lừa đảo','scam'];
    foreach ($bad as $w) {
        if (preg_match('/(^|\s)' . preg_quote($w, '/') . '(\s|$)/u', ' ' . $plain . ' ')) return 'Lời chúc có từ ngữ không phù hợp';
    }
    return '';
}
function lan_load() { global $LAN_FILE; $a = is_file($LAN_FILE) ? json_decode(file_get_contents($LAN_FILE), true) : []; return is_array($a) ? $a : []; }
function lan_public($l, $pid) {
    return ['id' => $l['id'], 'name' => $l['name'], 'text' => $l['text'], 'likes' => count($l['by'] ?? []), 't' => $l['t'],
            'mine' => $l['pid'] === $pid, 'liked' => in_array($pid, $l['by'] ?? [], true), 'color' => $l['c'] ?? ''];
}

function out($a, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($a, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail($msg, $code = 400) { out(['ok' => false, 'error' => $msg], $code); }

function db_tx($fn, $write = true) {
    global $DB_FILE;
    $fp = fopen($DB_FILE, 'c+');
    if (!$fp) fail('Máy chủ chưa sẵn sàng', 500);
    flock($fp, $write ? LOCK_EX : LOCK_SH);
    $raw = stream_get_contents($fp);
    $db = $raw ? json_decode($raw, true) : null;
    if (!is_array($db)) $db = ['seq' => 0, 'players' => [], 'names' => []];
    $save = false;
    $res = $fn($db, $save);
    if ($write && $save) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($db, JSON_UNESCAPED_UNICODE));
        fflush($fp);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $res;
}

function clean_name($n) {
    $n = preg_replace('/[\x00-\x1F\x7F<>"\'&`\\\\]/u', '', (string)$n);
    $n = trim(preg_replace('/\s+/u', ' ', $n));
    return mb_substr($n, 0, 24);
}
function clean_name_long($t) {
    $t = preg_replace('/[\x00-\x1F\x7F<>"\'&`\\\\]/u', '', (string)$t);
    $t = trim(preg_replace('/\s+/u', ' ', $t));
    return mb_substr($t, 0, 80);
}
function new_token(&$p) {
    $tok = bin2hex(random_bytes(24));
    $p['toks'] = array_slice(array_merge([hash('sha256', $tok)], $p['toks'] ?? []), 0, 5);
    return $tok;
}
function check_token($db, $pid, $tok) {
    if (!$pid || !$tok || !isset($db['players'][$pid])) return false;
    $h = hash('sha256', $tok);
    foreach ($db['players'][$pid]['toks'] ?? [] as $t) if (hash_equals($t, $h)) return true;
    return false;
}
function add_ref(&$db, $ref, $newPid) {
    $ref = preg_replace('/[^a-z0-9]/i', '', (string)$ref);
    if ($ref && $ref !== $newPid && isset($db['players'][$ref])) {
        $db['players'][$ref]['refs'] = min(999, ($db['players'][$ref]['refs'] ?? 0) + 1);
        $db['players'][$newPid]['by'] = $ref;
    }
}
function load_state($pid) {
    global $DIR;
    $f = "$DIR/state/" . preg_replace('/[^a-z0-9]/i', '', $pid) . '.json';
    return is_file($f) ? file_get_contents($f) : null;
}
function save_state($pid, $json) {
    global $DIR;
    $f = "$DIR/state/" . preg_replace('/[^a-z0-9]/i', '', $pid) . '.json';
    file_put_contents($f, $json, LOCK_EX);
}
function auth_reply($db, $pid, $tok) {
    $p = $db['players'][$pid];
    return (['ok' => true, 'pid' => $pid, 'tok' => $tok, 'name' => $p['name'], 'src' => $p['src'],
         'score' => $p['score'], 'referrals' => min(MAX_REF, $p['refs'] ?? 0), 'state' => load_state($pid), 'care' => care_view($p)]);
}
function new_player(&$db, $pid, $name, $src) {
    $now = time();
    $db['players'][$pid] = ['name' => $name, 'src' => $src, 'score' => 0, 'taps' => 0,
        'created' => $now, 'seen' => $now, 'sync' => $now, 'refs' => 0, 'toks' => [],
        'dk' => date('Ymd', $now), 'ds' => 0, 'wk' => date('oW', $now), 'ws' => 0];
}

/* ---------- Trang dán token bot (dùng 1 lần) ---------- */
if (($_GET['setup'] ?? '') !== '') {
    header('Content-Type: text/html; charset=utf-8');
    $keyFile = "$DIR/setup-key.txt";
    $key = is_file($keyFile) ? trim(file_get_contents($keyFile)) : '';
    if (!$key || !hash_equals($key, (string)$_GET['setup'])) { http_response_code(403); exit('Liên kết cài đặt đã hết hạn.'); }
    $msg = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $t = trim($_POST['token'] ?? '');
        if (preg_match('/^\d{6,12}:[A-Za-z0-9_-]{30,50}$/', $t)) {
            file_put_contents("$DIR/bot-token.txt", $t, LOCK_EX);
            @chmod("$DIR/bot-token.txt", 0600);
            @unlink($keyFile);
            exit('<meta name="viewport" content="width=device-width"><p style="font:18px sans-serif;padding:24px">✅ Đã lưu token. Đăng nhập Telegram cho Chùa Ếch đã bật. Bạn có thể đóng trang này.</p>');
        }
        $msg = '<p style="color:#b91c1c">Token không đúng dạng. Hãy copy lại từ BotFather.</p>';
    }
    exit('<meta name="viewport" content="width=device-width"><div style="font:16px sans-serif;max-width:520px;margin:30px auto;padding:0 16px">'
        . '<h2>Cài token bot cho Chùa Ếch</h2><p>Trong Telegram mở <b>@BotFather</b> → <b>/mybots</b> → <b>@ChuaEchFrogBot</b> → <b>API Token</b>, copy token rồi dán vào ô dưới.</p>'
        . $msg . '<form method="post"><input name="token" autocomplete="off" style="width:100%;padding:10px;font-size:15px" placeholder="123456789:AA..."><br><br>'
        . '<button style="padding:10px 18px;font-size:15px">Lưu token</button></form><p style="color:#666;font-size:13px">Token chỉ lưu trên máy chủ, không hiện lại ở đâu.</p></div>');
}

/* ---------- API ---------- */
$action = $_POST['action'] ?? $_GET['action'] ?? '';
$now = time();

if ($action === 'register' || $action === 'login') {
    $name = clean_name($_POST['name'] ?? '');
    $pass = (string)($_POST['pass'] ?? '');
    if (mb_strlen($name) < 2) fail('Tên cần ít nhất 2 ký tự');
    if (strlen($pass) < 6 || strlen($pass) > 72) fail('Mật khẩu cần 6–72 ký tự');
    $key = mb_strtolower($name);
    out(db_tx(function (&$db, &$save) use ($action, $name, $pass, $key, $now) {
        if ($action === 'register') {
            if (isset($db['names'][$key])) fail('Tên này đã có người dùng, hãy chọn tên khác');
            $db['seq'] = ($db['seq'] ?? 0) + 1;
            $pid = 'w' . $db['seq'];
            new_player($db, $pid, $name, 'w');
            $db['players'][$pid]['pw'] = password_hash($pass, PASSWORD_DEFAULT);
            $db['names'][$key] = $pid;
            add_ref($db, $_POST['ref'] ?? '', $pid);
        } else {
            $pid = $db['names'][$key] ?? '';
            if (!$pid || !password_verify($pass, $db['players'][$pid]['pw'] ?? '')) fail('Sai tên hoặc mật khẩu');
            $db['players'][$pid]['seen'] = $now;
        }
        $tok = new_token($db['players'][$pid]);
        $save = true;
        return auth_reply($db, $pid, $tok);
    }));
}

if ($action === 'tg') {
    $tokFile = "$DIR/bot-token.txt";
    if (!is_file($tokFile)) fail('Đăng nhập Telegram chưa được bật', 503);
    $botToken = trim(file_get_contents($tokFile));
    $initData = (string)($_POST['initData'] ?? '');
    parse_str($initData, $d);
    $hash = $d['hash'] ?? '';
    unset($d['hash']);
    ksort($d);
    $lines = [];
    foreach ($d as $k => $v) $lines[] = "$k=$v";
    $secret = hash_hmac('sha256', $botToken, 'WebAppData', true);
    if (!$hash || !hash_equals(hash_hmac('sha256', implode("\n", $lines), $secret), $hash)) fail('Không xác thực được Telegram', 401);
    if ($now - (int)($d['auth_date'] ?? 0) > 86400 * 2) fail('Phiên Telegram đã cũ, mở lại game', 401);
    $u = json_decode($d['user'] ?? '{}', true);
    if (empty($u['id'])) fail('Thiếu thông tin Telegram', 401);
    $pid = 't' . preg_replace('/\D/', '', (string)$u['id']);
    $name = clean_name(trim(($u['first_name'] ?? '') . ' ' . ($u['last_name'] ?? '')));
    if (mb_strlen($name) < 2) $name = clean_name($u['username'] ?? ('Ếch ' . substr($pid, -4)));
    out(db_tx(function (&$db, &$save) use ($pid, $name, $d, $now) {
        if (!isset($db['players'][$pid])) {
            new_player($db, $pid, $name, 't');
            add_ref($db, $d['start_param'] ?? ($_POST['ref'] ?? ''), $pid);
        } else {
            $db['players'][$pid]['name'] = $name;
            $db['players'][$pid]['seen'] = $now;
        }
        $tok = new_token($db['players'][$pid]);
        $save = true;
        return auth_reply($db, $pid, $tok);
    }));
}

if ($action === 'sync') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $total = max(0, (float)($_POST['total'] ?? 0));
    $taps = max(0, (int)($_POST['taps'] ?? 0));
    $state = (string)($_POST['state'] ?? '');
    $staked = max(0, min(100000, (float)($_POST['staked'] ?? 0)));
    $beacon = !empty($_POST['b']);
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $total, $taps, $state, $staked, $now, $beacon) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        $taken = (float)($p['taken'] ?? 0);
        if ($taken > 0) $total = max(0, $total - $taken);   // điểm bị bạn bè "bắt cóc" chưa trừ ở máy người chơi
        $news = [];
        if (!$beacon) { if ($taken > 0) $p['taken'] = 0; $news = $p['inbox'] ?? []; $p['inbox'] = []; } else { $taken = 0; }
        $dk = date('Ymd', $now); $wk = date('oW', $now);
        if (($p['dk'] ?? '') !== $dk) { $p['dk'] = $dk; $p['ds'] = $p['score']; }
        if (($p['wk'] ?? '') !== $wk) { $p['wk'] = $wk; $p['ws'] = $p['score']; }
        $elapsed = min(3 * 86400, max(0, $now - ($p['sync'] ?? $now)));
        $base = $p['score'] + min($elapsed, 900) * MAX_RATE_PER_SEC + $elapsed * 0.5 + GRACE;
        $allowed = $base + ($p['bonus'] ?? 0);
        $newScore = max($p['score'], min($total, $allowed));
        $p['bonus'] = max(0, ($p['bonus'] ?? 0) - max(0, $newScore - $base));
        $p['score'] = round($newScore, 4);
        $gift = $p['gift'] ?? 0;
        if ($gift > 0) { $p['bonus'] = ($p['bonus'] ?? 0) + $gift; $p['gift'] = 0; }
        $p['taps'] = max($p['taps'] ?? 0, min($taps, ($p['taps'] ?? 0) + $elapsed * 15 + 200));
        $p['staked'] = round(min($staked, $p['score']), 2);
        $p['sync'] = $now;
        $p['seen'] = $now;
        if ($state !== '' && strlen($state) < 80000 && json_decode($state) !== null) save_state($pid, $state);
        $save = true;
        return (['ok' => true, 'score' => $p['score'], 'referrals' => min(MAX_REF, $p['refs'] ?? 0), 'capped' => $total > $allowed, 'gift' => $gift, 'taken' => round($taken, 4), 'news' => $news]);
    }));
}

if ($action === 'board') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_GET['pid'] ?? $_POST['pid'] ?? '');
    $period = $_GET['period'] ?? 'all';
    if (!in_array($period, ['all', 'day', 'week'], true)) $period = 'all';
    out(db_tx(function (&$db, &$save) use ($pid, $now, $period) {
        $dk = date('Ymd', $now); $wk = date('oW', $now);
        $rows = []; $sum = 0; $online = 0; $today = 0; $staked = 0; $stakers = 0;
        $dayStart = strtotime('today', $now);
        foreach ($db['players'] as $id => $p) {
            $sum += $p['score'];
            if (($p['staked'] ?? 0) > 0) { $staked += $p['staked']; $stakers++; }
            $on = ($now - ($p['seen'] ?? 0)) <= ONLINE_SEC;
            if ($on) $online++;
            if (($p['created'] ?? 0) >= $dayStart) $today++;
            if ($period === 'day') $v = (($p['dk'] ?? '') === $dk) ? $p['score'] - ($p['ds'] ?? 0) : 0;
            elseif ($period === 'week') $v = (($p['wk'] ?? '') === $wk) ? $p['score'] - ($p['ws'] ?? 0) : 0;
            else $v = $p['score'];
            if ($period !== 'all' && $v <= 0 && $id !== $pid) continue;
            $rows[] = ['pid' => $id, 'name' => $p['name'], 'score' => round($v, 2), 'total' => round($p['score'], 2), 'src' => $p['src'], 'on' => $on];
        }
        usort($rows, function ($a, $b) { return $b['score'] <=> $a['score']; });
        $me = null;
        foreach ($rows as $k => $r) if ($r['pid'] === $pid) { $me = ['pid' => $pid, 'rank' => ($r['score'] > 0 || $period === 'all') ? $k + 1 : null, 'score' => $r['score'], 'of' => count($rows)]; break; }
        $top = array_values(array_filter(array_slice($rows, 0, 20), function ($r) use ($period) { return $period === 'all' || $r['score'] > 0; }));
        $recentArr = $db['players'];
        uasort($recentArr, function ($a, $b) { return ($b['seen'] ?? 0) <=> ($a['seen'] ?? 0); });
        $recent = [];
        foreach (array_slice($recentArr, 0, 6, true) as $id => $p) $recent[] = ['name' => $p['name'], 'score' => round($p['score'], 2)];
        return ['ok' => true, 'period' => $period, 'top' => $top, 'recent' => $recent, 'time' => date('H:i:s', $now),
             'stats' => ['players' => count($db['players']), 'online' => $online, 'today' => $today, 'total' => round($sum, 2), 'staked' => round($staked, 2), 'stakers' => $stakers],
             'me' => $me];
    }, false));
}


if ($action === 'act' || $action === 'lantern' || $action === 'like') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $kind = (string)($_POST['kind'] ?? '');
    $text = clean_name_long($_POST['text'] ?? '');
    $lid = preg_replace('/[^a-z0-9]/i', '', $_POST['id'] ?? '');
    out(db_tx(function (&$db, &$save) use ($action, $pid, $tok, $kind, $text, $lid, $now) {
        global $LAN_FILE;
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        if (!isset($p['care'])) $p['care'] = [];
        $c = &$p['care'];
        $today = date('Ymd', $now);
        $res = ['ok' => true, 'reward' => 0];
        if ($action === 'act' && $kind === 'incense') {
            if (($c['inc_day'] ?? '') === $today) fail('Hôm nay bạn đã thắp hương rồi, mai quay lại nhé');
            $yday = date('Ymd', $now - 86400);
            $c['streak'] = (($c['inc_day'] ?? '') === $yday) ? ($c['streak'] ?? 0) + 1 : 1;
            $c['inc_day'] = $today;
            $m = $c['streak'] % 7;
            $res['reward'] = grant($p, $m === 0 ? 1000 : ($m === 3 ? 300 : 30));
            $res['chest'] = ($m === 0 || $m === 3);
        } elseif ($action === 'act' && $kind === 'water') {
            if (($c['stage'] ?? 0) >= 3) fail('Cây đã nở hoa, hãy thu hoạch trước');
            if ($now - ($c['w_last'] ?? 0) < WATER_SEC) fail('Cây vừa được tưới, chờ thêm một lúc nhé');
            $c['w_last'] = $now;
            $c['stage'] = ($c['stage'] ?? 0) + 1;
            $res['reward'] = grant($p, 10);
        } elseif ($action === 'act' && $kind === 'harvest') {
            if (($c['stage'] ?? 0) < 3) fail('Cây chưa nở hoa');
            $c['stage'] = 0;
            $c['lvl'] = ($c['lvl'] ?? 0) + 1;
            $res['reward'] = grant($p, 500);
        } elseif ($action === 'act' && $kind === 'catch') {
            if (($c['catch_day'] ?? '') !== $today) { $c['catch_day'] = $today; $c['catch_n'] = 0; }
            if ($now - ($c['catch_last'] ?? 0) < CATCH_GAP || ($c['catch_n'] ?? 0) >= CATCH_DAY) fail('Tâm Ma đã bỏ chạy');
            $c['catch_last'] = $now;
            $c['catch_n'] = ($c['catch_n'] ?? 0) + 1;
            $res['reward'] = grant($p, max(0, min(80, (int)($_POST['amt'] ?? 0))));
        } elseif ($action === 'lantern') {
            if (mb_strlen($text) < 3) fail('Lời chúc cần ít nhất 3 ký tự');
            $why = bad_text($text);
            if ($why) fail($why);
            if (($c['lan_day'] ?? '') !== $today) { $c['lan_day'] = $today; $c['lan_n'] = 0; }
            if (($c['lan_n'] ?? 0) >= LAN_DAY) fail('Mỗi ngày thả tối đa ' . LAN_DAY . ' đèn');
            $c['lan_n']++;
            $lans = lan_load();
            $col = (string)($_POST['c'] ?? '');
            $l = ['id' => bin2hex(random_bytes(5)), 'pid' => $pid, 'name' => $p['name'], 'text' => $text, 't' => $now, 'by' => []];
            if (in_array($col, ['gold', 'pink', 'white'], true)) $l['c'] = $col;   // màu hoa sen người chơi chọn
            array_unshift($lans, $l);
            file_put_contents($LAN_FILE, json_encode(array_slice($lans, 0, 200), JSON_UNESCAPED_UNICODE), LOCK_EX);
            $res['reward'] = grant($p, 20);
            $res['lantern'] = lan_public($l, $pid);
        } elseif ($action === 'like') {
            if (($c['like_day'] ?? '') !== $today) { $c['like_day'] = $today; $c['like_n'] = 0; }
            if (($c['like_n'] ?? 0) >= LIKE_DAY) fail('Hôm nay bạn đã tiếp sức đủ ' . LIKE_DAY . ' lần');
            $lans = lan_load(); $found = false;
            foreach ($lans as &$l) {
                if ($l['id'] !== $lid) continue;
                $found = true;
                if ($l['pid'] === $pid) fail('Không thể tự tiếp sức đèn của mình');
                if (in_array($pid, $l['by'] ?? [], true)) fail('Bạn đã tiếp sức đèn này rồi');
                $l['by'][] = $pid;
                if (isset($db['players'][$l['pid']])) $db['players'][$l['pid']]['gift'] = ($db['players'][$l['pid']]['gift'] ?? 0) + 10;
                $res['lantern'] = lan_public($l, $pid);
            }
            unset($l);
            if (!$found) fail('Đèn đã trôi xa');
            file_put_contents($LAN_FILE, json_encode($lans, JSON_UNESCAPED_UNICODE), LOCK_EX);
            $c['like_n']++;
            $res['reward'] = grant($p, 10);
        } else {
            fail('Hành động không hợp lệ');
        }
        $save = true;
        $res['care'] = care_view($p);
        return $res;
    }));
}

/* ---------- Vòng Tròn Thiện Duyên: thăm Am Tu bạn bè ---------- */
function friends_of($db, $pid) {
    $out = [];
    $me = $db['players'][$pid] ?? null; if (!$me) return $out;
    if (!empty($me['by']) && isset($db['players'][$me['by']])) $out[$me['by']] = true;
    foreach ($db['players'] as $id => $p) if (($p['by'] ?? '') === $pid) $out[$id] = true;
    unset($out[$pid]);
    return array_keys($out);
}
function today_gain($p, $today) { return ($p['dk'] ?? '') === $today ? max(0, $p['score'] - ($p['ds'] ?? $p['score'])) : 0; }
function push_news(&$p, $msg) { $p['inbox'] = array_slice(array_merge($p['inbox'] ?? [], [$msg]), -10); }
function friend_view($db, $pid, $fid, $now) {
    $f = $db['players'][$fid]; $me = $db['players'][$pid]; $today = date('Ymd', $now);
    $g = today_gain($f, $today);
    $amt = floor(min(STEAL_MAX, $g * STEAL_PCT));
    $stolen = (($f['st_day'] ?? '') === $today) ? ($f['st_n'] ?? 0) : 0;
    return ['pid' => $fid, 'name' => $f['name'], 'score' => round($f['score']), 'today' => round($g), 'on' => ($now - ($f['seen'] ?? 0)) < ONLINE_SEC,
            'hh' => (($me['hh'][$fid] ?? '') !== $today), 'steal' => (($me['sc'][$fid] ?? '') !== $today) && $g >= STEAL_MIN_GAIN && $stolen < STOLEN_DAY && $amt >= 5,
            'amt' => $amt, 'by' => ($me['by'] ?? '') === $fid];
}
if ($action === 'friends' || $action === 'social') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $fid = preg_replace('/[^a-z0-9]/i', '', $_POST['id'] ?? '');
    $kind = (string)($_POST['kind'] ?? '');
    out(db_tx(function (&$db, &$save) use ($action, $pid, $tok, $fid, $kind, $now) {
        if (!check_token($db, $pid, $tok)) fail('Đăng nhập để thăm Am Tu bạn bè', 401);
        $list = friends_of($db, $pid);
        if ($action === 'friends') {
            $rows = [];
            foreach ($list as $id) $rows[] = friend_view($db, $pid, $id, $now);
            usort($rows, function ($a, $b) { return ($b['on'] <=> $a['on']) ?: ($b['today'] <=> $a['today']); });
            return ['ok' => true, 'friends' => array_slice($rows, 0, 50)];
        }
        if (!in_array($fid, $list, true)) fail('Chỉ thăm được Am Tu của bạn trong Vòng Tròn Thiện Duyên');
        $today = date('Ymd', $now);
        $me = &$db['players'][$pid]; $f = &$db['players'][$fid];
        $v = friend_view($db, $pid, $fid, $now);
        $res = ['ok' => true, 'reward' => 0];
        if ($kind === 'hh') {
            if (!$v['hh']) fail('Hôm nay bạn đã thắp hương hộ ' . $f['name'] . ' rồi');
            $me['hh'] = array_filter($me['hh'] ?? [], function ($d) use ($today) { return $d === $today; });
            $me['hh'][$fid] = $today;
            $res['reward'] = grant($me, HH_REWARD);
            $f['gift'] = ($f['gift'] ?? 0) + HH_REWARD;
            push_news($f, '🙏 ' . $me['name'] . ' vừa thắp hương hộ Am Tu của bạn: +' . HH_REWARD . ' $FROG');
            $res['msg'] = '🙏 Đã thắp hương hộ ' . $f['name'] . ': cả hai cùng +' . HH_REWARD . ' $FROG';
        } elseif ($kind === 'steal') {
            if (($me['sc'][$fid] ?? '') === $today) fail('Hôm nay bạn đã bắt cóc ở Am Tu này rồi');
            if (!$v['steal']) fail('Con Cóc Vàng của ' . $f['name'] . ' chưa đủ béo, quay lại sau nhé');
            $amt = $v['amt'];
            $me['sc'] = array_filter($me['sc'] ?? [], function ($d) use ($today) { return $d === $today; });
            $me['sc'][$fid] = $today;
            if (($f['st_day'] ?? '') !== $today) { $f['st_day'] = $today; $f['st_n'] = 0; }
            $f['st_n']++;
            $f['score'] = round(max(0, $f['score'] - $amt), 4);
            $f['taken'] = ($f['taken'] ?? 0) + $amt;
            push_news($f, '🐸 ' . $me['name'] . ' vừa bắt cóc Con Cóc Vàng của bạn: −' . $amt . ' $FROG. Ghé Am Tu họ bắt lại nhé!');
            $res['reward'] = grant($me, $amt);
            $res['msg'] = '🐸 Bắt được Con Cóc Vàng của ' . $f['name'] . ': +' . $amt . ' $FROG';
        } else fail('Hành động không hợp lệ');
        $save = true;
        $res['friend'] = friend_view($db, $pid, $fid, $now);
        return $res;
    }));
}

/* ---------- Gian Chùa 2D: mọi người cùng có mặt, vái Phật, thỉnh chuông, chào nhau, thả đèn sen ---------- */
const HALL_SEEN = 30;          // giây: quá thời gian này không gửi tín hiệu là rời chùa
const HALL_EV_TTL = 90;        // giây: sự kiện giữ lại để người khác kịp thấy
const HALL_LAN_TTL = 600;      // đèn sen trôi trên hồ 10 phút
const HALL_BOW = [5, 10];      // vái Phật: +5, tối đa 10 lần / ngày
const HALL_BELL = [30, 3];     // thỉnh chuông đồng tâm (2 người trong 15 giây): +30, 3 lần / ngày
const HALL_GREET = [10, 5];    // chào nhau: mỗi bên +10, 5 lần / ngày, 1 lần / người / ngày
const HALL_LAN = [10, 3];      // thả đèn sen: +10, 3 đèn / ngày
$HALL_FILE = "$DIR/hall.json";
function hall_cnt(&$p, $key, $today, $max) {
    if (!isset($p['hall']) || ($p['hall']['d'] ?? '') !== $today) $p['hall'] = ['d' => $today];
    $n = $p['hall'][$key] ?? 0;
    if ($n >= $max) return false;
    $p['hall'][$key] = $n + 1;
    return true;
}
if ($action === 'hall') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $since = max(0, (int)($_POST['since'] ?? 0));
    $peek = !empty($_POST['peek']);
    $hasPos = isset($_POST['x'], $_POST['y']);
    $x = max(0.04, min(0.96, (float)($_POST['x'] ?? 0.5)));
    $y = max(0, min(1, (float)($_POST['y'] ?? 0.5)));
    $ev = preg_replace('/[^a-z]/', '', (string)($_POST['ev'] ?? ''));
    $arg = clean_name_long($_POST['a'] ?? '');
    $to = preg_replace('/[^a-z0-9]/i', '', $_POST['to'] ?? '');
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $since, $peek, $hasPos, $x, $y, $ev, $arg, $to, $now) {
        global $HALL_FILE;
        $fp = fopen($HALL_FILE, 'c+');
        if (!$fp) fail('Gian chùa chưa sẵn sàng', 500);
        flock($fp, LOCK_EX);
        $raw = stream_get_contents($fp);
        $h = $raw ? json_decode($raw, true) : null;
        if (!is_array($h)) $h = ['seq' => 0, 'p' => [], 'ev' => [], 'lan' => []];
        $dirty = false;
        foreach ($h['p'] as $k => $v) if ($now - $v['t'] > HALL_SEEN) { unset($h['p'][$k]); $dirty = true; }
        $h['ev'] = array_values(array_filter($h['ev'], function ($e) use ($now) { return $now - $e['t'] <= HALL_EV_TTL; }));
        $h['lan'] = array_values(array_filter($h['lan'], function ($l) use ($now) { return $now - $l['t'] <= HALL_LAN_TTL; }));
        $res = ['ok' => true, 'reward' => 0];
        $me = ($pid && $tok && check_token($db, $pid, $tok)) ? $pid : '';
        if ($pid && $tok && !$me) $res['relogin'] = true;
        $today = date('Ymd', $now);
        if ($me && !$peek) {
            $p = &$db['players'][$me];
            $cur = $h['p'][$me] ?? ['x' => $x, 'y' => $y, 'le' => 0];
            $h['p'][$me] = ['n' => $p['name'], 'x' => $hasPos ? round($x, 3) : $cur['x'], 'y' => $hasPos ? round($y, 3) : $cur['y'],
                            't' => $now, 'sc' => round($p['score']), 'le' => $cur['le'] ?? 0];
            $dirty = true;
            if ($ev) {
                $push = function ($e) use (&$h, $me, $p, $now) {
                    $h['seq']++;
                    $e = array_merge(['id' => $h['seq'], 'pid' => $me, 'n' => $p['name'], 't' => $now], $e);
                    $h['ev'][] = $e;
                    $h['ev'] = array_slice($h['ev'], -80);
                    return $e;
                };
                if ($now - ($h['p'][$me]['le'] ?? 0) < 2) { $res['ok'] = false; $res['error'] = 'Từ từ thôi, tâm tịnh mới linh 🙏'; }
                elseif ($ev === 'bow') {
                    $push(['k' => 'bow']);
                    if (hall_cnt($p, 'bow', $today, HALL_BOW[1])) { $res['reward'] = grant($p, HALL_BOW[0]); $save = true; }
                } elseif ($ev === 'bell') {
                    $mates = [];
                    foreach ($h['ev'] as $e) if ($e['k'] === 'bell' && $e['pid'] !== $me && $now - $e['t'] <= 15) $mates[$e['pid']] = $e['n'];
                    $combo = count($mates) > 0;
                    $push(['k' => 'bell', 'c' => $combo ? 1 : 0]);
                    if ($combo && hall_cnt($p, 'bell', $today, HALL_BELL[1])) {
                        $res['reward'] = grant($p, HALL_BELL[0]);
                        foreach ($mates as $mp => $mn) {
                            if (!isset($db['players'][$mp])) continue;
                            $q = &$db['players'][$mp];
                            if (hall_cnt($q, 'bell', $today, HALL_BELL[1])) { $q['gift'] = ($q['gift'] ?? 0) + HALL_BELL[0]; push_news($q, '🔔 Bạn và ' . $p['name'] . ' thỉnh chuông đồng tâm: +' . HALL_BELL[0] . ' $FROG'); }
                            unset($q);
                        }
                        $save = true;
                    }
                    $res['combo'] = $combo;
                } elseif ($ev === 'say') {
                    if (preg_match('/^p:[1-6]$/', $arg)) $push(['k' => 'say', 'a' => $arg]);
                    elseif (mb_strlen($arg) < 2) { $res['ok'] = false; $res['error'] = 'Lời chúc quá ngắn'; }
                    elseif ($why = bad_text($arg)) { $res['ok'] = false; $res['error'] = $why; }
                    else $push(['k' => 'say', 'a' => mb_substr($arg, 0, 60)]);
                } elseif ($ev === 'greet') {
                    if (!$to || $to === $me || !isset($h['p'][$to])) { $res['ok'] = false; $res['error'] = 'Người ấy đã rời chùa'; }
                    else {
                        $push(['k' => 'greet', 'to' => $to, 'tn' => $h['p'][$to]['n']]);
                        if (!isset($p['hall']) || ($p['hall']['d'] ?? '') !== $today) $p['hall'] = ['d' => $today];
                        $gr = $p['hall']['gr'] ?? [];
                        if (!in_array($to, $gr, true) && hall_cnt($p, 'greet', $today, HALL_GREET[1]) && isset($db['players'][$to])) {
                            $p['hall']['gr'] = array_merge($gr, [$to]);
                            $res['reward'] = grant($p, HALL_GREET[0]);
                            $db['players'][$to]['gift'] = ($db['players'][$to]['gift'] ?? 0) + HALL_GREET[0];
                            push_news($db['players'][$to], '🙏 ' . $p['name'] . ' chắp tay chào bạn ở Gian Chùa: +' . HALL_GREET[0] . ' $FROG');
                            $save = true;
                        }
                    }
                } elseif ($ev === 'lantern') {
                    if ($arg !== '' && ($why = bad_text($arg))) { $res['ok'] = false; $res['error'] = $why; }
                    elseif (!hall_cnt($p, 'lan', $today, HALL_LAN[1])) { $res['ok'] = false; $res['error'] = 'Mỗi ngày thả tối đa ' . HALL_LAN[1] . ' đèn sen'; }
                    else {
                        $l = ['id' => bin2hex(random_bytes(4)), 'pid' => $me, 'n' => $p['name'], 'a' => mb_substr($arg, 0, 40), 'x' => round(max(0.08, min(0.92, $x)), 3), 't' => $now];
                        $h['lan'][] = $l;
                        $h['lan'] = array_slice($h['lan'], -24);
                        $push(['k' => 'lantern', 'a' => $l['a']]);
                        $res['reward'] = grant($p, HALL_LAN[0]);
                        $save = true;
                    }
                } else { $res['ok'] = false; $res['error'] = 'Hành động không hợp lệ'; }
                if ($res['ok']) $h['p'][$me]['le'] = $now;
            }
            unset($p);
        }
        if ($dirty || $ev) { ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode($h, JSON_UNESCAPED_UNICODE)); fflush($fp); }
        flock($fp, LOCK_UN); fclose($fp);
        $res['me'] = $me;
        $res['n'] = count($h['p']);
        if ($peek) return $res;
        $res['players'] = [];
        foreach ($h['p'] as $k => $v) $res['players'][] = ['pid' => $k, 'n' => $v['n'], 'x' => $v['x'], 'y' => $v['y'], 'sc' => $v['sc'] ?? 0];
        $res['ev'] = array_values(array_filter($h['ev'], function ($e) use ($since, $now) { return $since ? $e['id'] > $since : $now - $e['t'] <= 8; }));
        $res['seq'] = $h['seq'];
        $res['lan'] = array_map(function ($l) use ($now) { return ['id' => $l['id'], 'n' => $l['n'], 'a' => $l['a'], 'x' => $l['x'], 'age' => $now - $l['t']]; }, $h['lan']);
        return $res;
    }));
}

/* ---------- Nhiệm vụ Bổ Củi Công Quả: 1 lần / ngày, phải chơi ít nhất CHOP_MIN_SEC giây ---------- */
const CHOP_REWARD = 50;
const CHOP_MIN_SEC = 5;
if ($action === 'chop') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $kind = (string)($_POST['kind'] ?? '');
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $kind, $now) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        $today = date('Ymd', $now);
        $done = ($p['chop_day'] ?? '') === $today;
        if ($kind === 'status') return ['ok' => true, 'done' => $done];
        if ($done) return ['ok' => false, 'done' => true, 'error' => 'Hôm nay bạn đã bổ củi công quả rồi, mai quay lại nhé 🙏'];
        if ($kind === 'start') { if (date('Ymd', (int)($p['chop_st'] ?? 0)) !== $today) { $p['chop_st'] = $now; $save = true; } return ['ok' => true, 'done' => false]; }
        if ($kind === 'done') {
            $st = (int)($p['chop_st'] ?? 0);
            if (!$st || date('Ymd', $st) !== $today || $now - $st < CHOP_MIN_SEC) fail('Bổ củi chưa xong, thử lại nhé');
            $p['chop_day'] = $today;
            unset($p['chop_st']);
            $save = true;
            return ['ok' => true, 'done' => true, 'reward' => grant($p, CHOP_REWARD)];
        }
        fail('Hành động không hợp lệ');
    }));
}

/* ---------- 4 mini-game Nhiệm Vụ Tu Tập Hằng Ngày (daily_minigames_2d.js) ----------
 * kind=status: trạng thái hôm nay của cả 4 game (+ bổ củi); kind=start: ghi giờ bắt đầu lần đầu trong ngày;
 * kind=done: cộng thưởng 1 lần / game / ngày (giờ Việt Nam), phải chơi ít nhất min giây kể từ lúc bắt đầu. */
const DGAMES = ['tuoi' => [20, 6], 'quet' => [20, 6], 'thien' => [25, 10], 'tung' => [25, 10]];
if ($action === 'dgame') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $kind = (string)($_POST['kind'] ?? '');
    $game = (string)($_POST['g'] ?? '');
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $kind, $game, $now) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        $today = date('Ymd', $now);
        if (!isset($p['dg']) || ($p['dg']['d'] ?? '') !== $today) $p['dg'] = ['d' => $today, 'done' => [], 'st' => []];
        if ($kind === 'status') {
            $done = $p['dg']['done'];
            if (($p['chop_day'] ?? '') === $today) $done[] = 'chop';
            return ['ok' => true, 'done' => array_values($done)];
        }
        if (!isset(DGAMES[$game])) fail('Trò chơi không hợp lệ');
        list($reward, $min) = DGAMES[$game];
        if (in_array($game, $p['dg']['done'], true)) return ['ok' => false, 'done' => true, 'error' => 'Hôm nay bạn đã hoàn thành nhiệm vụ này rồi, mai quay lại nhé 🙏'];
        if ($kind === 'start') {
            if (empty($p['dg']['st'][$game])) { $p['dg']['st'][$game] = $now; $save = true; }
            return ['ok' => true, 'done' => false];
        }
        if ($kind === 'done') {
            $st = (int)($p['dg']['st'][$game] ?? 0);
            if (!$st || $now - $st < $min) fail('Nhiệm vụ chưa xong, chơi tiếp nhé');
            $p['dg']['done'][] = $game;
            $save = true;
            return ['ok' => true, 'done' => true, 'reward' => grant($p, $reward)];
        }
        fail('Hành động không hợp lệ');
    }));
}

/* ---------- Quà mở màn 100 Công Đức: mỗi người chơi (Telegram hoặc web) chỉ nhận 1 lần ---------- */
if ($action === 'welcome') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $peek = !empty($_POST['peek']);
    $lang = preg_replace('/[^a-z]/', '', strtolower(substr((string)($_POST['lang'] ?? ''), 0, 2)));
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $peek, $lang, $now) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        if ($lang && in_array($lang, ['vi', 'en', 'ru', 'zh', 'ko', 'id'], true) && ($p['lang'] ?? '') !== $lang) { $p['lang'] = $lang; $save = true; }
        if (!empty($p['wel']) || ($p['created'] ?? 0) < WELCOME_SINCE) return ['ok' => false, 'claimed' => true, 'old' => empty($p['wel'])];
        if ($peek) return ['ok' => true, 'claimed' => false];
        $p['wel'] = $now;
        $save = true;
        return ['ok' => true, 'reward' => grant($p, WELCOME_GIFT)];
    }));
}

/* ---------- Lắc Quẻ Ngay: giới hạn mỗi ngày ---------- */
if ($action === 'que') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $now) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        $p = &$db['players'][$pid];
        $today = date('Ymd', $now);
        if (($p['que_day'] ?? '') !== $today) { $p['que_day'] = $today; $p['que_n'] = 0; }
        if ($p['que_n'] >= QUE_DAY) out(['ok' => false, 'error' => 'Hôm nay bạn đã lắc đủ ' . QUE_DAY . ' quẻ rồi, mai quay lại nhé!', 'left' => 0]);
        $p['que_n']++;
        $save = true;
        return ['ok' => true, 'left' => QUE_DAY - $p['que_n']];
    }));
}

/* ---------- Voucher 1 giờ chơi net FrogGaming (máy chủ cấp mã, quán xác nhận) ---------- */
if ($action === 'voucher') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    $src = ($_POST['src'] ?? '') === 'koi' ? 'koi' : 'wheel';
    out(db_tx(function (&$db, &$save) use ($pid, $tok, $src, $now) {
        global $VOU_FILE;
        if (!VOUCHER_ON) return ['ok' => true, 'won' => false, 'why' => 'off'];
        if (!check_token($db, $pid, $tok)) fail('Đăng nhập để nhận voucher', 401);
        $p = &$db['players'][$pid];
        if ($now - ($p['vou_t'] ?? 0) < VOUCHER_GAP) return ['ok' => true, 'won' => false, 'why' => 'gap'];
        $list = is_file($VOU_FILE) ? json_decode(file_get_contents($VOU_FILE), true) : [];
        if (!is_array($list)) $list = [];
        $today = date('Ymd', $now); $n = 0;
        foreach ($list as $v) if (date('Ymd', $v['t']) === $today) $n++;
        if ($n >= VOUCHER_DAY) return ['ok' => true, 'won' => false, 'why' => 'cap'];
        if (random_int(1, 100) > 50) return ['ok' => true, 'won' => false, 'why' => 'luck'];
        $alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $code = 'FG-';
        for ($i = 0; $i < 6; $i++) $code .= $alpha[random_int(0, strlen($alpha) - 1)];
        $exp = $now + VOUCHER_DAYS_VALID * 86400;
        array_unshift($list, ['code' => $code, 'pid' => $pid, 'name' => $p['name'], 't' => $now, 'exp' => $exp, 'src' => $src, 'used' => false]);
        file_put_contents($VOU_FILE, json_encode(array_slice($list, 0, 2000), JSON_UNESCAPED_UNICODE), LOCK_EX);
        $p['vou_t'] = $now; $save = true;
        return ['ok' => true, 'won' => true, 'code' => $code, 'name' => $p['name'], 'exp' => date('d/m/Y', $exp)];
    }));
}
if ($action === 'vcheck') {
    $code = strtoupper(preg_replace('/[^A-Z0-9-]/i', '', $_GET['code'] ?? ''));
    $list = is_file($VOU_FILE) ? json_decode(file_get_contents($VOU_FILE), true) : [];
    foreach ((array)$list as $v) {
        if ($v['code'] === $code) out(['ok' => true, 'valid' => !$v['used'] && time() < $v['exp'], 'name' => $v['name'], 'issued' => date('d/m/Y H:i', $v['t']), 'exp' => date('d/m/Y', $v['exp']), 'used' => $v['used']]);
    }
    out(['ok' => true, 'valid' => false]);
}

if ($action === 'care') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_POST['pid'] ?? '');
    $tok = (string)($_POST['tok'] ?? '');
    out(db_tx(function (&$db, &$save) use ($pid, $tok) {
        if (!check_token($db, $pid, $tok)) fail('Phiên đăng nhập hết hạn', 401);
        return ['ok' => true, 'care' => care_view($db['players'][$pid])];
    }, false));
}

if ($action === 'lanterns') {
    $pid = preg_replace('/[^a-z0-9]/i', '', $_GET['pid'] ?? '');
    $out = [];
    foreach (lan_load() as $l) { if (time() - $l['t'] > 86400 * 2) break; $out[] = lan_public($l, $pid); if (count($out) >= 30) break; }
    out(['ok' => true, 'lanterns' => $out]);
}

fail('Yêu cầu không hợp lệ');
