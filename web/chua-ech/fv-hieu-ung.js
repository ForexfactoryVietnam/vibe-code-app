/* Chùa Ếch: hiệu ứng hình ảnh & dữ liệu trực tiếp
 * 1. Dải số liệu trực tiếp (online, người chơi, công đức hôm nay, top, người vừa gõ)
 * 2. Sư Thầy Ếch tiến hóa 4 cấp theo tổng công đức
 * 3. Khung cảnh ngày/đêm theo giờ Việt Nam
 * 4. Mưa lộc ngẫu nhiên: hứng xu 15 giây
 * 5. Gõ mõ nhịp điệu: chạm đúng lúc vòng sáng chạm mõ = Perfect x3–x5
 * Mọi điểm vẫn đi qua giới hạn đồng bộ của máy chủ (api.php sync).
 */
(function () {
    'use strict';
    var API = '/chua-ech/api.php';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 0 }); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function templeVisible() { var t = $('view-temple'); return t && !t.classList.contains('hidden') && !document.hidden; }
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------- CSS ---------------- */
    var css = '\
#fvLive{display:flex;align-items:center;gap:8px;font-size:11px;color:#fde68a;background:rgba(28,10,0,.82);border:1px solid rgba(250,204,21,.3);border-radius:14px;padding:5px 10px;overflow:hidden;white-space:nowrap}\
#fvLive .dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 8px #22c55e;flex:none;animation:fvPulse 1.6s infinite}\
#fvLive .tk{flex:1;overflow:hidden;position:relative;height:16px}\
#fvLive .tk span{position:absolute;left:0;top:0;transition:transform .45s,opacity .45s}\
#fvLive b{color:#86efac}\
@keyframes fvPulse{50%{opacity:.35}}\
#fvSky{position:absolute;inset:0;border-radius:16px;overflow:hidden;pointer-events:none;z-index:0;transition:background 2s}\
#fvSky.day{background:linear-gradient(180deg,rgba(253,224,71,.20),rgba(251,146,60,.08) 55%,transparent)}\
#fvSky.night{background:radial-gradient(ellipse at 50% 0%,rgba(30,58,138,.55),rgba(15,23,42,.35) 60%,rgba(0,0,0,.1))}\
#fvSky .beam{position:absolute;top:-30%;left:-20%;width:140%;height:160%;background:repeating-linear-gradient(115deg,rgba(255,236,170,.0) 0 38px,rgba(255,236,170,.07) 38px 62px);animation:fvBeam 7s ease-in-out infinite alternate}\
@keyframes fvBeam{from{opacity:.35;transform:translateX(-12px)}to{opacity:.9;transform:translateX(12px)}}\
#fvSky .petal{position:absolute;top:-24px;font-size:14px;animation:fvFall linear infinite;opacity:.85}\
@keyframes fvFall{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(60px,320px) rotate(300deg);opacity:0}}\
#fvSky .star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;animation:fvTw 2.5s ease-in-out infinite}\
@keyframes fvTw{50%{opacity:.15}}\
#fvSky .lant{position:absolute;top:6px;width:16px;height:22px;border-radius:45%;background:radial-gradient(circle at 50% 40%,#fde68a,#dc2626 55%,#7f1d1d);box-shadow:0 0 14px 4px rgba(248,113,113,.55);transform-origin:50% -10px;animation:fvSwing 3s ease-in-out infinite alternate}\
#fvSky .lant:before{content:"";position:absolute;left:7px;top:-8px;width:2px;height:8px;background:#facc15}\
@keyframes fvSwing{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}\
#fvSky .hd{position:absolute;bottom:4px;font-size:16px;filter:drop-shadow(0 0 8px rgba(253,224,71,.9));animation:fvDrift 9s ease-in-out infinite alternate}\
@keyframes fvDrift{from{transform:translateX(-10px)}to{transform:translateX(14px)}}\
#fvSky .smoke{position:absolute;bottom:20%;left:50%;width:70px;height:120px;margin-left:-35px;background:radial-gradient(ellipse,rgba(196,181,253,.35),transparent 70%);filter:blur(6px);animation:fvSmoke 5s ease-in-out infinite alternate}\
@keyframes fvSmoke{from{transform:translateY(8px) scale(.9);opacity:.5}to{transform:translateY(-12px) scale(1.1);opacity:1}}\
#fvTierChip{position:absolute;left:8px;top:6px;z-index:15;font-size:10px;font-weight:800;color:#fde68a;background:rgba(28,10,0,.8);border:1px solid rgba(250,204,21,.35);border-radius:10px;padding:2px 7px;pointer-events:none;max-width:60%;line-height:1.3}\
#fvTierChip small{display:block;font-weight:600;color:rgba(253,230,138,.7)}\
#fvRhythmBtn{position:absolute;right:8px;top:6px;z-index:15;font-size:10px;font-weight:800;color:#fde68a;background:rgba(28,10,0,.8);border:1px solid rgba(250,204,21,.35);border-radius:10px;padding:2px 7px;cursor:pointer}\
.fv-headhalo{position:absolute;left:50%;top:4%;width:62%;height:50%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,rgba(253,224,71,.55),rgba(253,224,71,.15) 55%,transparent 70%);z-index:-1;animation:fvPulse 3s infinite}\
.fv-orbit{position:absolute;left:50%;top:55%;width:0;height:0;z-index:20;animation:fvSpin 9s linear infinite}\
.fv-orbit span{position:absolute;font-size:20px;filter:drop-shadow(0 0 6px rgba(250,204,21,.8))}\
@keyframes fvSpin{to{transform:rotate(360deg)}}\
.fv-cloud{position:absolute;width:120px;height:46px;border-radius:50%;filter:blur(10px);opacity:.55;z-index:-1;animation:fvDrift 6s ease-in-out infinite alternate}\
#frogAvatarSprite.fv-t4 svg{filter:sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.12) drop-shadow(0 0 16px rgba(253,224,71,.95))}\
#frogAvatarSprite.fv-t3 #fvLotusGroup{filter:drop-shadow(0 0 10px rgba(52,211,153,.9))}\
.fv-drizzle{position:absolute;top:-20px;font-size:14px;pointer-events:none;z-index:12;animation:fvCoinFall linear forwards}\
@keyframes fvCoinFall{to{transform:translateY(300px) rotate(360deg);opacity:.2}}\
#fvRing{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;border:3px solid rgba(253,224,71,.95);box-shadow:0 0 12px rgba(253,224,71,.8),inset 0 0 8px rgba(253,224,71,.5);pointer-events:none;z-index:14}\
#fvRingBase{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;border:2px dashed rgba(255,255,255,.35);pointer-events:none;z-index:13}\
.fv-perfect{position:absolute;z-index:30;font-weight:900;font-size:20px;color:#fde047;text-shadow:0 0 10px #f59e0b,0 2px 0 #7c2d12;pointer-events:none;animation:fvPerf .9s ease-out forwards;white-space:nowrap}\
@keyframes fvPerf{0%{transform:translate(-50%,0) scale(.6)}25%{transform:translate(-50%,-14px) scale(1.25)}100%{transform:translate(-50%,-46px) scale(1);opacity:0}}\
.fv-spark{position:absolute;width:5px;height:5px;border-radius:50%;background:#fde047;box-shadow:0 0 8px #f59e0b;pointer-events:none;z-index:29;animation:fvSpark .6s ease-out forwards}\
@keyframes fvSpark{to{transform:translate(var(--dx),var(--dy));opacity:0}}\
.fv-shake{animation:fvShake .28s}\
@keyframes fvShake{20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,-1px)}80%{transform:translate(2px,1px)}}\
#fvRain{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden}\
#fvRain .rb{position:absolute;left:50%;top:-38vw;width:120vw;height:76vw;max-width:900px;max-height:560px;margin-left:min(-60vw,-450px);border-radius:50%;background:radial-gradient(closest-side,transparent 78%,rgba(239,68,68,.35) 80%,rgba(250,204,21,.35) 84%,rgba(34,197,94,.3) 88%,rgba(59,130,246,.3) 92%,rgba(168,85,247,.3) 96%,transparent 98%);opacity:0;animation:fvFadeIn 1s forwards}\
@keyframes fvFadeIn{to{opacity:1}}\
#fvRain .bn{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:rgba(28,10,0,.9);border:1px solid #facc15;color:#fde047;font-weight:900;font-size:13px;padding:6px 14px;border-radius:14px;box-shadow:0 0 18px rgba(250,204,21,.5);white-space:nowrap}\
#fvRain .cn{position:absolute;top:-50px;width:44px;height:44px;margin-left:-22px;display:flex;align-items:center;justify-content:center;font-size:30px;pointer-events:auto;cursor:pointer;animation:fvRainFall linear forwards;filter:drop-shadow(0 0 8px rgba(250,204,21,.9));touch-action:manipulation}\
@keyframes fvRainFall{to{transform:translateY(calc(100vh + 80px)) rotate(240deg)}}\
#fvRain .got{position:absolute;font-weight:900;color:#86efac;font-size:15px;text-shadow:0 1px 0 #000;animation:fvPerf .8s ease-out forwards}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* ---------------- 1. Dải số liệu trực tiếp ---------------- */
    var live = { items: [], idx: 0 };
    function buildLive() {
        var zone = $('frogTapZone'); if (!zone || $('fvLive')) return;
        var bar = document.createElement('div');
        bar.id = 'fvLive';
        bar.innerHTML = '<span class="dot"></span><span id="fvLiveOn">…</span><span class="tk" id="fvLiveTk"><span>Đang tải số liệu…</span></span>';
        bar.title = 'Số liệu thật từ máy chủ, cập nhật mỗi 15 giây';
        zone.parentNode.insertBefore(bar, zone);
    }
    function loadLive() {
        if (!templeVisible()) return;
        var a = window.__fvAuthInfo;
        fetch(API + '?action=board&period=day&pid=' + encodeURIComponent(a && a.pid ? a.pid : ''), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (b) {
                if (!b || !b.ok) return;
                var s = b.stats || {};
                $('fvLiveOn').innerHTML = '<b>' + fmt(s.online) + '</b> đang gõ';
                var items = [
                    '👥 ' + fmt(s.players) + ' thí chủ ghi danh',
                    '🪷 Hôm nay +' + fmt(s.today) + ' $FROG công đức',
                    '💰 Tổng ' + fmt(s.total) + ' $FROG toàn chùa'
                ];
                (b.top || []).slice(0, 3).forEach(function (r, i) {
                    items.push(['🥇', '🥈', '🥉'][i] + ' Hôm nay: ' + esc(r.name) + ' +' + fmt(r.score));
                });
                (b.recent || []).slice(0, 3).forEach(function (r) { items.push('🔔 ' + esc(r.name) + ' vừa gõ mõ'); });
                if (b.me && b.me.rank) items.push('⭐ Bạn đang hạng #' + b.me.rank + ' hôm nay');
                live.items = items;
                if (!live.started) { live.started = true; tick(); }
            }).catch(function () {});
    }
    function tick() {
        var tk = $('fvLiveTk'); if (!tk || !live.items.length) return;
        live.idx = (live.idx + 1) % live.items.length;
        var old = tk.firstChild;
        var n = document.createElement('span');
        n.innerHTML = live.items[live.idx];
        n.style.transform = 'translateY(16px)'; n.style.opacity = '0';
        tk.appendChild(n);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
            n.style.transform = 'translateY(0)'; n.style.opacity = '1';
            if (old) { old.style.transform = 'translateY(-16px)'; old.style.opacity = '0'; setTimeout(function () { old.remove(); }, 500); }
        }); });
    }

    /* ---------------- 2. Tiến hóa Sư Thầy Ếch ---------------- */
    var TIERS = [
        { min: 0, name: 'Chú Tiểu Ếch', desc: 'Áo nâu sòng, mõ gỗ nhỏ' },
        { min: 10000, name: 'Sư Huynh Cà Sa', desc: 'Cà sa vàng, đài sen hồng, hào quang' },
        { min: 100000, name: 'Thiền Sư Đại Ngộ', desc: 'Áo gấm rồng, sen ngọc bích, linh thú' },
        { min: 1000000, name: 'Phật Tổ Ếch Kim Thân', desc: 'Kim thân, mây ngũ sắc, mưa xu' }
    ];
    var VIEN_MAN = 10000000;
    var curTier = -1, curVM = null;
    function tierOf(total) { var t = 0; for (var i = 0; i < TIERS.length; i++) if (total >= TIERS[i].min) t = i; return t; }
    function ensureDefs() {
        var svg = document.querySelector('#frogAvatarSprite svg'); if (!svg || $('fvRobeBrown')) return;
        var defs = svg.querySelector('defs'); var NS = 'http://www.w3.org/2000/svg';
        defs.insertAdjacentHTML('beforeend',
            '<linearGradient id="fvRobeBrown" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#a16207"/><stop offset="55%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient>' +
            '<pattern id="fvRobeBrocade" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#991b1b"/>' +
            '<path d="M2 11 Q6 3 11 11 T20 11" fill="none" stroke="#facc15" stroke-width="1.6"/><circle cx="11" cy="4" r="1.6" fill="#fde047"/><circle cx="4" cy="18" r="1.2" fill="#fde047"/><circle cx="18" cy="18" r="1.2" fill="#fde047"/></pattern>');
        void NS;
    }
    var LOTUS_PINK = null, LOTUS_JADE = ['#064e3b', '#34d399', '#34d399', '#10b981', '#10b981', '#059669'];
    function setLotus(jade) {
        var g = $('fvLotusGroup'); if (!g) return;
        var els = g.children;
        if (!LOTUS_PINK) { LOTUS_PINK = []; for (var i = 0; i < els.length; i++) LOTUS_PINK.push(els[i].getAttribute('fill')); }
        for (var j = 0; j < els.length; j++) els[j].setAttribute('fill', jade ? LOTUS_JADE[j] || '#10b981' : LOTUS_PINK[j]);
    }
    function applyTier(force) {
        var g = G(); if (!g) return;
        var total = g.getState().totalEarned || 0;
        var t = tierOf(total), vm = total >= VIEN_MAN;
        updateChip(total, t);
        if (t === curTier && vm === curVM && !force) return;
        var sprite = $('frogAvatarSprite'), robe = $('fvRobePath'); if (!sprite || !robe) return;
        ensureDefs();
        var prev = curTier; curTier = t; curVM = vm;
        sprite.classList.remove('fv-t1', 'fv-t2', 'fv-t3', 'fv-t4'); sprite.classList.add('fv-t' + (t + 1));
        robe.setAttribute('fill', t === 0 ? 'url(#fvRobeBrown)' : t === 2 ? 'url(#fvRobeBrocade)' : 'url(#robeGoldGrad)');
        setLotus(t === 2);
        var lotus = $('fvLotusGroup'); if (lotus) lotus.style.display = t === 0 ? 'none' : '';
        var mo = document.querySelector('#frogAvatarSprite g[transform="translate(36, 162)"]');
        if (mo) mo.setAttribute('transform', t === 0 ? 'translate(48, 176) scale(0.7)' : 'translate(36, 162)');
        var halo = document.querySelector('#frogTapZone .halo-wheel'); if (halo) halo.style.opacity = ['0.15', '0.45', '0.6', '0.85'][t];
        sprite.querySelectorAll('.fv-headhalo,.fv-orbit,.fv-cloud').forEach(function (e) { e.remove(); });
        if (t >= 1) { var hh = document.createElement('div'); hh.className = 'fv-headhalo'; sprite.appendChild(hh); }
        if (t === 2) {
            var o = document.createElement('div'); o.className = 'fv-orbit';
            o.innerHTML = '<span style="left:-118px;top:-12px">🐟</span><span style="left:96px;top:-12px;transform:scaleX(-1)">🐢</span><span style="left:-10px;top:58px">🐠</span>';
            sprite.appendChild(o);
        }
        if (t === 3) {
            [['#f87171', '-10%', '8%'], ['#facc15', '60%', '0%'], ['#4ade80', '-5%', '60%'], ['#60a5fa', '65%', '55%'], ['#c084fc', '25%', '-8%']].forEach(function (c, i) {
                var d = document.createElement('div'); d.className = 'fv-cloud';
                d.style.cssText = 'background:' + c[0] + ';left:' + c[1] + ';top:' + c[2] + ';animation-delay:' + (-i) + 's' + (vm ? ';opacity:.8' : '');
                sprite.appendChild(d);
            });
        }
        try { var seen = parseInt(localStorage.getItem('fv_tier_seen') || '-1', 10);
            if (prev !== -1 && t > seen) { g.bell(); g.toast('✨ Sư Thầy Ếch tiến hóa: ' + TIERS[t].name + '!'); }
            if (t > seen) localStorage.setItem('fv_tier_seen', String(t));
        } catch (e) {}
    }
    function updateChip(total, t) {
        var zone = $('frogTapZone'); if (!zone) return;
        var chip = $('fvTierChip');
        if (!chip) { chip = document.createElement('div'); chip.id = 'fvTierChip'; zone.appendChild(chip); }
        var next = TIERS[t + 1] ? TIERS[t + 1].min : (total < VIEN_MAN ? VIEN_MAN : 0);
        var txt = 'Cấp ' + (t + 1) + ' · ' + TIERS[t].name + (total >= VIEN_MAN ? ' · Viên Mãn' : '');
        var sub = next ? 'Còn ' + fmt(Math.ceil(next - total)) + ' $FROG lên ' + (TIERS[t + 1] ? 'cấp ' + (t + 2) : 'Viên Mãn') : TIERS[t].desc;
        var html = txt + '<small>' + sub + '</small>';
        if (chip.innerHTML !== html) chip.innerHTML = html;
    }
    function drizzle() {
        if (curTier !== 3 || !templeVisible() || reduceMotion) return;
        var fx = $('tapEffectsLayer'); if (!fx) return;
        var n = curVM ? 2 : 1;
        for (var i = 0; i < n; i++) {
            var c = document.createElement('div'); c.className = 'fv-drizzle'; c.textContent = '🪙';
            c.style.left = (5 + Math.random() * 90) + '%'; c.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
            fx.appendChild(c); setTimeout(function (el) { return function () { el.remove(); }; }(c), 4000);
        }
    }

    /* ---------------- 3. Ngày / đêm theo giờ Việt Nam ---------------- */
    var curPhase = '';
    function vnHour() {
        try { return parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hourCycle: 'h23' }).format(new Date()), 10); }
        catch (e) { var d = new Date(); return (d.getUTCHours() + 7) % 24; }
    }
    function applySky() {
        var zone = $('frogTapZone'); if (!zone) return;
        var forced = (location.hash.match(/fvsky=(day|night)/) || [])[1];
        var h = vnHour(), phase = forced || ((h >= 6 && h < 18) ? 'day' : 'night');
        if (phase === curPhase && $('fvSky')) return;
        curPhase = phase;
        var sky = $('fvSky');
        if (!sky) { sky = document.createElement('div'); sky.id = 'fvSky'; zone.insertBefore(sky, zone.firstChild); }
        sky.className = phase;
        var html = '';
        if (phase === 'day') {
            html += '<div class="beam"></div>';
            for (var i = 0; i < (reduceMotion ? 0 : 9); i++) {
                html += '<span class="petal" style="left:' + (Math.random() * 95) + '%;animation-duration:' + (6 + Math.random() * 6).toFixed(1) + 's;animation-delay:' + (-Math.random() * 10).toFixed(1) + 's">' + (i % 2 ? '🌸' : '🌼') + '</span>';
            }
        } else {
            for (var s = 0; s < 34; s++) html += '<span class="star" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 55).toFixed(1) + '%;animation-delay:' + (-Math.random() * 3).toFixed(1) + 's"></span>';
            for (var l = 0; l < 7; l++) html += '<span class="lant" style="left:' + (6 + l * 14) + '%;animation-delay:' + (-l * 0.4) + 's"></span>';
            for (var k = 0; k < 6; k++) html += '<span class="hd" style="left:' + (4 + k * 16) + '%;animation-delay:' + (-k * 1.3) + 's">🪷</span>';
            html += '<div class="smoke"></div>';
        }
        sky.innerHTML = html;
        document.body.classList.toggle('fv-night', phase === 'night');
    }

    /* ---------------- 4. Mưa lộc ---------------- */
    var rainTimer = null, raining = false;
    function scheduleRain(sec) {
        clearTimeout(rainTimer);
        rainTimer = setTimeout(startRain, (sec || (240 + Math.random() * 120)) * 1000);
    }
    function ting() {
        try {
            var ctx = window.__fvTingCtx || (window.__fvTingCtx = new (window.AudioContext || window.webkitAudioContext)());
            var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(1568, t); o.frequency.exponentialRampToValueAtTime(2349, t + 0.08);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
            o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.4);
        } catch (e) {}
    }
    function startRain() {
        if (raining) return;
        if (!templeVisible() || $('fvDemon')) { scheduleRain(30); return; }
        raining = true;
        var g = G(); if (g) g.bell();
        var per = Math.max(2, Math.min(40, Math.round((g ? g.clickPower() : 0.05) * 8 + 2)));
        var caught = 0, total = 0, left = 15;
        var ov = document.createElement('div'); ov.id = 'fvRain';
        ov.innerHTML = '<div class="rb"></div><div class="bn">🌈 MƯA LỘC! Chạm hứng xu vàng · <span id="fvRainT">15</span>s · <span id="fvRainN">0</span> xu</div>';
        document.body.appendChild(ov);
        function spawn() {
            var c = document.createElement('div'); c.className = 'cn'; c.textContent = '🪙';
            c.style.left = (8 + Math.random() * 84) + 'vw';
            c.style.animationDuration = (2.6 + Math.random() * 1.8).toFixed(2) + 's';
            c.addEventListener('pointerdown', function (e) {
                e.preventDefault(); e.stopPropagation();
                if (c.dataset.got) return; c.dataset.got = '1';
                caught++; total += per; ting();
                var n = $('fvRainN'); if (n) n.textContent = caught;
                var p = document.createElement('div'); p.className = 'got'; p.textContent = '+' + per;
                p.style.left = e.clientX + 'px'; p.style.top = (e.clientY - 10) + 'px';
                ov.appendChild(p); setTimeout(function () { p.remove(); }, 800);
                c.remove();
            });
            c.addEventListener('animationend', function () { c.remove(); });
            ov.appendChild(c);
        }
        var sp = setInterval(spawn, 330); spawn();
        var cd = setInterval(function () {
            left--; var t = $('fvRainT'); if (t) t.textContent = left;
            if (left <= 0) {
                clearInterval(sp); clearInterval(cd);
                setTimeout(function () {
                    ov.remove(); raining = false;
                    var gg = G();
                    if (gg) {
                        if (total > 0) { gg.reward(total, '🌈 Hứng được ' + caught + ' xu lộc: +' + fmt(total) + ' $FROG'); gg.save(); }
                        else gg.toast('🌈 Mưa lộc đã tạnh, lần sau nhanh tay nhé!');
                    }
                    scheduleRain();
                }, 600);
            }
        }, 1000);
    }

    /* ---------------- 5. Gõ mõ nhịp điệu ---------------- */
    var R = { on: true, period: 1150, t0: performance.now(), lastCycle: -1, streak: 0, ring: null, base: null };
    try { R.on = localStorage.getItem('fv_rhythm') !== '0'; } catch (e) {}
    function moCenter() {
        var zone = $('frogTapZone'), sp = $('frogAvatarSprite'); if (!zone || !sp) return null;
        var z = zone.getBoundingClientRect(), s = sp.getBoundingClientRect();
        var sx = curTier === 0 ? (48 + 38 * 0.7) : 74, sy = curTier === 0 ? (176 + 24 * 0.7) : 186;
        return { x: s.left - z.left + s.width * sx / 280, y: s.top - z.top + s.height * sy / 270 };
    }
    function buildRhythm() {
        var zone = $('frogTapZone'); if (!zone) return;
        var btn = $('fvRhythmBtn');
        if (!btn) {
            btn = document.createElement('button'); btn.type = 'button'; btn.id = 'fvRhythmBtn';
            btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
            btn.addEventListener('click', function (e) {
                e.stopPropagation(); R.on = !R.on;
                try { localStorage.setItem('fv_rhythm', R.on ? '1' : '0'); } catch (er) {}
                renderRhythmBtn(); if (G()) G().toast(R.on ? '🎯 Bật gõ nhịp: chạm khi vòng sáng chạm mõ để x3–x5!' : 'Đã tắt gõ nhịp');
            });
            zone.appendChild(btn);
        }
        renderRhythmBtn();
    }
    function renderRhythmBtn() {
        var btn = $('fvRhythmBtn'); if (btn) btn.textContent = R.on ? '🎯 Nhịp: Bật' : '🎯 Nhịp: Tắt';
        if (!R.on) { if (R.ring) R.ring.remove(); if (R.base) R.base.remove(); R.ring = R.base = null; }
    }
    function rhythmFrame() {
        requestAnimationFrame(rhythmFrame);
        if (!R.on || !templeVisible()) return;
        var fx = $('tapEffectsLayer'); if (!fx) return;
        if (!R.ring || !R.ring.isConnected) {
            R.base = document.createElement('div'); R.base.id = 'fvRingBase'; fx.appendChild(R.base);
            R.ring = document.createElement('div'); R.ring.id = 'fvRing'; fx.appendChild(R.ring);
        }
        var c = moCenter(); if (!c) return;
        var ph = ((performance.now() - R.t0) % R.period) / R.period;
        var scale = 3.2 - 2.2 * ph;
        R.base.style.left = R.ring.style.left = c.x + 'px';
        R.base.style.top = R.ring.style.top = c.y + 'px';
        R.ring.style.transform = 'scale(' + scale.toFixed(3) + ')';
        R.ring.style.opacity = (0.35 + 0.65 * ph).toFixed(2);
    }
    function burst(x, y, label, color) {
        var fx = $('tapEffectsLayer'), zone = $('frogTapZone'); if (!fx) return;
        var t = document.createElement('div'); t.className = 'fv-perfect'; t.textContent = label;
        if (color) t.style.color = color;
        t.style.left = x + 'px'; t.style.top = (y - 40) + 'px'; fx.appendChild(t);
        setTimeout(function () { t.remove(); }, 900);
        if (color) return;
        for (var i = 0; i < 12; i++) {
            var s = document.createElement('div'); s.className = 'fv-spark';
            var a = Math.PI * 2 * i / 12, d = 30 + Math.random() * 26;
            s.style.left = x + 'px'; s.style.top = y + 'px';
            s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(1) + 'px');
            fx.appendChild(s); setTimeout(function (el) { return function () { el.remove(); }; }(s), 650);
        }
        if (zone && !reduceMotion) { zone.classList.remove('fv-shake'); void zone.offsetWidth; zone.classList.add('fv-shake'); }
        try { var tg = window.Telegram && window.Telegram.WebApp; if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('heavy'); else if (navigator.vibrate) navigator.vibrate([10, 30, 18]); } catch (e) {}
    }
    window.__fvTapMult = function () {
        if (!R.on) return 1;
        var el = performance.now() - R.t0, cyc = Math.floor(el / R.period), ph = el % R.period;
        var dist = Math.min(ph, R.period - ph);               // ms tới thời điểm vòng sáng chạm mõ
        var hitCycle = ph > R.period / 2 ? cyc + 1 : cyc;
        var c = moCenter() || { x: 100, y: 120 };
        if (dist <= 95 && hitCycle !== R.lastCycle) {
            R.lastCycle = hitCycle; R.streak++;
            var m = R.streak >= 6 ? 5 : R.streak >= 3 ? 4 : 3;
            burst(c.x, c.y, 'PERFECT! x' + m);
            return m;
        }
        if (dist <= 190 && hitCycle !== R.lastCycle) { R.lastCycle = hitCycle; burst(c.x, c.y, 'Tốt!', '#86efac'); return 1; }
        R.streak = 0;
        return 1;
    };

    /* ---------------- Khởi động ---------------- */
    function init() {
        if (!G() || !$('frogTapZone')) { setTimeout(init, 300); return; }
        buildLive(); applySky(); applyTier(true); buildRhythm();
        loadLive(); setInterval(loadLive, 15000); setInterval(tick, 3500);
        setInterval(function () { applyTier(false); }, 1500);
        setInterval(applySky, 60000);
        setInterval(drizzle, 700);
        window.addEventListener('hashchange', function () { curPhase = ''; applySky(); });
        document.addEventListener('visibilitychange', function () { if (!document.hidden) loadLive(); });
        requestAnimationFrame(rhythmFrame);
        scheduleRain(90 + Math.random() * 60);
        window.__fvRain = startRain;
        window.__fvSetSky = function (p) { location.hash = p ? 'fvsky=' + p : ''; };
    }
    init();
})();
