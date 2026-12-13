/* Chùa Ếch - Nhiệm vụ hằng ngày "🪵 Bổ Củi Công Quả": mini-game căn nhịp vung rìu bổ 10 khúc củi.
 * Viết lại component WoodChoppingCanvas (React) bằng canvas JS thuần.
 * Đăng nhập: máy chủ ghi nhận 1 lần / ngày (api.php action=chop). Chưa đăng nhập: lưu theo ngày trên máy.
 * $FROG / Công Đức chỉ là điểm trong game. */
(function () {
    'use strict';
    var TARGET = 10, REWARD = 50;
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function authed() { return !!(window.__fvAuthed && window.__fvAuthInfo); }
    function api(a, d) { return window.__fvApi ? window.__fvApi(a, d) : Promise.resolve({ ok: false, error: 'Chưa sẵn sàng' }); }
    function today() { var d = new Date(Date.now() + 7 * 3600 * 1000); return d.toISOString().slice(0, 10).replace(/-/g, ''); }   // ngày theo giờ Việt Nam
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    var tg = window.Telegram && window.Telegram.WebApp, inTg = !!(tg && tg.initData);
    function haptic(k) { try { if (inTg && tg.HapticFeedback) { if (k === 'ok') tg.HapticFeedback.notificationOccurred('success'); else tg.HapticFeedback.impactOccurred(k); } } catch (e) {} }

    var TX = {
        vi: { title: '🪵 Bổ Củi Công Quả', sub: '{n}/10 khúc', go: '🪓 Bổ củi', done: '✓ Đã Nhận', swing: '🪓 Chạm Để Vung Rìu', fin: '✓ Hoàn Thành Công Quả!', hint: 'Chạm khi kim vào vùng vàng để chẻ đôi một nhát', perfect: 'PERFECT!', crack: 'NỨT GỖ!', miss: 'TRƯỢT!', got: '🪵 Bổ củi công quả xong: +{r} $FROG!', again: 'Hôm nay bạn đã bổ củi công quả rồi, mai quay lại nhé 🙏' },
        en: { title: '🪵 Temple Woodchopping', sub: '{n}/10 logs', go: '🪓 Chop', done: '✓ Claimed', swing: '🪓 Tap to swing', fin: '✓ Service complete!', hint: 'Tap when the needle is in the gold zone to split in one blow', perfect: 'PERFECT!', crack: 'CRACKED!', miss: 'MISS!', got: '🪵 Woodchopping done: +{r} $FROG!', again: 'You already chopped wood today, come back tomorrow 🙏' },
        ru: { title: '🪵 Колка дров для храма', sub: '{n}/10 поленьев', go: '🪓 Колоть', done: '✓ Получено', swing: '🪓 Нажмите, чтобы рубить', fin: '✓ Работа выполнена!', hint: 'Нажмите, когда стрелка в золотой зоне, чтобы расколоть с одного удара', perfect: 'ИДЕАЛЬНО!', crack: 'ТРЕЩИНА!', miss: 'МИМО!', got: '🪵 Дрова наколоты: +{r} $FROG!', again: 'Сегодня вы уже кололи дрова, приходите завтра 🙏' },
        zh: { title: '🪵 劈柴功课', sub: '{n}/10 段', go: '🪓 劈柴', done: '✓ 已领取', swing: '🪓 点击挥斧', fin: '✓ 功课完成！', hint: '指针进入金色区域时点击，一斧劈开', perfect: '完美！', crack: '裂开了！', miss: '没劈中！', got: '🪵 劈柴完成：+{r} $FROG！', again: '今天已经劈过柴了，明天再来 🙏' },
        ko: { title: '🪵 사찰 장작 패기', sub: '{n}/10 토막', go: '🪓 장작 패기', done: '✓ 받음', swing: '🪓 탭해서 도끼 휘두르기', fin: '✓ 울력 완료!', hint: '바늘이 금색 구간에 있을 때 탭하면 한 번에 쪼개져요', perfect: 'PERFECT!', crack: '금 갔다!', miss: '빗나감!', got: '🪵 장작 패기 완료: +{r} $FROG!', again: '오늘은 이미 장작을 팼어요. 내일 다시 오세요 🙏' },
        id: { title: '🪵 Membelah Kayu Kuil', sub: '{n}/10 batang', go: '🪓 Belah', done: '✓ Diterima', swing: '🪓 Ketuk untuk mengayun', fin: '✓ Tugas selesai!', hint: 'Ketuk saat jarum di zona emas untuk membelah sekali tebas', perfect: 'SEMPURNA!', crack: 'RETAK!', miss: 'MELESET!', got: '🪵 Membelah kayu selesai: +{r} $FROG!', again: 'Hari ini kamu sudah membelah kayu, kembali besok ya 🙏' }
    };
    function t(k) { var l = window.__fvLang && window.__fvLang.get(); return ((TX[l] || TX.vi)[k]) || TX.vi[k]; }

    /* ---------- trạng thái theo ngày ---------- */
    function prog() { var o = null; try { o = JSON.parse(ls('fv_chop') || 'null'); } catch (e) {} if (!o || o.d !== today()) o = { d: today(), n: 0, done: false }; return o; }
    function saveProg(o) { ls('fv_chop', JSON.stringify(o)); }
    var srvDone = null;   // kết quả máy chủ cho hôm nay (khi đã đăng nhập)
    function isDone() { return prog().done || srvDone === today(); }

    /* ---------- âm thanh (Web Audio), tắt theo nút loa trên header ---------- */
    var ac = null;
    function soundOn() { var i = $('audioIcon'); return !i || i.textContent.indexOf('🔇') < 0; }
    function ctx() { if (!soundOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
    function noise(a, dur) { var b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); var s = a.createBufferSource(); s.buffer = b; return s; }
    function env(a, node, t0, peak, dur) { var g = a.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); node.connect(g); g.connect(a.destination); return g; }
    function sndChop() {   // cốc / bốp: tiếng gỗ đặc
        var a = ctx(); if (!a) return; var t0 = a.currentTime;
        var o = a.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(240, t0); o.frequency.exponentialRampToValueAtTime(90, t0 + 0.12);
        env(a, o, t0, 0.5, 0.16); o.start(t0); o.stop(t0 + 0.18);
        var n = noise(a, 0.08), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.4; n.connect(f); env(a, f, t0, 0.35, 0.08); n.start(t0);
    }
    function sndCrack() {  // rắc: gỗ chẻ đôi
        var a = ctx(); if (!a) return; var t0 = a.currentTime;
        sndChop();
        for (var i = 0; i < 4; i++) {
            var n = noise(a, 0.05), f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800 + i * 500;
            n.connect(f); env(a, f, t0 + 0.03 + i * 0.035, 0.28 - i * 0.04, 0.05); n.start(t0 + 0.03 + i * 0.035);
        }
    }
    function sndMiss() {
        var a = ctx(); if (!a) return; var t0 = a.currentTime;
        var n = noise(a, 0.22), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(1600, t0 + 0.2); f.Q.value = 0.8;
        n.connect(f); env(a, f, t0, 0.12, 0.22); n.start(t0);
    }

    /* ---------- CSS ---------- */
    var css = '\
#fvChopCard{grid-column:1/-1;cursor:pointer}\
#fvChopM{position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,5,2,.82);backdrop-filter:blur(3px)}\
#fvChopM .bx{position:relative;width:100%;max-width:352px;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;background:#1e160f;border:1px solid #5c4928;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6);user-select:none;-webkit-user-select:none;animation:fvChopIn .25s ease-out}\
@keyframes fvChopIn{from{transform:scale(.9);opacity:0}}\
#fvChopM .hd{width:100%;display:flex;align-items:center;justify-content:space-between;font-size:13px;padding:0 40px 0 4px}\
#fvChopM .hd b{color:#fde68a;font-weight:700}\
#fvChopM .hd span{color:#ffd166;font-weight:800}\
#fvChopM .x{position:absolute;right:8px;top:6px;width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.06);color:#fde68a;font-size:18px;cursor:pointer}\
#fvChopM .cw{position:relative;width:100%;max-width:320px;border-radius:12px;overflow:hidden;border:1px solid #4a381d}\
#fvChopCv{display:block;width:100%;aspect-ratio:4/3;cursor:pointer;touch-action:manipulation}\
#fvChopFb{position:absolute;top:48px;left:50%;transform:translateX(-50%);pointer-events:none;font-weight:900;font-size:14px;letter-spacing:.06em;padding:2px 12px;border-radius:999px;background:rgba(0,0,0,.7);color:#ffd166;border:1px solid rgba(255,209,102,.4);white-space:nowrap;animation:fvChopFb .65s ease-out forwards}\
@keyframes fvChopFb{0%{transform:translate(-50%,6px) scale(.8);opacity:0}25%{transform:translate(-50%,0) scale(1.08);opacity:1}100%{transform:translate(-50%,-6px);opacity:0}}\
#fvChopM .ht{font-size:11px;color:rgba(253,230,138,.6);text-align:center}\
#fvChopBtn{width:100%;padding:11px;border:0;border-radius:12px;font-weight:800;font-size:14px;color:#1c1308;background:linear-gradient(90deg,#f6d365,#fda085);cursor:pointer;touch-action:manipulation}\
#fvChopBtn:active{transform:scale(.96)}\
#fvChopBtn[disabled]{opacity:.55}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* ---------- thẻ nhiệm vụ trong lưới 2 cột ---------- */
    function cardHtml() {
        var p = prog(), done = isDone();
        var btn = done ? '<span class="px-2 py-0.5 rounded bg-frog-900 text-frog-400 font-extrabold text-[10px] shrink-0">' + t('done') + '</span>'
            : '<button type="button" class="gold-btn px-2 py-0.5 rounded font-black text-[10px] shrink-0">' + t('go') + '</button>';
        return '<div class="min-w-0"><div class="font-bold text-[11px] text-amber-100 truncate">' + t('title') + ' <span class="text-gold-300">+' + REWARD + '</span></div>' +
            '<div class="text-[9px] text-amber-200/60">' + t('sub').replace('{n}', done ? TARGET : Math.min(TARGET, p.n)) + '</div></div>' + btn;
    }
    function renderCard() {
        var grid = $('dailyQuestsGrid'); if (!grid) return;
        var c = $('fvChopCard');
        if (!c) {
            c = document.createElement('div'); c.id = 'fvChopCard';
            c.className = 'bg-wood-950/80 border border-gold-400/20 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-1';
            c.addEventListener('click', function () { if (isDone()) { G() && G().toast(t('again')); return; } openGame(); });
        }
        var h = cardHtml(); if (c.__h !== h) { c.innerHTML = h; c.__h = h; }
        if (c.parentNode !== grid || grid.lastElementChild !== c) grid.appendChild(c);
    }

    /* ---------- mini-game ---------- */
    var game = null;
    function openGame() {
        if ($('fvChopM')) return;
        var p = prog();
        var m = document.createElement('div'); m.id = 'fvChopM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.innerHTML = '<div class="bx"><button type="button" class="x" aria-label="×">×</button>' +
            '<div class="hd"><b>' + t('title') + '</b><span id="fvChopN">' + t('sub').replace('{n}', p.n) + '</span></div>' +
            '<div class="cw"><canvas id="fvChopCv" width="640" height="480"></canvas></div>' +
            '<div class="ht">' + t('hint') + '</div>' +
            '<button type="button" id="fvChopBtn">' + t('swing') + '</button></div>';
        document.body.appendChild(m);
        m.querySelector('.x').onclick = closeGame;
        m.addEventListener('click', function (e) { if (e.target === m) closeGame(); });
        if (authed()) api('chop', { kind: 'start' }).then(function (r) { if (r && r.done) { srvDone = today(); closeGame(); G() && G().toast(t('again')); renderCard(); } });
        game = makeGame($('fvChopCv'), p.n);
        $('fvChopCv').addEventListener('click', game.chop);
        $('fvChopBtn').addEventListener('click', game.chop);
        haptic('light');
    }
    function closeGame() { if (game) game.stop(); game = null; var m = $('fvChopM'); if (m) m.remove(); renderCard(); }

    function finish() {
        var p = prog(); p.n = TARGET; saveProg(p);
        var b = $('fvChopBtn'); if (b) { b.disabled = true; b.textContent = t('fin'); }
        haptic('ok');
        var grant = function (amt) {
            p = prog(); p.done = true; saveProg(p);
            if (G()) { G().bell(); G().reward(amt, t('got').replace('{r}', amt)); G().save(); }
        };
        var after = function () { setTimeout(closeGame, 1000); };
        if (authed()) {
            api('chop', { kind: 'done' }).then(function (r) {
                if (r && r.ok) { srvDone = today(); grant(r.reward || REWARD); }
                else if (r && r.done) { srvDone = today(); p = prog(); p.done = true; saveProg(p); G() && G().toast(t('again')); }
                else { G() && G().toast('⚠️ ' + ((r && r.error) || 'Có lỗi, thử lại sau')); }
                after();
            });
        } else { grant(REWARD); after(); }
    }

    function makeGame(cv, startN) {
        var c2 = cv.getContext('2d'), W = 320, H = 240, raf = 0, stopped = false;
        c2.setTransform(2, 0, 0, 2, 0, 0);
        var g = { pos: 0.5, dir: 1, speed: Math.min(0.032, 0.018 + startN * 0.0012), axe: -0.9, axeState: 'idle', hp: 2, shake: 0, chips: [], halves: [], done: false, n: startN };
        function rr(x, y, w, h, r) { c2.beginPath(); c2.moveTo(x + r, y); c2.arcTo(x + w, y, x + w, y + h, r); c2.arcTo(x + w, y + h, x, y + h, r); c2.arcTo(x, y + h, x, y, r); c2.arcTo(x, y, x + w, y, r); c2.closePath(); }
        function frame() {
            if (stopped) return;
            var cx = W / 2, baseY = 175;
            var bg = c2.createRadialGradient(cx, H / 2, 20, cx, H / 2, 180); bg.addColorStop(0, '#2c2218'); bg.addColorStop(1, '#18120c');
            c2.fillStyle = bg; c2.fillRect(0, 0, W, H);
            c2.save();
            if (g.shake > 0) { c2.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake); g.shake *= 0.85; if (g.shake < 0.3) g.shake = 0; }
            // thớt gỗ
            c2.fillStyle = '#4a3219'; c2.beginPath(); c2.ellipse(cx, baseY + 28, 62, 18, 0, 0, Math.PI * 2); c2.fill(); c2.fillRect(cx - 62, baseY, 124, 28);
            c2.fillStyle = '#8d6236'; c2.beginPath(); c2.ellipse(cx, baseY, 62, 18, 0, 0, Math.PI * 2); c2.fill(); c2.strokeStyle = '#5c3d1e'; c2.lineWidth = 2; c2.stroke();
            // khúc củi
            if (g.hp > 0) {
                var lw = 44, lh = 56, top = baseY - lh + 4;
                c2.fillStyle = '#5c3a21'; c2.fillRect(cx - lw / 2, top, lw, lh); c2.beginPath(); c2.ellipse(cx, baseY + 4, lw / 2, 8, 0, 0, Math.PI); c2.fill();
                c2.fillStyle = '#d4a373'; c2.beginPath(); c2.ellipse(cx, top, lw / 2, 8, 0, 0, Math.PI * 2); c2.fill();
                c2.strokeStyle = '#bc8a5f'; c2.lineWidth = 1.5; c2.beginPath(); c2.ellipse(cx, top, lw / 3.2, 5, 0, 0, Math.PI * 2); c2.stroke();
                if (g.hp === 1) { c2.strokeStyle = '#2b180a'; c2.lineWidth = 2.5; c2.beginPath(); c2.moveTo(cx, top - 4); c2.lineTo(cx - 3, top + 18); c2.lineTo(cx + 2, top + 35); c2.stroke(); }
            }
            // hai nửa củi văng ra
            g.halves = g.halves.filter(function (h) { return h.a > 0.02; });
            g.halves.forEach(function (h) {
                h.x += h.vx; h.y += h.vy; h.vy += 0.35; h.rot += h.vr; h.a -= 0.025;
                c2.save(); c2.globalAlpha = h.a; c2.translate(h.x, h.y); c2.rotate(h.rot);
                c2.fillStyle = '#e6ccb2'; c2.fillRect(-10, -26, 20, 52); c2.fillStyle = '#5c3a21'; c2.fillRect(h.side === -1 ? -10 : 4, -26, 6, 52); c2.restore();
            });
            // dăm gỗ
            g.chips = g.chips.filter(function (k) { return k.a > 0.02; });
            g.chips.forEach(function (k) {
                k.x += k.vx; k.y += k.vy; k.vy += 0.25; k.rot += k.vr; k.a -= 0.03;
                c2.save(); c2.globalAlpha = k.a; c2.translate(k.x, k.y); c2.rotate(k.rot); c2.fillStyle = '#ddb892'; c2.fillRect(-k.s / 2, -k.s / 4, k.s, k.s / 2); c2.restore();
            });
            // rìu
            if (g.axeState === 'swinging') { g.axe += 0.22; if (g.axe >= 0.05) { g.axe = 0.05; g.axeState = 'recovering'; } }
            else if (g.axeState === 'recovering') { g.axe -= 0.08; if (g.axe <= -0.9) { g.axe = -0.9; g.axeState = 'idle'; if (g.hp <= 0 && !g.done) g.hp = 2; } }
            c2.save(); c2.translate(cx + 68, baseY - 25); c2.rotate(g.axe);
            c2.fillStyle = '#9c6644'; c2.fillRect(-65, -4, 68, 8);
            c2.fillStyle = '#ced4da'; c2.beginPath(); c2.moveTo(-62, -4); c2.lineTo(-74, -18); c2.lineTo(-52, -18); c2.lineTo(-56, -4); c2.closePath(); c2.fill();
            c2.strokeStyle = '#f8f9fa'; c2.lineWidth = 1.5; c2.stroke(); c2.restore();
            c2.restore();
            // thanh căn nhịp
            if (g.axeState === 'idle' && !g.done) { g.pos += g.dir * g.speed; if (g.pos >= 1) { g.pos = 1; g.dir = -1; } else if (g.pos <= 0) { g.pos = 0; g.dir = 1; } }
            var bw = 220, bh = 14, bx = (W - bw) / 2, by = 24;
            c2.fillStyle = 'rgba(0,0,0,0.6)'; rr(bx, by, bw, bh, 7); c2.fill();
            c2.fillStyle = 'rgba(74,222,128,0.35)'; c2.fillRect(bx + bw * 0.28, by + 2, bw * 0.44, bh - 4);
            c2.fillStyle = '#ffd166'; c2.fillRect(bx + bw * 0.43, by + 1, bw * 0.14, bh - 2);
            c2.fillStyle = '#fff'; rr(bx + g.pos * bw - 3, by - 3, 6, bh + 6, 3); c2.fill();
            raf = requestAnimationFrame(frame);
        }
        function fx(split) {
            var cx = 160, cy = 145;
            for (var i = 0; i < (split ? 14 : 6); i++) g.chips.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 7, vy: -2 - Math.random() * 4, s: 5 + Math.random() * 5, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, a: 1 });
            if (split) g.halves.push({ side: -1, x: cx - 10, y: cy, vx: -3.2, vy: -3.5, rot: 0, vr: -0.09, a: 1 }, { side: 1, x: cx + 10, y: cy, vx: 3.2, vy: -3.5, rot: 0, vr: 0.09, a: 1 });
        }
        function feedback(txt) {
            var w = cv.parentNode, old = $('fvChopFb'); if (old) old.remove();
            var f = document.createElement('div'); f.id = 'fvChopFb'; f.textContent = txt; w.appendChild(f);
            setTimeout(function () { if (f.parentNode) f.remove(); }, 650);
        }
        function advance() {
            g.n += 1;
            g.speed = Math.min(0.032, 0.018 + g.n * 0.0012);
            var p = prog(); p.n = Math.min(TARGET, g.n); saveProg(p);
            var el = $('fvChopN'); if (el) el.textContent = t('sub').replace('{n}', p.n);
            if (g.n >= TARGET && !g.done) { g.done = true; setTimeout(finish, 600); }
        }
        function chop(e) {
            if (e) e.preventDefault();
            if (g.axeState !== 'idle' || g.done) return;
            g.axeState = 'swinging';
            var d = Math.abs(g.pos - 0.5);
            // hiệu ứng đến khi lưỡi rìu chạm gỗ (~80ms)
            setTimeout(function () {
                if (stopped) return;
                if (d <= 0.08) { g.hp = 0; g.shake = 8; fx(true); feedback(t('perfect')); sndCrack(); haptic('heavy'); advance(); }
                else if (d <= 0.22) {
                    g.hp -= 1; g.shake = 4;
                    if (g.hp <= 0) { fx(true); feedback(t('perfect')); sndCrack(); haptic('heavy'); advance(); }
                    else { fx(false); feedback(t('crack')); sndChop(); haptic('medium'); }
                } else { feedback(t('miss')); sndMiss(); haptic('light'); }
            }, 80);
        }
        raf = requestAnimationFrame(frame);
        return { chop: chop, stop: function () { stopped = true; cancelAnimationFrame(raf); } };
    }

    /* ---------- khởi động ---------- */
    function checkServer() {
        if (!authed()) return;
        api('chop', { kind: 'status' }).then(function (r) { if (r && r.ok && r.done) { srvDone = today(); var p = prog(); p.done = true; saveProg(p); } renderCard(); });
    }
    function init() {
        var grid = $('dailyQuestsGrid');
        if (!G() || !grid) { setTimeout(init, 300); return; }
        renderCard();
        new MutationObserver(function () { if (!$('fvChopCard') || grid.lastElementChild !== $('fvChopCard')) renderCard(); }).observe(grid, { childList: true });
        var tries = 0, w = setInterval(function () { tries++; if (authed()) { clearInterval(w); checkServer(); } else if (tries > 40) clearInterval(w); }, 500);
        setInterval(renderCard, 5000);   // qua 0h thì thẻ tự mở lại, đổi ngôn ngữ thì cập nhật chữ
        window.__fvChop = { open: openGame };
    }
    init();
})();
