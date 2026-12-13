/* Chùa Ếch - Gian Chùa 2D: mọi người cùng có mặt trong một sân chùa, đi lại, vái Phật,
 * thỉnh chuông đồng tâm, chắp tay chào nhau, gửi lời chúc và thả đèn sen trên hồ.
 * Máy chủ: api.php action=hall. $FROG / Công Đức chỉ là điểm trong game. */
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function G() { return window.__fvGame; }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var tg = window.Telegram && window.Telegram.WebApp;
    var inTg = !!(tg && tg.initData);
    var API = '/chua-ech/api.php';

    var L = {
        vi: { title: 'Gian Chùa', online: '{n} người đang trong chùa', bow: 'Vái Phật', bell: 'Thỉnh chuông', lantern: 'Đèn sen', say: 'Lời chúc', greet: '🙏 Chắp tay chào', guest: 'Đăng nhập để vào chùa cùng mọi người', login: 'Đăng nhập', hint: 'Chạm sân chùa để đi lại · chạm người khác để chào', combo: '🔔 Đồng tâm! Chuông ngân cùng nhau', sayPh: 'Tự viết lời chúc (không link, không SĐT)', send: 'Gửi', lanPh: 'Lời nguyện trên đèn (có thể để trống)', release: '🪷 Thả đèn xuống hồ', empty: 'Chùa đang tĩnh lặng. Hãy thỉnh một hồi chuông mời mọi người.', you: 'Bạn', btn: 'Gian Chùa', rules: 'Mỗi ngày: vái Phật +5 (10 lần) · chuông đồng tâm khi 2 người thỉnh trong 15 giây +30 (3 lần) · chào nhau mỗi bên +10 (5 lần) · đèn sen +10 (3 đèn). $FROG là điểm trong game, không phải tiền.', greetTo: '🙏 chào {n}', close: 'Đóng',
            p: ['A Di Đà Phật 🙏', 'Chúc cả nhà bình an', 'Chúc mọi người phát tài phát lộc', 'Cảm ơn bạn nhiều!', 'Cùng thỉnh chuông nào 🔔', 'Hẹn gặp lại ở chùa nhé'] },
        en: { title: 'Temple Hall', online: '{n} people in the temple', bow: 'Bow', bell: 'Ring bell', lantern: 'Lotus lamp', say: 'Blessing', greet: '🙏 Greet', guest: 'Log in to join everyone in the temple', login: 'Log in', hint: 'Tap the courtyard to walk · tap someone to greet them', combo: '🔔 In harmony! The bell rings together', sayPh: 'Write a blessing (no links or phone numbers)', send: 'Send', lanPh: 'Wish on the lamp (optional)', release: '🪷 Float the lamp', empty: 'The temple is quiet. Ring the bell to invite others.', you: 'You', btn: 'Temple Hall', rules: 'Daily: bow +5 (10x) · ring the bell within 15s of someone else +30 (3x) · greet each other +10 each (5x) · lotus lamp +10 (3x). $FROG is in-game points, not money.', greetTo: '🙏 greets {n}', close: 'Close',
            p: ['Namo Amitabha 🙏', 'Peace to your family', 'Wishing everyone good fortune', 'Thank you so much!', "Let's ring the bell 🔔", 'See you at the temple'] },
        ru: { title: 'Зал храма', online: 'В храме: {n}', bow: 'Поклон', bell: 'Колокол', lantern: 'Лотос', say: 'Пожелание', greet: '🙏 Поприветствовать', guest: 'Войдите, чтобы быть в храме вместе со всеми', login: 'Войти', hint: 'Нажмите на двор, чтобы идти · на игрока, чтобы поприветствовать', combo: '🔔 В согласии! Колокол звучит вместе', sayPh: 'Своё пожелание (без ссылок и телефонов)', send: 'Отправить', lanPh: 'Желание на фонарике (необязательно)', release: '🪷 Пустить фонарик', empty: 'В храме тихо. Ударьте в колокол, чтобы позвать других.', you: 'Вы', btn: 'Зал храма', rules: 'В день: поклон +5 (10 раз) · колокол вместе с другим в течение 15 с +30 (3 раза) · приветствие +10 каждому (5 раз) · фонарик +10 (3 раза). $FROG — игровые очки, а не деньги.', greetTo: '🙏 приветствует {n}', close: 'Закрыть',
            p: ['Намо Амитабха 🙏', 'Мира вашей семье', 'Всем удачи и достатка', 'Большое спасибо!', 'Давайте ударим в колокол 🔔', 'До встречи в храме'] },
        zh: { title: '寺院大殿', online: '{n} 人在寺中', bow: '礼佛', bell: '敲钟', lantern: '莲花灯', say: '祝福', greet: '🙏 合十问候', guest: '登录后与大家一起进寺', login: '登录', hint: '点击庭院行走 · 点击他人问候', combo: '🔔 同心！钟声齐鸣', sayPh: '写下祝福（不含链接和电话）', send: '发送', lanPh: '灯上的心愿（可留空）', release: '🪷 放灯入池', empty: '寺中宁静。敲一声钟，邀请大家。', you: '你', btn: '寺院大殿', rules: '每天：礼佛 +5（10次）· 15秒内与他人同敲钟 +30（3次）· 互相问候各 +10（5次）· 莲花灯 +10（3盏）。$FROG 是游戏积分，不是金钱。', greetTo: '🙏 问候 {n}', close: '关闭',
            p: ['南无阿弥陀佛 🙏', '祝全家平安', '祝大家发财', '非常感谢！', '一起敲钟吧 🔔', '寺里再见'] },
        ko: { title: '사찰 법당', online: '{n}명이 사찰에 있어요', bow: '절하기', bell: '타종', lantern: '연등', say: '축원', greet: '🙏 합장 인사', guest: '로그인하고 모두와 함께 사찰에 들어가세요', login: '로그인', hint: '마당을 탭해 이동 · 다른 사람을 탭해 인사', combo: '🔔 한마음! 종이 함께 울려요', sayPh: '축원 직접 쓰기 (링크·전화번호 금지)', send: '보내기', lanPh: '연등에 소원 (선택)', release: '🪷 연등 띄우기', empty: '사찰이 고요해요. 종을 쳐서 사람들을 불러 보세요.', you: '나', btn: '사찰 법당', rules: '매일: 절하기 +5 (10회) · 15초 안에 다른 사람과 함께 타종 +30 (3회) · 서로 인사 각 +10 (5회) · 연등 +10 (3개). $FROG는 게임 포인트이며 돈이 아닙니다.', greetTo: '🙏 {n}님께 인사', close: '닫기',
            p: ['나무아미타불 🙏', '가족 모두 평안하세요', '모두 부자 되세요', '정말 고마워요!', '함께 종을 쳐요 🔔', '사찰에서 또 만나요'] },
        id: { title: 'Aula Kuil', online: '{n} orang di kuil', bow: 'Bersujud', bell: 'Bunyikan lonceng', lantern: 'Lentera teratai', say: 'Doa', greet: '🙏 Beri salam', guest: 'Masuk untuk bergabung dengan semua orang di kuil', login: 'Masuk', hint: 'Ketuk halaman untuk berjalan · ketuk orang lain untuk memberi salam', combo: '🔔 Sehati! Lonceng berbunyi bersama', sayPh: 'Tulis doa (tanpa link atau nomor telepon)', send: 'Kirim', lanPh: 'Harapan di lentera (opsional)', release: '🪷 Lepaskan lentera', empty: 'Kuil sedang hening. Bunyikan lonceng untuk mengundang yang lain.', you: 'Kamu', btn: 'Aula Kuil', rules: 'Harian: sujud +5 (10x) · lonceng bersama orang lain dalam 15 detik +30 (3x) · saling salam +10 masing-masing (5x) · lentera +10 (3x). $FROG adalah poin game, bukan uang.', greetTo: '🙏 memberi salam ke {n}', close: 'Tutup',
            p: ['Namo Amitabha 🙏', 'Semoga keluargamu damai', 'Semoga semua makmur', 'Terima kasih banyak!', 'Ayo bunyikan lonceng 🔔', 'Sampai jumpa di kuil'] }
    };
    function lang() { var l = window.__fvLang && window.__fvLang.get(); return L[l] ? l : 'vi'; }
    function t(k) { return L[lang()][k]; }
    function sayText(a) { var m = /^p:([1-6])$/.exec(a || ''); return m ? t('p')[m[1] - 1] : a; }
    function tier(sc) { return sc >= 1e6 ? '☸️' : sc >= 1e5 ? '🪷' : sc >= 1e4 ? '📿' : '🌱'; }
    function haptic(k) { try { if (inTg && tg.HapticFeedback) { if (k === 'ok') tg.HapticFeedback.notificationOccurred('success'); else tg.HapticFeedback.impactOccurred(k || 'light'); } } catch (e) {} }
    function auth() { return window.__fvAuthed && window.__fvAuthInfo ? window.__fvAuthInfo : null; }

    /* ---------- CSS ---------- */
    var css = '\
#fvHall{position:fixed;inset:0;z-index:9100;display:flex;flex-direction:column;background:#05070f;color:#f3e7cf;font-family:system-ui,-apple-system,sans-serif;user-select:none;-webkit-user-select:none}\
#fvHall .hd{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:linear-gradient(180deg,#1f0c08,#12060a);border-bottom:1px solid rgba(232,184,74,.35)}\
#fvHall .hd h3{margin:0;font:600 18px "Noto Serif",Georgia,serif;color:#fcd34d;flex:1;min-width:0}\
#fvHall .hd h3 small{display:block;font:600 11px system-ui,sans-serif;color:#86efac;margin-top:1px}\
#fvHall .hd button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(232,184,74,.5);background:#2a120e;color:#fcd34d;font-size:18px;cursor:pointer;flex-shrink:0}\
#fvHScene{position:relative;flex:1;overflow:hidden;touch-action:manipulation;background:radial-gradient(ellipse at 50% 0%,#1e1b4b 0%,#0b1026 45%,#05070f 75%)}\
#fvHScene .stars{position:absolute;inset:0 0 50% 0;background-image:radial-gradient(1px 1px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 28% 8%,#fde68a,transparent),radial-gradient(1.5px 1.5px at 72% 12%,#fff,transparent),radial-gradient(1px 1px at 88% 26%,#fff,transparent),radial-gradient(1px 1px at 46% 4%,#fff,transparent),radial-gradient(1px 1px at 60% 22%,#c7d2fe,transparent),radial-gradient(1px 1px at 6% 34%,#fff,transparent),radial-gradient(1px 1px at 94% 6%,#fde68a,transparent);animation:fvHtw 4s ease-in-out infinite alternate}\
@keyframes fvHtw{from{opacity:.55}to{opacity:1}}\
#fvHScene .moon{position:absolute;top:5%;right:9%;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbeb,#fde68a 60%,#f59e0b);box-shadow:0 0 30px 8px rgba(253,230,138,.35)}\
#fvHScene .temple{position:absolute;left:0;right:0;top:3%;height:50%;display:flex;justify-content:center;pointer-events:none}\
#fvHScene .temple svg{height:100%;max-width:100%;overflow:visible}\
#fvHScene .floor{position:absolute;left:0;right:0;top:50%;height:31%;background:linear-gradient(180deg,#3b2a1e,#2a1d14 60%,#1c130d);border-top:2px solid rgba(232,184,74,.55);box-shadow:inset 0 10px 30px rgba(251,191,36,.18)}\
#fvHScene .floor:before{content:"";position:absolute;inset:0;background-image:linear-gradient(90deg,rgba(0,0,0,.25) 1px,transparent 1px),linear-gradient(0deg,rgba(0,0,0,.22) 1px,transparent 1px);background-size:44px 100%,100% 22%;opacity:.6}\
#fvHScene .floor:after{content:"";position:absolute;left:50%;top:0;width:46%;height:100%;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 0%,rgba(253,224,71,.22),transparent 70%)}\
#fvHScene .rail{position:absolute;left:0;right:0;top:80.4%;height:10px;background:repeating-linear-gradient(90deg,#d6c8a8 0 10px,#9a8b6d 10px 12px);box-shadow:0 0 12px rgba(253,224,71,.6),0 -2px 0 #fde68a}\
#fvHScene .pond{position:absolute;left:0;right:0;bottom:0;height:19%;background:linear-gradient(180deg,#062a33,#031b24 50%,#020d14);overflow:hidden}\
#fvHScene .pond:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(253,224,71,.12) 0 2px,transparent 2px 9px);animation:fvHwave 3s linear infinite;mask:linear-gradient(90deg,transparent,#000 20%,#000 80%,transparent);-webkit-mask:linear-gradient(90deg,transparent,#000 20%,#000 80%,transparent)}\
@keyframes fvHwave{from{transform:translateY(0)}to{transform:translateY(9px)}}\
#fvHScene .fount{position:absolute;bottom:6%;left:50%;width:70px;height:44px;margin-left:-35px;pointer-events:none;background:radial-gradient(ellipse at 50% 100%,rgba(56,189,248,.55),rgba(167,139,250,.25) 40%,transparent 70%);filter:blur(1px);animation:fvHf 1.4s ease-in-out infinite alternate}\
@keyframes fvHf{from{transform:scaleY(.85);opacity:.7}to{transform:scaleY(1.1);opacity:1}}\
#fvHScene .lamps{position:absolute;left:0;right:0;top:46%;height:20px;pointer-events:none}\
#fvHScene .lamps i{position:absolute;top:0;width:11px;height:15px;border-radius:45%;background:radial-gradient(circle at 50% 40%,#fde68a,#dc2626 60%,#7f1d1d);box-shadow:0 0 12px 4px rgba(248,113,113,.45);animation:fvHsw 3s ease-in-out infinite alternate;transform-origin:50% -8px}\
@keyframes fvHsw{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}\
#fvHScene .tree{position:absolute;top:28%;width:30%;height:30%;pointer-events:none;background:radial-gradient(circle at 50% 50%,#14532d 0 45%,transparent 46%),radial-gradient(circle at 25% 65%,#166534 0 30%,transparent 31%),radial-gradient(circle at 75% 60%,#15803d 0 30%,transparent 31%);filter:drop-shadow(0 0 6px rgba(250,204,21,.35))}\
#fvHScene .tree:after{content:"";position:absolute;inset:10%;background-image:radial-gradient(2px 2px at 20% 30%,#fde047,transparent),radial-gradient(2px 2px at 60% 20%,#fde047,transparent),radial-gradient(2px 2px at 80% 55%,#fde047,transparent),radial-gradient(2px 2px at 35% 70%,#fde047,transparent),radial-gradient(2px 2px at 50% 45%,#fff,transparent);animation:fvHtw 1.6s ease-in-out infinite alternate}\
#fvHall *{-webkit-tap-highlight-color:transparent}\
#fvHBell,#fvHUrn{outline:none}\
#fvHBell{position:absolute;left:3%;top:30%;width:64px;height:90px;cursor:pointer;z-index:3}\
#fvHBell .bl{transform-origin:50% 14px}\
#fvHBell.ring .bl{animation:fvHring 1.2s ease-out}\
@keyframes fvHring{0%{transform:rotate(0)}15%{transform:rotate(16deg)}35%{transform:rotate(-12deg)}55%{transform:rotate(8deg)}75%{transform:rotate(-4deg)}100%{transform:rotate(0)}}\
#fvHUrn{position:absolute;left:50%;top:52%;width:56px;height:50px;margin-left:-28px;cursor:pointer;z-index:2}\
#fvHUrn .sm{position:absolute;bottom:34px;width:3px;height:26px;border-radius:2px;background:linear-gradient(transparent,rgba(226,232,240,.6));animation:fvHsm 3s ease-in infinite}\
@keyframes fvHsm{0%{transform:translateY(6px) scaleX(1);opacity:0}30%{opacity:.8}100%{transform:translateY(-30px) translateX(6px) scaleX(3);opacity:0}}\
.fvH-av{position:absolute;transform:translate(-50%,-100%);transition:left 2.4s linear,top 2.4s linear;z-index:4;text-align:center;cursor:pointer;pointer-events:auto}\
.fvH-av.me{transition:left 1.1s ease-out,top 1.1s ease-out;z-index:6}\
.fvH-av .fr{display:inline-block;font-size:34px;line-height:1;filter:drop-shadow(0 3px 2px rgba(0,0,0,.6));transition:transform .2s}\
.fvH-av.l .fr{transform:scaleX(-1)}\
.fvH-av.bow .fr{animation:fvHbow 1.3s ease-in-out}\
@keyframes fvHbow{30%,60%{transform:translateY(5px) rotate(18deg) scale(.95)}}\
.fvH-av .nm{display:block;margin-top:1px;font-size:10px;font-weight:800;white-space:nowrap;padding:1px 6px;border-radius:8px;background:rgba(0,0,0,.55);color:#fde68a;max-width:110px;overflow:hidden;text-overflow:ellipsis}\
.fvH-av.me .nm{background:#166534;color:#fff;border:1px solid #fcd34d}\
.fvH-av .sh{position:absolute;left:50%;bottom:12px;width:30px;height:8px;margin-left:-15px;border-radius:50%;background:rgba(0,0,0,.45);z-index:-1}\
.fvH-av.me .sh{background:radial-gradient(ellipse,rgba(253,224,71,.7),transparent 70%)}\
.fvH-bub{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:4px;max-width:170px;width:max-content;padding:6px 9px;border-radius:12px;background:#fffbeb;color:#3b1d0a;font-size:12px;font-weight:700;line-height:1.3;box-shadow:0 4px 14px rgba(0,0,0,.5);animation:fvHpop .25s ease-out;white-space:normal;word-break:break-word}\
.fvH-bub:after{content:"";position:absolute;left:50%;bottom:-5px;margin-left:-5px;border:5px solid transparent;border-top-color:#fffbeb;border-bottom:0}\
@keyframes fvHpop{from{transform:translateX(-50%) scale(.6);opacity:0}}\
.fvH-fl{position:absolute;z-index:8;pointer-events:none;font-weight:900;font-size:15px;color:#fde047;text-shadow:0 2px 4px #000;animation:fvHfl 1.8s ease-out forwards;transform:translate(-50%,-100%)}\
@keyframes fvHfl{to{transform:translate(-50%,-260%);opacity:0}}\
.fvH-wave{position:absolute;z-index:2;pointer-events:none;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:2px solid rgba(253,224,71,.8);animation:fvHwv 1.6s ease-out forwards}\
@keyframes fvHwv{to{transform:scale(12);opacity:0}}\
.fvH-banner{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:9;padding:10px 16px;border-radius:14px;background:rgba(30,12,8,.92);border:1px solid #fcd34d;color:#fcd34d;font:600 16px "Noto Serif",Georgia,serif;text-align:center;animation:fvHban 2.6s ease-out forwards;pointer-events:none;white-space:nowrap}\
@keyframes fvHban{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}15%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}\
.fvH-lan{position:absolute;z-index:3;transform:translate(-50%,-50%);text-align:center;pointer-events:auto;animation:fvHdrift 9s ease-in-out infinite alternate}\
.fvH-lan .lt{font-size:26px;filter:drop-shadow(0 0 10px rgba(251,113,133,.95)) drop-shadow(0 0 4px #fde047)}\
.fvH-lan .lt:after{content:"";display:block;width:26px;height:8px;margin:-2px auto 0;border-radius:50%;background:radial-gradient(ellipse,rgba(251,113,133,.6),transparent 70%)}\
.fvH-lan .nm{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);width:max-content;max-width:160px;padding:4px 7px;border-radius:8px;background:rgba(0,0,0,.75);font-size:10.5px;color:#fde68a}\
.fvH-lan.open .nm{display:block}\
@keyframes fvHdrift{from{margin-left:-14px}to{margin-left:14px}}\
#fvHall .hint{position:absolute;left:0;right:0;top:6px;text-align:center;font-size:11px;color:rgba(243,231,207,.75);pointer-events:none;z-index:7;text-shadow:0 1px 3px #000;padding:0 70px}\
#fvHall .gst{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);z-index:9;display:flex;gap:8px;align-items:center;padding:8px 10px 8px 14px;border-radius:999px;background:rgba(30,12,8,.92);border:1px solid #fcd34d;font-size:12px;font-weight:700;width:max-content;max-width:94%}\
#fvHall .gst button{padding:6px 12px;border-radius:999px;border:0;background:#16a34a;color:#fff;font-weight:800;font-size:12px;cursor:pointer}\
#fvHall .ft{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#1f0c08,#12060a);border-top:1px solid rgba(232,184,74,.35)}\
#fvHall .ft button{padding:7px 2px;border-radius:12px;border:1px solid rgba(232,184,74,.45);background:linear-gradient(180deg,rgba(127,29,29,.9),rgba(69,26,3,.95));color:#fde68a;font-weight:800;font-size:11px;cursor:pointer}\
#fvHall .ft button i{display:block;font-style:normal;font-size:20px;margin-bottom:1px}\
#fvHall .ft button:active{transform:scale(.94)}\
#fvHPop{position:absolute;z-index:40;left:50%;bottom:8px;transform:translateX(-50%);width:min(94%,380px);padding:12px;border-radius:16px;background:#1f0c08;border:1px solid rgba(232,184,74,.6);box-shadow:0 -6px 30px rgba(0,0,0,.6)}\
#fvHPop .ps{display:grid;grid-template-columns:1fr 1fr;gap:6px}\
#fvHPop .ps button,#fvHPop .go{padding:8px;border-radius:10px;border:1px solid rgba(232,184,74,.4);background:rgba(255,255,255,.05);color:#fde68a;font-size:12px;font-weight:700;cursor:pointer;text-align:left}\
#fvHPop .row{display:flex;gap:6px;margin-top:8px}\
#fvHPop input{flex:1;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid rgba(232,184,74,.5);background:#120604;color:#fff;font-size:13px}\
#fvHPop .go{background:linear-gradient(180deg,#f4cf6c,#d9a43a);color:#2b1606;text-align:center;border:0}\
#fvHPop .x{position:absolute;right:8px;top:4px;background:none;border:0;color:#fde68a;font-size:20px;cursor:pointer}\
#fvHPop h4{margin:0 22px 8px 0;font-size:13px;color:#fcd34d}\
#fvHPop .rl{font-size:10.5px;color:rgba(243,231,207,.6);margin-top:8px;line-height:1.5}\
';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* Gian chùa vẽ bằng SVG: hai tầng mái cong, cột đỏ, cửa sáng, đài sen tỏa hào quang, dây đèn vàng */
    var TEMPLE = '<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>' +
        '<radialGradient id="fvHg" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="fvHr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c2d12"/><stop offset="1" stop-color="#431407"/></linearGradient>' +
        '<filter id="fvHgl"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
        '<ellipse cx="200" cy="150" rx="190" ry="90" fill="url(#fvHg)" opacity=".28"/>' +
        '<rect x="70" y="200" width="260" height="22" fill="#57534e" stroke="#fde68a" stroke-width="1.5" filter="url(#fvHgl)"/>' +
        '<rect x="60" y="218" width="280" height="12" fill="#44403c"/>' +
        '<rect x="88" y="128" width="224" height="74" fill="url(#fvHr)"/>' +
        '<g fill="#b91c1c" stroke="#fcd34d" stroke-width=".8"><rect x="92" y="128" width="9" height="74"/><rect x="140" y="128" width="9" height="74"/><rect x="251" y="128" width="9" height="74"/><rect x="299" y="128" width="9" height="74"/></g>' +
        '<g fill="#fde68a" filter="url(#fvHgl)"><path d="M106 202v-40a13 13 0 0 1 26 0v40z" opacity=".9"/><path d="M268 202v-40a13 13 0 0 1 26 0v40z" opacity=".9"/></g>' +
        '<path d="M158 202v-52a42 42 0 0 1 84 0v52z" fill="#fef3c7" filter="url(#fvHgl)"/>' +
        '<circle cx="200" cy="160" r="26" fill="url(#fvHg)"/>' +
        '<g transform="translate(200 186)"><path d="M-22 0c4-12 14-16 22-16s18 4 22 16z" fill="#f59e0b"/><path d="M-14 -4c2-10 8-14 14-14s12 4 14 14" fill="#fbbf24"/><path d="M-6 -8c1-8 3-12 6-12s5 4 6 12" fill="#fde047"/><rect x="-26" y="0" width="52" height="6" rx="2" fill="#92400e"/></g>' +
        '<path d="M80 130 L320 130 L340 120 Q350 112 362 112 L300 92 L100 92 L38 112 Q50 112 60 120 Z" fill="#3f1d0b" stroke="#fde68a" stroke-width="2" filter="url(#fvHgl)"/>' +
        '<rect x="118" y="70" width="164" height="24" fill="url(#fvHr)" stroke="#fcd34d" stroke-width=".8"/>' +
        '<rect x="176" y="74" width="48" height="15" rx="2" fill="#7f1d1d" stroke="#fde047" stroke-width="1"/><text x="200" y="85.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fde047" font-family="Noto Serif,Georgia,serif">CHÙA ẾCH</text>' +
        '<path d="M100 72 L300 72 L322 62 Q330 56 340 57 L282 36 L118 36 L60 57 Q70 56 78 62 Z" fill="#3f1d0b" stroke="#fde68a" stroke-width="2" filter="url(#fvHgl)"/>' +
        '<path d="M150 36 Q200 26 250 36" stroke="#fde68a" stroke-width="2" fill="none" filter="url(#fvHgl)"/>' +
        '<circle cx="200" cy="25" r="6" fill="#fde047" filter="url(#fvHgl)"/><path d="M188 30 q-10 -10 -18 -4 M212 30 q10 -10 18 -4" stroke="#fde68a" stroke-width="2" fill="none"/>' +
        '<g fill="#dc2626" filter="url(#fvHgl)"><ellipse cx="110" cy="138" rx="5" ry="7"/><ellipse cx="290" cy="138" rx="5" ry="7"/><ellipse cx="160" cy="80" rx="4" ry="6"/><ellipse cx="240" cy="80" rx="4" ry="6"/></g>' +
        '</svg>';
    var BELL = '<svg viewBox="0 0 64 90"><path d="M4 10h56M10 10v80M54 10v80" stroke="#7c2d12" stroke-width="5"/><path d="M0 8 Q32 -4 64 8" stroke="#fde68a" stroke-width="3" fill="none"/>' +
        '<g class="bl"><line x1="32" y1="10" x2="32" y2="18" stroke="#a16207" stroke-width="3"/><path d="M18 50 Q18 20 32 18 Q46 20 46 50 L50 56 H14 Z" fill="#b45309" stroke="#fde68a" stroke-width="1.5"/><path d="M22 34 H42 M20 44 H44" stroke="#fde68a" stroke-width="1" opacity=".7"/></g>' +
        '<text x="32" y="78" text-anchor="middle" font-size="16">🔔</text></svg>';
    var URN = '<svg viewBox="0 0 56 50"><rect x="25" y="2" width="2" height="16" fill="#fca5a5"/><rect x="29" y="4" width="2" height="14" fill="#fca5a5"/><rect x="21" y="5" width="2" height="13" fill="#fca5a5"/>' +
        '<circle cx="26" cy="2" r="1.6" fill="#f97316"/><circle cx="30" cy="4" r="1.6" fill="#f97316"/><circle cx="22" cy="5" r="1.6" fill="#f97316"/>' +
        '<path d="M8 18 H48 L44 38 H12 Z" fill="#a16207" stroke="#fde68a" stroke-width="1.5"/><rect x="14" y="38" width="6" height="8" fill="#713f12"/><rect x="36" y="38" width="6" height="8" fill="#713f12"/></svg>';

    /* ---------- trạng thái ---------- */
    var open = false, seq = 0, timer = 0, busy = null, players = {}, avs = {}, lans = {}, me = null, myPos = { x: 0.5, y: 0.6 }, moved = true, firstPoll = true;
    var badgeN = 0;

    function scene() { return $('fvHScene'); }
    function geo() {
        var s = scene(); var W = s.clientWidth, H = s.clientHeight;
        return { W: W, H: H, top: H * 0.56, bot: H * 0.79 };
    }
    function toPx(x, y) { var g = geo(); return { left: x * g.W, top: g.top + y * (g.bot - g.top) }; }

    function api(data) {
        var a = auth(), fd = new FormData();
        fd.append('action', 'hall');
        if (a) { fd.append('pid', a.pid); fd.append('tok', a.tok); }
        Object.keys(data).forEach(function (k) { fd.append(k, data[k]); });
        return fetch(API, { method: 'POST', body: fd, credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, net: true }; });
    }
    function send(extra) {
        var run = function () {
            var d = Object.assign({ since: seq }, extra || {});
            if (auth() && (moved || (extra && extra.ev))) { d.x = myPos.x; d.y = myPos.y; moved = false; }
            return api(d).then(handle);
        };
        busy = (busy || Promise.resolve()).then(run, run);
        return busy;
    }
    function loop() {
        clearTimeout(timer);
        if (!open) return;
        send().then(function () { timer = setTimeout(loop, document.hidden ? 8000 : 2500); });
    }

    function handle(r) {
        if (!r || r.net) return r;
        if (r.relogin) G() && G().toast('⚠️ Phiên đăng nhập hết hạn, hãy đăng nhập lại');
        if (r.error) { G() && G().toast('🙏 ' + r.error); }
        if (r.reward > 0 && G()) { G().reward(r.reward, '+' + r.reward + ' $FROG 🙏'); G().save(); haptic('ok'); }
        if (typeof r.n === 'number') setBadge(r.n);
        if (!open || !r.players) return r;
        me = r.me || null;
        var seen = {};
        r.players.forEach(function (p) { seen[p.pid] = 1; players[p.pid] = p; drawAv(p); });
        Object.keys(avs).forEach(function (k) { if (!seen[k]) { avs[k].remove(); delete avs[k]; delete players[k]; } });
        var hl = {};
        (r.lan || []).forEach(function (l) { hl[l.id] = 1; drawLan(l); });
        Object.keys(lans).forEach(function (k) { if (!hl[k]) { lans[k].remove(); delete lans[k]; } });
        if (me && avs[me] && firstPoll) { var p0 = players[me]; myPos = { x: p0.x, y: p0.y }; }
        firstPoll = false;
        (r.ev || []).forEach(function (e) { if (e.id > seq) playEv(e); });
        if (r.seq) seq = Math.max(seq, r.seq);
        var on = $('fvHOn'); if (on) on.textContent = t('online').replace('{n}', r.players.length);
        var em = $('fvHEmpty'); if (em) em.style.display = r.players.length <= (me ? 1 : 0) ? '' : 'none';
        var gs = $('fvHGuest'); if (gs) gs.style.display = auth() ? 'none' : '';
        return r;
    }

    function drawAv(p) {
        var el = avs[p.pid], isMe = p.pid === me;
        if (!el) {
            el = document.createElement('div');
            el.className = 'fvH-av' + (isMe ? ' me' : '');
            el.innerHTML = '<span class="sh"></span><span class="fr">🐸</span><span class="nm"></span>';
            el.addEventListener('click', function (ev) { ev.stopPropagation(); if (p.pid !== me) openGreet(p.pid); });
            scene().appendChild(el);
            avs[p.pid] = el;
            var pos0 = toPx(p.x, p.y); el.style.left = pos0.left + 'px'; el.style.top = pos0.top + 'px';
        }
        el.querySelector('.nm').textContent = tier(p.sc) + ' ' + (isMe ? t('you') : p.n);
        if (isMe && !firstPoll) return;           // vị trí của mình do máy mình điều khiển
        place(el, p.x, p.y);
    }
    function place(el, x, y) {
        var pos = toPx(x, y), oldL = parseFloat(el.style.left) || 0;
        if (Math.abs(pos.left - oldL) > 2) el.classList.toggle('l', pos.left < oldL);
        el.style.left = pos.left + 'px'; el.style.top = pos.top + 'px';
        var s = 0.82 + y * 0.3; el.querySelector('.fr').style.fontSize = (34 * s).toFixed(1) + 'px';
        el.style.zIndex = 4 + Math.round(y * 10);
    }
    function drawLan(l) {
        var el = lans[l.id];
        if (!el) {
            el = document.createElement('div'); el.className = 'fvH-lan';
            el.innerHTML = '<div class="nm"></div><div class="lt">🪷</div>';
            el.style.animationDelay = (-Math.random() * 9).toFixed(1) + 's';
            el.addEventListener('click', function (e) { e.stopPropagation(); el.classList.toggle('open'); setTimeout(function () { el.classList.remove('open'); }, 4000); });
            scene().appendChild(el); lans[l.id] = el;
        }
        el.querySelector('.nm').textContent = l.n + (l.a ? ': ' + l.a : '');
        var g = geo(); var row = (parseInt(l.id.slice(-2), 16) % 3);
        el.style.left = (l.x * g.W) + 'px';
        el.style.top = (g.H * (0.86 + row * 0.045)) + 'px';
    }

    function bubble(pid, text, ms) {
        var el = avs[pid]; if (!el) return;
        var old = el.querySelector('.fvH-bub'); if (old) old.remove();
        var b = document.createElement('div'); b.className = 'fvH-bub'; b.textContent = text;
        el.appendChild(b); setTimeout(function () { b.remove(); }, ms || 5200);
    }
    function floatAt(pid, text) {
        var el = avs[pid]; if (!el) return;
        var f = document.createElement('div'); f.className = 'fvH-fl'; f.textContent = text;
        f.style.left = el.style.left; f.style.top = (parseFloat(el.style.top) - 40) + 'px';
        scene().appendChild(f); setTimeout(function () { f.remove(); }, 1900);
    }
    function wave(x, y) { var w = document.createElement('div'); w.className = 'fvH-wave'; w.style.left = x + 'px'; w.style.top = y + 'px'; scene().appendChild(w); setTimeout(function () { w.remove(); }, 1700); }
    function banner(text) { var b = document.createElement('div'); b.className = 'fvH-banner'; b.textContent = text; scene().appendChild(b); setTimeout(function () { b.remove(); }, 2700); }

    function playEv(e) {
        var stale = firstPoll;   // sự kiện cũ vài giây trước khi mình vào: hiện nhẹ, không phát tiếng
        if (e.k === 'bow') {
            var el = avs[e.pid]; if (el) { el.classList.remove('bow'); void el.offsetWidth; el.classList.add('bow'); }
            floatAt(e.pid, '🙏');
            if (!stale) try { G().wood(); } catch (x) {}
        } else if (e.k === 'bell') {
            var b = $('fvHBell'); if (b) { b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); var r = b.getBoundingClientRect(), s = scene().getBoundingClientRect(); wave(r.left - s.left + 32, r.top - s.top + 40); }
            if (!stale) { try { G().bell(); } catch (x) {} haptic('medium'); }
            floatAt(e.pid, '🔔');
            if (e.c && !stale) banner(t('combo'));
        } else if (e.k === 'say') {
            bubble(e.pid, sayText(e.a));
        } else if (e.k === 'greet') {
            bubble(e.pid, t('greetTo').replace('{n}', e.to === me ? t('you') : e.tn), 4200);
            if (avs[e.to]) floatAt(e.to, '💛');
            if (e.to === me && !stale) haptic('ok');
        } else if (e.k === 'lantern') {
            floatAt(e.pid, '🪷');
            if (e.a) bubble(e.pid, '🪷 ' + e.a, 4200);
        }
    }

    /* ---------- hành động ---------- */
    function needLogin() { if (auth()) return false; G() && G().toast('🙏 ' + t('guest')); return true; }
    function act(ev, extra) { if (needLogin()) return; haptic('light'); send(Object.assign({ ev: ev }, extra || {})); }
    function closePop() { var p = $('fvHPop'); if (p) p.remove(); }
    function pop(html) {
        closePop();
        var p = document.createElement('div'); p.id = 'fvHPop';
        p.innerHTML = '<button type="button" class="x" aria-label="' + esc(t('close')) + '">×</button>' + html;
        p.addEventListener('click', function (e) { e.stopPropagation(); });
        scene().appendChild(p);
        p.querySelector('.x').onclick = closePop;
        return p;
    }
    function openSay() {
        if (needLogin()) return;
        var ps = t('p').map(function (s, i) { return '<button type="button" data-p="' + (i + 1) + '">' + esc(s) + '</button>'; }).join('');
        var p = pop('<h4>💬 ' + esc(t('say')) + '</h4><div class="ps">' + ps + '</div><div class="row"><input maxlength="60" id="fvHTx" placeholder="' + esc(t('sayPh')) + '"><button type="button" class="go" id="fvHGo">' + esc(t('send')) + '</button></div>');
        p.querySelector('.ps').addEventListener('click', function (e) { var b = e.target.closest('button[data-p]'); if (!b) return; act('say', { a: 'p:' + b.getAttribute('data-p') }); closePop(); });
        var go = function () { var v = $('fvHTx').value.trim(); if (v.length < 2) return; act('say', { a: v }); closePop(); };
        $('fvHGo').onclick = go;
        $('fvHTx').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    }
    function openLantern() {
        if (needLogin()) return;
        pop('<h4>🪷 ' + esc(t('lantern')) + '</h4><div class="row" style="margin-top:0"><input maxlength="40" id="fvHLx" placeholder="' + esc(t('lanPh')) + '"></div><div class="row"><button type="button" class="go" id="fvHLg" style="flex:1">' + esc(t('release')) + '</button></div><div class="rl">' + esc(t('rules')) + '</div>');
        $('fvHLg').onclick = function () { act('lantern', { a: $('fvHLx').value.trim() }); closePop(); };
    }
    function openGreet(pid) {
        var p = players[pid]; if (!p) return;
        var box = pop('<h4>' + esc(tier(p.sc) + ' ' + p.n) + '</h4><div class="row" style="margin-top:0"><button type="button" class="go" id="fvHGr" style="flex:1">' + esc(t('greet')) + '</button></div>');
        $('fvHGr').onclick = function () { act('greet', { to: pid }); closePop(); };
        return box;
    }
    function moveTo(clientX, clientY) {
        if (!auth() || !me || !avs[me]) return;
        var s = scene().getBoundingClientRect(), g = geo();
        var x = Math.max(0.04, Math.min(0.96, (clientX - s.left) / g.W));
        var y = Math.max(0, Math.min(1, (clientY - s.top - g.top) / (g.bot - g.top)));
        myPos = { x: +x.toFixed(3), y: +y.toFixed(3) }; moved = true;
        place(avs[me], myPos.x, myPos.y);
        clearTimeout(timer); timer = setTimeout(loop, 700);
    }

    /* ---------- mở / đóng ---------- */
    function build() {
        var w = document.createElement('div'); w.id = 'fvHall'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
        var lamps = ''; for (var i = 0; i < 9; i++) lamps += '<i style="left:' + (4 + i * 11.6) + '%;animation-delay:-' + (i * 0.4) + 's"></i>';
        w.innerHTML = '<div class="hd"><h3>🛕 ' + esc(t('title')) + '<small id="fvHOn">…</small></h3><button type="button" id="fvHInfo" aria-label="i">ℹ️</button><button type="button" id="fvHX" aria-label="' + esc(t('close')) + '">×</button></div>' +
            '<div id="fvHScene"><div class="stars"></div><div class="moon"></div><div class="tree" style="left:-8%"></div><div class="tree" style="right:-8%"></div>' +
            '<div class="temple">' + TEMPLE + '</div><div class="floor"></div><div class="lamps">' + lamps + '</div><div class="rail"></div><div class="pond"><div class="fount"></div></div>' +
            '<div id="fvHBell" title="' + esc(t('bell')) + '">' + BELL + '</div>' +
            '<div id="fvHUrn" title="' + esc(t('bow')) + '"><i class="sm" style="left:24px"></i><i class="sm" style="left:30px;animation-delay:-1.2s"></i>' + URN + '</div>' +
            '<div class="hint">' + esc(t('hint')) + '</div>' +
            '<div class="hint" id="fvHEmpty" style="top:auto;bottom:24%;display:none">' + esc(t('empty')) + '</div>' +
            '<div class="gst" id="fvHGuest" style="display:none"><span>' + esc(t('guest')) + '</span><button type="button" id="fvHLogin">' + esc(t('login')) + '</button></div></div>' +
            '<div class="ft"><button type="button" data-a="bow"><i>🙏</i>' + esc(t('bow')) + '</button><button type="button" data-a="bell"><i>🔔</i>' + esc(t('bell')) + '</button>' +
            '<button type="button" data-a="lantern"><i>🪷</i>' + esc(t('lantern')) + '</button><button type="button" data-a="say"><i>💬</i>' + esc(t('say')) + '</button></div>';
        document.body.appendChild(w);
        $('fvHX').onclick = close;
        $('fvHInfo').onclick = function (e) { e.stopPropagation(); pop('<h4>🛕 ' + esc(t('title')) + '</h4><div class="rl" style="margin-top:0;font-size:12px">' + esc(t('hint')) + '<br><br>' + esc(t('rules')) + '</div>'); };
        $('fvHBell').addEventListener('click', function (e) { e.stopPropagation(); act('bell'); });
        $('fvHUrn').addEventListener('click', function (e) { e.stopPropagation(); act('bow'); });
        $('fvHLogin').onclick = function () { close(); var b = $('fvLoginBtn'); if (b) b.click(); };
        w.querySelector('.ft').addEventListener('click', function (e) {
            var b = e.target.closest('button[data-a]'); if (!b) return;
            var a = b.getAttribute('data-a');
            if (a === 'say') openSay(); else if (a === 'lantern') openLantern(); else act(a);
        });
        scene().addEventListener('click', function (e) {
            if ($('fvHPop')) { closePop(); return; }
            var s = scene().getBoundingClientRect(), g = geo(), y = e.clientY - s.top;
            if (y >= g.top - 20 && y <= g.bot + 10) moveTo(e.clientX, e.clientY);
        });
    }
    function onResize() { if (!open) return; Object.keys(avs).forEach(function (k) { var p = k === me ? myPos : players[k]; if (p) place(avs[k], p.x, p.y); }); Object.keys(lans).forEach(function (k) { }); }
    function openHall() {
        if (open) return;
        open = true; seq = 0; players = {}; avs = {}; lans = {}; me = null; firstPoll = true; moved = false;
        myPos = { x: +(0.2 + Math.random() * 0.6).toFixed(3), y: +(0.4 + Math.random() * 0.5).toFixed(3) };
        build();
        if (auth()) moved = true;
        haptic('medium');
        if (inTg && tg.BackButton) { try { tg.BackButton.onClick(close); tg.BackButton.show(); } catch (e) {} }
        window.addEventListener('resize', onResize);
        loop();
    }
    function close() {
        if (!open) return;
        open = false; clearTimeout(timer);
        var w = $('fvHall'); if (w) w.remove();
        avs = {}; lans = {};
        window.removeEventListener('resize', onResize);
        if (inTg && tg.BackButton) { try { tg.BackButton.offClick(close); tg.BackButton.hide(); } catch (e) {} }
    }

    /* ---------- nút ở sảnh (thay chỗ Thả Cá Vũ Môn) ---------- */
    function setBadge(n) {
        badgeN = n;
        var b = $('fvMgBk'); if (!b) return;
        b.textContent = n; b.className = 'bd' + (n ? '' : ' z');
    }
    function relabel() {
        var b = document.querySelector('#fvMgRow button[data-mg="hall"]');
        if (!b) return;
        var tx = t('btn');
        if (b.getAttribute('data-l') !== lang()) {
            b.setAttribute('data-l', lang());
            b.innerHTML = '<span class="ic">🛕</span>' + esc(tx) + '<span class="bd' + (badgeN ? '' : ' z') + '" id="fvMgBk">' + badgeN + '</span>';
        }
    }
    function peek() { if (!open && !document.hidden) api({ peek: 1 }).then(function (r) { if (r && typeof r.n === 'number') setBadge(r.n); }); }

    window.__fvHall = { open: openHall, close: close };
    function init() {
        if (!G() || !$('frogTapZone')) { setTimeout(init, 300); return; }
        peek();
        setInterval(peek, 30000);
        setInterval(relabel, 1500);
        relabel();
        if (/[?&#]gian-chua\b/.test(location.search + location.hash)) setTimeout(openHall, 1200);
    }
    init();
})();
