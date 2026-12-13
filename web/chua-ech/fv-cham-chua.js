/* Chùa Ếch - Chăm chùa mỗi ngày: thắp hương (chuỗi ngày), tưới cây bồ đề, thả đèn hoa đăng, bắt Tâm Ma.
   Người đã đăng nhập: máy chủ kiểm tra thời gian chờ và phần thưởng. Khách: lưu trên máy. $FROG chỉ là điểm trong game. */
(function () {
    'use strict';
    var WATER_MS = 4 * 3600 * 1000;
    var TREE = [
        { icon: '🌱', name: 'Mầm Bồ Đề' },
        { icon: '🌿', name: 'Cây Non' },
        { icon: '🌳', name: 'Ra Nụ Vàng' },
        { icon: '🌼', name: 'Nở Hoa Vàng!' }
    ];
    function G() { return window.__fvGame; }
    function $(id) { return document.getElementById(id); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); }
    function authed() { return !!window.__fvAuthInfo; }
    function api(a, d) { return window.__fvApi ? window.__fvApi(a, d) : Promise.resolve({ ok: false, error: 'Chưa sẵn sàng' }); }
    function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
    function treeTitle(l) { return l >= 15 ? 'Đại Thụ Chánh Pháp' : l >= 7 ? 'Bồ Đề Đạo Tràng' : l >= 3 ? 'Hộ Thụ Bồ Đề' : l >= 1 ? 'Người Trồng Bồ Đề' : ''; }

    /* care: { inc_day, streak, w_last(giây), stage, lvl } — khách dùng bản trong state */
    function care() {
        var st = G().getState();
        if (!st.care) st.care = { inc_day: '', streak: 0, w_last: 0, stage: 0, lvl: 0 };
        return st.care;
    }
    function applyServerCare(c) {
        if (!c || !G()) return;
        var lc = care();
        lc.inc_day = c.inc_day; lc.streak = c.streak; lc.w_last = c.w_last; lc.stage = c.stage; lc.lvl = c.lvl;
        G().save(); render();
    }
    document.addEventListener('fv-care', function (e) { applyServerCare(e.detail); });

    var CSS = '\
#fvChamChua .fv-smoke{position:absolute;bottom:58%;width:6px;height:14px;border-radius:50%;background:rgba(255,255,255,.55);filter:blur(3px);animation:fvSmoke 2.6s ease-out infinite;opacity:0}\
@keyframes fvSmoke{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:.7}100%{opacity:0;transform:translateY(-34px) translateX(6px) scale(1.8)}}\
#fvChamChua .fv-stick{transition:all .4s}\
#fvChamChua .fv-lit{box-shadow:0 0 8px 3px rgba(251,146,60,.9)}\
@keyframes fvDrop{0%{opacity:1;transform:translateY(-26px)}100%{opacity:0;transform:translateY(8px)}}\
#fvChamChua .fv-drop{position:absolute;top:10px;font-size:14px;animation:fvDrop .8s ease-in forwards}\
@keyframes fvGrow{0%{transform:scale(.6)}60%{transform:scale(1.2)}100%{transform:scale(1)}}\
#fvChamChua .fv-grow{animation:fvGrow .6s ease-out}\
#fvPond{position:relative;width:100%;height:155px;border-radius:12px;overflow:hidden;background:#0d1f2d;border:1px solid rgba(92,73,40,.6);box-shadow:inset 0 2px 12px rgba(0,0,0,.5);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}\
#fvPondCv{display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation}\
#fvPondEmpty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#bae6fd;pointer-events:none;text-align:center;padding:0 16px}\
#fvPondWish{position:absolute;top:8px;left:8px;right:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:rgba(28,20,13,.9);border:1px solid rgba(212,175,55,.5);font-size:12px;color:#fef3c7;cursor:pointer;animation:fvWishIn .25s ease-out;backdrop-filter:blur(3px)}\
#fvPondWish .w{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
#fvPondWish b{color:#ffd166}\
#fvPondWish .c{flex-shrink:0;font-size:11px;padding:1px 8px;border-radius:999px;background:rgba(244,63,94,.2);color:#fda4af;border:1px solid rgba(244,63,94,.3)}\
@keyframes fvWishIn{from{opacity:0;transform:translateY(-4px)}}\
#fvWishBar{display:flex;align-items:center;gap:6px;margin-top:6px}\
#fvWish{flex:1;min-width:0;font-size:16px!important;line-height:1.2;padding:7px 10px!important;height:38px}\
#fvWish::placeholder{font-size:13px;color:rgba(253,230,138,.45)}\
.fv-lc{width:26px;height:26px;flex-shrink:0;border-radius:50%;border:2px solid rgba(212,175,55,.35);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;font-size:13px;transition:transform .15s,border-color .15s;-webkit-tap-highlight-color:transparent}\
.fv-lc.on{border-color:#ffd166;transform:scale(1.12);box-shadow:0 0 10px rgba(255,209,102,.6)}\
.fv-lc[data-c=gold]{background:radial-gradient(circle at 50% 40%,#ffe169,#ffb703)}\
.fv-lc[data-c=pink]{background:radial-gradient(circle at 50% 40%,#ffb3c6,#ff7597)}\
.fv-lc[data-c=white]{background:radial-gradient(circle at 50% 40%,#fff3b0,#f1faee)}\
#fvWishBtn{height:38px;padding:0 12px!important;font-size:12px!important}\
.fv-lan{position:absolute;left:-60px;cursor:pointer;font-size:22px;filter:drop-shadow(0 0 6px rgba(253,186,116,.95));animation:fvFloat linear infinite;white-space:nowrap}\
.fv-lan span{font-size:9px;color:#fde68a;background:rgba(0,0,0,.45);padding:1px 4px;border-radius:6px;margin-left:2px;vertical-align:middle}\
@keyframes fvFloat{0%{transform:translateX(0) translateY(0)}25%{transform:translateX(25vw) translateY(-4px)}50%{transform:translateX(50vw) translateY(3px)}100%{transform:translateX(110vw) translateY(0)}}\
.fv-lotus{position:absolute;bottom:4px;font-size:16px;opacity:.9}\
#fvDemon{position:absolute;z-index:40;cursor:pointer;text-align:center;animation:fvWobble .9s ease-in-out infinite;user-select:none}\
#fvDemon .em{font-size:40px;filter:drop-shadow(0 0 10px rgba(239,68,68,.9))}\
#fvDemon .lb{font-size:10px;font-weight:900;color:#fecaca;background:rgba(0,0,0,.65);border-radius:8px;padding:1px 6px}\
@keyframes fvWobble{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-8px) rotate(6deg)}}\
@keyframes fvPoof{0%{transform:scale(1);opacity:1}100%{transform:scale(2.2);opacity:0}}\
';

    function build() {
        var box = $('fvChamChua');
        if (!box) return false;
        var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        box.innerHTML = '\
<div class="temple-card rounded-xl p-2.5 space-y-2">\
  <div class="text-[11px] font-extrabold text-gold-300 flex items-center justify-between"><span>🏯 Chăm Chùa Mỗi Ngày</span><span id="fvBuffTag" class="text-[10px] text-frog-400"></span></div>\
  <div class="grid grid-cols-2 gap-1.5">\
    <div class="bg-wood-950/80 border border-gold-400/20 rounded-lg p-2 text-center relative">\
      <div class="relative mx-auto" style="height:58px;width:70px">\
        <div id="fvSmokes"></div>\
        <div class="absolute flex gap-1.5 justify-center w-full" style="bottom:22px">\
          <div class="fv-stick w-1 h-6 rounded bg-amber-700"></div><div class="fv-stick w-1 h-7 rounded bg-amber-700"></div><div class="fv-stick w-1 h-6 rounded bg-amber-700"></div>\
        </div>\
        <div class="absolute w-full text-3xl" style="bottom:-4px">🏺</div>\
      </div>\
      <div class="font-bold text-[11px] text-amber-100 mt-1">Thắp Hương Cầu An</div>\
      <div id="fvIncInfo" class="text-[9px] text-amber-200/70 leading-tight">Chuỗi 0 ngày</div>\
      <button type="button" id="fvIncBtn" class="gold-btn w-full mt-1 py-1 rounded-lg font-black text-[10px]">🕯️ Thắp 3 nén</button>\
    </div>\
    <div class="bg-wood-950/80 border border-gold-400/20 rounded-lg p-2 text-center relative" id="fvTreeBox">\
      <div id="fvTreeIcon" class="text-4xl" style="height:58px;line-height:62px">🌱</div>\
      <div class="font-bold text-[11px] text-amber-100 mt-1">Cây Bồ Đề <span id="fvTreeLvl" class="text-frog-400"></span></div>\
      <div id="fvTreeInfo" class="text-[9px] text-amber-200/70 leading-tight">Mầm Bồ Đề</div>\
      <button type="button" id="fvTreeBtn" class="pi-green-btn w-full mt-1 py-1 rounded-lg font-black text-[10px] text-white">💧 Tưới nước</button>\
    </div>\
  </div>\
  <div>\
    <div class="text-[11px] font-bold text-gold-300 mb-1 flex justify-between"><span>🏮 Hồ Đèn Hoa Đăng</span><span class="text-[9px] text-amber-200/60">Chạm đèn để tiếp sức ❤️</span></div>\
    <div id="fvPond"><canvas id="fvPondCv" aria-label="Hồ đèn hoa đăng, chạm đèn để tiếp sức"></canvas><div id="fvPondEmpty">Hồ còn yên ắng... hãy thả chiếc đèn đầu tiên!</div></div>\
    <div id="fvWishBar">\
      <input id="fvWish" maxlength="80" enterkeyhint="send" placeholder="Lời chúc (vd: Hôm nay chuỗi thắng!)" class="bg-wood-950 border border-gold-400/30 rounded-xl text-amber-100 outline-none">\
      <button type="button" class="fv-lc on" data-c="gold" title="Sen vàng" aria-label="Sen vàng"></button>\
      <button type="button" class="fv-lc" data-c="pink" title="Sen hồng" aria-label="Sen hồng"></button>\
      <button type="button" class="fv-lc" data-c="white" title="Sen trắng" aria-label="Sen trắng"></button>\
      <button type="button" id="fvWishBtn" class="gold-btn rounded-xl font-black shrink-0">Thả đèn</button>\
    </div>\
  </div>\
</div>';
        $('fvIncBtn').addEventListener('click', incense);
        $('fvTreeBtn').addEventListener('click', treeAction);
        $('fvWishBtn').addEventListener('click', releaseLantern);
        $('fvWish').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); releaseLantern(); } });
        $('fvWishBar').addEventListener('click', function (e) {
            var b = e.target.closest('.fv-lc'); if (!b) return;
            lanColor = b.getAttribute('data-c');
            document.querySelectorAll('#fvWishBar .fv-lc').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
        Pond.mount($('fvPondCv'));
        return true;
    }

    /* ---------- Thắp hương ---------- */
    function incense() {
        var c = care(), today = dayKey();
        if (c.inc_day === today) { G().toast('🙏 Hôm nay bạn đã thắp hương rồi, mai quay lại nhé'); return; }
        var done = function (reward, chest) {
            G().bell();
            document.querySelectorAll('#fvChamChua .fv-stick').forEach(function (s, i) { setTimeout(function () { s.classList.add('fv-lit'); s.style.background = '#f97316'; }, i * 250); });
            G().reward(reward, chest ? '🎁 Mở rương chuỗi ' + care().streak + ' ngày: +' + fmt(reward) + ' $FROG!' : '🕯️ Thắp hương cầu an: +' + reward + ' $FROG');
            render();
        };
        if (authed()) {
            api('act', { kind: 'incense' }).then(function (r) {
                if (!r.ok) { G().toast(r.error || 'Có lỗi'); return; }
                applyServerCare(r.care); done(r.reward, r.chest);
            });
        } else {
            var y = dayKey(Date.now() - 86400000);
            c.streak = c.inc_day === y ? c.streak + 1 : 1;
            c.inc_day = today;
            var m = c.streak % 7, rw = m === 0 ? 1000 : m === 3 ? 300 : 30;
            G().save(); done(rw, m === 0 || m === 3);
        }
    }

    /* ---------- Cây bồ đề ---------- */
    function treeAction() {
        var c = care();
        var harvest = c.stage >= 3;
        if (!harvest && Date.now() - c.w_last * 1000 < WATER_MS) { G().toast('💧 Cây vừa được tưới, chờ thêm một lúc nhé'); return; }
        var after = function (reward) {
            var icon = $('fvTreeIcon');
            if (!harvest) {
                var d = document.createElement('div'); d.className = 'fv-drop'; d.style.left = '45%'; d.textContent = '💧';
                $('fvTreeBox').appendChild(d); setTimeout(function () { d.remove(); }, 900);
                G().wood();
                G().reward(reward, care().stage >= 3 ? '🌼 Cây bồ đề nở hoa vàng! Bấm thu hoạch' : '💧 Đã tưới cây: +' + reward + ' $FROG');
            } else {
                G().bell();
                var t = treeTitle(care().lvl);
                if (t) G().setTitle(t);
                G().reward(reward, '🌰 Thu hoạch hạt công đức: +' + reward + ' $FROG' + (t ? ' • Danh hiệu: ' + t : ''));
            }
            icon.classList.remove('fv-grow'); void icon.offsetWidth; icon.classList.add('fv-grow');
            render();
        };
        if (authed()) {
            api('act', { kind: harvest ? 'harvest' : 'water' }).then(function (r) {
                if (!r.ok) { G().toast(r.error || 'Có lỗi'); return; }
                applyServerCare(r.care); after(r.reward);
            });
        } else {
            if (harvest) { c.stage = 0; c.lvl += 1; G().save(); after(500); }
            else { c.stage += 1; c.w_last = Math.floor(Date.now() / 1000); G().save(); after(10); }
        }
    }

    /* ---------- Đèn hoa đăng: mặt hồ canvas (FrogLanternPondCanvas viết lại bằng JS thuần) ---------- */
    var lanterns = [], lanColor = 'gold', cheerCd = {};
    var COLORS = ['gold', 'pink', 'white'];
    var BLESS = ['Cầu cho cả nhà bình an, mạnh khỏe', 'Chúc mọi người một ngày may mắn', 'Tâm an vạn sự an', 'Cầu bình an cho người thân yêu', 'Chúc ai cũng gặp nhiều điều lành', 'Mong mọi việc hanh thông, thuận lợi', 'Gieo duyên lành, gặt phúc báu', 'Chúc công việc suôn sẻ, tiền vào như nước'];
    var PALETTE = {
        pink: { petal: '#ff7597', inner: '#ffb3c6', glow: 'rgba(255,130,160,0.35)' },
        gold: { petal: '#ffb703', inner: '#ffe169', glow: 'rgba(255,195,50,0.42)' },
        white: { petal: '#f1faee', inner: '#fff3b0', glow: 'rgba(255,235,160,0.35)' }
    };
    function hashN(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h; }
    function soundOn() { var i = $('audioIcon'); return !i || i.textContent.indexOf('🔇') < 0; }
    var actx = null;
    function plop() {
        if (!soundOn()) return;
        try {
            actx = actx || new (window.AudioContext || window.webkitAudioContext)();
            if (actx.state === 'suspended') actx.resume();
            var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.18);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
            o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.32);
            var o2 = actx.createOscillator(), g2 = actx.createGain();
            o2.type = 'sine'; o2.frequency.setValueAtTime(900, t + 0.06); o2.frequency.exponentialRampToValueAtTime(420, t + 0.16);
            g2.gain.setValueAtTime(0.0001, t + 0.06); g2.gain.exponentialRampToValueAtTime(0.06, t + 0.07); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
            o2.connect(g2); g2.connect(actx.destination); o2.start(t + 0.06); o2.stop(t + 0.24);
        } catch (e) {}
    }
    function haptic(k) { try { var tg = window.Telegram && window.Telegram.WebApp; if (tg && tg.initData && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(k || 'light'); } catch (e) {} }

    var Pond = (function () {
        var cv, ctx, dpr = 1, W = 340, H = 155, list = [], hearts = [], tad = [], raf = 0, visible = true, wishTimer = 0;
        function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
        function resize() {
            if (!cv) return;
            var r = cv.getBoundingClientRect(); if (!r.width) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            var oldW = W; W = r.width; H = r.height;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (oldW && oldW !== W) list.forEach(function (l) { l.x = l.x / oldW * W; });
        }
        function set(items) {
            var prev = {}; list.forEach(function (l) { prev[l.id] = l; });
            list = items.slice(0, 18).map(function (it, idx) {
                var p = prev[it.id];
                if (p) { p.author = it.author; p.wish = it.wish; p.cheers = it.cheers; p.mine = it.mine; p.liked = it.liked; return p; }
                var h = hashN(it.id);
                return {
                    id: it.id, author: it.author, wish: it.wish, cheers: it.cheers, mine: it.mine, liked: it.liked,
                    color: PALETTE[it.color] ? it.color : COLORS[h % 3],
                    x: it.fresh ? W * 0.12 : ((h % 1000) / 1000) * W, y: 32 + (((h >> 10) % 1000) / 1000) * (H - 70),
                    vx: 0.18 + Math.random() * 0.15, vy: (Math.random() - 0.5) * 0.05,
                    phase: Math.random() * Math.PI * 2, scale: 0.85 + Math.random() * 0.2, boost: it.fresh ? 1 : 0
                };
            });
            var em = $('fvPondEmpty'); if (em) em.style.display = list.length ? 'none' : 'flex';
        }
        function frame(time) {
            raf = 0;
            if (!cv || !visible || document.hidden) return;
            var bg = ctx.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#0d1f2d'); bg.addColorStop(0.5, '#132e42'); bg.addColorStop(1, '#0b1924');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
            // ánh trăng vàng trên mặt nước, hợp tông nâu vàng của chùa
            ctx.fillStyle = 'rgba(255,209,102,0.05)';
            for (var k = 0; k < 6; k++) { ctx.fillRect(0, 18 + k * 24 + Math.sin(time * 0.0012 + k) * 2, W, 1); }
            ctx.fillStyle = 'rgba(120,200,220,0.12)';
            tad.forEach(function (t) {
                t.x += t.speed; if (t.x > W + 20) t.x = -20;
                ctx.beginPath(); ctx.ellipse(t.x, t.y + Math.sin(time * 0.008 + t.phase) * 2, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
            });
            list.sort(function (a, b) { return a.y - b.y; });
            list.forEach(function (l) {
                l.x += l.vx;
                l.y += l.vy + Math.sin(time * 0.002 + l.phase) * 0.08;
                if (l.x > W + 35) l.x = -35;
                if (l.y < 24) l.y = 24;
                if (l.y > H - 22) l.y = H - 22;
                if (l.boost > 0) l.boost = Math.max(0, l.boost - 0.02);
                var fl = 0.88 + Math.sin(time * 0.014 + l.phase) * 0.12 + l.boost * 0.4;
                var bob = Math.sin(time * 0.004 + l.phase) * 1.8;
                var st = PALETTE[l.color], s = l.scale;
                ctx.save(); ctx.translate(l.x, l.y + bob);
                var rip = 14 + ((time * 0.018 + l.phase * 8) % 16);
                ctx.beginPath(); ctx.ellipse(0, 4, rip, rip * 0.42, 0, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255,225,150,' + ((1 - (rip - 14) / 16) * (0.22 + l.boost * 0.3)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke();
                var gr = (28 + l.boost * 15) * fl, g = ctx.createRadialGradient(0, 1, 2, 0, 1, gr);
                g.addColorStop(0, 'rgba(255,245,190,0.85)'); g.addColorStop(0.45, st.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 1, gr, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#2d6a4f'; ctx.beginPath(); ctx.ellipse(0, 3.5, 11 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = st.petal; ctx.beginPath();
                ctx.ellipse(-5 * s, 0.5, 5 * s, 3 * s, -0.35, 0, Math.PI * 2); ctx.ellipse(5 * s, 0.5, 5 * s, 3 * s, 0.35, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = st.inner; ctx.beginPath(); ctx.ellipse(0, -0.5, 4.2 * s, 3.8 * s, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -1.8, 2 * fl, 0, Math.PI * 2); ctx.fill();
                ctx.font = '600 9px system-ui,-apple-system,sans-serif';
                var lb = l.author.length > 11 ? l.author.slice(0, 10) + '…' : l.author;
                if (l.cheers) lb += ' ❤' + l.cheers;
                var tw = ctx.measureText(lb).width;
                ctx.fillStyle = l.mine ? 'rgba(22,101,52,0.85)' : 'rgba(15,23,34,0.72)'; rr(-tw / 2 - 5, 9, tw + 10, 13, 4); ctx.fill();
                ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.fillText(lb, 0, 18.5);
                ctx.restore();
            });
            hearts = hearts.filter(function (h) { return h.a > 0.02; });
            hearts.forEach(function (h) {
                h.y += h.vy; h.a -= 0.018;
                ctx.save(); ctx.globalAlpha = h.a; ctx.font = Math.round(14 * h.s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❤️', h.x, h.y); ctx.restore();
            });
            raf = requestAnimationFrame(frame);
        }
        function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
        function showWish(l) {
            var pond = $('fvPond'), w = $('fvPondWish');
            if (!w) { w = document.createElement('div'); w.id = 'fvPondWish'; w.onclick = function () { w.remove(); }; pond.appendChild(w); }
            w.innerHTML = '<div class="w"><b>' + esc(l.author) + ':</b> "' + esc(l.wish) + '"</div><span class="c">❤️ ' + (l.cheers || 0) + '</span>';
            clearTimeout(wishTimer); wishTimer = setTimeout(function () { if (w.parentNode) w.remove(); }, 5000);
        }
        function onClick(e) {
            var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, hit = null, best = 26;
            list.forEach(function (l) { var d = Math.hypot(l.x - x, l.y - y); if (d < best) { best = d; hit = l; } });
            if (!hit) return;
            hit.boost = 1;
            hearts.push({ x: hit.x, y: hit.y - 8, a: 1, vy: -0.9, s: 1 });
            showWish(hit);
            cheer(hit);
        }
        return {
            mount: function (c) {
                cv = c; ctx = cv.getContext('2d');
                tad = []; for (var i = 0; i < 6; i++) tad.push({ x: Math.random() * 360, y: 25 + Math.random() * 110, speed: 0.3 + Math.random() * 0.3, phase: Math.random() * 10 });
                resize();
                window.addEventListener('resize', function () { resize(); });
                cv.addEventListener('click', onClick);
                if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { resize(); kick(); } }).observe(cv);
                document.addEventListener('visibilitychange', kick);
                kick();
            },
            set: function (items) { set(items); kick(); },
            refresh: function (l) { var w = $('fvPondWish'); if (w) showWish(l); },
            find: function (id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
        };
    })();

    function toItems() {
        return lanterns.map(function (l) { return { id: l.id, author: l.name, wish: l.text, cheers: l.likes || 0, color: l.color, mine: l.mine, liked: l.liked, fresh: l.fresh }; });
    }
    function loadLanterns() {
        var pid = window.__fvAuthInfo ? window.__fvAuthInfo.pid : '';
        fetch('/chua-ech/api.php?action=lanterns&pid=' + encodeURIComponent(pid), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) { if (d && d.ok) { lanterns = d.lanterns || []; drawPond(); } })
            .catch(function () {});
    }
    function drawPond() { Pond.set(toItems()); }
    function cheer(pl) {
        var now = Date.now();
        if (cheerCd[pl.id] && now - cheerCd[pl.id] < 3000) return;      // chống bấm liên tục trên cùng 1 đèn
        cheerCd[pl.id] = now;
        haptic('light');
        var l = lanterns.find(function (x) { return x.id === pl.id; }); if (!l) return;
        if (!authed()) { G().toast('👤 Đăng nhập để tiếp sức đèn hoa đăng'); return; }
        if (l.mine) { G().toast('🏮 Đây là đèn của bạn: ❤️ ' + (l.likes || 0) + ' lượt tiếp sức'); return; }
        if (l.liked) { G().toast('✓ Bạn đã tiếp sức đèn này rồi'); return; }
        api('like', { id: l.id }).then(function (r) {
            if (!r.ok) { G().toast(r.error || 'Có lỗi'); if (/đã tiếp sức/.test(r.error || '')) l.liked = true; return; }
            l.likes = r.lantern.likes; l.liked = true;
            pl.cheers = l.likes; Pond.refresh(pl);
            haptic('medium');
            G().reward(r.reward, '❤️ +' + r.reward + ' Công Đức tiếp sức');
            drawPond();
        });
    }
    function releaseLantern() {
        var inp = $('fvWish'); var t = (inp.value || '').trim();
        if (!authed()) { G().toast('👤 Đăng nhập để thả đèn cho mọi người cùng thấy'); var lb = $('fvLoginBtn'); if (lb) lb.click(); return; }
        if (t.length < 3) t = BLESS[Math.floor(Math.random() * BLESS.length)];
        var btn = $('fvWishBtn'); btn.disabled = true;
        api('lantern', { text: t, c: lanColor }).then(function (r) {
            btn.disabled = false;
            if (!r.ok) { G().toast(r.error || 'Có lỗi'); return; }
            inp.value = ''; inp.blur();
            r.lantern.fresh = true;
            if (!r.lantern.color) r.lantern.color = lanColor;
            lanterns.unshift(r.lantern);
            plop(); haptic('medium');
            G().reward(r.reward, '🏮 Đèn hoa đăng đã trôi trên hồ: +' + r.reward + ' $FROG');
            drawPond();
        });
    }

    /* ---------- Tâm Ma / Ếch Ngủ Gật ---------- */
    var demonTimer = null;
    function scheduleDemon() {
        clearTimeout(demonTimer);
        demonTimer = setTimeout(spawnDemon, (120 + Math.random() * 120) * 1000);
    }
    function spawnDemon() {
        var zone = $('frogTapZone'), temple = $('view-temple');
        if (!zone || document.hidden || !temple || temple.classList.contains('hidden') || $('fvDemon')) { scheduleDemon(); return; }
        var sleepy = Math.random() < 0.5;
        var d = document.createElement('div');
        d.id = 'fvDemon';
        d.innerHTML = '<div class="em">' + (sleepy ? '😴' : '👹') + '</div><div class="lb">' + (sleepy ? 'Ếch Ngủ Gật' : 'Tâm Ma') + ' <span id="fvDemonT">15</span>s</div>';
        var w = zone.clientWidth || 300, h = zone.clientHeight || 240;
        d.style.left = Math.round(10 + Math.random() * Math.max(10, w - 90)) + 'px';
        d.style.top = Math.round(10 + Math.random() * Math.max(10, h - 90)) + 'px';
        if (getComputedStyle(zone).position === 'static') zone.style.position = 'relative';
        zone.appendChild(d);
        var left = 15;
        var iv = setInterval(function () { left--; var t = $('fvDemonT'); if (t) t.textContent = left; if (left <= 0) { clearInterval(iv); d.remove(); scheduleDemon(); } }, 1000);
        var caught = function (e) {
            e.stopPropagation(); e.preventDefault();
            d.removeEventListener('pointerdown', caught, true);
            clearInterval(iv);
            d.style.animation = 'fvPoof .4s ease-out forwards';
            setTimeout(function () { d.remove(); }, 420);
            var buff = Math.random() < 0.5;
            var amt = buff ? 0 : Math.round(30 + Math.random() * 50);
            var finish = function (reward) {
                G().bell();
                if (buff) {
                    G().setTapBuff(5 * 60 * 1000);
                    G().toast((sleepy ? '😴 Đánh thức Ếch Ngủ Gật!' : '👹 Hàng phục Tâm Ma!') + ' Gõ mõ x2 trong 5 phút');
                    updateBuff();
                } else {
                    G().reward(reward, (sleepy ? '😴 Đánh thức Ếch Ngủ Gật' : '👹 Giải nghiệp xả xui') + ': +' + reward + ' $FROG');
                }
                scheduleDemon();
            };
            if (authed() && !buff) {
                api('act', { kind: 'catch', amt: amt }).then(function (r) { if (r.ok) finish(r.reward); else { G().toast(r.error || 'Tâm Ma đã bỏ chạy'); scheduleDemon(); } });
            } else finish(amt);
        };
        d.addEventListener('pointerdown', caught, true);
        d.addEventListener('click', function (e) { e.stopPropagation(); }, true);
    }
    function updateBuff() {
        var tag = $('fvBuffTag'); if (!tag || !G()) return;
        var left = (G().getState().tapBuffUntil || 0) - Date.now();
        tag.textContent = left > 0 ? '⚡ Gõ mõ x2: ' + Math.floor(left / 60000) + ':' + ('0' + Math.floor(left % 60000 / 1000)).slice(-2) : '';
    }

    /* ---------- Hiển thị ---------- */
    function render() {
        if (!$('fvIncBtn') || !G()) return;
        var c = care(), today = dayKey();
        var lit = c.inc_day === today;
        var s = c.streak || 0;
        var next = (s % 7) < 3 ? 3 : 7;
        $('fvIncInfo').textContent = 'Chuỗi ' + s + ' ngày • rương ngày ' + next;
        $('fvIncBtn').textContent = lit ? '✓ Đã thắp hôm nay' : '🕯️ Thắp 3 nén';
        $('fvIncBtn').disabled = lit;
        $('fvIncBtn').style.opacity = lit ? '.6' : '1';
        document.querySelectorAll('#fvChamChua .fv-stick').forEach(function (st) {
            st.classList.toggle('fv-lit', lit); st.style.background = lit ? '#f97316' : '#b45309';
        });
        var sm = $('fvSmokes');
        if (sm) sm.innerHTML = lit ? '<div class="fv-smoke" style="left:26px"></div><div class="fv-smoke" style="left:33px;animation-delay:.8s"></div><div class="fv-smoke" style="left:40px;animation-delay:1.6s"></div>' : '';
        var stg = Math.min(3, c.stage || 0);
        $('fvTreeIcon').textContent = TREE[stg].icon;
        $('fvTreeLvl').textContent = c.lvl ? 'Cấp ' + c.lvl : '';
        var btn = $('fvTreeBtn');
        if (stg >= 3) {
            btn.textContent = '🌰 Thu hoạch +500'; btn.disabled = false; btn.style.opacity = '1';
            $('fvTreeInfo').textContent = TREE[3].name + (treeTitle(c.lvl + 1) ? ' • ' + treeTitle(c.lvl + 1) : '');
        } else {
            var wait = WATER_MS - (Date.now() - (c.w_last || 0) * 1000);
            if (wait > 0) {
                var h = Math.floor(wait / 3600000), m = Math.floor(wait % 3600000 / 60000);
                btn.textContent = '⏳ Tưới sau ' + h + 'g' + ('0' + m).slice(-2);
                btn.disabled = true; btn.style.opacity = '.6';
            } else {
                btn.textContent = '💧 Tưới nước'; btn.disabled = false; btn.style.opacity = '1';
            }
            $('fvTreeInfo').textContent = TREE[stg].name + ' • ' + stg + '/3 lần tưới';
        }
        updateBuff();
    }

    function start() {
        if (!G() || !$('fvChamChua')) { setTimeout(start, 250); return; }
        if (!build()) return;
        render();
        loadLanterns();
        setInterval(render, 15000);
        setInterval(updateBuff, 1000);
        setInterval(function () { if (!document.hidden) loadLanterns(); }, 45000);
        document.addEventListener('fv-care', loadLanterns);
        scheduleDemon();
        window.__fvSpawnDemon = spawnDemon;
        setTimeout(function () { if (!$('fvDemon')) spawnDemon(); }, 45000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
