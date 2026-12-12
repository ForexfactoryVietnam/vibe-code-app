/* Chùa Ếch: làm mới giao diện cho trang nhã hơn
 * - Màn hình "Bước vào chùa" (mỗi phiên 1 lần): tên chùa kiểu chữ có chân, pháp danh trong ngày, số người trong chùa
 * - Lịch âm (thuật toán đổi dương - âm lịch Việt Nam, múi giờ +7), nhắc ngày Rằm / Mùng Một
 * - Câu nhắc chánh niệm đổi dần dưới sân chùa
 * - Chữ tiêu đề Noto Serif, bảng màu nâu trầm, chữ kem, vàng đồng
 */
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 0 }); }

    /* ---------- Lịch âm Việt Nam ---------- */
    var PI = Math.PI;
    function INT(d) { return Math.floor(d); }
    function jdFromDate(dd, mm, yy) {
        var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
        var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
        if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
        return jd;
    }
    function newMoon(k) {
        var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
        var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        var deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
            : -0.000278 + 0.000265 * T + 0.000262 * T2;
        return Jd1 + C1 - deltat;
    }
    function sunLong(jdn) {
        var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
        var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        var L = (L0 + DL) * dr;
        L = L - PI * 2 * INT(L / (PI * 2));
        return L;
    }
    var TZ = 7;
    function getNewMoonDay(k) { return INT(newMoon(k) + 0.5 + TZ / 24); }
    function getSunLongitude(dayNumber) { return INT(sunLong(dayNumber - 0.5 - TZ / 24) / PI * 6); }
    function getLunarMonth11(yy) {
        var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k);
        if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1);
        return nm;
    }
    function getLeapMonthOffset(a11) {
        var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
        do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc !== last && i < 14);
        return i - 1;
    }
    function solar2lunar(dd, mm, yy) {
        var dayNumber = jdFromDate(dd, mm, yy), k = INT((dayNumber - 2415021.076998695) / 29.530588853);
        var monthStart = getNewMoonDay(k + 1);
        if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
        var a11 = getLunarMonth11(yy), b11 = a11, lunarYear;
        if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1); }
        else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1); }
        var lunarDay = dayNumber - monthStart + 1, diff = INT((monthStart - a11) / 29), lunarLeap = 0, lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
            var leapMonthDiff = getLeapMonthOffset(a11);
            if (diff >= leapMonthDiff) { lunarMonth = diff + 10; if (diff === leapMonthDiff) lunarLeap = 1; }
        }
        if (lunarMonth > 12) lunarMonth -= 12;
        if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
        return { d: lunarDay, m: lunarMonth, y: lunarYear, leap: lunarLeap };
    }
    var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    function vnToday() {
        var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()).split('-');
        return { y: +p[0], m: +p[1], d: +p[2] };
    }
    function lunarToday() {
        var t = vnToday(), l = solar2lunar(t.d, t.m, t.y);
        var dayTxt = l.d <= 10 ? 'Mùng ' + l.d : (l.d === 15 ? 'Rằm' : 'Ngày ' + l.d);
        return { l: l, dayTxt: dayTxt, monthTxt: 'tháng ' + l.m + (l.leap ? ' nhuận' : ''), yearTxt: CAN[(l.y + 6) % 10] + ' ' + CHI[(l.y + 8) % 12],
                 special: l.d === 1 ? 'Mùng Một' : l.d === 15 ? 'Ngày Rằm' : '' };
    }
    window.__fvLunar = lunarToday;
    window.__fvSolar2Lunar = solar2lunar;

    /* ---------- CSS ---------- */
    var css = '\
:root{--fv-cream:#f3e7cf;--fv-gold:#e8b84a;--fv-ink:#120c08}\
.font-display,#fvMg h3,#gioi-thieu-game h1,#gioi-thieu-game h2,#fvWelcome h1{font-family:"Noto Serif",Georgia,serif!important;letter-spacing:.01em}\
.temple-card{background:linear-gradient(160deg,rgba(58,34,22,.88),rgba(20,12,8,.95))!important;border-color:rgba(232,184,74,.32)!important}\
#fvLive{border-radius:999px!important;background:rgba(18,12,8,.78)!important;border-color:rgba(232,184,74,.35)!important;color:var(--fv-cream)!important}\
#fvLunar{flex:none;font-size:10.5px;font-weight:700;color:var(--fv-gold);padding-left:8px;border-left:1px solid rgba(232,184,74,.3)}\
#fvLunar.sp{color:#fde047;text-shadow:0 0 8px rgba(253,224,71,.6)}\
#fvMindful{text-align:center;font:italic 12px/1.4 "Noto Serif",Georgia,serif;color:rgba(243,231,207,.78);padding:2px 8px;min-height:18px;transition:opacity .6s}\
#fvWelcome{position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:var(--fv-cream);\
background:radial-gradient(ellipse at 50% 30%,rgba(120,53,15,.55),rgba(18,12,8,.96) 65%),linear-gradient(180deg,#1a0f09,#0b0705);font-family:"Be Vietnam Pro",system-ui,sans-serif;transition:opacity .7s}\
#fvWelcome .cols{position:absolute;inset:0;pointer-events:none;opacity:.35;background:repeating-linear-gradient(90deg,transparent 0 9%,rgba(127,29,29,.9) 9% 11%,transparent 11% 20%);-webkit-mask:linear-gradient(180deg,#000,transparent 85%);mask:linear-gradient(180deg,#000,transparent 85%)}\
#fvWelcome .lamps{position:absolute;top:0;left:0;right:0;height:70px;pointer-events:none}\
#fvWelcome .lamps i{position:absolute;top:10px;width:14px;height:20px;border-radius:45%;background:radial-gradient(circle at 50% 40%,#fde68a,#dc2626 60%,#7f1d1d);box-shadow:0 0 16px 5px rgba(248,113,113,.45)}\
#fvWelcome .in{position:relative;max-width:420px}\
#fvWelcome .k{font-size:11px;letter-spacing:.35em;text-transform:uppercase;color:rgba(232,184,74,.85)}\
#fvWelcome h1{margin:6px 0 2px;font-size:44px;font-weight:600;color:var(--fv-gold);line-height:1.1;text-shadow:0 2px 18px rgba(232,184,74,.35)}\
#fvWelcome .tg{font:italic 14px "Noto Serif",Georgia,serif;color:rgba(243,231,207,.85)}\
#fvWelcome p{margin:12px 0 0;font-size:14.5px;line-height:1.6}\
#fvWelcome .st{font-size:12px;color:rgba(243,231,207,.7);margin-top:10px}\
#fvWelcome .pd{margin-top:14px;font-size:12px;color:rgba(243,231,207,.7)}\
#fvWelcome .pd b{display:block;font:600 24px "Noto Serif",Georgia,serif;color:var(--fv-gold);margin:2px 0}\
#fvWelcome button{margin-top:18px;padding:12px 30px;border-radius:999px;border:0;background:linear-gradient(180deg,#f4cf6c,#d9a43a);color:#2b1606;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 6px 22px rgba(232,184,74,.35)}\
#fvWelcome .hint{margin-top:10px;font-size:11.5px;color:rgba(243,231,207,.6)}\
#fvWelcome .lu{margin-top:8px;font-size:12px;color:var(--fv-gold)}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (!document.querySelector('link[href*="Noto+Serif"]')) {
        var lk = document.createElement('link'); lk.rel = 'stylesheet';
        lk.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,500;0,600;0,700;1,400&display=swap';
        document.head.appendChild(lk);
    }

    /* ---------- pháp danh trong ngày ---------- */
    var P1 = ['Diệu', 'Minh', 'Tâm', 'Thiện', 'Quảng', 'Huệ', 'Chơn', 'Nhuận', 'Đạo', 'Trí'];
    var P2 = ['An', 'Lạc', 'Tịnh', 'Hạnh', 'Phúc', 'Từ', 'Đức', 'Quang', 'Nguyên', 'Hòa', 'Bình', 'Liên'];
    function phapDanh() {
        var seed; try { seed = localStorage.getItem('fv_seed'); if (!seed) { seed = String(Math.floor(Math.random() * 1e9)); localStorage.setItem('fv_seed', seed); } } catch (e) { seed = '7'; }
        var t = vnToday(), h = 0, s = seed + t.y + t.m + t.d;
        for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return P1[h % P1.length] + ' ' + P2[(h >>> 8) % P2.length];
    }

    /* ---------- màn hình bước vào chùa ---------- */
    function welcome() {
        var seen = false; try { seen = sessionStorage.getItem('fv_welcome') === '1'; } catch (e) {}
        if (seen || /[?&]nowelcome/.test(location.search)) return;
        var lu = lunarToday();
        var w = document.createElement('div'); w.id = 'fvWelcome';
        var lamps = ''; for (var i = 0; i < 6; i++) lamps += '<i style="left:' + (8 + i * 17) + '%"></i>';
        w.innerHTML = '<div class="cols"></div><div class="lamps">' + lamps + '</div><div class="in">' +
            '<div class="k">Ngôi chùa vui của FrogVu</div><h1>Chùa Ếch</h1><div class="tg">Gõ mõ an vui, tích lộc mỗi ngày</div>' +
            '<p>Ghé vào gõ vài tiếng mõ, thắp nén hương,<br>thả chiếc đèn hoa đăng rồi đi tiếp ngày của mình.</p>' +
            '<div class="st" id="fvWStat">&nbsp;</div>' +
            '<div class="pd">Hôm nay chùa gọi bạn là<b>' + phapDanh() + '</b>Mỗi ngày một pháp danh mới</div>' +
            '<div class="lu">🌙 ' + lu.dayTxt + ' ' + lu.monthTxt + ', năm ' + lu.yearTxt + (lu.special ? ' · ' + lu.special : '') + '</div>' +
            '<button type="button" id="fvWGoIn">🙏 Bước vào chùa</button>' +
            '<div class="hint">Nên đeo tai nghe để nghe tiếng mõ và nhạc thiền</div></div>';
        document.body.appendChild(w);
        fetch('/chua-ech/api.php?action=board&period=day', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (b) {
            var s = b && b.stats; if (!s) return;
            var el = $('fvWStat'); if (el) el.textContent = fmt(s.players) + ' thí chủ đã ghi danh · ' + fmt(s.online) + ' người đang trong chùa';
        }).catch(function () {});
        $('fvWGoIn').onclick = function () {
            try { sessionStorage.setItem('fv_welcome', '1'); } catch (e) {}
            try { if (G()) G().bell(); } catch (e) {}
            w.style.opacity = '0'; setTimeout(function () { w.remove(); }, 700);
        };
    }

    /* ---------- lịch âm trên dải số liệu + câu chánh niệm ---------- */
    function lunarChip() {
        var bar = $('fvLive'); if (!bar) return false;
        var c = $('fvLunar');
        if (!c) { c = document.createElement('span'); c.id = 'fvLunar'; bar.appendChild(c); }
        var lu = lunarToday();
        c.textContent = '🌙 ' + (lu.special || lu.dayTxt) + ' · ' + lu.l.m + '/' + lu.yearTxt;
        c.title = lu.dayTxt + ' ' + lu.monthTxt + ' năm ' + lu.yearTxt + ' (âm lịch)';
        c.className = lu.special ? 'sp' : '';
        return true;
    }
    var PHRASES = [
        '🍃 Hít vào thật chậm, thở ra nhẹ nhàng.',
        '🪷 Mỗi tiếng mõ là một lần quay về với hơi thở.',
        '🔔 Việc hôm nay, làm hôm nay, lòng nhẹ hôm nay.',
        '🌿 Nói lời tử tế, ngày sẽ dễ thương hơn.',
        '🌕 Chậm lại một chút, niềm vui đi theo.',
        '🙏 Biết đủ là đủ, chờ đủ chẳng bao giờ đủ.',
        '🐸 Ếch ngồi thiền, tâm yên thì lộc tự đến.'
    ];
    function mindful() {
        var row = $('fvMgRow') || $('frogTapZone'); if (!row || $('fvMindful')) return;
        var m = document.createElement('div'); m.id = 'fvMindful';
        row.parentNode.insertBefore(m, row.nextSibling);
        var i = Math.floor(Math.random() * PHRASES.length);
        m.textContent = PHRASES[i];
        setInterval(function () {
            m.style.opacity = '0';
            setTimeout(function () { i = (i + 1) % PHRASES.length; m.textContent = PHRASES[i]; m.style.opacity = '1'; }, 600);
        }, 9000);
    }

    function init() {
        welcome();
        var tries = 0;
        (function wait() {
            var ok = lunarChip();
            if ($('fvMgRow')) mindful();
            if ((!ok || !$('fvMindful')) && tries++ < 40) setTimeout(wait, 300);
        })();
        setInterval(lunarChip, 10 * 60 * 1000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
