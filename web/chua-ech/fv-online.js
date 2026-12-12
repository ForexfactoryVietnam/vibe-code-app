/* Chùa Ếch - đăng nhập, ghi danh, đồng bộ điểm và bảng xếp hạng thật */
(function () {
    'use strict';
    var API = '/chua-ech/api.php';
    var LS_AUTH = 'fv_chuaech_auth';
    var tg = window.Telegram && window.Telegram.WebApp;
    var inTg = !!(tg && tg.initData);
    var auth = null;
    try { auth = JSON.parse(localStorage.getItem(LS_AUTH) || 'null'); } catch (e) {}
    var qs = new URLSearchParams(location.search);
    var ref = (qs.get('ref') || (inTg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || '').replace(/[^a-z0-9]/gi, '');
    if (ref) { try { sessionStorage.setItem('fv_ref', ref); } catch (e) {} }
    else { try { ref = sessionStorage.getItem('fv_ref') || ''; } catch (e) {} }

    function G() { return window.__fvGame; }
    function $(id) { return document.getElementById(id); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); }
    function toast(m) {
        var box = $('toastContainer'); if (!box) return;
        var el = document.createElement('div');
        el.className = 'bg-wood-950/95 border border-gold-400 text-gold-300 px-3.5 py-2 rounded-full text-xs font-bold shadow-2xl text-center';
        el.textContent = m; box.appendChild(el);
        setTimeout(function () { el.remove(); }, 2800);
    }

    function api(action, data) {
        var fd = new FormData();
        fd.append('action', action);
        Object.keys(data || {}).forEach(function (k) { fd.append(k, data[k]); });
        return fetch(API, { method: 'POST', body: fd, credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .catch(function () { return { ok: false, error: 'Mất kết nối máy chủ' }; });
    }

    window.__fvApi = function (action, data) { return api(action, Object.assign({ pid: auth ? auth.pid : '', tok: auth ? auth.tok : '' }, data || {})); };
    function saveAuth() { try { localStorage.setItem(LS_AUTH, JSON.stringify(auth)); } catch (e) {} }

    function onAuthed(res) {
        auth = { pid: res.pid, tok: res.tok, name: res.name, src: res.src };
        window.__fvAuthed = true;
        window.__fvAuthInfo = auth;
        if (res.care) { window.__fvCare = res.care; document.dispatchEvent(new CustomEvent('fv-care', { detail: res.care })); }
        saveAuth();
        if (res.state && G()) {
            try {
                var srv = JSON.parse(res.state);
                var local = G().getState();
                if (srv && (srv.totalEarned || 0) > (local.totalEarned || 0)) {
                    G().replaceState(srv);
                    toast('☁️ Đã khôi phục tiến trình từ tài khoản');
                }
            } catch (e) {}
        }
        if (G()) G().setPeers(res.referrals);
        updateAccountUI();
        sync();
        loadBoard();
    }

    function updateAccountUI() {
        var t = $('fvLoginText');
        if (t) t.textContent = auth ? auth.name : 'Đăng nhập';
        var inv = $('inviteUrlField');
        if (inv) {
            inv.value = auth
                ? (inTg ? 'https://t.me/ChuaEchFrogBot?startapp=' + auth.pid : 'https://frogvu.com/chua-ech/?ref=' + auth.pid)
                : 'Đăng nhập để lấy link mời';
        }
    }

    var syncing = false;
    function sync(beacon) {
        if (!auth || !G()) return;
        var s = G().getState();
        var data = { pid: auth.pid, tok: auth.tok, total: (s.totalEarned || 0).toFixed(4), taps: s.tapCount || 0, staked: (s.stake && s.stake.amount) || 0, state: JSON.stringify(s) };
        if (beacon && navigator.sendBeacon) {
            var fd = new FormData(); fd.append('action', 'sync'); fd.append('b', '1');
            Object.keys(data).forEach(function (k) { fd.append(k, data[k]); });
            navigator.sendBeacon(API, fd);
            return;
        }
        if (syncing) return;
        syncing = true;
        api('sync', data).then(function (r) {
            syncing = false;
            if (r && r.ok) {
                G().setPeers(r.referrals);
                var news = r.news || [];
                if (r.taken > 0) { var st = G().getState(); st.balance = Math.max(0, st.balance - r.taken); st.totalEarned = Math.max(0, st.totalEarned - r.taken); G().save(); }
                if (r.gift > 0) G().reward(r.gift, news.length ? null : '❤️ Có người tiếp sức đèn hoa đăng của bạn: +' + fmt(r.gift) + ' $FROG');
                else if (r.taken > 0) G().reward(0);
                news.forEach(function (m, i) { setTimeout(function () { toast(m); }, i * 2600); });
                if (news.length) window.dispatchEvent(new Event('fv-friends'));
            }
            else if (r && /hết hạn/.test(r.error || '')) { auth = null; saveAuth(); updateAccountUI(); if (inTg) tgLogin(); }
        });
    }

    var period = 'day';
    try { period = localStorage.getItem('fv_board_period') || 'day'; } catch (e) {}
    function styleperiod() {
        document.querySelectorAll('.fv-period-btn').forEach(function (b) {
            var on = b.getAttribute('data-fv-period') === period;
            b.className = 'fv-period-btn py-1.5 rounded-lg cursor-pointer ' + (on ? 'bg-vermilion-800 text-gold-300 border border-gold-400/40' : 'text-amber-100/70');
        });
    }
    function loadBoard() {
        fetch(API + '?action=board&period=' + period + '&pid=' + encodeURIComponent(auth ? auth.pid : ''), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (b) {
                if (!b || !b.ok) return;
                window.__fvBoard = b;
                if (G()) G().rerender();
                var st = b.stats || {};
                if ($('fvStatPlayers')) $('fvStatPlayers').textContent = fmt(st.players);
                if ($('fvStatOnline')) $('fvStatOnline').textContent = fmt(st.online);
                if ($('fvStatToday')) $('fvStatToday').textContent = fmt(st.today);
                if ($('fvStatTotal')) $('fvStatTotal').textContent = fmt(st.total);
                var label = { day: 'hôm nay', week: 'tuần này', all: 'mọi lúc' }[b.period] || '';
                var rankTxt = !auth ? 'Đăng nhập để ghi danh'
                    : (b.me && b.me.rank ? '#' + b.me.rank + ' ' + label + ' (' + (b.period === 'all' ? '' : '+') + fmt(b.me.score) + ' $FROG)' : 'Chưa có điểm ' + label + ', gõ mõ để lên top!');
                if ($('fvMyRankText')) $('fvMyRankText').textContent = rankTxt;
                if ($('fvStatMyRank')) $('fvStatMyRank').textContent = rankTxt;
                if ($('fvBoardTime')) $('fvBoardTime').textContent = 'cập nhật ' + (b.time || '');
                styleperiod();
            }).catch(function () {});
    }
    function hallVisible() { var h = $('ledgerView-hall'); return h && !h.classList.contains('hidden') && h.offsetParent !== null; }

    function tgLogin() {
        return api('tg', { initData: tg.initData, ref: ref }).then(function (r) {
            if (r.ok) { onAuthed(r); toast('🐸 Chào ' + r.name + '! Đã ghi danh lên Bảng Vàng'); }
            else { toast('⚠️ ' + (r.error || 'Chưa đăng nhập được')); }
        });
    }

    /* ---------- Hộp đăng nhập (web) ---------- */
    function openModal() {
        var old = $('fvAuthModal'); if (old) old.remove();
        var m = document.createElement('div');
        m.id = 'fvAuthModal';
        m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:16px';
        var box = '<div class="temple-card" style="width:100%;max-width:340px;border-radius:20px;padding:18px;border:2px solid rgba(250,204,21,.5);font-family:\'Be Vietnam Pro\',sans-serif;color:#fefce8;position:relative">'
            + '<button type="button" id="fvAuthClose" style="position:absolute;top:10px;right:12px;color:#fcd34d;font-weight:800;background:none;border:0;font-size:16px;cursor:pointer">✕</button>';
        if (auth) {
            box += '<div style="text-align:center"><div style="font-size:34px">🐸</div><div style="font-weight:800;color:#fcd34d;font-size:16px">' + esc(auth.name) + '</div>'
                + '<div style="font-size:12px;opacity:.8;margin-top:2px">' + (auth.src === 't' ? 'Đăng nhập bằng Telegram' : 'Tài khoản web') + '</div>'
                + '<p style="font-size:12px;margin:12px 0">Điểm của bạn tự lưu lên máy chủ và hiện trên Bảng Vàng. Đăng nhập cùng tên ở máy khác để chơi tiếp.</p>'
                + (inTg ? '' : '<button type="button" id="fvLogout" style="width:100%;padding:9px;border-radius:12px;background:#3b1410;border:1px solid rgba(250,204,21,.35);color:#fde68a;font-weight:700;cursor:pointer">Đăng xuất</button>')
                + '</div>';
        } else {
            var inp = 'width:100%;box-sizing:border-box;margin-top:8px;padding:10px 12px;border-radius:12px;background:#1a0907;border:1px solid rgba(250,204,21,.35);color:#fefce8;font-size:14px;outline:none';
            box += '<div style="text-align:center;font-weight:800;color:#fcd34d;font-size:16px">🙏 Ghi Danh Chùa Ếch</div>'
                + '<p style="font-size:12px;opacity:.85;text-align:center;margin:6px 0 4px">Lưu điểm lên máy chủ, lên Bảng Vàng thật, chơi tiếp ở máy khác.</p>'
                + '<input id="fvName" maxlength="24" placeholder="Pháp danh (tên hiển thị)" style="' + inp + '">'
                + '<input id="fvPass" type="password" maxlength="72" placeholder="Mật khẩu (ít nhất 6 ký tự)" style="' + inp + '">'
                + '<div id="fvAuthErr" style="color:#fca5a5;font-size:12px;min-height:16px;margin-top:6px"></div>'
                + '<div style="display:flex;gap:8px;margin-top:4px">'
                + '<button type="button" id="fvDoRegister" class="gold-btn" style="flex:1;padding:10px;border-radius:12px;font-weight:800;font-size:13px;cursor:pointer">Ghi danh mới</button>'
                + '<button type="button" id="fvDoLogin" class="pi-green-btn" style="flex:1;padding:10px;border-radius:12px;font-weight:800;font-size:13px;color:#fff;cursor:pointer">Đăng nhập</button></div>'
                + '<p style="font-size:11px;opacity:.7;text-align:center;margin-top:10px">Chơi trên Telegram? Mở <a href="https://t.me/ChuaEchFrogBot" style="color:#86efac">@ChuaEchFrogBot</a>, tự đăng nhập không cần mật khẩu.</p>';
        }
        box += '</div>';
        m.innerHTML = box;
        document.body.appendChild(m);
        m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
        $('fvAuthClose').onclick = function () { m.remove(); };
        if (auth) {
            var lo = $('fvLogout');
            if (lo) lo.onclick = function () { sync(); auth = null; window.__fvAuthed = false; window.__fvAuthInfo = null; saveAuth(); G().setPeers(0); updateAccountUI(); loadBoard(); m.remove(); toast('Đã đăng xuất'); };
            return;
        }
        function go(action) {
            var name = $('fvName').value.trim(), pass = $('fvPass').value;
            $('fvAuthErr').textContent = '';
            api(action, { name: name, pass: pass, ref: action === 'register' ? ref : '' }).then(function (r) {
                if (!r.ok) { $('fvAuthErr').textContent = r.error || 'Có lỗi, thử lại'; return; }
                m.remove();
                onAuthed(r);
                toast(action === 'register' ? '🎉 Ghi danh thành công, chào ' + r.name + '!' : '🐸 Chào mừng trở lại, ' + r.name + '!');
            });
        }
        $('fvDoRegister').onclick = function () { go('register'); };
        $('fvDoLogin').onclick = function () { go('login'); };
        $('fvPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') go('login'); });
    }

    function start() {
        if (!G()) { setTimeout(start, 200); return; }
        var btn = $('fvLoginBtn');
        if (btn) btn.addEventListener('click', openModal);
        updateAccountUI();
        if (inTg) {
            tgLogin();
        } else if (auth) {
            window.__fvAuthed = true;
            window.__fvAuthInfo = auth;
            api('care', { pid: auth.pid, tok: auth.tok }).then(function (r) { if (r && r.ok) { window.__fvCare = r.care; document.dispatchEvent(new CustomEvent('fv-care', { detail: r.care })); } });
            sync();
        } else {
            G().setPeers(0);
        }
        loadBoard();
        setInterval(sync, 30000);
        var tick = 0;
        setInterval(function () { tick++; if (hallVisible() || tick % 6 === 0) loadBoard(); }, 10000);
        styleperiod();
        document.addEventListener('click', function (e) {
            var pb = e.target.closest('.fv-period-btn');
            if (pb) { period = pb.getAttribute('data-fv-period'); try { localStorage.setItem('fv_board_period', period); } catch (er) {} styleperiod(); loadBoard(); return; }
            if (e.target.closest('[data-fv-open-board]')) { G().openBoard(); loadBoard(); return; }
            if (e.target.closest('#fvCopyStk')) {
                var t = '1995889999999';
                (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('📋 Đã copy số tài khoản MB Bank'); }, function () { toast('Số tài khoản: ' + t); });
            }
        });
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sync(true); else loadBoard(); });
        window.addEventListener('pagehide', function () { sync(true); });
        if (!inTg && !auth) {
            setTimeout(function () { if (!auth) toast('👤 Bấm "Đăng nhập" để ghi danh lên Bảng Vàng'); }, 4000);
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
