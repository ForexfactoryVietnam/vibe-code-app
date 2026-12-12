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
#fvPond{position:relative;height:96px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#0c4a6e 0%,#075985 45%,#0e7490 100%);border:1px solid rgba(250,204,21,.35)}\
#fvPond:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(170deg,rgba(255,255,255,.06) 0 6px,transparent 6px 18px)}\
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
    <div id="fvPond"><div class="fv-lotus" style="left:8%">🪷</div><div class="fv-lotus" style="left:46%">🪷</div><div class="fv-lotus" style="left:82%">🪷</div></div>\
    <div class="flex gap-1.5 mt-1.5">\
      <input id="fvWish" maxlength="80" placeholder="Lời chúc (vd: Hôm nay chuỗi thắng!)" class="flex-1 min-w-0 bg-wood-950 border border-gold-400/30 rounded-xl px-2.5 py-1.5 text-[11px] text-amber-100 outline-none">\
      <button type="button" id="fvWishBtn" class="gold-btn px-2.5 rounded-xl font-black text-[10px] shrink-0">Thả đèn</button>\
    </div>\
    <div id="fvLanDetail" class="hidden mt-1.5 bg-wood-950/90 border border-gold-400/30 rounded-lg p-2 text-[11px]"></div>\
  </div>\
</div>';
        $('fvIncBtn').addEventListener('click', incense);
        $('fvTreeBtn').addEventListener('click', treeAction);
        $('fvWishBtn').addEventListener('click', releaseLantern);
        $('fvPond').addEventListener('click', function (e) {
            var el = e.target.closest('.fv-lan');
            if (el) showLantern(el.getAttribute('data-id'));
        });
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

    /* ---------- Đèn hoa đăng ---------- */
    var lanterns = [];
    function loadLanterns() {
        var pid = window.__fvAuthInfo ? window.__fvAuthInfo.pid : '';
        fetch('/chua-ech/api.php?action=lanterns&pid=' + encodeURIComponent(pid), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) { if (d && d.ok) { lanterns = d.lanterns || []; drawPond(); } })
            .catch(function () {});
    }
    function drawPond() {
        var pond = $('fvPond'); if (!pond) return;
        pond.querySelectorAll('.fv-lan').forEach(function (n) { n.remove(); });
        if (!lanterns.length) {
            if (!pond.querySelector('.fv-empty')) {
                var e = document.createElement('div'); e.className = 'fv-empty';
                e.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#bae6fd';
                e.textContent = 'Hồ còn yên ắng... hãy thả chiếc đèn đầu tiên!';
                pond.appendChild(e);
            }
            return;
        }
        var em = pond.querySelector('.fv-empty'); if (em) em.remove();
        lanterns.slice(0, 12).forEach(function (l, i) {
            var el = document.createElement('div');
            el.className = 'fv-lan';
            el.setAttribute('data-id', l.id);
            el.style.top = (8 + (i * 23) % 62) + 'px';
            el.style.animationDuration = (22 + (i * 7) % 18) + 's';
            el.style.animationDelay = (-((i * 5.3) % 22)) + 's';
            el.innerHTML = '🏮<span>' + esc(l.name).slice(0, 12) + (l.likes ? ' ❤️' + l.likes : '') + '</span>';
            pond.appendChild(el);
        });
    }
    function showLantern(id) {
        var l = lanterns.find(function (x) { return x.id === id; });
        var box = $('fvLanDetail'); if (!l || !box) return;
        var canLike = authed() && !l.mine && !l.liked;
        box.innerHTML = '<div class="flex justify-between items-start gap-2"><div class="min-w-0"><div class="font-extrabold text-gold-300">🏮 ' + esc(l.name) + '</div><div class="italic text-amber-100 break-words">"' + esc(l.text) + '"</div><div class="text-[10px] text-amber-200/60 mt-0.5">❤️ ' + l.likes + ' lượt tiếp sức</div></div>'
            + (canLike ? '<button type="button" id="fvLikeBtn" class="gold-btn px-2 py-1 rounded-lg font-black text-[10px] shrink-0">❤️ Tiếp sức</button>'
                : '<span class="text-[10px] text-amber-200/60 shrink-0">' + (l.mine ? 'Đèn của bạn' : l.liked ? '✓ Đã tiếp sức' : 'Đăng nhập để tiếp sức') + '</span>') + '</div>';
        box.classList.remove('hidden');
        var b = $('fvLikeBtn');
        if (b) b.onclick = function () {
            api('like', { id: id }).then(function (r) {
                if (!r.ok) { G().toast(r.error || 'Có lỗi'); return; }
                l.likes = r.lantern.likes; l.liked = true;
                G().bell();
                G().reward(r.reward, '❤️ Tiếp sức thành công! Bạn +' + r.reward + ', chủ đèn cũng được +10 $FROG');
                drawPond(); showLantern(id);
            });
        };
    }
    function releaseLantern() {
        var inp = $('fvWish'); var t = (inp.value || '').trim();
        if (!authed()) { G().toast('👤 Đăng nhập để thả đèn cho mọi người cùng thấy'); var lb = $('fvLoginBtn'); if (lb) lb.click(); return; }
        if (t.length < 3) { G().toast('Lời chúc cần ít nhất 3 ký tự'); return; }
        api('lantern', { text: t }).then(function (r) {
            if (!r.ok) { G().toast(r.error || 'Có lỗi'); return; }
            inp.value = '';
            lanterns.unshift(r.lantern);
            G().bell();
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
