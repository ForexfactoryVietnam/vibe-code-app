/* Chùa Ếch: Am Tu bạn bè trong Vòng Tròn Thiện Duyên
 * - Thắp Hương Hộ: cả hai cùng +500 $FROG, 1 lần / bạn / ngày
 * - Bắt Cóc Con Cóc Vàng: lấy 10% công đức hôm nay của bạn (tối đa 300), 1 lần / bạn / ngày,
 *   mỗi người bị bắt tối đa 2 lần / ngày, người bị bắt nhận thông báo.
 * Máy chủ (api.php action=friends|social) kiểm tra quan hệ bạn bè và giới hạn.
 */
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function api(a, d) { return window.__fvApi ? window.__fvApi(a, d) : Promise.resolve({ ok: false, error: 'Chưa sẵn sàng' }); }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 0 }); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    var css = '\
#fvAmTu .hd{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#fcd34d;margin-bottom:4px}\
#fvAmTu .hd button{background:none;border:0;color:#86efac;font-size:10px;font-weight:700;cursor:pointer}\
#fvAmTu .row{display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.28);border:1px solid rgba(250,204,21,.22);border-radius:12px;padding:6px 8px;margin-top:5px}\
#fvAmTu .av{width:30px;height:30px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:17px;background:radial-gradient(circle,#166534,#052e16);border:1px solid #4ade80;position:relative}\
#fvAmTu .av i{position:absolute;right:-1px;bottom:-1px;width:8px;height:8px;border-radius:50%;background:#78716c;border:1px solid #1c0a00}\
#fvAmTu .av i.on{background:#22c55e}\
#fvAmTu .nm{flex:1;min-width:0;font-size:11px;line-height:1.25;color:#fef3c7}\
#fvAmTu .nm b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
#fvAmTu .nm span{font-size:9.5px;color:rgba(253,230,138,.65)}\
#fvAmTu .ac{display:flex;gap:4px;flex:none}\
#fvAmTu .ac button{font-size:9.5px;font-weight:800;border-radius:9px;padding:5px 6px;cursor:pointer;line-height:1.15;border:1px solid rgba(250,204,21,.5);color:#fff}\
#fvAmTu .ac .h{background:linear-gradient(180deg,#b45309,#7c2d12)}\
#fvAmTu .ac .s{background:linear-gradient(180deg,#15803d,#14532d)}\
#fvAmTu .ac button[disabled]{opacity:.38;cursor:not-allowed}\
#fvAmTu .em{font-size:10.5px;color:rgba(253,230,138,.7);padding:6px 2px;line-height:1.4}\
.fv-am-fx{position:fixed;z-index:9500;pointer-events:none;font-size:34px;animation:fvAmFx 1.1s ease-out forwards}\
@keyframes fvAmFx{0%{transform:translate(-50%,0) scale(.5)}30%{transform:translate(-50%,-20px) scale(1.3)}100%{transform:translate(-50%,-70px) scale(1);opacity:0}}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var data = [], busy = false, loadedAt = 0;
    function render() {
        var box = $('fvAmTu'); if (!box) return;
        var head = '<div class="hd"><span>🏯 Am Tu bạn bè</span>' + (window.__fvAuthed ? '<button type="button" data-am="reload">↻ Làm mới</button>' : '') + '</div>';
        if (!window.__fvAuthed) { box.innerHTML = head + '<div class="em">Đăng nhập để ghé Am Tu bạn bè: <b>Thắp Hương Hộ</b> (cả hai cùng +500 $FROG mỗi ngày) hoặc <b>Bắt Cóc Con Cóc Vàng</b> (lấy 10% công đức hôm nay của bạn).</div>'; return; }
        if (!data.length) { box.innerHTML = head + '<div class="em">Chưa có bạn nào trong Vòng Tròn. Gửi link mời ở trên; người bạn mời và người đã mời bạn sẽ hiện ở đây để ghé thăm mỗi ngày.</div>'; return; }
        box.innerHTML = head + data.map(function (f) {
            return '<div class="row"><div class="av">🐸<i class="' + (f.on ? 'on' : '') + '"></i></div>' +
                '<div class="nm"><b>' + esc(f.name) + (f.by ? ' · người dẫn duyên' : '') + '</b><span>Hôm nay +' + fmt(f.today) + ' · tổng ' + fmt(f.score) + (f.on ? ' · đang online' : '') + '</span></div>' +
                '<div class="ac"><button type="button" class="h" data-am="hh" data-id="' + esc(f.pid) + '"' + (f.hh ? '' : ' disabled') + '>🙏 Thắp<br>Hương Hộ</button>' +
                '<button type="button" class="s" data-am="steal" data-id="' + esc(f.pid) + '"' + (f.steal ? '' : ' disabled') + ' title="' + (f.steal ? 'Lấy ' + f.amt + ' $FROG' : 'Cóc chưa đủ béo hoặc đã bắt hôm nay') + '">🐸 Bắt Cóc<br>' + (f.steal ? '+' + fmt(f.amt) : 'Vàng') + '</button></div></div>';
        }).join('') + '<div class="em">Mỗi bạn: thắp hương 1 lần/ngày, bắt cóc 1 lần/ngày (tối đa 300, chỉ khi bạn có từ 50 công đức hôm nay). Bạn bè sẽ nhận thông báo.</div>';
    }
    function load(force) {
        if (!window.__fvAuthed) { data = []; render(); return; }
        if (!force && Date.now() - loadedAt < 20000) return;
        loadedAt = Date.now();
        api('friends', {}).then(function (r) { if (r && r.ok) { data = r.friends || []; render(); } });
    }
    function fx(btn, em) {
        var r = btn.getBoundingClientRect(), d = document.createElement('div');
        d.className = 'fv-am-fx'; d.textContent = em; d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = r.top + 'px';
        document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1150);
    }
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('#fvAmTu [data-am]'); if (!b) return;
        var k = b.getAttribute('data-am');
        if (k === 'reload') return load(true);
        if (busy || b.disabled) return;
        busy = true; b.disabled = true;
        api('social', { kind: k, id: b.getAttribute('data-id') }).then(function (r) {
            busy = false;
            if (r && r.ok) {
                fx(b, k === 'hh' ? '🙏' : '🐸');
                G().reward(r.reward || 0, r.msg); G().bell(); G().save();
                data = data.map(function (f) { return f.pid === (r.friend && r.friend.pid) ? r.friend : f; });
                render();
            } else { G().toast('⚠️ ' + ((r && r.error) || 'Chưa thực hiện được')); load(true); }
        });
    });
    function visible() { var v = $('view-relics'); return v && !v.classList.contains('hidden') && !document.hidden; }
    function init() {
        if (!G() || !$('fvAmTu')) { setTimeout(init, 400); return; }
        var lastAuth = null;
        setInterval(function () {
            var a = !!window.__fvAuthed;
            if (a !== lastAuth) { lastAuth = a; load(true); return; }
            if (visible()) load(false);
        }, 2000);
        window.addEventListener('fv-friends', function () { load(true); });
        render();
    }
    init();
})();
