/* Chùa Ếch - Telegram Mini App: ngôn ngữ, lời chào Sư Thầy Ếch, quà mở màn, rung khi gõ mõ.
 * Chạy được cả trong Telegram lẫn trình duyệt thường. Công Đức / $FROG chỉ là điểm trong game. */
(function () {
    'use strict';
    var tg = window.Telegram && window.Telegram.WebApp;
    var inTg = !!(tg && tg.initData);
    var tgUser = (inTg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
    var LANGS = ['vi', 'en', 'ru', 'zh', 'ko', 'id'];
    var LANG_NAMES = { vi: '🇻🇳 Tiếng Việt', en: '🇬🇧 English', ru: '🇷🇺 Русский', zh: '🇨🇳 中文', ko: '🇰🇷 한국어', id: '🇮🇩 Bahasa Indonesia' };
    var LS_LANG = 'fv_lang', LS_GIFT = 'fv_gift100';
    var GIFT = 100;

    if (inTg) { try { tg.ready(); tg.expand(); } catch (e) {} }

    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    function G() { return window.__fvGame; }
    function norm(c) { c = String(c || '').toLowerCase().slice(0, 2); return LANGS.indexOf(c) >= 0 ? c : ''; }

    /* Ngôn ngữ: chọn tay > Telegram language_code (mặc định en) > trình duyệt thường giữ tiếng Việt */
    var lang = norm(ls(LS_LANG)) || (inTg ? (norm(tgUser && tgUser.language_code) || 'en') : 'vi');

    var T = {
        vi: { hi: 'Mô Phật, chào {name}!', body: 'Sư Thầy Ếch mừng thí chủ lần đầu ghé Chùa Ếch. Gõ mõ để tích Công Đức, đào $FROG mỗi ngày và cùng mọi người lên Bảng Vàng.', gift: 'Quà mở màn', unit: 'Công Đức', btn: '🙏 Nhận lộc & gõ mõ', note: 'Công Đức và $FROG là điểm trong game, không phải tiền.', got: '🎁 +100 Công Đức mở màn đã vào túi!', back: '🐸 Mừng {name} quay lại chùa!', friend: 'thí chủ', lang: 'Ngôn ngữ', monk: 'Sư Thầy Ếch' },
        en: { hi: 'Namo, welcome {name}!', body: 'Master Frog Monk greets you on your first visit to the Frog Temple. Tap the wooden fish to earn Merit, mine $FROG every day and climb the Golden Board.', gift: 'Welcome gift', unit: 'Merit', btn: '🙏 Accept & start tapping', note: 'Merit and $FROG are in-game points, not money.', got: '🎁 +100 welcome Merit added!', back: '🐸 Welcome back, {name}!', friend: 'friend', lang: 'Language', monk: 'Master Frog Monk' },
        ru: { hi: 'Намо, добро пожаловать, {name}!', body: 'Мастер-монах Лягушка приветствует вас в Храме Лягушки. Стучите в деревянную рыбу, копите Заслуги, добывайте $FROG каждый день и поднимайтесь в Золотом рейтинге.', gift: 'Приветственный подарок', unit: 'Заслуг', btn: '🙏 Принять и начать', note: 'Заслуги и $FROG — игровые очки, а не деньги.', got: '🎁 +100 приветственных Заслуг начислено!', back: '🐸 С возвращением, {name}!', friend: 'друг', lang: 'Язык', monk: 'Мастер Лягушка' },
        zh: { hi: '南无，欢迎你，{name}！', body: '青蛙法师欢迎你第一次来到青蛙寺。敲木鱼积功德，每天挖 $FROG，和大家一起登上金榜。', gift: '见面礼', unit: '功德', btn: '🙏 领取并开始敲木鱼', note: '功德和 $FROG 只是游戏积分，不是金钱。', got: '🎁 已获得 +100 见面功德！', back: '🐸 欢迎回来，{name}！', friend: '施主', lang: '语言', monk: '青蛙法师' },
        ko: { hi: '나무, 환영합니다 {name}님!', body: '개구리 스님이 개구리 사찰에 처음 오신 것을 환영합니다. 목탁을 두드려 공덕을 쌓고, 매일 $FROG를 채굴하며 황금 순위에 올라 보세요.', gift: '환영 선물', unit: '공덕', btn: '🙏 받고 목탁 치기', note: '공덕과 $FROG는 게임 포인트이며 돈이 아닙니다.', got: '🎁 환영 공덕 +100 지급 완료!', back: '🐸 다시 오신 것을 환영합니다, {name}님!', friend: '친구', lang: '언어', monk: '개구리 스님' },
        id: { hi: 'Namo, selamat datang {name}!', body: 'Biksu Katak menyambutmu di kunjungan pertama ke Kuil Katak. Ketuk ikan kayu untuk mengumpulkan Pahala, tambang $FROG setiap hari dan naik ke Papan Emas.', gift: 'Hadiah pembuka', unit: 'Pahala', btn: '🙏 Terima & mulai mengetuk', note: 'Pahala dan $FROG adalah poin game, bukan uang.', got: '🎁 +100 Pahala pembuka sudah masuk!', back: '🐸 Selamat datang kembali, {name}!', friend: 'teman', lang: 'Bahasa', monk: 'Biksu Katak' }
    };
    function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || ''; }

    /* Chữ giao diện chính: tiếng Việt gốc -> [en, ru, zh, ko, id] */
    var UI = {
        'Sảnh Chùa': ['Temple Hall', 'Зал храма', '寺院大殿', '사찰 본당', 'Aula Kuil'],
        'Hòm Công Đức': ['Merit Box', 'Ящик заслуг', '功德箱', '공덕함', 'Kotak Pahala'],
        'Sổ Công Đức': ['Merit Book', 'Книга заслуг', '功德簿', '공덕부', 'Buku Pahala'],
        'Pháp Bảo & Quẻ': ['Relics & Fortunes', 'Реликвии и гадания', '法宝与灵签', '법보 & 점괘', 'Pusaka & Ramalan'],
        'Đăng nhập': ['Log in', 'Войти', '登录', '로그인', 'Masuk'],
        'Tiếng': ['Sound', 'Звук', '声音', '소리', 'Suara'],
        'Danh hiệu:': ['Title:', 'Титул:', '称号：', '칭호:', 'Gelar:'],
        '🏆 Xếp hạng >': ['🏆 Ranking >', '🏆 Рейтинг >', '🏆 排行 >', '🏆 순위 >', '🏆 Peringkat >'],
        'Tổng Công Đức Tích Lũy ($FROG)': ['Total Merit ($FROG)', 'Всего заслуг ($FROG)', '累计功德 ($FROG)', '누적 공덕 ($FROG)', 'Total Pahala ($FROG)'],
        'Đào tự động:': ['Auto-mining:', 'Автодобыча:', '自动挖矿：', '자동 채굴:', 'Tambang otomatis:'],
        'Gõ mõ:': ['Per tap:', 'За удар:', '每次敲：', '탭당:', 'Per ketukan:'],
        '/lần': ['/tap', '/удар', '/次', '/회', '/ketuk'],
        '👆 Chạm để gõ mõ • Đã gõ': ['👆 Tap to strike •', '👆 Нажмите, чтобы ударить • Ударов:', '👆 点击敲木鱼 • 已敲', '👆 탭해서 목탁 치기 • 친 횟수', '👆 Ketuk untuk memukul • Sudah'],
        'tiếng': ['taps', 'раз', '声', '번', 'kali'],
        '🧘 Thanh Tâm Tịnh (Đầy 100% = x2 Tốc Độ 30s)': ['🧘 Pure Mind (100% = x2 speed for 30s)', '🧘 Чистый ум (100% = x2 скорость на 30 с)', '🧘 清净心（满100% = 30秒双倍速度）', '🧘 청정심 (100% = 30초간 2배 속도)', '🧘 Pikiran Jernih (100% = x2 kecepatan 30 dtk)'],
        'Còn lại': ['Left', 'Осталось', '剩余', '남음', 'Sisa'],
        '🎁 Nhiệm Vụ Tu Tập Hằng Ngày': ['🎁 Daily Practice Quests', '🎁 Ежедневные задания', '🎁 每日修行任务', '🎁 일일 수행 퀘스트', '🎁 Misi Latihan Harian'],
        'Nhận thưởng tức thì': ['Instant rewards', 'Мгновенная награда', '即时奖励', '즉시 보상', 'Hadiah instan'],
        'Ngôi chùa vui của FrogVu': ["FrogVu's happy temple", 'Весёлый храм FrogVu', 'FrogVu 的快乐寺庙', 'FrogVu의 즐거운 사찰', 'Kuil ceria FrogVu'],
        'Chùa Ếch': ['Frog Temple', 'Храм Лягушки', '青蛙寺', '개구리 사찰', 'Kuil Katak'],
        'Gõ mõ an vui, tích lộc mỗi ngày': ['Tap the wooden fish, gather blessings daily', 'Стучите в рыбу и копите удачу каждый день', '敲木鱼，天天积福', '목탁 치며 매일 복을 쌓아요', 'Ketuk ikan kayu, kumpulkan berkah tiap hari'],
        'Ghé vào gõ vài tiếng mõ, thắp nén hương,': ['Drop by, tap the wooden fish, light some incense,', 'Загляните, постучите в рыбу, зажгите благовония,', '进来敲几下木鱼，点一炷香，', '들러서 목탁을 치고 향을 피우고,', 'Mampir, ketuk ikan kayu, nyalakan dupa,'],
        'thả chiếc đèn hoa đăng rồi đi tiếp ngày của mình.': ['float a lantern, then carry on with your day.', 'пустите фонарик по воде и продолжайте свой день.', '放一盏河灯，再继续你的一天。', '연등을 띄운 뒤 하루를 이어가세요.', 'lepaskan lentera, lalu lanjutkan harimu.'],
        'Hôm nay chùa gọi bạn là': ['Today the temple calls you', 'Сегодня храм зовёт вас', '今天寺里叫你', '오늘 사찰이 부르는 당신의 법명', 'Hari ini kuil memanggilmu'],
        'Mỗi ngày một pháp danh mới': ['A new dharma name every day', 'Каждый день новое имя', '每天一个新法名', '매일 새로운 법명', 'Nama dharma baru setiap hari'],
        '🙏 Bước vào chùa': ['🙏 Enter the temple', '🙏 Войти в храм', '🙏 进入寺庙', '🙏 사찰에 들어가기', '🙏 Masuk ke kuil'],
        'Nên đeo tai nghe để nghe tiếng mõ và nhạc thiền': ['Headphones recommended for the wooden fish and zen music', 'Лучше в наушниках: звук рыбы и музыка дзен', '建议戴耳机聆听木鱼和禅乐', '이어폰으로 목탁 소리와 명상 음악을 들어 보세요', 'Pakai headphone untuk suara ikan kayu dan musik zen']
    };
    var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1 };
    var touched = [];

    function trNode(n) {
        var cur = n.nodeValue, raw = cur.trim();
        if (!raw) return;
        var orig = n.__fvVi;
        if (orig !== undefined && raw !== n.__fvShown) { orig = undefined; n.__fvVi = undefined; }   // game đã ghi chữ mới
        var key = orig !== undefined ? orig : raw;
        var row = UI[key];
        if (!row) return;
        var i = LANGS.indexOf(lang) - 1;
        var out = i < 0 ? key : (row[i] == null ? key : row[i]);
        if (orig === undefined) { n.__fvVi = key; touched.push(n); }
        n.__fvShown = out.trim();
        if (out.trim() !== raw) n.nodeValue = cur.replace(raw, out);
    }
    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { trNode(root); return; }
        if (root.nodeType !== 1 || SKIP[root.tagName] || root.id === 'gioi-thieu-game') return;
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function (n) { var p = n.parentNode; return p && !SKIP[p.tagName] && !(p.closest && p.closest('#gioi-thieu-game')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }
        });
        var n; while ((n = w.nextNode())) trNode(n);
    }
    var pending = [], timer = 0;
    function queue(nodes) {
        if (lang === 'vi' && !touched.length) return;
        for (var i = 0; i < nodes.length; i++) pending.push(nodes[i]);
        if (!timer) timer = setTimeout(function () { timer = 0; var p = pending; pending = []; for (var j = 0; j < p.length; j++) if (p[j].isConnected) walk(p[j]); }, 120);
    }
    function applyLang() {
        document.documentElement.setAttribute('data-fv-lang', lang);
        touched = touched.filter(function (n) { return n.isConnected; });
        touched.forEach(trNode);
        walk(document.body);
        var b = document.getElementById('fvLangBtn');
        if (b) { b.textContent = lang.toUpperCase(); b.title = t('lang'); b.setAttribute('aria-label', t('lang')); }
    }

    function haptic(kind) {
        try {
            if (inTg && tg.HapticFeedback) { if (kind === 'ok') tg.HapticFeedback.notificationOccurred('success'); else if (kind === 'sel') tg.HapticFeedback.selectionChanged(); else tg.HapticFeedback.impactOccurred(kind || 'medium'); }
            else if (kind === 'ok' && navigator.vibrate) navigator.vibrate([12, 40, 20]);
        } catch (e) {}
    }

    /* ---------- CSS ---------- */
    var css = document.createElement('style');
    css.textContent = '#audioText{display:none}' +   /* chừa chỗ cho nút ngôn ngữ trên thanh đầu */
        '#fvLangBtn{min-width:30px;height:30px;padding:0 6px;border-radius:999px;background:#2a120e;border:1px solid rgba(232,184,74,.5);color:#fcd34d;font:800 10px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:2px;cursor:pointer;flex-shrink:0}' +
        '#fvLangBtn:active{transform:scale(.9)}' +
        '#fvLangMenu{position:fixed;z-index:9950;min-width:190px;background:#1f0c08;border:1px solid rgba(232,184,74,.55);border-radius:14px;padding:6px;box-shadow:0 12px 40px rgba(0,0,0,.6)}' +
        '#fvLangMenu .h{font:700 10px system-ui,sans-serif;letter-spacing:.15em;text-transform:uppercase;color:rgba(232,184,74,.75);padding:6px 10px 4px}' +
        '#fvLangMenu button{display:block;width:100%;text-align:left;padding:9px 10px;border:0;border-radius:9px;background:transparent;color:#f3e7cf;font:600 14px system-ui,sans-serif;cursor:pointer}' +
        '#fvLangMenu button.on{background:rgba(232,184,74,.18);color:#fcd34d}' +
        '#fvLangMenu button:hover{background:rgba(232,184,74,.12)}' +
        '#fvMonkHi{position:fixed;inset:0;z-index:9900;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(12,4,2,.78);backdrop-filter:blur(4px);transition:opacity .4s}' +
        '#fvMonkHi .bx{position:relative;max-width:360px;width:100%;background:linear-gradient(180deg,#3a170f,#1f0c08);border:1px solid rgba(232,184,74,.6);border-radius:22px;padding:58px 20px 20px;text-align:center;color:#f3e7cf;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 4px rgba(127,29,29,.35);animation:fvMonkIn .5s cubic-bezier(.2,1.4,.4,1)}' +
        '#fvMonkHi .av{position:absolute;left:50%;top:-46px;transform:translateX(-50%);width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#4ade80,#166534);border:3px solid #fcd34d;display:flex;align-items:center;justify-content:center;font-size:56px;box-shadow:0 0 30px rgba(252,211,77,.45)}' +
        '#fvMonkHi .av i{position:absolute;bottom:-6px;right:-4px;font-style:normal;font-size:30px}' +
        '#fvMonkHi .who{font:700 10px system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:rgba(232,184,74,.8)}' +
        '#fvMonkHi h3{margin:6px 0 8px;font:600 22px/1.25 "Noto Serif",Georgia,serif;color:#fcd34d}' +
        '#fvMonkHi p{margin:0;font-size:14px;line-height:1.6}' +
        '#fvMonkHi .gf{margin:16px auto 0;padding:10px 14px;border-radius:14px;background:rgba(232,184,74,.12);border:1px dashed rgba(232,184,74,.6)}' +
        '#fvMonkHi .gf small{display:block;font-size:11px;color:rgba(243,231,207,.75)}' +
        '#fvMonkHi .gf b{font:800 26px system-ui,sans-serif;color:#fcd34d}' +
        '#fvMonkHi .go{margin-top:16px;width:100%;padding:13px;border-radius:999px;border:0;background:linear-gradient(180deg,#f4cf6c,#d9a43a);color:#2b1606;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 6px 22px rgba(232,184,74,.35)}' +
        '#fvMonkHi .go[disabled]{opacity:.6}' +
        '#fvMonkHi .nt{margin-top:10px;font-size:11px;color:rgba(243,231,207,.55)}' +
        '#fvMonkHi .lg{position:absolute;top:10px;right:10px}' +
        '@keyframes fvMonkIn{from{transform:scale(.8);opacity:0}to{transform:none;opacity:1}}';
    document.head.appendChild(css);

    /* ---------- Nút đổi ngôn ngữ ở góc trên ---------- */
    function openMenu(anchor) {
        var old = document.getElementById('fvLangMenu');
        if (old) { old.remove(); return; }
        var m = document.createElement('div'); m.id = 'fvLangMenu'; m.setAttribute('role', 'menu');
        var h = '<div class="h">🌐 ' + t('lang') + '</div>';
        LANGS.forEach(function (c) { h += '<button type="button" role="menuitemradio" aria-checked="' + (c === lang) + '" data-l="' + c + '" class="' + (c === lang ? 'on' : '') + '">' + LANG_NAMES[c] + '</button>'; });
        m.innerHTML = h;
        document.body.appendChild(m);
        var r = anchor.getBoundingClientRect();
        m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 6) + 'px';
        m.style.left = Math.max(8, Math.min(window.innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + 'px';
        m.addEventListener('click', function (e) {
            var b = e.target.closest('button[data-l]'); if (!b) return;
            setLang(b.getAttribute('data-l'));
            m.remove();
        });
        setTimeout(function () {
            document.addEventListener('click', function close(e) { if (!m.contains(e.target) && e.target !== anchor) { m.remove(); } document.removeEventListener('click', close, true); }, true);
        }, 0);
    }
    function setLang(c) {
        c = norm(c); if (!c) return;
        lang = c; ls(LS_LANG, c); haptic('sel');
        applyLang();
        var hi = document.getElementById('fvMonkHi'); if (hi && hi.__fill) hi.__fill();
        if (window.__fvApi && window.__fvAuthed) window.__fvApi('welcome', { peek: 1, lang: c });
    }
    function mountLangBtn() {
        if (document.getElementById('fvLangBtn')) return true;
        var login = document.getElementById('fvLoginBtn');
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'fvLangBtn';
        b.addEventListener('click', function (e) { e.stopPropagation(); openMenu(b); });
        if (login && login.parentNode) login.parentNode.insertBefore(b, login);
        else { b.style.cssText = 'position:fixed;top:calc(8px + env(safe-area-inset-top));right:8px;z-index:9850'; document.body.appendChild(b); }
        return true;
    }

    /* ---------- Rung khi gõ mõ ---------- */
    function bindHaptic() {
        var z = document.getElementById('frogTapZone');
        if (!z) return false;
        if (inTg) z.addEventListener('pointerdown', function () { haptic('medium'); }, { passive: true });
        return true;
    }

    /* ---------- Hộp thoại Sư Thầy Ếch chào người chơi mới ---------- */
    function playerName() {
        var n = tgUser && (tgUser.first_name || tgUser.username);
        if (!n && window.__fvAuthInfo && window.__fvAuthInfo.name) n = window.__fvAuthInfo.name;
        return n ? String(n).slice(0, 32) : t('friend');
    }
    function showDialog(onClaim) {
        if (document.getElementById('fvMonkHi')) return;
        var w = document.createElement('div'); w.id = 'fvMonkHi'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
        w.innerHTML = '<div class="bx"><div class="av">🐸<i>📿</i></div>' +
            '<div class="lg"><button type="button" id="fvLangBtn2" style="min-width:32px;height:28px;padding:0 8px;border-radius:999px;background:#2a120e;border:1px solid rgba(232,184,74,.5);color:#fcd34d;font:800 10px system-ui,sans-serif;cursor:pointer"></button></div>' +
            '<div class="who"></div><h3></h3><p class="bd"></p>' +
            '<div class="gf"><small class="gl"></small><b>+' + GIFT + '</b> <span class="un"></span></div>' +
            '<button type="button" class="go"></button><div class="nt"></div></div>';
        document.body.appendChild(w);
        var q = function (s) { return w.querySelector(s); };
        w.__fill = function () {
            q('.who').textContent = t('monk');
            q('h3').textContent = t('hi').replace('{name}', playerName());
            q('.bd').textContent = t('body');
            q('.gl').textContent = t('gift');
            q('.un').textContent = t('unit');
            q('.go').textContent = t('btn');
            q('.nt').textContent = t('note');
            q('#fvLangBtn2').textContent = '🌐 ' + lang.toUpperCase();
        };
        w.__fill();
        q('#fvLangBtn2').addEventListener('click', function (e) { e.stopPropagation(); openMenu(this); });
        haptic('ok');
        try { if (G()) G().bell(); } catch (e) {}
        q('.go').addEventListener('click', function () {
            var btn = this; btn.disabled = true;
            Promise.resolve(onClaim()).then(function () {
                w.style.opacity = '0'; setTimeout(function () { w.remove(); }, 400);
            });
        });
    }
    function grantLocal() {
        ls(LS_GIFT, '1');
        haptic('ok');
        if (G()) { G().reward(GIFT, t('got')); G().save(); }
    }
    function claim() {
        if (window.__fvApi && window.__fvAuthed) {
            return window.__fvApi('welcome', { lang: lang }).then(function (r) {
                if (r && r.ok) { grantLocal(); }
                else if (r && r.claimed) { ls(LS_GIFT, '1'); if (G()) G().toast(t('back').replace('{name}', playerName())); }
                else grantLocal();   // lỗi mạng: vẫn tặng ở máy, máy chủ có dư GRACE khi đồng bộ
            });
        }
        grantLocal();
    }
    function waitFor(test, ms, step) {
        return new Promise(function (res) {
            var t0 = Date.now();
            (function loop() { if (test()) return res(true); if (Date.now() - t0 > ms) return res(false); setTimeout(loop, step || 250); })();
        });
    }
    function welcomeFlow() {
        if (ls(LS_GIFT) === '1') return;
        var st = G() && G().getState();
        if (!inTg && st && (st.tapCount || 0) > 0) { ls(LS_GIFT, '1'); return; }   // người chơi cũ trên web
        // Chờ màn chào "Bước vào chùa" đóng rồi mới mời Sư Thầy ra
        waitFor(function () { return !document.getElementById('fvWelcome'); }, 30 * 60 * 1000, 300).then(function () {
            if (!inTg) {
                if (!window.__fvAuthed) return showDialog(claim);
                return window.__fvApi('welcome', { peek: 1, lang: lang }).then(function (r) {
                    if (r && r.claimed) { ls(LS_GIFT, '1'); return; }
                    showDialog(claim);
                });
            }
            // Trong Telegram: chờ đăng nhập xong (tránh tiến trình máy chủ ghi đè quà), rồi hỏi máy chủ đã nhận chưa
            waitFor(function () { return !!window.__fvAuthed; }, 12000).then(function (ok) {
                if (!ok) return showDialog(claim);
                window.__fvApi('welcome', { peek: 1, lang: lang }).then(function (r) {
                    if (r && r.claimed) { ls(LS_GIFT, '1'); if (G()) G().toast(t('back').replace('{name}', playerName())); return; }
                    showDialog(claim);
                });
            });
        });
    }

    function start() {
        if (!G() || !document.getElementById('frogTapZone')) { setTimeout(start, 200); return; }
        mountLangBtn();
        bindHaptic();
        applyLang();
        new MutationObserver(function (ms) {
            var nodes = [];
            ms.forEach(function (m) { if (m.type === 'characterData') nodes.push(m.target); else for (var i = 0; i < m.addedNodes.length; i++) nodes.push(m.addedNodes[i]); });
            if (nodes.length) queue(nodes);
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
        welcomeFlow();
    }
    window.__fvLang = { get: function () { return lang; }, set: setLang, t: t };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
