/* Chùa Ếch - 4 mini-game 2D cho "Nhiệm Vụ Tu Tập Hằng Ngày":
 *   🌳 Tưới Cây Chùa (+20)  🧹 Quét Sân Chùa (+20)  🧘 Ngồi Thiền (+25)  📿 Tụng Kinh Gõ Mõ (+25)
 * Canvas 2D thuần + requestAnimationFrame, âm thanh Web Audio tự tắt khi nút loa trên header tắt.
 * Đăng nhập: máy chủ ghi giờ bắt đầu và cộng thưởng 1 lần / game / ngày (api.php action=dgame).
 * Chưa đăng nhập: lưu trạng thái theo ngày (giờ Việt Nam) trên máy. $FROG chỉ là điểm trong game. */
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function authed() { return !!(window.__fvAuthed && window.__fvAuthInfo); }
    function api(a, d) { return window.__fvApi ? window.__fvApi(a, d) : Promise.resolve({ ok: false, error: 'Chưa sẵn sàng' }); }
    function today() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, ''); }
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    var tg = window.Telegram && window.Telegram.WebApp, inTg = !!(tg && tg.initData);
    function haptic(k) { try { if (inTg && tg.HapticFeedback) { if (k === 'ok') tg.HapticFeedback.notificationOccurred('success'); else if (k === 'err') tg.HapticFeedback.notificationOccurred('error'); else tg.HapticFeedback.impactOccurred(k || 'light'); } } catch (e) {} }

    /* ======================= NGÔN NGỮ (VI / EN theo nút đổi ngôn ngữ trên header) ======================= */
    var TX = {
        vi: {
            card: '🎁 Nhiệm Vụ Tu Tập Hằng Ngày', invite: '🔗 Mời', inviteT: 'Mời Đồng Tu (chia sẻ link mời bạn)',
            claimed: '✓ Đã Nhận', play: 'Chơi', claim: 'Nhận +{r} $FROG', again: 'Hôm nay bạn đã hoàn thành nhiệm vụ này rồi, mai quay lại nhé 🙏',
            got: '🎁 {t}: +{r} $FROG!', congrats: '🎉 Hoàn thành công quả!', err: 'Có lỗi, thử lại sau',
            tuoi: 'Tưới Cây Chùa', tuoiSub: '{n}/5 lượt tưới', tuoiHint: 'Chạm khi kim vào vùng xanh (Vùng Cam Lồ) để tưới cây',
            quet: 'Quét Sân Chùa', quetSub: '{n}% sạch lá', quetHint: 'Vuốt ngón tay qua sân để quét lá dạt ra mép sân',
            thien: 'Ngồi Thiền', thienSub: '{n}/5 nhịp tâm', thienHint: 'Chạm khi vòng hào quang khớp vòng tâm vàng',
            tung: 'Tụng Kinh', tungSub: '{n}/12 câu kinh', tungHint: 'Chạm mõ khi hạt tràng rơi vào vòng sáng',
            hit: 'TRÚNG!', perfect: 'CHUẨN!', miss: 'LỆCH RỒI!', late: 'LỠ NHỊP', inhale: 'Hít vào…', exhale: 'Thở ra…', camlo: 'VÙNG CAM LỒ',
            words: ['Tâm', 'Tịnh', 'An', 'Định', 'Tuệ'], sutra: ['Nam', 'Mô', 'A', 'Di', 'Đà', 'Phật', 'Quán', 'Thế', 'Âm', 'Bồ', 'Tát', 'An']
        },
        en: {
            card: '🎁 Daily Practice Quests', invite: '🔗 Invite', inviteT: 'Invite friends (share your link)',
            claimed: '✓ Claimed', play: 'Play', claim: 'Claim +{r} $FROG', again: 'You already finished this quest today, come back tomorrow 🙏',
            got: '🎁 {t}: +{r} $FROG!', congrats: '🎉 Practice complete!', err: 'Something went wrong, try again later',
            tuoi: 'Water the Tree', tuoiSub: '{n}/5 waterings', tuoiHint: 'Tap when the needle is in the green Nectar Zone',
            quet: 'Sweep the Yard', quetSub: '{n}% leaves cleared', quetHint: 'Swipe across the yard to sweep the leaves off the edges',
            thien: 'Meditate', thienSub: '{n}/5 breaths', thienHint: 'Tap when the halo meets the golden centre ring',
            tung: 'Chant Sutras', tungSub: '{n}/12 verses', tungHint: 'Tap the wooden fish when a bead reaches the glowing ring',
            hit: 'NICE!', perfect: 'PERFECT!', miss: 'MISSED!', late: 'TOO LATE', inhale: 'Breathe in…', exhale: 'Breathe out…', camlo: 'NECTAR ZONE',
            words: ['Mind', 'Calm', 'Peace', 'Focus', 'Wisdom'], sutra: ['Na', 'mo', 'A', 'mi', 'ta', 'bha', 'Om', 'Ma', 'ni', 'Pad', 'me', 'Hum']
        }
    };
    function L() { var l = window.__fvLang && window.__fvLang.get(); return l === 'vi' || !l ? 'vi' : 'en'; }
    function t(k) { return TX[L()][k]; }

    /* ======================= ÂM THANH (Web Audio, tôn trọng nút loa) ======================= */
    var ac = null;
    function soundOn() { var i = $('audioIcon'); return !i || i.textContent.indexOf('🔇') < 0; }
    function A() { if (!soundOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
    function noiseSrc(a, dur, shape) {
        var n = Math.max(1, Math.floor(a.sampleRate * dur)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (shape ? Math.pow(1 - i / n, shape) : 1);
        var s = a.createBufferSource(); s.buffer = b; return s;
    }
    function gainEnv(a, t0, peak, att, dur) { var g = a.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + att); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); g.connect(a.destination); return g; }
    var SND = {
        water: function () {   // nước róc rách: tiếng rót + những bọt nước nhỏ
            var a = A(); if (!a) return; var t0 = a.currentTime;
            var n = noiseSrc(a, 0.9, 0.6), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.9;
            n.connect(f); f.connect(gainEnv(a, t0, 0.16, 0.05, 0.9)); n.start(t0);
            for (var i = 0; i < 7; i++) {
                var o = a.createOscillator(), st = t0 + 0.08 + i * rnd(0.07, 0.12), fr = rnd(500, 1100);
                o.type = 'sine'; o.frequency.setValueAtTime(fr, st); o.frequency.exponentialRampToValueAtTime(fr * rnd(1.6, 2.4), st + 0.06);
                o.connect(gainEnv(a, st, 0.07, 0.005, 0.08)); o.start(st); o.stop(st + 0.1);
            }
        },
        splashMiss: function () {
            var a = A(); if (!a) return; var t0 = a.currentTime;
            var n = noiseSrc(a, 0.35, 1.5), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
            n.connect(f); f.connect(gainEnv(a, t0, 0.12, 0.01, 0.35)); n.start(t0);
        },
        sweep: function (amt) {  // chổi tre xào xạc
            var a = A(); if (!a) return; var t0 = a.currentTime;
            var n = noiseSrc(a, 0.22, 0), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(rnd(2500, 4200), t0); f.frequency.exponentialRampToValueAtTime(rnd(1400, 2200), t0 + 0.2); f.Q.value = 0.7;
            n.connect(f); f.connect(gainEnv(a, t0, 0.05 + 0.08 * clamp(amt, 0, 1), 0.04, 0.22)); n.start(t0);
        },
        leaf: function () {
            var a = A(); if (!a) return; var t0 = a.currentTime;
            var n = noiseSrc(a, 0.12, 1), f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
            n.connect(f); f.connect(gainEnv(a, t0, 0.05, 0.005, 0.12)); n.start(t0);
        },
        bowl: function (strong) {   // chuông xoay (singing bowl): các bội âm không điều hòa, ngân dài, có phách
            var a = A(); if (!a) return; var t0 = a.currentTime, base = strong ? 262 : 220;
            [[1, 0.22, 4.5], [2.71, 0.1, 3.2], [5.15, 0.05, 2.2], [8.43, 0.025, 1.4]].forEach(function (h) {
                [0, 1.8].forEach(function (det) {
                    var o = a.createOscillator(); o.type = 'sine'; o.frequency.value = base * h[0] + det;
                    o.connect(gainEnv(a, t0, h[1] / 2, 0.02, h[2])); o.start(t0); o.stop(t0 + h[2] + 0.1);
                });
            });
        },
        soft: function () { var a = A(); if (!a) return; var t0 = a.currentTime, o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(330, t0); o.frequency.exponentialRampToValueAtTime(200, t0 + 0.3); o.connect(gainEnv(a, t0, 0.06, 0.01, 0.35)); o.start(t0); o.stop(t0 + 0.4); },
        mo: function () {   // mõ gỗ "cốc" trầm ấm
            var a = A(); if (!a) return; var t0 = a.currentTime;
            var o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(560, t0); o.frequency.exponentialRampToValueAtTime(380, t0 + 0.09);
            o.connect(gainEnv(a, t0, 0.5, 0.002, 0.22)); o.start(t0); o.stop(t0 + 0.25);
            var o2 = a.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(1180, t0); o2.frequency.exponentialRampToValueAtTime(820, t0 + 0.05);
            o2.connect(gainEnv(a, t0, 0.12, 0.002, 0.07)); o2.start(t0); o2.stop(t0 + 0.09);
            var n = noiseSrc(a, 0.03, 2), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; n.connect(f); f.connect(gainEnv(a, t0, 0.15, 0.001, 0.03)); n.start(t0);
        },
        moDull: function () { var a = A(); if (!a) return; var t0 = a.currentTime, o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(300, t0); o.frequency.exponentialRampToValueAtTime(180, t0 + 0.08); o.connect(gainEnv(a, t0, 0.2, 0.002, 0.12)); o.start(t0); o.stop(t0 + 0.15); },
        win: function () {
            var a = A(); if (!a) return; var t0 = a.currentTime;
            [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { var o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(gainEnv(a, t0 + i * 0.09, 0.12, 0.01, 0.6)); o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.7); });
        },
        coin: function () { var a = A(); if (!a) return; var t0 = a.currentTime; [1318.5, 1760].forEach(function (f, i) { var o = a.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(gainEnv(a, t0 + i * 0.07, 0.05, 0.003, 0.18)); o.start(t0 + i * 0.07); o.stop(t0 + i * 0.07 + 0.2); }); }
    };

    /* ======================= TRẠNG THÁI THEO NGÀY ======================= */
    var GAMES = [
        { id: 'tuoi', icon: '🌳', reward: 20, target: 5 },
        { id: 'quet', icon: '🧹', reward: 20, target: 100 },
        { id: 'thien', icon: '🧘', reward: 25, target: 5 },
        { id: 'tung', icon: '📿', reward: 25, target: 12 }
    ];
    function byId(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }
    function st() { var o = null; try { o = JSON.parse(ls('fv_dg') || 'null'); } catch (e) {} if (!o || o.d !== today()) o = { d: today(), p: {}, done: {} }; return o; }
    function saveSt(o) { ls('fv_dg', JSON.stringify(o)); renderTiles(); }
    function setProg(id, n) { var o = st(); o.p[id] = Math.max(o.p[id] || 0, n); saveSt(o); }
    function isDone(id) { return !!st().done[id]; }
    function markDone(id) { var o = st(); o.done[id] = 1; o.p[id] = byId(id).target; saveSt(o); }

    /* ======================= CSS ======================= */
    var css = '\
#dailyQuestsGrid>div:not(.fvdg):not(#fvChopCard){display:none!important}\
.fvdg{position:relative;display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:10px;background:linear-gradient(180deg,#2A1911,#1E120C);border:1px solid #5A3E28;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent;transition:transform .12s,border-color .2s}\
.fvdg:active{transform:scale(.97)}\
.fvdg .ic{flex-shrink:0;width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:19px;background:radial-gradient(circle at 50% 40%,rgba(255,209,102,.25),rgba(0,0,0,.25));border:1px solid rgba(255,209,102,.25)}\
.fvdg .tx{min-width:0;flex:1}\
.fvdg .t1{font-size:11px;font-weight:800;color:#fef3c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.fvdg .t2{font-size:9.5px;color:rgba(253,230,138,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.fvdg .bar{height:3px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:3px;overflow:hidden}\
.fvdg .bar i{display:block;height:100%;background:linear-gradient(90deg,#1B7A56,#ffd166)}\
.fvdg .rw{position:absolute;top:-6px;right:-4px;font-size:9px;font-weight:900;padding:1px 5px;border-radius:8px;background:#ffd166;color:#2b1606;border:1px solid #92400e}\
.fvdg.ok{border-color:#1B7A56}\
.fvdg.ok .rw{background:#1B7A56;color:#ecfdf5;border-color:#34d399}\
#fvDgInv{margin-left:6px;padding:2px 8px;border-radius:999px;border:1px solid #5A3E28;background:#2A1911;color:#ffd166;font-size:10px;font-weight:800;cursor:pointer}\
#fvDgM{position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(10,5,2,.84);backdrop-filter:blur(3px)}\
#fvDgM .bx{position:relative;width:100%;max-width:360px;display:flex;flex-direction:column;gap:8px;padding:12px;background:#1E120C;border:1px solid #5A3E28;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.65);user-select:none;-webkit-user-select:none;animation:fvDgIn .25s ease-out;max-height:calc(100vh - 20px)}\
@keyframes fvDgIn{from{transform:scale(.9);opacity:0}}\
#fvDgM .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-right:36px}\
#fvDgM .hd b{font:600 15px "Noto Serif",Georgia,serif;color:#ffd166}\
#fvDgM .hd span{font-size:12px;font-weight:800;color:#fef3c7;white-space:nowrap}\
#fvDgM .hn{font-size:11.5px;color:rgba(253,230,138,.7);margin-top:-4px}\
#fvDgM .x{position:absolute;right:10px;top:9px;width:30px;height:30px;border:1px solid #5A3E28;border-radius:50%;background:#2A1911;color:#fde68a;font-size:18px;line-height:1;cursor:pointer}\
#fvDgM .cw{position:relative;border-radius:12px;overflow:hidden;border:1px solid #5A3E28;background:#120a06}\
#fvDgCv{display:block;width:100%;aspect-ratio:32/38;max-height:calc(100vh - 210px);touch-action:none;cursor:pointer}\
#fvDgM .pb{height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}\
#fvDgM .pb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1B7A56,#34d399,#ffd166);transition:width .25s}\
#fvDgCl{display:none;width:100%;padding:12px;border:0;border-radius:12px;font-weight:900;font-size:15px;color:#ecfdf5;background:linear-gradient(180deg,#22a06b,#1B7A56);box-shadow:0 0 0 2px rgba(255,209,102,.5),0 6px 22px rgba(27,122,86,.5);cursor:pointer;animation:fvDgPulse 1.2s ease-in-out infinite}\
#fvDgCl[disabled]{opacity:.6;animation:none}\
@keyframes fvDgPulse{50%{transform:scale(1.03)}}\
#fvDgCg{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);padding:10px 16px;border-radius:14px;background:rgba(30,18,12,.92);border:1px solid #ffd166;color:#ffd166;font:600 17px "Noto Serif",Georgia,serif;white-space:nowrap;animation:fvDgCg .5s cubic-bezier(.2,1.5,.4,1);pointer-events:none}\
@keyframes fvDgCg{from{transform:translate(-50%,-50%) scale(.5);opacity:0}}\
.fvDgFly{position:fixed;z-index:9300;pointer-events:none;font-weight:900;font-size:20px;color:#ffd166;text-shadow:0 2px 6px #000,0 0 12px rgba(255,209,102,.8);transition:transform .9s cubic-bezier(.5,0,.2,1),opacity .9s}\
.fvDgPop{animation:fvDgBal .5s ease-out}\
@keyframes fvDgBal{40%{transform:scale(1.18);color:#fff}}\
';
    var styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

    /* ======================= Ô MINI-GAME TRONG LƯỚI 2x2 ======================= */
    function subText(g) {
        var o = st(), n = o.p[g.id] || 0;
        if (o.done[g.id]) return t('claimed');
        return t(g.id + 'Sub').replace('{n}', Math.min(g.target, Math.round(n)));
    }
    function tileHtml(g) {
        var o = st(), done = !!o.done[g.id], n = done ? g.target : Math.min(g.target, o.p[g.id] || 0);
        return '<div class="ic">' + g.icon + '</div><div class="tx"><div class="t1">' + esc(t(g.id)) + '</div><div class="t2">' + esc(subText(g)) + '</div>' +
            '<div class="bar"><i style="width:' + Math.round(n / g.target * 100) + '%"></i></div></div><span class="rw">' + (done ? '✓' : '+' + g.reward) + '</span>';
    }
    function renderTiles() {
        var grid = $('dailyQuestsGrid'); if (!grid) return;
        GAMES.forEach(function (g, i) {
            var el = $('fvDg-' + g.id);
            if (!el) {
                el = document.createElement('div'); el.id = 'fvDg-' + g.id; el.className = 'fvdg';
                el.setAttribute('role', 'button');
                el.addEventListener('click', function () { if (isDone(g.id)) { G() && G().toast(t('again')); return; } open(g.id); });
            }
            var h = tileHtml(g); if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
            el.classList.toggle('ok', isDone(g.id));
            var want = grid.children[i];
            if (want !== el) grid.insertBefore(el, want || null);
        });
        var hdr = grid.parentNode && grid.parentNode.firstElementChild;
        if (hdr && !$('fvDgInv')) {
            var b = document.createElement('button'); b.type = 'button'; b.id = 'fvDgInv';
            b.className = 'fv-share-btn'; b.setAttribute('data-fv-share', inTg ? 'tg' : 'more');   // dùng lại bộ chia sẻ link mời sẵn có của game
            var r = hdr.lastElementChild; if (r) r.appendChild(b); else hdr.appendChild(b);
        }
        var ib = $('fvDgInv'); if (ib) { ib.textContent = t('invite'); ib.title = t('inviteT'); }
        if (hdr && hdr.firstElementChild && hdr.firstElementChild.tagName === 'SPAN' && hdr.firstElementChild.__fvT !== L()) { hdr.firstElementChild.textContent = t('card'); hdr.firstElementChild.__fvT = L(); }
    }

    /* ======================= KHUNG MODAL + VÒNG LẶP CHUNG ======================= */
    var W = 320, H = 380, cur = null;
    function open(id) {
        if ($('fvDgM')) return;
        var g = byId(id), m = document.createElement('div');
        m.id = 'fvDgM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.innerHTML = '<div class="bx"><button type="button" class="x" aria-label="×">×</button>' +
            '<div class="hd"><b>' + g.icon + ' ' + esc(t(id)) + '</b><span id="fvDgN"></span></div>' +
            '<div class="hn">' + esc(t(id + 'Hint')) + '</div>' +
            '<div class="cw"><canvas id="fvDgCv" width="' + W * 2 + '" height="' + H * 2 + '"></canvas></div>' +
            '<div class="pb"><i id="fvDgPb"></i></div>' +
            '<button type="button" id="fvDgCl"></button></div>';
        document.body.appendChild(m);
        m.querySelector('.x').onclick = close;
        m.addEventListener('click', function (e) { if (e.target === m) close(); });
        var cv = $('fvDgCv'), ctx = cv.getContext('2d');
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        var game = MAKERS[id]();
        cur = { id: id, g: g, game: game, cv: cv, ctx: ctx, raf: 0, last: 0, done: false, t0: Date.now() };
        if (authed()) api('dgame', { kind: 'start', g: id }).then(function (r) { if (r && r.done) { markDone(id); close(); G() && G().toast(t('again')); } });
        function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
        cv.addEventListener('pointerdown', function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (!cur.done && game.down) game.down(pt(e)); });
        cv.addEventListener('pointermove', function (e) { if (!cur.done && game.move) game.move(pt(e), e.buttons || e.pointerType === 'touch'); });
        cv.addEventListener('pointerup', function (e) { if (game.up) game.up(pt(e)); });
        $('fvDgCl').addEventListener('click', claim);
        progress(st().p[id] || 0);
        cur.raf = requestAnimationFrame(loop);
        haptic('light');
    }
    function loop(ts) {
        if (!cur) return;
        var dt = cur.last ? Math.min(3, (ts - cur.last) / 16.667) : 1;   // dt tính theo khung hình 60fps
        cur.last = ts;
        cur.game.update(dt, ts);
        cur.game.draw(cur.ctx, ts);
        cur.raf = requestAnimationFrame(loop);
    }
    function close() {
        if (cur) { cancelAnimationFrame(cur.raf); if (cur.game.stop) cur.game.stop(); }
        cur = null;
        var m = $('fvDgM'); if (m) m.remove();
        renderTiles();
    }
    function progress(n) {
        if (!cur) return;
        var g = cur.g, v = Math.min(g.target, n);
        var s = $('fvDgN'); if (s) s.textContent = t(g.id + 'Sub').replace('{n}', Math.round(v));
        var pb = $('fvDgPb'); if (pb) pb.style.width = (v / g.target * 100) + '%';
        setProg(g.id, v);
    }
    function complete() {
        if (!cur || cur.done) return;
        cur.done = true;
        progress(cur.g.target);
        SND.win(); haptic('ok');
        var cw = $('fvDgCv').parentNode, c = document.createElement('div'); c.id = 'fvDgCg'; c.textContent = t('congrats'); cw.appendChild(c);
        var b = $('fvDgCl'); b.textContent = t('claim').replace('{r}', cur.g.reward); b.style.display = 'block';
    }
    function flyCoins(from, amt) {
        var target = $('coinBalanceText'); if (!target || !from) return;
        var a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
        for (var i = 0; i < 6; i++) (function (i) {
            var f = document.createElement('div'); f.className = 'fvDgFly'; f.textContent = i === 0 ? '+' + amt : '🪙';
            f.style.left = (a.left + a.width / 2 + rnd(-40, 40)) + 'px'; f.style.top = (a.top + rnd(-6, 6)) + 'px';
            document.body.appendChild(f);
            setTimeout(function () { f.style.transform = 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top - a.top) + 'px) scale(.6)'; f.style.opacity = '0.2'; }, 30 + i * 70);
            setTimeout(function () { f.remove(); if (i === 5) { target.classList.remove('fvDgPop'); void target.offsetWidth; target.classList.add('fvDgPop'); SND.coin(); } }, 960 + i * 70);
        })(i);
    }
    function claim() {
        if (!cur) return;
        var id = cur.id, g = cur.g, b = $('fvDgCl'); b.disabled = true;
        var give = function (amt) {
            markDone(id);
            flyCoins(b, amt);
            setTimeout(function () { if (G()) { G().reward(amt, t('got').replace('{t}', t(id)).replace('{r}', amt)); G().save(); } }, 1000);
            setTimeout(close, 1300);
        };
        if (authed()) {
            api('dgame', { kind: 'done', g: id }).then(function (r) {
                if (r && r.ok) give(r.reward || g.reward);
                else if (r && r.done) { markDone(id); G() && G().toast(t('again')); close(); }
                else { b.disabled = false; G() && G().toast('⚠️ ' + ((r && r.error) || t('err'))); }
            });
        } else give(g.reward);
    }

    /* ======================= VẼ DÙNG CHUNG ======================= */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function floatText(list, x, y, txt, col, size) { list.push({ x: x, y: y, txt: txt, col: col || '#ffd166', size: size || 16, a: 1, vy: -0.9 }); }
    function drawTexts(c, list, dt) {
        for (var i = list.length - 1; i >= 0; i--) {
            var f = list[i]; f.y += f.vy * dt; f.a -= 0.018 * dt; if (f.a <= 0) { list.splice(i, 1); continue; }
            c.save(); c.globalAlpha = f.a; c.font = '900 ' + f.size + 'px system-ui,sans-serif'; c.textAlign = 'center';
            c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y); c.restore();
        }
    }
    function templeBg(c, ts) {   // nền sân chùa đêm: tường gạch, mái ngói, đèn lồng
        var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0f0a'); g.addColorStop(0.45, '#2A1911'); g.addColorStop(1, '#1E120C');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#3b2216'; c.fillRect(0, 58, W, 70);
        c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1;
        for (var r = 0; r < 5; r++) for (var k = 0; k < 12; k++) c.strokeRect(k * 30 - (r % 2) * 15, 58 + r * 14, 30, 14);
        c.fillStyle = '#4a1c12'; c.beginPath(); c.moveTo(-10, 60); c.quadraticCurveTo(W / 2, 40, W + 10, 60); c.lineTo(W + 10, 48); c.quadraticCurveTo(W / 2, 26, -10, 48); c.fill();
        c.strokeStyle = '#ffd166'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, 48); c.quadraticCurveTo(W / 2, 26, W + 10, 48); c.stroke();
        for (var i = 0; i < 4; i++) {
            var lx = 40 + i * 80, sw = Math.sin(ts * 0.0015 + i) * 3;
            c.strokeStyle = '#7c5a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(lx, 40); c.lineTo(lx + sw, 62); c.stroke();
            var lg = c.createRadialGradient(lx + sw, 70, 2, lx + sw, 70, 22); lg.addColorStop(0, 'rgba(255,170,90,.55)'); lg.addColorStop(1, 'rgba(255,100,60,0)');
            c.fillStyle = lg; c.beginPath(); c.arc(lx + sw, 70, 22, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#c0262d'; c.beginPath(); c.ellipse(lx + sw, 70, 7, 9, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffd166'; c.fillRect(lx + sw - 4, 60, 8, 2); c.fillRect(lx + sw - 4, 78, 8, 2);
        }
    }
    function floorTiles(c, y0) {
        var g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#5a4636'); g.addColorStop(1, '#3a2b20'); c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1;
        for (var y = y0; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (var x = ((y - y0) / 26 % 2) * 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); } }
    }
    function timingBar(c, x, y, w, h, pos, zone, label, glow) {
        c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, x, y, w, h, h / 2); c.fill();
        var zx = x + w * (0.5 - zone / 2), zw = w * zone;
        var zg = c.createLinearGradient(zx, 0, zx + zw, 0); zg.addColorStop(0, 'rgba(34,197,94,.45)'); zg.addColorStop(0.5, 'rgba(74,222,128,.95)'); zg.addColorStop(1, 'rgba(34,197,94,.45)');
        c.fillStyle = zg; c.fillRect(zx, y + 2, zw, h - 4);
        if (glow > 0) { c.save(); c.globalAlpha = glow; c.shadowColor = '#4ade80'; c.shadowBlur = 16; c.fillStyle = '#bbf7d0'; c.fillRect(zx, y + 2, zw, h - 4); c.restore(); }
        if (label) { c.font = '800 8px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ecfdf5'; c.fillText(label, x + w / 2, y + h + 11); }
        c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 6; rr(c, x + pos * w - 3, y - 4, 6, h + 8, 3); c.fill(); c.shadowBlur = 0;
    }

    /* ======================= GAME 1: TƯỚI CÂY CHÙA ======================= */
    function makeTuoi() {
        var n = Math.min(5, st().p.tuoi || 0), pos = 0, dir = 1, speed = 0.014 + n * 0.0016, zone = 0.24;
        var tilt = 0, pourT = 0, pourHit = false, drops = [], sparks = [], texts = [], shake = 0, glow = 0, zoneGlow = 0, cooldown = 0, puddle = 0;
        var tx = W / 2, groundY = 300, canX = 236, canY = 150;
        var leaves = [];
        for (var i = 0; i < 26; i++) { var a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()); leaves.push({ dx: Math.cos(a) * r * 62, dy: Math.sin(a) * r * 38, s: rnd(0.8, 1.25), rot: rnd(-0.8, 0.8), ph: rnd(0, 6) }); }
        function down() {
            if (cooldown > 0 || n >= 5) return;
            var hit = Math.abs(pos - 0.5) <= zone / 2;
            pourT = 1; pourHit = hit; cooldown = 62;
            if (hit) {
                n++; zoneGlow = 1; shake = 7; glow = 1; puddle = Math.min(1, puddle + 0.3);
                SND.water(); haptic('medium');
                floatText(texts, tx, 150, t('hit') + ' ' + n + '/5', '#86efac', 17);
                setTimeout(function () { for (var k = 0; k < 18; k++) sparks.push({ x: tx + rnd(-60, 60), y: rnd(130, 220), vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.4), a: 1, r: rnd(1, 2.6) }); }, 350);
                progress(n);
                speed = 0.014 + n * 0.0016;
                if (n >= 5) setTimeout(complete, 900);
            } else { SND.splashMiss(); haptic('light'); floatText(texts, canX - 40, 130, t('miss'), '#fca5a5', 15); }
        }
        return {
            down: down,
            peek: function () { return { pos: pos, cooldown: cooldown, n: n }; },
            update: function (dt) {
                if (cooldown <= 0 && n < 5) { pos += dir * speed * dt; if (pos >= 1) { pos = 1; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; } }
                if (cooldown > 0) cooldown -= dt;
                if (pourT > 0) {
                    pourT -= 0.012 * dt;
                    tilt += ((pourT > 0.25 ? 1 : 0) - tilt) * 0.18 * dt;
                    if (pourT > 0.25 && pourT < 0.92) for (var k = 0; k < 3; k++) {
                        var spX = canX - 46, spY = canY - 18;
                        drops.push({ x: spX + rnd(-2, 2), y: spY + rnd(-2, 2), vx: pourHit ? rnd(-2.3, -1.6) : rnd(-0.6, 0.4), vy: rnd(-0.6, 0.4), a: 1, r: rnd(1.4, 2.8), hit: pourHit });
                    }
                } else tilt += (0 - tilt) * 0.12 * dt;
                for (var i = drops.length - 1; i >= 0; i--) {
                    var d = drops[i]; d.vy += 0.22 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
                    if (d.y > groundY - 2) {
                        for (var s = 0; s < 2; s++) sparks.push({ x: d.x, y: groundY - 2, vx: rnd(-1.6, 1.6), vy: rnd(-2.4, -0.8), a: 0.9, r: rnd(0.8, 1.8), water: true });
                        drops.splice(i, 1);
                    }
                }
                for (var j = sparks.length - 1; j >= 0; j--) { var p = sparks[j]; if (p.water) p.vy += 0.15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= 0.02 * dt; if (p.a <= 0) sparks.splice(j, 1); }
                shake *= Math.pow(0.88, dt); glow *= Math.pow(0.985, dt); zoneGlow *= Math.pow(0.93, dt); puddle *= Math.pow(0.999, dt);
                this.dt = dt;
            },
            draw: function (c, ts) {
                templeBg(c, ts); floorTiles(c, 250);
                // vũng nước dưới gốc
                if (puddle > 0.02) { c.fillStyle = 'rgba(56,189,248,' + (0.25 * puddle) + ')'; c.beginPath(); c.ellipse(tx, groundY + 4, 70 * puddle + 20, 10, 0, 0, Math.PI * 2); c.fill(); }
                // chậu cây + gốc
                var sway = Math.sin(ts * 0.002) * 1.5 + (shake > 0.2 ? Math.sin(ts * 0.08) * shake : 0);
                var grow = 0.72 + n * 0.07;
                c.fillStyle = '#7c2d12'; c.beginPath(); c.moveTo(tx - 44, groundY - 18); c.lineTo(tx + 44, groundY - 18); c.lineTo(tx + 34, groundY + 12); c.lineTo(tx - 34, groundY + 12); c.closePath(); c.fill();
                c.fillStyle = '#ffd166'; c.fillRect(tx - 46, groundY - 22, 92, 5);
                c.fillStyle = '#3f2a1a'; c.beginPath(); c.ellipse(tx, groundY - 18, 42, 6, 0, 0, Math.PI * 2); c.fill();
                c.save(); c.translate(tx, groundY - 18); c.rotate(sway * 0.012);
                c.strokeStyle = '#5b3a24'; c.lineCap = 'round';
                c.lineWidth = 12 * grow; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -50 * grow, 0, -95 * grow); c.stroke();
                c.lineWidth = 5 * grow; c.beginPath(); c.moveTo(0, -60 * grow); c.quadraticCurveTo(-30 * grow, -80 * grow, -44 * grow, -100 * grow); c.moveTo(0, -70 * grow); c.quadraticCurveTo(28 * grow, -86 * grow, 42 * grow, -106 * grow); c.stroke();
                // hào quang lá khi được tưới
                var cy = -128 * grow;
                if (glow > 0.03) { var hg = c.createRadialGradient(0, cy, 10, 0, cy, 110 * grow); hg.addColorStop(0, 'rgba(255,236,160,' + (0.55 * glow) + ')'); hg.addColorStop(1, 'rgba(255,209,102,0)'); c.fillStyle = hg; c.beginPath(); c.arc(0, cy, 110 * grow, 0, Math.PI * 2); c.fill(); }
                // tán lá bồ đề hình trái tim
                leaves.forEach(function (l, i) {
                    var lx = l.dx * grow * 1.1, ly = cy + l.dy * grow * 1.1, wob = Math.sin(ts * 0.003 + l.ph) * 0.08 + sway * 0.02;
                    c.save(); c.translate(lx, ly); c.rotate(l.rot + wob); c.scale(l.s * grow, l.s * grow);
                    var lit = glow * (0.5 + 0.5 * Math.sin(ts * 0.01 + i));
                    c.fillStyle = 'rgb(' + Math.round(34 + 120 * lit) + ',' + Math.round(120 + 90 * lit) + ',' + Math.round(60 + 40 * lit) + ')';
                    c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-11, 0, -9, -10, 0, -6); c.bezierCurveTo(9, -10, 11, 0, 0, 9); c.closePath(); c.fill();
                    c.strokeStyle = 'rgba(0,40,20,.45)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -5); c.stroke();
                    c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -13); c.strokeStyle = 'rgb(' + Math.round(34 + 120 * lit) + ',140,70)'; c.stroke();
                    c.restore();
                });
                c.restore();
                // bình tưới
                c.save(); c.translate(canX, canY); c.rotate(-tilt * 0.7);
                c.fillStyle = '#1B7A56'; rr(c, -24, -22, 48, 40, 8); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 1.5; c.stroke();
                c.strokeStyle = '#1B7A56'; c.lineWidth = 6; c.beginPath(); c.moveTo(-20, -8); c.lineTo(-46, -20); c.stroke();
                c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(-48, -21, 4, 6, -0.5, 0, Math.PI * 2); c.fill();
                c.strokeStyle = '#145c41'; c.lineWidth = 5; c.beginPath(); c.arc(4, -26, 14, Math.PI, 0); c.stroke();
                c.fillStyle = '#ffd166'; c.font = '900 10px serif'; c.textAlign = 'center'; c.fillText('卍', 0, 4);
                c.restore();
                // giọt nước lấp lánh
                drops.forEach(function (d) { c.fillStyle = d.hit ? 'rgba(125,211,252,.95)' : 'rgba(148,163,184,.8)'; c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(d.x - 0.5, d.y - d.r * 0.6, 1, 1); });
                sparks.forEach(function (p) { c.globalAlpha = Math.max(0, p.a); c.fillStyle = p.water ? '#bae6fd' : '#fde68a'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }); c.globalAlpha = 1;
                timingBar(c, 50, 14, W - 100, 14, pos, zone, t('camlo'), zoneGlow);
                drawTexts(c, texts, this.dt || 1);
            }
        };
    }

    /* ======================= GAME 2: QUÉT SÂN CHÙA ======================= */
    function makeQuet() {
        var yard = { x: 14, y: 96, w: W - 28, h: H - 110 }, TOTAL = 28, leaves = [], dust = [], texts = [];
        var broom = { x: W / 2, y: yard.y + yard.h - 30, px: W / 2, py: yard.y + yard.h - 30, ang: 0, active: false, speed: 0 }, lastSnd = 0, gone = 0, lastPct = -1;
        var already = Math.min(99, st().p.quet || 0), startGone = Math.floor(already / 100 * TOTAL);
        for (var i = 0; i < TOTAL; i++) {
            leaves.push({ x: rnd(yard.x + 24, yard.x + yard.w - 24), y: rnd(yard.y + 20, yard.y + yard.h - 20), vx: 0, vy: 0, rot: rnd(0, 6.28), vr: 0, s: rnd(0.85, 1.25), hue: rnd(28, 46), out: i < startGone, a: i < startGone ? 0 : 1, flip: rnd(0, 6) });
        }
        gone = startGone;
        function pct() { return Math.floor(gone / TOTAL * 100); }
        function move(p, pressed) {
            if (!pressed && !broom.active) { broom.x = p.x; broom.y = p.y; return; }
            broom.active = true;
            var dx = p.x - broom.x, dy = p.y - broom.y, d = Math.hypot(dx, dy);
            broom.px = broom.x; broom.py = broom.y; broom.x = p.x; broom.y = p.y;
            if (d < 0.5) return;
            broom.speed = Math.min(30, d);
            broom.ang += ((Math.atan2(dy, dx) * 0.25) - broom.ang) * 0.3;
            var nx = dx / d, ny = dy / d, R = 34, pushed = 0;
            leaves.forEach(function (l) {
                if (l.out) return;
                var lx = l.x - p.x, ly = l.y - p.y, ld = Math.hypot(lx, ly);
                if (ld < R) {
                    var f = (1 - ld / R) * Math.min(1.6, d / 6);
                    l.vx += (nx * 3.2 + lx / (ld + 1) * 1.2) * f; l.vy += (ny * 3.2 + ly / (ld + 1) * 1.2) * f;
                    l.vr += rnd(-0.25, 0.25) * f; pushed++;
                }
            });
            if (Math.random() < 0.5) dust.push({ x: p.x + rnd(-14, 14), y: p.y + rnd(4, 14), vx: -nx * rnd(0.2, 1) + rnd(-0.3, 0.3), vy: rnd(-0.8, -0.2), a: 0.8, r: rnd(1, 2.6) });
            var now = performance.now();
            if (now - lastSnd > 140) { lastSnd = now; SND.sweep(d / 20); if (pushed) haptic('light'); }
        }
        return {
            peek: function () { return { gone: gone, left: leaves.filter(function (l) { return !l.out; }).map(function (l) { return [l.x, l.y]; }) }; },
            down: function (p) { broom.active = true; broom.x = p.x; broom.y = p.y; },
            move: move,
            up: function () { broom.active = false; },
            update: function (dt) {
                leaves.forEach(function (l) {
                    if (l.out) { l.a -= 0.03 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt; return; }
                    l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt;
                    l.vx *= Math.pow(0.92, dt); l.vy *= Math.pow(0.92, dt); l.vr *= Math.pow(0.95, dt);
                    l.flip += (Math.abs(l.vx) + Math.abs(l.vy)) * 0.1 * dt;
                    if (l.x < yard.x - 4 || l.x > yard.x + yard.w + 4 || l.y < yard.y - 4 || l.y > yard.y + yard.h + 4) {
                        l.out = true; gone++; SND.leaf();
                        for (var k = 0; k < 6; k++) dust.push({ x: l.x, y: l.y, vx: rnd(-1, 1), vy: rnd(-1.4, -0.3), a: 1, r: rnd(1, 2.2), gold: true });
                    }
                });
                for (var i = dust.length - 1; i >= 0; i--) { var d = dust[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.a -= 0.025 * dt; if (d.a <= 0) dust.splice(i, 1); }
                broom.speed *= Math.pow(0.85, dt);
                var p = pct();
                if (p !== lastPct) {
                    if (lastPct >= 0 && Math.floor(p / 25) > Math.floor(lastPct / 25) && p < 100) floatText(texts, W / 2, yard.y + 40, p + '%', '#86efac', 18);
                    lastPct = p; progress(p);
                    if (p >= 100) setTimeout(complete, 500);
                }
                this.dt = dt;
            },
            draw: function (c, ts) {
                templeBg(c, ts);
                // sân gạch cổ
                c.fillStyle = '#6b5442'; c.fillRect(yard.x - 6, yard.y - 6, yard.w + 12, yard.h + 12);
                var g = c.createLinearGradient(0, yard.y, 0, yard.y + yard.h); g.addColorStop(0, '#8a6f58'); g.addColorStop(1, '#6e5541');
                c.fillStyle = g; c.fillRect(yard.x, yard.y, yard.w, yard.h);
                c.strokeStyle = 'rgba(40,25,15,.35)'; c.lineWidth = 1;
                for (var y = yard.y; y < yard.y + yard.h; y += 22) for (var x = yard.x + ((y - yard.y) / 22 % 2) * 22; x < yard.x + yard.w; x += 44) c.strokeRect(x, y, 44, 22);
                c.fillStyle = 'rgba(30,60,30,.25)'; for (var m = 0; m < 14; m++) { c.beginPath(); c.arc(yard.x + (m * 53 % yard.w), yard.y + (m * 37 % yard.h), 3 + m % 4, 0, Math.PI * 2); c.fill(); }   // rêu
                c.strokeStyle = '#ffd166'; c.lineWidth = 1; c.strokeRect(yard.x, yard.y, yard.w, yard.h);
                // lá đa khô
                leaves.forEach(function (l) {
                    if (l.a <= 0) return;
                    c.save(); c.globalAlpha = Math.max(0, l.a); c.translate(l.x, l.y); c.rotate(l.rot); c.scale(l.s * (0.75 + 0.25 * Math.cos(l.flip)), l.s);
                    c.fillStyle = 'hsl(' + l.hue + ',62%,38%)';
                    c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(9, -8, 9, 6, 0, 10); c.bezierCurveTo(-9, 6, -9, -8, 0, -11); c.fill();
                    c.strokeStyle = 'hsl(' + l.hue + ',50%,24%)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -10); c.moveTo(0, -2); c.lineTo(5, -6); c.moveTo(0, -2); c.lineTo(-5, -6); c.moveTo(0, 4); c.lineTo(5, 0); c.moveTo(0, 4); c.lineTo(-5, 0); c.stroke();
                    c.beginPath(); c.moveTo(0, 10); c.lineTo(0, 14); c.stroke();
                    c.restore();
                });
                dust.forEach(function (d) { c.globalAlpha = Math.max(0, d.a); c.fillStyle = d.gold ? '#fde68a' : 'rgba(253,230,138,.7)'; c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill(); }); c.globalAlpha = 1;
                // chổi tre
                c.save(); c.translate(broom.x, broom.y); c.rotate(broom.ang + Math.sin(ts * 0.02) * Math.min(0.15, broom.speed * 0.01));
                c.strokeStyle = '#a0763a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(18, -60); c.lineTo(0, -6); c.stroke();
                c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); c.moveTo(5, -18); c.lineTo(-5, -14); c.stroke();
                for (var b = -12; b <= 12; b += 2) { c.strokeStyle = b % 4 ? '#c8a25a' : '#a9843f'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(b * 0.3, -12); c.lineTo(b * 1.3 + Math.sin(ts * 0.03 + b) * broom.speed * 0.08, 12); c.stroke(); }
                c.restore();
                // % sạch lá
                c.font = '900 13px system-ui,sans-serif'; c.textAlign = 'right'; c.fillStyle = '#ffd166'; c.fillText(pct() + '%', W - 20, yard.y + 18);
                drawTexts(c, texts, this.dt || 1);
            }
        };
    }

    /* ======================= GAME 3: NGỒI THIỀN ======================= */
    function makeThien() {
        var n = Math.min(5, st().p.thien || 0), cx = W / 2, cy = 196, R0 = 62, Rmax = 150, Rmin = 26;
        var r = Rmax, period = 170, phase = 'in', waves = [], words = [], texts = [], motes = [], tapped = false, aura = 0, combo = 0;
        for (var i = 0; i < 26; i++) motes.push({ a: rnd(0, 6.28), d: rnd(70, 160), s: rnd(0.002, 0.006), r: rnd(0.6, 1.8) });
        function newCycle() { r = Rmax; tapped = false; phase = 'in'; }
        function down() {
            if (tapped || n >= 5) return;
            tapped = true;
            var diff = Math.abs(r - R0);
            if (diff <= 9) {
                n++; combo++; aura = 1;
                waves.push({ r: 40, a: 1 }, { r: 30, a: 0.8, d: 8 });
                var w = t('words')[(n - 1) % 5];
                words.push({ txt: w, x: cx + rnd(-40, 40), y: cy - 40, a: 0, life: 1, vy: -0.45 });
                SND.bowl(diff <= 4); haptic('medium');
                floatText(texts, cx, cy + 110, (diff <= 4 ? t('perfect') : t('hit')) + ' ' + n + '/5', '#ffd166', 16);
                progress(n);
                if (n >= 5) setTimeout(complete, 1200);
            } else {
                combo = 0; SND.soft(); haptic('light');
                floatText(texts, cx, cy + 110, t('miss'), '#fca5a5', 14);
            }
            phase = 'out';
        }
        return {
            peek: function () { return { r: r, tapped: tapped, n: n, phase: phase }; },
            down: down,
            update: function (dt) {
                if (n < 5) {
                    if (phase === 'in') { r -= (Rmax - Rmin) / period * dt; if (r <= Rmin) { if (!tapped) { combo = 0; floatText(texts, cx, cy + 110, t('late'), '#fca5a5', 14); } phase = 'out'; } }
                    else { r += (Rmax - Rmin) / (period * 0.45) * dt; if (r >= Rmax) newCycle(); }
                }
                for (var i = waves.length - 1; i >= 0; i--) { var w = waves[i]; if (w.d > 0) { w.d -= dt; continue; } w.r += 2.6 * dt; w.a -= 0.014 * dt; if (w.a <= 0) waves.splice(i, 1); }
                for (var j = words.length - 1; j >= 0; j--) { var wd = words[j]; wd.y += wd.vy * dt; wd.life -= 0.006 * dt; wd.a = wd.life > 0.8 ? (1 - wd.life) * 5 : wd.life; if (wd.life <= 0) words.splice(j, 1); }
                motes.forEach(function (m) { m.a += m.s * dt * (1 + aura * 3); });
                aura *= Math.pow(0.985, dt);
                this.dt = dt;
            },
            draw: function (c, ts) {
                var g = c.createRadialGradient(cx, cy, 20, cx, cy, 260); g.addColorStop(0, '#3b2414'); g.addColorStop(0.6, '#1E120C'); g.addColorStop(1, '#0f0805');
                c.fillStyle = g; c.fillRect(0, 0, W, H);
                motes.forEach(function (m) { c.fillStyle = 'rgba(255,209,102,' + (0.25 + aura * 0.5) + ')'; c.beginPath(); c.arc(cx + Math.cos(m.a) * m.d, cy + Math.sin(m.a) * m.d * 0.8, m.r, 0, Math.PI * 2); c.fill(); });
                // hào quang thân
                var ag = c.createRadialGradient(cx, cy - 10, 10, cx, cy - 10, 90 + aura * 40); ag.addColorStop(0, 'rgba(255,224,130,' + (0.25 + aura * 0.45) + ')'); ag.addColorStop(1, 'rgba(255,209,102,0)');
                c.fillStyle = ag; c.beginPath(); c.arc(cx, cy - 10, 130, 0, Math.PI * 2); c.fill();
                // sóng hào quang vàng kim
                waves.forEach(function (w) { if (w.d > 0) return; c.strokeStyle = 'rgba(255,209,102,' + Math.max(0, w.a) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, w.r, 0, Math.PI * 2); c.stroke(); });
                // vòng tâm cố định
                c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,209,102,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
                c.strokeStyle = 'rgba(255,209,102,.18)'; c.lineWidth = 18; c.beginPath(); c.arc(cx, cy, R0, 0, Math.PI * 2); c.stroke();
                // vòng hào quang co giãn
                if (n < 5) {
                    var near = clamp(1 - Math.abs(r - R0) / 40, 0, 1);
                    c.strokeStyle = 'rgba(' + Math.round(147 + 108 * near) + ',' + Math.round(197 + 12 * near) + ',' + Math.round(253 - 151 * near) + ',.9)';
                    c.lineWidth = 3 + near * 2; c.shadowColor = '#fde68a'; c.shadowBlur = 10 * near;
                    c.beginPath(); c.arc(cx, cy, Math.max(4, r), 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
                }
                // đài sen
                for (var p = 0; p < 9; p++) {
                    var pa = Math.PI + p / 8 * Math.PI;
                    c.save(); c.translate(cx + Math.cos(pa) * 44, cy + 48 + Math.sin(pa) * 8); c.rotate(pa + Math.PI / 2);
                    c.fillStyle = p % 2 ? '#f472b6' : '#fb7185'; c.beginPath(); c.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2); c.fill(); c.restore();
                }
                c.fillStyle = '#be185d'; c.beginPath(); c.ellipse(cx, cy + 54, 50, 10, 0, 0, Math.PI * 2); c.fill();
                // chú ếch ngồi thiền (thở theo nhịp)
                var br = 1 + Math.sin(ts * 0.0025) * 0.025;
                c.save(); c.translate(cx, cy + 30); c.scale(br, br);
                c.fillStyle = '#d97706'; c.beginPath(); c.ellipse(0, 0, 40, 26, 0, Math.PI, 0); c.fill();   // áo cà sa
                c.fillStyle = '#f59e0b'; c.beginPath(); c.moveTo(-36, -4); c.quadraticCurveTo(0, -46, 30, -10); c.lineTo(36, -2); c.quadraticCurveTo(0, -30, -36, -4); c.fill();
                c.fillStyle = '#16a34a'; c.beginPath(); c.ellipse(-32, 4, 14, 8, 0.2, 0, Math.PI * 2); c.ellipse(32, 4, 14, 8, -0.2, 0, Math.PI * 2); c.fill();   // chân xếp bằng
                c.fillStyle = '#22c55e'; c.beginPath(); c.ellipse(0, -50, 30, 24, 0, 0, Math.PI * 2); c.fill();
                c.beginPath(); c.arc(-15, -70, 11, 0, Math.PI * 2); c.arc(15, -70, 11, 0, Math.PI * 2); c.fill();
                c.strokeStyle = '#14532d'; c.lineWidth = 2.2; c.lineCap = 'round';
                c.beginPath(); c.arc(-15, -70, 5, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.arc(15, -70, 5, 0.2, Math.PI - 0.2); c.stroke();
                c.beginPath(); c.arc(0, -46, 10, 0.25, Math.PI - 0.25); c.stroke();
                c.fillStyle = '#dc2626'; c.beginPath(); c.arc(0, -60, 2.2, 0, Math.PI * 2); c.fill();
                c.fillStyle = '#22c55e'; c.beginPath(); c.ellipse(0, -8, 12, 6, 0, 0, Math.PI * 2); c.fill();   // tay kết ấn
                c.restore();
                // chữ thư pháp mờ ảo bay lên
                words.forEach(function (w) {
                    c.save(); c.globalAlpha = Math.max(0, Math.min(1, w.a)) * 0.9; c.font = 'italic 600 30px "Noto Serif",Georgia,serif'; c.textAlign = 'center';
                    c.shadowColor = '#ffd166'; c.shadowBlur = 18; c.fillStyle = '#fff3c4'; c.fillText(w.txt, w.x, w.y); c.restore();
                });
                // chữ hướng dẫn nhịp thở
                if (n < 5) { c.font = 'italic 14px "Noto Serif",Georgia,serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(253,230,138,.8)'; c.fillText(phase === 'in' ? t('inhale') : t('exhale'), cx, 40); }
                for (var k = 0; k < 5; k++) { c.fillStyle = k < n ? '#ffd166' : 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(cx - 40 + k * 20, H - 22, 6, 0, Math.PI * 2); c.fill(); }
                drawTexts(c, texts, this.dt || 1);
            }
        };
    }

    /* ======================= GAME 4: TỤNG KINH GÕ MÕ ======================= */
    function makeTung() {
        var n = Math.min(12, st().p.tung || 0), mx = W / 2, my = H - 64, hitY = H - 118, beads = [], sparks = [], waves = [], texts = [], spawn = 30, gap = 64, bounce = 0, wordIdx = n;
        var path = function (y) { return mx + Math.sin(y * 0.03) * 26 * (1 - y / hitY); };   // đường dẫn uốn lượn về phía mõ
        function down(p) {
            if (n >= 12) return;
            var best = null, bd = 999;
            beads.forEach(function (b) { if (!b.dead) { var d = Math.abs(b.y - hitY); if (d < bd) { bd = d; best = b; } } });
            bounce = 1;
            if (best && bd <= 20) {
                best.dead = true; n++;
                SND.mo(); haptic('medium');
                waves.push({ r: 30, a: 1 });
                for (var k = 0; k < 16; k++) sparks.push({ x: best.x, y: best.y, vx: rnd(-1.4, 1.4), vy: rnd(-3.2, -1.2), a: 1, r: rnd(1, 2.6) });
                sparks.push({ x: best.x, y: best.y, vx: 0, vy: -1.6, a: 1.4, txt: best.txt });
                floatText(texts, mx, hitY - 34, (bd <= 8 ? t('perfect') : t('hit')) + ' ' + n + '/12', '#ffd166', 15);
                progress(n);
                if (n >= 12) setTimeout(complete, 900);
            } else { SND.moDull(); haptic('light'); floatText(texts, mx, hitY - 34, t('miss'), '#fca5a5', 13); }
        }
        return {
            peek: function () { return { n: n, ys: beads.filter(function (b) { return !b.dead; }).map(function (b) { return b.y; }), hitY: hitY }; },
            down: down,
            update: function (dt) {
                if (n < 12) {
                    spawn -= dt;
                    if (spawn <= 0) {
                        spawn = gap * rnd(0.85, 1.25);
                        var w = t('sutra'); beads.push({ y: -12, x: mx, sp: 1.9 + n * 0.05, txt: w[wordIdx++ % w.length], dead: false, missed: false, a: 1, ph: rnd(0, 6) });
                    }
                }
                for (var i = beads.length - 1; i >= 0; i--) {
                    var b = beads[i];
                    if (b.dead) { beads.splice(i, 1); continue; }
                    b.y += b.sp * dt; b.x = path(b.y);
                    if (!b.missed && b.y > hitY + 22) { b.missed = true; floatText(texts, mx + 60, hitY, t('late'), '#fca5a5', 12); }
                    if (b.missed) b.a -= 0.04 * dt;
                    if (b.a <= 0 || b.y > H) beads.splice(i, 1);
                }
                for (var j = sparks.length - 1; j >= 0; j--) { var s = sparks[j]; s.x += s.vx * dt; s.y += s.vy * dt; if (!s.txt) s.vy += 0.03 * dt; s.a -= (s.txt ? 0.008 : 0.02) * dt; if (s.a <= 0) sparks.splice(j, 1); }
                for (var k = waves.length - 1; k >= 0; k--) { waves[k].r += 2.4 * dt; waves[k].a -= 0.025 * dt; if (waves[k].a <= 0) waves.splice(k, 1); }
                bounce *= Math.pow(0.82, dt);
                this.dt = dt;
            },
            draw: function (c, ts) {
                var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120a14'); g.addColorStop(0.5, '#2A1911'); g.addColorStop(1, '#1E120C'); c.fillStyle = g; c.fillRect(0, 0, W, H);
                for (var s = 0; s < 18; s++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.3 * Math.sin(ts * 0.002 + s)) + ')'; c.fillRect((s * 71) % W, (s * 37) % 120, 1.2, 1.2); }
                // dây tràng hạt dẫn đường
                c.strokeStyle = 'rgba(255,209,102,.22)'; c.lineWidth = 2; c.setLineDash([2, 6]); c.beginPath();
                for (var y = 0; y <= hitY; y += 6) { var x = path(y); if (y === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.setLineDash([]);
                // vùng chạm
                var pulse = 0.5 + 0.5 * Math.sin(ts * 0.008);
                c.strokeStyle = 'rgba(255,209,102,' + (0.5 + pulse * 0.4) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(mx, hitY, 20, 0, Math.PI * 2); c.stroke();
                c.fillStyle = 'rgba(255,209,102,.1)'; c.beginPath(); c.arc(mx, hitY, 20, 0, Math.PI * 2); c.fill();
                waves.forEach(function (w) { c.strokeStyle = 'rgba(255,209,102,' + w.a + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(mx, my - 4, w.r * 1.4, w.r * 0.6, 0, 0, Math.PI * 2); c.stroke(); });
                // hạt tràng mang chữ kinh
                beads.forEach(function (b) {
                    c.save(); c.globalAlpha = Math.max(0, b.a);
                    var bg2 = c.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, 13); bg2.addColorStop(0, '#fff7d6'); bg2.addColorStop(0.5, '#e0a84a'); bg2.addColorStop(1, '#7c4a12');
                    c.shadowColor = '#ffd166'; c.shadowBlur = 12; c.fillStyle = b.missed ? '#7f1d1d' : bg2; c.beginPath(); c.arc(b.x, b.y, 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
                    c.font = '800 9px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#3b1d0a'; c.fillText(b.txt, b.x, b.y + 3);
                    c.restore();
                });
                // mõ gỗ
                var bo = bounce * 6;
                c.save(); c.translate(mx, my - bo); c.scale(1 + bounce * 0.06, 1 - bounce * 0.05);
                c.fillStyle = '#7f1d1d'; c.beginPath(); c.ellipse(0, 26 + bo, 64, 10, 0, 0, Math.PI * 2); c.fill();   // đệm
                var mg = c.createRadialGradient(-14, -12, 6, 0, 0, 56); mg.addColorStop(0, '#d08a3e'); mg.addColorStop(0.6, '#8a4b1c'); mg.addColorStop(1, '#4a2509');
                c.fillStyle = mg; c.beginPath(); c.ellipse(0, 0, 54, 32, 0, 0, Math.PI * 2); c.fill();
                c.strokeStyle = '#2b1606'; c.lineWidth = 3; c.beginPath(); c.moveTo(-36, 4); c.quadraticCurveTo(0, 16, 36, 4); c.stroke();
                c.strokeStyle = '#ffd166'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -4, 40, 20, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
                c.fillStyle = '#ffd166'; c.beginPath(); c.arc(-30, -6, 3, 0, Math.PI * 2); c.fill();
                c.restore();
                // dùi mõ
                c.save(); c.translate(mx + 70, my - 40 + bounce * 18); c.rotate(-0.7 + bounce * 0.6);
                c.fillStyle = '#9c6644'; c.fillRect(-4, 0, 8, 50); c.fillStyle = '#7f1d1d'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill(); c.restore();
                // đốm sáng vàng + chữ kinh bay lên trời
                sparks.forEach(function (s) {
                    c.save(); c.globalAlpha = Math.max(0, Math.min(1, s.a));
                    if (s.txt) { c.font = 'italic 700 18px "Noto Serif",Georgia,serif'; c.textAlign = 'center'; c.shadowColor = '#ffd166'; c.shadowBlur = 14; c.fillStyle = '#fff3c4'; c.fillText(s.txt, s.x, s.y); }
                    else { c.fillStyle = '#fde68a'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill(); }
                    c.restore();
                });
                c.font = '800 12px system-ui,sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffd166'; c.fillText('📿 ' + n + '/12', 12, 22);
                drawTexts(c, texts, this.dt || 1);
            }
        };
    }

    var MAKERS = { tuoi: makeTuoi, quet: makeQuet, thien: makeThien, tung: makeTung };

    /* ======================= KHỞI ĐỘNG ======================= */
    function checkServer() {
        if (!authed()) return;
        api('dgame', { kind: 'status' }).then(function (r) {
            if (!r || !r.ok) return;
            var o = st(); (r.done || []).forEach(function (id) { if (byId(id)) { o.done[id] = 1; o.p[id] = byId(id).target; } }); saveSt(o);
        });
    }
    function init() {
        var grid = $('dailyQuestsGrid');
        if (!G() || !grid) { setTimeout(init, 300); return; }
        renderTiles();
        new MutationObserver(function () { var ok = true; GAMES.forEach(function (g, i) { if (grid.children[i] !== $('fvDg-' + g.id)) ok = false; }); if (!ok) renderTiles(); }).observe(grid, { childList: true });
        var tries = 0, w = setInterval(function () { tries++; if (authed()) { clearInterval(w); checkServer(); } else if (tries > 40) clearInterval(w); }, 500);
        setInterval(function () { if (!cur) renderTiles(); }, 4000);   // qua 0h tự mở lại, đổi ngôn ngữ cập nhật chữ
        window.__fvDaily = { open: open, peek: function () { return cur && cur.game.peek ? cur.game.peek() : null; } };
    }
    init();
})();
