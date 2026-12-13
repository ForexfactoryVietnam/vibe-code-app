/* Chùa Ếch: 3 mini-game ở sảnh chùa
 * 1. Lắc Ống Xăm (DeviceMotion trên điện thoại, vuốt/chạm khi không có cảm biến)
 * 2. Thả Cá Phóng Sinh qua cổng Vũ Môn (chạm mặt nước dẫn cá)
 * 3. Vòng Quay Bát Quái (mỗi 100 tiếng mõ = 1 lượt)
 * Lượt miễn phí theo ngày; mỗi bạn được mời (đã vào chơi) thêm 1 lượt/ngày.
 * Voucher quán net FrogGaming do máy chủ cấp mã (api.php action=voucher), quán xác nhận.
 * Tất cả điểm vẫn qua giới hạn đồng bộ của máy chủ.
 */
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function S() { return G().getState(); }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 0 }); }
    function api(a, d) { return window.__fvApi ? window.__fvApi(a, d) : Promise.resolve({ ok: false, error: 'Chưa sẵn sàng' }); }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(list) { var t = 0, i; for (i = 0; i < list.length; i++) t += list[i].w; var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i].w; if (r < 0) return list[i]; } return list[0]; }

    var FREE = { xam: 3, koi: 3 };
    var KOI_COST = 30;
    var TAPS_PER_SPIN = 100;

    /* ---------- lượt chơi ---------- */
    function dayKey() {
        try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); }
    }
    function plays() {
        var d; try { d = JSON.parse(localStorage.getItem('fv_mg') || '{}'); } catch (e) { d = {}; }
        if (d.day !== dayKey()) d = { day: dayKey(), xam: 0, koi: 0, bx: 0, bk: 0 };
        return d;
    }
    function savePlays(d) { try { localStorage.setItem('fv_mg', JSON.stringify(d)); } catch (e) {} }
    function extra() { return window.__fvAuthed ? Math.min(8, S().activePeers || 0) : 0; }
    function left(kind) { var d = plays(); return Math.max(0, FREE[kind] + extra() + (kind === 'xam' ? d.bx || 0 : d.bk || 0) - d[kind]); }
    function usePlay(kind) { var d = plays(); d[kind]++; savePlays(d); refreshBtns(); }
    function bonusPlay(kind) { var d = plays(); if (kind === 'xam') d.bx = (d.bx || 0) + 1; else d.bk = (d.bk || 0) + 1; savePlays(d); refreshBtns(); }
    function spinsLeft() { var s = S(); return Math.max(0, Math.floor((s.tapCount || 0) / TAPS_PER_SPIN) - (s.fvSpinsUsed || 0)); }

    /* ---------- âm thanh ---------- */
    var ctx = null;
    function ac() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} return ctx; }
    function clack() {
        var c = ac(); if (!c) return;
        var t = c.currentTime, len = 0.05, buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
        var s = c.createBufferSource(); s.buffer = buf;
        var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 6;
        var g = c.createGain(); g.gain.value = 0.5;
        s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
    }
    function blip(freq, dur, type) {
        var c = ac(); if (!c) return;
        var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    }

    /* ---------- CSS ---------- */
    var css = '\
#fvMgRow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}\
#fvMgRow button{position:relative;background:linear-gradient(180deg,rgba(127,29,29,.9),rgba(69,26,3,.95));border:1px solid rgba(250,204,21,.45);border-radius:14px;padding:6px 4px;color:#fde68a;font-weight:800;font-size:10.5px;line-height:1.2;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.4)}\
#fvMgRow button .ic{display:block;font-size:20px;margin-bottom:1px}\
#fvMgRow button .bd{position:absolute;top:-6px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#16a34a;color:#fff;font-size:10px;line-height:18px;border:1px solid #bbf7d0}\
#fvMgRow button .bd.z{background:#57534e;border-color:#a8a29e}\
#fvMg{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:12px}\
#fvMg .box{width:100%;max-width:380px;background:linear-gradient(180deg,#3b0d0a,#1c0a00);border:1px solid rgba(250,204,21,.5);border-radius:20px;padding:14px;color:#fde68a;font:13px/1.5 "Be Vietnam Pro",sans-serif;position:relative;box-shadow:0 0 30px rgba(250,204,21,.25)}\
#fvMg h3{margin:0 0 4px;font-size:17px;font-weight:900;color:#fcd34d;text-align:center}\
#fvMg .sub{text-align:center;font-size:11px;color:rgba(253,230,138,.75);margin-bottom:8px}\
#fvMg .x{position:absolute;right:10px;top:8px;background:none;border:0;color:#fde68a;font-size:22px;cursor:pointer}\
#fvMg .btn{display:block;width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid #fde047;background:linear-gradient(180deg,#ca8a04,#92400e);color:#fff;font-weight:900;font-size:14px;cursor:pointer}\
#fvMg .btn[disabled]{opacity:.45;cursor:not-allowed}\
#fvMg .btn.alt{background:rgba(255,255,255,.06);border-color:rgba(250,204,21,.35);color:#fde68a;font-size:12px;padding:8px}\
#fvMg .note{font-size:10.5px;color:rgba(253,230,138,.65);margin-top:6px;text-align:center}\
#fvMg .res{margin-top:8px;padding:10px;border-radius:12px;background:rgba(0,0,0,.35);border:1px solid rgba(250,204,21,.35);text-align:center}\
#fvMg .res b{color:#86efac}\
.fv-tube{position:relative;width:120px;height:190px;margin:6px auto 0;touch-action:none;cursor:grab}\
.fv-tube .body{position:absolute;bottom:0;left:18px;width:84px;height:120px;border-radius:10px 10px 18px 18px;background:repeating-linear-gradient(90deg,#a16207 0 12px,#ca8a04 12px 14px);border:2px solid #fde047;box-shadow:inset 0 -12px 18px rgba(0,0,0,.35)}\
.fv-tube .ring{position:absolute;left:14px;width:92px;height:8px;background:#7f1d1d;border:1px solid #fde047;border-radius:4px}\
.fv-tube .st{position:absolute;bottom:90px;width:7px;height:90px;border-radius:3px;background:linear-gradient(#fef3c7,#d6a85c);border:1px solid #92400e;transform-origin:50% 100%}\
.fv-tube .st:after{content:"";position:absolute;top:4px;left:1px;width:3px;height:12px;background:#b91c1c;border-radius:1px}\
.fv-bar{height:10px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:8px}\
.fv-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#16a34a,#facc15,#dc2626);transition:width .1s}\
.fv-fall{position:absolute;left:50%;top:0;width:9px;height:100px;margin-left:-4px;border-radius:3px;background:linear-gradient(#fef3c7,#d6a85c);border:1px solid #92400e;animation:fvStick 0.9s ease-in forwards;z-index:3}\
@keyframes fvStick{0%{transform:translateY(0) rotate(0)}60%{transform:translateY(120px) rotate(160deg)}100%{transform:translateY(150px) rotate(90deg)}}\
.fv-pond{position:relative;height:340px;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#0e7490,#164e63 60%,#082f49);border:2px solid #155e75;touch-action:none;cursor:pointer}\
.fv-gate{position:absolute;top:0;left:50%;width:110px;margin-left:-55px;height:56px;pointer-events:none}\
.fv-gate .p{position:absolute;top:8px;width:12px;height:48px;background:#b91c1c;border:1px solid #fde047}\
.fv-gate .t{position:absolute;top:0;left:-8px;right:-8px;height:12px;background:#991b1b;border:1px solid #fde047;border-radius:6px 6px 2px 2px}\
.fv-gate .lb{position:absolute;top:16px;left:0;right:0;text-align:center;font-size:10px;font-weight:900;color:#fde047;text-shadow:0 1px 2px #000}\
.fv-koi{position:absolute;font-size:30px;width:34px;height:34px;margin:-17px 0 0 -17px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 6px rgba(251,146,60,.9));pointer-events:none;z-index:3}\
.fv-pad{position:absolute;font-size:30px;width:36px;height:36px;margin:-18px 0 0 -18px;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}\
.fv-rip{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border:2px solid rgba(255,255,255,.7);border-radius:50%;pointer-events:none;animation:fvRip .8s ease-out forwards}\
@keyframes fvRip{to{transform:scale(4);opacity:0}}\
.fv-hud{position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:11px;font-weight:800;color:#e0f2fe;text-shadow:0 1px 2px #000;pointer-events:none}\
.fv-wheel-wrap{position:relative;width:270px;height:270px;margin:4px auto 0}\
.fv-wheel{width:100%;height:100%;transition:transform 4.2s cubic-bezier(.12,.75,.12,1)}\
.fv-ptr{position:absolute;left:50%;top:-6px;margin-left:-12px;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:24px solid #fde047;filter:drop-shadow(0 2px 2px #000);z-index:2}\
.fv-hub{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;background:radial-gradient(circle,#fff 0 22%,#111 22% 50%,#fff 50%);border:3px solid #fde047;box-shadow:0 0 12px rgba(250,204,21,.7);display:flex;align-items:center;justify-content:center;font-size:26px}\
.fv-vcode{font:900 22px monospace;letter-spacing:2px;color:#fde047;background:#000;border:1px dashed #fde047;border-radius:10px;padding:6px 10px;display:inline-block;margin:4px 0}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* ---------- nút ở sảnh ---------- */
    function buildRow() {
        var zone = $('frogTapZone'); if (!zone || $('fvMgRow')) return;
        var row = document.createElement('div'); row.id = 'fvMgRow';
        row.innerHTML =
            '<button type="button" data-mg="xam"><span class="ic">🎋</span>Lắc Ống Xăm<span class="bd" id="fvMgBx">0</span></button>' +
            '<button type="button" data-mg="hall"><span class="ic">🛕</span>Gian Chùa<span class="bd z" id="fvMgBk">0</span></button>' +
            '<button type="button" data-mg="wheel"><span class="ic">☯️</span>Quay Bát Quái<span class="bd" id="fvMgBw">0</span></button>';
        zone.parentNode.insertBefore(row, zone.nextSibling);
        row.addEventListener('click', function (e) {
            var b = e.target.closest('button[data-mg]'); if (!b) return;
            ac();
            ({ xam: openXam, koi: openKoi, wheel: openWheel, hall: openHall })[b.getAttribute('data-mg')]();
        });
        refreshBtns();
    }
    function setBadge(id, n) { var e = $(id); if (!e) return; e.textContent = n; e.className = 'bd' + (n ? '' : ' z'); }
    function refreshBtns() { if (!G()) return; setBadge('fvMgBx', left('xam')); setBadge('fvMgBw', spinsLeft()); }

    /* ---------- khung modal ---------- */
    var cleanup = null;
    function modal(title, sub, inner) {
        close();
        var m = document.createElement('div'); m.id = 'fvMg';
        m.innerHTML = '<div class="box"><button class="x" type="button" aria-label="Đóng">×</button><h3>' + title + '</h3><div class="sub">' + sub + '</div>' + inner + '</div>';
        document.body.appendChild(m);
        m.querySelector('.x').onclick = close;
        m.addEventListener('click', function (e) { if (e.target === m) close(); });
        return m;
    }
    function close() { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } var m = $('fvMg'); if (m) m.remove(); refreshBtns(); }
    function outOfPlays(kind) {
        return '<div class="res">Hết lượt miễn phí hôm nay. Lượt mới mở lại lúc 0h.<br>Mỗi bạn bè bạn mời vào chơi = <b>+1 lượt/ngày</b>.</div>' +
            '<button class="btn alt" type="button" data-fv-invite="1">👥 Mời bạn bè (tab Pháp Bảo &amp; Quẻ)</button>' +
            '<button class="btn alt" type="button" disabled>📺 Xem quảng cáo nhận lượt (sắp có)</button>';
    }
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-fv-invite]')) {
            close();
            var t = document.querySelector('[data-tab="relics"],[data-main-tab="relics"],#tabBtn-relics');
            if (t) t.click(); else G().toast('Mở tab Pháp Bảo & Quẻ để lấy link mời bạn');
        }
    });

    /* ============ 1. LẮC ỐNG XĂM ============ */
    var XAM = [
        { w: 6, rank: 'Thượng Thượng Xăm', verse: 'Rồng gặp mây lành, việc lớn hanh thông.', amt: 60 },
        { w: 16, rank: 'Thượng Xăm', verse: 'Gió xuân đưa thuyền, quý nhân dẫn lối.', amt: 35 },
        { w: 30, rank: 'Trung Bình Xăm', verse: 'Nước chảy đá mòn, kiên trì ắt thành.', amt: 20 },
        { w: 28, rank: 'Trung Xăm', verse: 'Trăng khuyết lại tròn, chậm mà chắc.', amt: 12 },
        { w: 20, rank: 'Hạ Xăm', verse: 'Mây che tạm thời, giữ tâm an tĩnh là phúc.', amt: 6 }
    ];
    function openXam() {
        var n = left('xam');
        var m = modal('🎋 Lắc Ống Xăm', 'Lắc điện thoại thật mạnh, hoặc vuốt qua lại trên ống tre · còn ' + n + ' lượt hôm nay',
            n ? '<div class="fv-tube" id="fvTube"><div class="body"></div><div class="ring" style="bottom:100px"></div><div class="ring" style="bottom:12px"></div></div>' +
                '<div class="fv-bar"><i id="fvXamBar"></i></div><div class="note" id="fvXamHint">Bấm “Bắt đầu lắc” rồi lắc máy (hoặc vuốt ống xăm)</div>' +
                '<button class="btn" type="button" id="fvXamGo">🙏 Bắt đầu lắc</button><div id="fvXamRes"></div>'
              : outOfPlays('xam'));
        if (!n) return;
        var tube = $('fvTube'), sticks = [];
        for (var i = 0; i < 9; i++) {
            var s = document.createElement('div'); s.className = 'st';
            s.style.left = (30 + i * 7.5) + 'px'; s.style.height = (78 + (i % 3) * 10) + 'px';
            tube.insertBefore(s, tube.firstChild); sticks.push(s);
        }
        var energy = 0, active = false, done = false, lastClack = 0, last = null, lastPt = null;
        function add(v) {
            if (!active || done) return;
            energy = Math.min(100, energy + v);
            $('fvXamBar').style.width = energy + '%';
            var now = performance.now();
            if (now - lastClack > 70) {
                lastClack = now; clack();
                sticks.forEach(function (s) { s.style.transform = 'translateY(' + (-Math.random() * 14) + 'px) rotate(' + (Math.random() * 16 - 8) + 'deg)'; });
                tube.style.transform = 'rotate(' + (Math.random() * 14 - 7) + 'deg)';
            }
            if (energy >= 100) finish();
        }
        function onMotion(e) {
            var a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
            if (last) { var d = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z); if (d > 12) add(Math.min(9, d / 5)); }
            last = { x: a.x || 0, y: a.y || 0, z: a.z || 0 };
        }
        function onMove(e) {
            if (!lastPt) { lastPt = { x: e.clientX, y: e.clientY }; return; }
            var d = Math.abs(e.clientX - lastPt.x) + Math.abs(e.clientY - lastPt.y);
            lastPt = { x: e.clientX, y: e.clientY };
            if (d > 4) add(Math.min(4, d / 14));
        }
        function onDown(e) { lastPt = { x: e.clientX, y: e.clientY }; add(3); }
        tube.addEventListener('pointermove', onMove);
        tube.addEventListener('pointerdown', onDown);
        cleanup = function () { window.removeEventListener('devicemotion', onMotion); };
        $('fvXamGo').onclick = function () {
            if (active) return;
            var go = function () { active = true; $('fvXamGo').disabled = true; $('fvXamGo').textContent = '📳 Đang lắc…'; window.addEventListener('devicemotion', onMotion); $('fvXamHint').textContent = 'Lắc máy hoặc vuốt nhanh trên ống tre!'; };
            if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') {
                DeviceMotionEvent.requestPermission().then(go, go);   // iPhone: hỏi quyền cảm biến, từ chối thì vẫn vuốt được
            } else go();
        };
        function finish() {
            done = true; active = false; window.removeEventListener('devicemotion', onMotion);
            usePlay('xam');
            tube.style.transform = '';
            var f = document.createElement('div'); f.className = 'fv-fall'; tube.appendChild(f);
            try { if (navigator.vibrate) navigator.vibrate([20, 40, 60]); } catch (e) {}
            setTimeout(function () {
                var x = pick(XAM), no = rnd(1, 100);
                G().reward(x.amt); G().bell(); G().save();
                $('fvXamRes').innerHTML = '<div class="res">Thẻ số <b>' + no + '</b> · <b>' + x.rank + '</b><br><i>“' + x.verse + '”</i><br>Lộc: <b>+' + x.amt + ' $FROG</b></div>';
                $('fvXamGo').disabled = !left('xam'); $('fvXamGo').textContent = left('xam') ? '🎋 Lắc lượt nữa (còn ' + left('xam') + ')' : 'Hết lượt hôm nay';
                $('fvXamGo').onclick = function () { if (left('xam')) openXam(); };
            }, 950);
        }
    }

    /* ============ 2. GIAN CHÙA 2D (fv-gian-chua.js) thay cho Thả Cá Vũ Môn ============ */
    function openHall() { if (window.__fvHall) window.__fvHall.open(); else G().toast('🛕 Gian chùa đang mở cửa, thử lại sau giây lát'); }
    /* Thả Cá Vũ Môn cũ (không còn nút mở, giữ lại mã để dễ khôi phục) */
    function openKoi() {
        var n = left('koi'), bal = S().balance || 0;
        var m = modal('🐟 Thả Cá Phóng Sinh', 'Mua cá chép ' + KOI_COST + ' $FROG, chạm mặt nước tạo gợn sóng dẫn cá vượt cổng Vũ Môn · còn ' + n + ' lượt',
            n ? '<div class="fv-pond" id="fvKoiPond"><div class="fv-gate"><div class="t"></div><div class="p" style="left:6px"></div><div class="p" style="right:6px"></div><div class="lb">VŨ MÔN</div></div><div class="fv-hud" id="fvKoiHud">Chạm “Mua &amp; thả cá” để bắt đầu</div></div>' +
                '<button class="btn" type="button" id="fvKoiGo"' + (bal < KOI_COST ? ' disabled' : '') + '>🐟 Mua &amp; thả cá (−' + KOI_COST + ' $FROG)</button>' +
                (bal < KOI_COST ? '<div class="note">Chưa đủ ' + KOI_COST + ' $FROG, gõ mõ thêm nhé.</div>' : '') + '<div id="fvKoiRes"></div>'
              : outOfPlays('koi'));
        if (!n) return;
        var pond = $('fvKoiPond'), raf = 0, running = false;
        cleanup = function () { cancelAnimationFrame(raf); running = false; };
        $('fvKoiGo').onclick = function () {
            if (running || (S().balance || 0) < KOI_COST) return;
            S().balance -= KOI_COST; G().reward(0); G().save(); usePlay('koi');
            $('fvKoiGo').disabled = true; $('fvKoiRes').innerHTML = '';
            play();
        };
        function play() {
            pond.querySelectorAll('.fv-koi,.fv-pad').forEach(function (e) { e.remove(); });
            var W = pond.clientWidth, H = pond.clientHeight;
            var koi = { x: W / 2, y: H - 30, tx: W / 2, ty: H - 30, a: -90 }, el = document.createElement('div');
            el.className = 'fv-koi'; el.textContent = '🐟'; pond.appendChild(el);
            var pads = [];
            for (var i = 0; i < 3; i++) {
                var p = { x: rnd(30, W - 30), y: 90 + i * 70, v: (Math.random() < .5 ? -1 : 1) * (0.6 + Math.random() * 0.9) }, pe = document.createElement('div');
                pe.className = 'fv-pad'; pe.textContent = '🪷'; pond.appendChild(pe); p.el = pe; pads.push(p);
            }
            var T = 20, t0 = performance.now(); running = true;
            pond.onpointerdown = function (e) {
                if (!running) return;
                var r = pond.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
                koi.tx = x; koi.ty = y;
                var rp = document.createElement('div'); rp.className = 'fv-rip'; rp.style.left = x + 'px'; rp.style.top = y + 'px';
                pond.appendChild(rp); setTimeout(function () { rp.remove(); }, 800); blip(520 + Math.random() * 200, 0.15);
            };
            function step(now) {
                if (!running) return;
                var el2 = (now - t0) / 1000, rem = Math.max(0, T - el2);
                var dx = koi.tx - koi.x, dy = koi.ty - koi.y, d = Math.hypot(dx, dy);
                if (d > 2) { var sp = Math.min(d, 2.6); koi.x += dx / d * sp; koi.y += dy / d * sp; koi.a = Math.atan2(dy, dx) * 180 / Math.PI; }
                pads.forEach(function (p) {
                    p.x += p.v; if (p.x < 20 || p.x > W - 20) p.v *= -1;
                    p.el.style.left = p.x + 'px'; p.el.style.top = p.y + 'px';
                    if (Math.hypot(p.x - koi.x, p.y - koi.y) < 30) { koi.y = Math.min(H - 20, koi.y + 40); koi.ty = koi.y; blip(180, 0.2, 'triangle'); }
                });
                el.style.left = koi.x + 'px'; el.style.top = koi.y + 'px';
                el.style.transform = 'rotate(' + (koi.a + 180) + 'deg)';
                $('fvKoiHud').textContent = '⏱ ' + rem.toFixed(1) + 's · tránh lá sen, bơi qua cổng';
                if (koi.y < 40 && Math.abs(koi.x - W / 2) < 46) return end(true);
                if (rem <= 0) return end(false);
                raf = requestAnimationFrame(step);
            }
            raf = requestAnimationFrame(step);
        }
        function end(win) {
            running = false; pond.onpointerdown = null;
            var again = left('koi') && (S().balance || 0) >= KOI_COST;
            var btn = $('fvKoiGo'); btn.disabled = !again; btn.textContent = again ? '🐟 Thả cá nữa (−' + KOI_COST + ' $FROG, còn ' + left('koi') + ' lượt)' : 'Hết lượt hoặc chưa đủ $FROG';
            if (!win) { $('fvKoiHud').textContent = 'Cá đã về hồ sen…'; $('fvKoiRes').innerHTML = '<div class="res">Hết giờ! Cá chưa vượt được Vũ Môn, nhưng phóng sinh vẫn được <b>+10 $FROG</b> phước.</div>'; G().reward(10); G().save(); return; }
            G().bell(); $('fvKoiHud').textContent = '🎉 Cá chép đã vượt Vũ Môn hóa rồng!';
            chest('koi', $('fvKoiRes'));
        }
    }
    var CHEST = [
        { w: 40, k: 'pts' }, { w: 28, k: 'tap' }, { w: 22, k: 'mine' }, { w: 10, k: 'voucher' }
    ];
    function chest(src, box) {
        var c = pick(CHEST);
        if (c.k === 'voucher') return tryVoucher(src, box, function () { c = { k: 'pts' }; giveChest(c, box); });
        giveChest(c, box);
    }
    function giveChest(c, box) {
        var html;
        if (c.k === 'pts') { var a = rnd(50, 150); G().reward(a); html = '🎁 Rương báu: <b>+' + a + ' $FROG</b>'; }
        else if (c.k === 'tap') { G().setTapBuff(10 * 60 * 1000); html = '🎁 Rương báu: <b>Vé x2 gõ mõ 10 phút</b>'; }
        else { var s = S(); s.enlightenedUntil = Math.max(s.enlightenedUntil || 0, Date.now()) + 15 * 60 * 1000; html = '🎁 Rương báu: <b>Vé tăng tốc đào x2 trong 15 phút</b>'; }
        G().reward(0); G().save(); box.innerHTML = '<div class="res">' + html + '</div>';
    }
    function tryVoucher(src, box, fallback) {
        if (!window.__fvAuthed) { box.innerHTML = '<div class="res">Suýt trúng voucher quán net! Đăng nhập để lần sau nhận được nhé.</div>'; return setTimeout(fallback, 1200); }
        api('voucher', { src: src }).then(function (r) {
            if (r && r.ok && r.won) {
                G().bell();
                box.innerHTML = '<div class="res">🎫 <b>Voucher 1 giờ chơi net FrogGaming</b><br><span class="fv-vcode">' + r.code + '</span><br>Hạn dùng: ' + r.exp + ' · Tên: ' + r.name +
                    '<div class="note">Chụp màn hình và đưa mã cho quán. Quán kiểm tra mã và xác nhận trước khi dùng; số lượng có hạn mỗi ngày.</div></div>';
                try { var v = JSON.parse(localStorage.getItem('fv_vouchers') || '[]'); v.unshift({ c: r.code, e: r.exp }); localStorage.setItem('fv_vouchers', JSON.stringify(v.slice(0, 10))); } catch (e) {}
            } else fallback();
        }, fallback);
    }

    /* ============ 3. VÒNG QUAY BÁT QUÁI ============ */
    var WHEEL = [
        { w: 8, sym: '☰', name: 'x2 tốc độ 1h', l1: 'x2 đào', l2: '1 giờ', k: 'mine1h' },
        { w: 20, sym: '☱', name: 'Hòm Công Đức', l1: 'Hòm', l2: 'Công Đức', k: 'box' },
        { w: 4, sym: '☲', name: 'Voucher net 1h', l1: 'Voucher', l2: 'net 1h', k: 'voucher' },
        { w: 25, sym: '☳', name: 'Túi lộc +20', l1: 'Túi lộc', l2: '+20', k: 'p20' },
        { w: 12, sym: '☴', name: 'Túi lộc +80', l1: 'Túi lộc', l2: '+80', k: 'p80' },
        { w: 15, sym: '☵', name: 'x2 gõ mõ 10p', l1: 'x2 gõ mõ', l2: '10 phút', k: 'tap' },
        { w: 10, sym: '☶', name: '+1 lượt xăm', l1: '+1 lượt', l2: 'lắc xăm', k: 'xam' },
        { w: 6, sym: '☷', name: 'Túi lộc +50', l1: 'Túi lộc', l2: '+50', k: 'p50' }
    ];
    var COLORS = ['#7f1d1d', '#92400e', '#7f1d1d', '#92400e', '#7f1d1d', '#92400e', '#7f1d1d', '#92400e'];
    function wheelSvg() {
        var s = '<svg viewBox="-100 -100 200 200" class="fv-wheel" id="fvWheel">';
        for (var i = 0; i < 8; i++) {
            var a0 = (i * 45 - 90 - 22.5) * Math.PI / 180, a1 = ((i + 1) * 45 - 90 - 22.5) * Math.PI / 180;
            s += '<path d="M0 0 L' + (96 * Math.cos(a0)).toFixed(2) + ' ' + (96 * Math.sin(a0)).toFixed(2) + ' A96 96 0 0 1 ' + (96 * Math.cos(a1)).toFixed(2) + ' ' + (96 * Math.sin(a1)).toFixed(2) + ' Z" fill="' + COLORS[i] + '" stroke="#fde047" stroke-width="1.2"/>';
            s += '<g transform="rotate(' + (i * 45) + ')"><text x="0" y="-70" text-anchor="middle" fill="#fde047" font-size="16" font-weight="900">' + WHEEL[i].sym + '</text>' +
                '<text x="0" y="-55" text-anchor="middle" fill="#fef3c7" font-size="6.6" font-weight="700">' + WHEEL[i].l1 + '</text>' +
                '<text x="0" y="-47" text-anchor="middle" fill="#fef3c7" font-size="6.6" font-weight="700">' + WHEEL[i].l2 + '</text></g>';
        }
        return s + '<circle r="96" fill="none" stroke="#fde047" stroke-width="3"/></svg>';
    }
    var wheelRot = 0;
    function openWheel() {
        var n = spinsLeft(), taps = S().tapCount || 0;
        modal('☯️ Vòng Quay Bát Quái', 'Mỗi ' + TAPS_PER_SPIN + ' tiếng mõ = 1 lượt quay · bạn có <b id="fvWLeft">' + n + '</b> lượt',
            '<div class="fv-wheel-wrap"><div class="fv-ptr"></div>' + wheelSvg() + '<div class="fv-hub">🐸</div></div>' +
            '<button class="btn" type="button" id="fvWGo"' + (n ? '' : ' disabled') + '>☯️ Quay</button>' +
            (n ? '' : '<div class="note">Gõ thêm ' + (TAPS_PER_SPIN - taps % TAPS_PER_SPIN) + ' tiếng mõ để có lượt quay.</div>') +
            '<div id="fvWRes"></div><div class="note">Phần thưởng là điểm và vật phẩm trong game. Voucher net do máy chủ cấp, số lượng có hạn mỗi ngày.</div>');
        var wh = $('fvWheel'); wh.style.transition = 'none'; wh.style.transform = 'rotate(' + wheelRot + 'deg)';
        var busy = false;
        $('fvWGo').onclick = function () {
            if (busy || !spinsLeft()) return;
            busy = true; this.disabled = true; $('fvWRes').innerHTML = '';
            var s = S(); s.fvSpinsUsed = (s.fvSpinsUsed || 0) + 1; G().save(); refreshBtns();
            var idx = WHEEL.indexOf(pick(WHEEL));
            var target = 360 * 6 + (360 - idx * 45) + rnd(-15, 15);
            wheelRot = (wheelRot - wheelRot % 360) + target;
            void wh.offsetWidth; wh.style.transition = ''; wh.style.transform = 'rotate(' + wheelRot + 'deg)';
            var tickIv = setInterval(function () { clack(); }, 120);
            setTimeout(function () { clearInterval(tickIv); }, 3200);
            setTimeout(function () {
                busy = false; wheelPrize(WHEEL[idx], $('fvWRes'));
                var l = spinsLeft(); var w = $('fvWLeft'); if (w) w.textContent = l;
                var b = $('fvWGo'); if (b) b.disabled = !l;
            }, 4300);
        };
    }
    function wheelPrize(p, box) {
        var s = S(), html = '';
        G().bell();
        if (p.k === 'voucher') return tryVoucher('wheel', box, function () { wheelPrize(WHEEL[1], box); });
        if (p.k === 'mine1h') { s.enlightenedUntil = Math.max(s.enlightenedUntil || 0, Date.now()) + 3600 * 1000; html = '☰ Càn: <b>x2 tốc độ đào trong 1 giờ</b>'; }
        else if (p.k === 'box') { var a = rnd(50, 150); G().reward(a); html = '☱ Đoài: <b>Hòm Công Đức +' + a + ' $FROG</b>'; }
        else if (p.k === 'p20') { G().reward(20); html = '☳ Chấn: <b>Túi lộc +20 $FROG</b>'; }
        else if (p.k === 'p80') { G().reward(80); html = '☴ Tốn: <b>Túi lộc +80 $FROG</b>'; }
        else if (p.k === 'tap') { G().setTapBuff(10 * 60 * 1000); html = '☵ Khảm: <b>x2 gõ mõ 10 phút</b>'; }
        else if (p.k === 'xam') { bonusPlay('xam'); html = '☶ Cấn: <b>+1 lượt Lắc Ống Xăm hôm nay</b>'; }
        else if (p.k === 'p50') { G().reward(50); html = '☷ Khôn: <b>Túi lộc +50 $FROG</b>'; }
        G().reward(0); G().save();
        box.innerHTML = '<div class="res">' + html + '</div>';
    }

    /* ---------- khởi động ---------- */
    function init() {
        if (!G() || !$('frogTapZone')) { setTimeout(init, 300); return; }
        buildRow();
        setInterval(refreshBtns, 2000);
        window.__fvMini = { xam: openXam, koi: openKoi, wheel: openWheel };
    }
    init();
})();
