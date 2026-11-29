// Học viện FrogVu bản web: widget DOM thuần, nhúng vào frogvu.com qua shortcode [frogvu_hoc_vien]
// hoặc chạy độc lập. Dùng chung bộ máy với app (engine.ts).
import { CHAPTERS, TOTAL_LEVELS } from './content.ts';
import {
  AcademyProgress,
  EMPTY_ACADEMY,
  applyResult,
  buildLevel,
  currentLevel,
  isBoss,
  mergeAcademy,
  titleFor,
  totalStars,
  unlocked,
} from './engine.ts';

type Config = { api?: string; nonce?: string; loggedIn?: boolean; loginUrl?: string; name?: string };
type Leader = { name: string; level: number; stars: number };

const KEY = 'frogvu.academy.v1';
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const FROG = (cls = '') => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="4" fill="#000" opacity=".18"/><rect x="5" y="22" width="54" height="34" rx="17" fill="#1E8F5F"/><circle cx="20" cy="22" r="12" fill="#1E8F5F"/><circle cx="44" cy="22" r="12" fill="#1E8F5F"/><ellipse cx="32" cy="44" rx="18" ry="10" fill="#DDF1E6"/><circle cx="20" cy="21" r="7" fill="#fff"/><circle cx="44" cy="21" r="7" fill="#E3A82B"/><circle cx="21" cy="22" r="3.2" fill="#12201A"/><circle cx="45" cy="22" r="3.2" fill="#12201A"/><circle cx="22.2" cy="20.6" r="1" fill="#fff"/><circle cx="46.2" cy="20.6" r="1" fill="#fff"/><path d="M24 39 Q32 46 40 39" fill="none" stroke="#0E3B2D" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="13" cy="36" rx="3" ry="1.8" fill="#F28C8C" opacity=".7"/><ellipse cx="51" cy="36" rx="3" ry="1.8" fill="#F28C8C" opacity=".7"/></svg>`;

const CSS = `
.fva{--g0:#08241c;--g1:#0e3b2d;--g2:#157a55;--g3:#2fa36b;--lily:#3fbf8a;--mist:#ddf1e6;--gold:#f0bc4a;--gold2:#e3a82b;--ink:#f3f8f4;--mute:#a3c4b2;--bad:#ff7a6e;--good:#5ee08f;font-family:'Be Vietnam Pro',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);background:radial-gradient(120% 60% at 50% 0%,#1d6b4f 0%,var(--g1) 45%,var(--g0) 100%);border-radius:24px;overflow:hidden;position:relative;line-height:1.5;font-size:16px;max-width:1100px;margin:0 auto}
.fva *{box-sizing:border-box;min-width:0}
.fva button{font:inherit;cursor:pointer;border:0}
.fva-top{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:20px clamp(16px,4vw,32px) 8px}
.fva-frog{width:72px;height:72px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.fva-h{margin:0;font-size:clamp(26px,4.2vw,40px);line-height:1.05;letter-spacing:-.02em;font-weight:900}
.fva-sub{color:var(--mute);font-size:14px;margin-top:4px}
.fva-lv{text-align:right}
.fva-lv b{display:block;font-size:clamp(34px,6vw,56px);line-height:1;color:var(--gold);font-weight:900;font-variant-numeric:tabular-nums}
.fva-lv span{font-size:13px;color:var(--mute)}
.fva-bar{margin:6px clamp(16px,4vw,32px) 0;height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}
.fva-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--gold2),var(--gold));border-radius:6px;transition:width .6s}
.fva-stats{display:flex;flex-wrap:wrap;gap:8px;padding:12px clamp(16px,4vw,32px) 4px}
.fva-chip{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;white-space:nowrap}
.fva-chip em{font-style:normal;color:var(--gold)}
.fva-login{margin-left:auto;background:var(--gold);color:#3b2a00;border-radius:999px;padding:6px 14px;font-weight:800;font-size:13px;text-decoration:none}
.fva-map{padding:8px clamp(10px,3vw,28px) 28px;display:grid;gap:14px}
.fva-ch{border-radius:20px;padding:14px 14px 16px;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.1);position:relative}
.fva-ch.locked{opacity:.55}
.fva-chh{display:flex;align-items:baseline;gap:10px;margin:0 4px 10px}
.fva-chh b{font-size:18px;font-weight:900}
.fva-chh span{color:var(--mute);font-size:13px}
.fva-chh small{margin-left:auto;color:var(--gold);font-weight:800;font-size:13px;white-space:nowrap}
.fva-pads{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:8px;align-items:end;padding-top:16px}
.fva-pad{aspect-ratio:1;border-radius:50%;position:relative;background:radial-gradient(circle at 35% 30%,var(--lily),var(--g2) 70%);box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.25);color:#fff;font-weight:900;font-size:clamp(12px,1.8vw,16px);display:flex;align-items:center;justify-content:center;transition:transform .15s}
.fva-pad::after{content:'';position:absolute;right:8%;top:42%;width:26%;height:16%;background:var(--g1);transform:rotate(-20deg);border-radius:2px}
.fva-pad:nth-child(even){transform:translateY(-8px)}
.fva-pad:hover:not(:disabled){transform:translateY(-4px) scale(1.06)}
.fva-pad.done{background:radial-gradient(circle at 35% 30%,#ffe08a,var(--gold2) 72%);color:#3b2a00}
.fva-pad.cur{outline:3px solid var(--gold);outline-offset:3px;animation:fva-pulse 1.4s ease-in-out infinite}
.fva-pad.boss{background:radial-gradient(circle at 35% 30%,#ff9c8a,#c2362b 75%)}
.fva-pad.boss.done{background:radial-gradient(circle at 35% 30%,#ffe08a,#e3a82b 60%,#c2362b)}
.fva-pad:disabled{background:radial-gradient(circle at 35% 30%,#4c6b5f,#2d4a3f 70%);color:#7fa08f;cursor:not-allowed}
.fva-pad .st{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);font-size:10px;letter-spacing:-1px;color:var(--gold);white-space:nowrap}
.fva-pad .crown{position:absolute;top:-16px;font-size:13px;line-height:1}
.fva-pad .me{position:absolute;width:120%;top:-70%;left:-10%;pointer-events:none;animation:fva-hop 1.6s ease-in-out infinite}
@keyframes fva-pulse{50%{outline-color:rgba(240,188,74,.35)}}
@keyframes fva-hop{50%{transform:translateY(-6px)}}
.fva-board{padding:0 clamp(16px,4vw,32px) 24px}
.fva-board h3{margin:0 0 8px;font-size:18px}
.fva-row{display:grid;grid-template-columns:28px 1fr auto auto;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.1);font-size:14px;align-items:center}
.fva-row b{color:var(--gold)}
.fva-ov{position:absolute;inset:0;background:rgba(5,22,16,.88);backdrop-filter:blur(4px);display:flex;align-items:flex-start;justify-content:center;padding:clamp(12px,3vw,32px);z-index:5;overflow:auto}
.fva-card{width:100%;max-width:620px;background:var(--mist);color:#0e3b2d;border-radius:24px;padding:clamp(16px,3vw,28px);box-shadow:0 20px 50px rgba(0,0,0,.45);position:relative}
.fva-qh{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800;color:#3c6b56}
.fva-qh .x{margin-left:auto;background:transparent;color:#3c6b56;font-size:22px;line-height:1}
.fva-dots{display:flex;gap:5px;margin:10px 0}
.fva-dots i{flex:1;height:6px;border-radius:3px;background:#c4dccd}
.fva-dots i.ok{background:#1e8f5f}.fva-dots i.no{background:#c2362b}.fva-dots i.now{background:#e3a82b}
.fva-timer{height:6px;border-radius:3px;background:#c4dccd;overflow:hidden;margin-bottom:14px}
.fva-timer i{display:block;height:100%;background:linear-gradient(90deg,#c2362b,#e3a82b 30%,#1e8f5f);transform-origin:left;animation:fva-time linear forwards}
@keyframes fva-time{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.fva-q{font-size:clamp(18px,2.6vw,22px);font-weight:800;line-height:1.35;margin:0 0 14px}
.fva-opts{display:grid;gap:10px}
.fva-opt{text-align:left;background:#fff;color:#0e3b2d;border:2px solid #c4dccd!important;border-radius:16px;padding:14px 16px;font-size:16px;font-weight:600;display:flex;gap:12px;align-items:center;transition:transform .1s}
.fva-opt:hover:not(:disabled){transform:translateX(3px);border-color:#1e8f5f!important}
.fva-opt kbd{font:800 13px/1 inherit;background:#ddf1e6;border-radius:8px;padding:6px 8px;color:#157a55}
.fva-opt.ok{border-color:#1e8f5f!important;background:#e3f7ea}.fva-opt.no{border-color:#c2362b!important;background:#fde8e6}
.fva-ex{margin-top:12px;padding:12px 14px;border-radius:14px;background:#fff;display:flex;gap:10px;align-items:flex-start;font-size:15px}
.fva-ex svg{width:44px;height:44px;flex:none}
.fva-next{margin-top:14px;width:100%;background:#157a55;color:#fff;border-radius:16px;padding:14px;font-weight:900;font-size:17px}
.fva-end{text-align:center}
.fva-end .big{font-size:30px;font-weight:900;margin:6px 0}
.fva-end .stars{font-size:44px;letter-spacing:6px;color:#e3a82b}
.fva-end .stars s{color:#c4dccd;text-decoration:none}
.fva-end .frog{width:120px;height:120px;animation:fva-jump .9s ease-out}
@keyframes fva-jump{30%{transform:translateY(-40px) rotate(-10deg)}60%{transform:translateY(0) scaleY(.85)}}
.fva-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.fva-ghost{background:#fff;color:#157a55;border:2px solid #157a55!important;border-radius:16px;padding:13px;font-weight:900}
.fva-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:24px}
.fva-conf i{position:absolute;top:-10px;width:10px;height:14px;border-radius:2px;animation:fva-fall 1.8s ease-in forwards}
@keyframes fva-fall{to{transform:translateY(520px) rotate(540deg);opacity:0}}
.fva-foot{color:var(--mute);font-size:12px;text-align:center;padding:0 16px 18px}
@media(max-width:640px){.fva-top{grid-template-columns:auto 1fr}.fva-lv{grid-column:1/-1;text-align:left;display:flex;align-items:baseline;gap:8px}.fva-pads{grid-template-columns:repeat(5,minmax(0,1fr));row-gap:22px}.fva-pad:nth-child(even){transform:none}.fva-frog{width:56px;height:56px}}
@media(prefers-reduced-motion:reduce){.fva *{animation:none!important;transition:none!important}}
`;

export function mountAcademy(root: HTMLElement, cfg: Config = {}) {
  if (!document.getElementById('fva-css')) {
    const st = document.createElement('style');
    st.id = 'fva-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  root.classList.add('fva');
  let p: AcademyProgress = load();
  let board: Leader[] | null = null;
  const online = !!(cfg.api && cfg.loggedIn && cfg.nonce);

  function load(): AcademyProgress {
    try {
      return { ...EMPTY_ACADEMY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return EMPTY_ACADEMY;
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* trình duyệt chặn lưu */
    }
    if (online) {
      fetch(`${cfg.api}/me/academy`, { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce! }, body: JSON.stringify({ academy: p }) })
        .then(() => loadBoard())
        .catch(() => {});
    }
  }
  function loadBoard() {
    if (!cfg.api) return;
    fetch(`${cfg.api}/academy/leaderboard`)
      .then((r) => r.json())
      .then((rows) => {
        if (Array.isArray(rows)) {
          board = rows;
          render();
        }
      })
      .catch(() => {});
  }
  if (online) {
    fetch(`${cfg.api}/me/academy`, { credentials: 'same-origin', headers: { 'X-WP-Nonce': cfg.nonce! } })
      .then((r) => r.json())
      .then((d) => {
        if (d && d.academy) {
          p = mergeAcademy(p, d.academy);
          save();
          render();
        }
      })
      .catch(() => {});
  }
  loadBoard();

  function render() {
    const lv = currentLevel(p);
    const stars = totalStars(p);
    const pads = CHAPTERS.map((ch) => {
      const first = (ch.id - 1) * 10 + 1;
      const open = unlocked(p, first);
      const chStars = Array.from({ length: 10 }, (_, k) => p.levels[String(first + k)]?.stars ?? 0).reduce((a, b) => a + b, 0);
      const cells = Array.from({ length: 10 }, (_, k) => {
        const L = first + k;
        const res = p.levels[String(L)];
        const isCur = L === lv + 1;
        const cls = ['fva-pad', res?.stars ? 'done' : '', isCur ? 'cur' : '', isBoss(L) ? 'boss' : ''].join(' ');
        return `<button class="${cls}" data-lv="${L}" ${unlocked(p, L) ? '' : 'disabled'} aria-label="Cấp ${L}${isBoss(L) ? ' (trùm)' : ''}${res?.stars ? `, ${res.stars} sao` : ''}">${isBoss(L) ? '<span class="crown">👑</span>' : ''}${L}${res?.stars ? `<span class="st">${'★'.repeat(res.stars)}</span>` : ''}${isCur ? FROG('me') : ''}</button>`;
      }).join('');
      return `<section class="fva-ch ${open ? '' : 'locked'}"><div class="fva-chh"><b>${ch.id}. ${esc(ch.name)}</b><span>${esc(ch.title)}</span><small>${chStars}/30 ★</small></div><div class="fva-pads">${cells}</div></section>`;
    }).join('');
    const lb = board && board.length
      ? `<div class="fva-board"><h3>Bảng xếp hạng Học viện</h3>${board.slice(0, 10).map((r, k) => `<div class="fva-row"><span>${k + 1}</span><span>${esc(r.name)}</span><b>Lv ${Number(r.level) || 0}</b><span>${Number(r.stars) || 0}★</span></div>`).join('')}</div>`
      : '';
    root.innerHTML = `
      <header class="fva-top">${FROG('fva-frog')}<div><h2 class="fva-h">Học viện FrogVu</h2><div class="fva-sub">${esc(titleFor(lv))} · 100 cấp bài tập giao dịch vàng</div></div><div class="fva-lv"><b>Lv ${lv}</b><span>/ ${TOTAL_LEVELS}</span></div></header>
      <div class="fva-bar" role="progressbar" aria-valuenow="${lv}" aria-valuemin="0" aria-valuemax="100"><i style="width:${lv}%"></i></div>
      <div class="fva-stats"><span class="fva-chip"><em>${p.xp}</em> XP</span><span class="fva-chip"><em>${stars}</em>/300 ★</span><span class="fva-chip">Tiếp theo: <em>cấp ${Math.min(TOTAL_LEVELS, lv + 1)}</em></span>${cfg.api && !cfg.loggedIn && cfg.loginUrl ? `<a class="fva-login" href="${esc(cfg.loginUrl)}">Đăng nhập để lưu & xếp hạng</a>` : cfg.name ? `<span class="fva-chip">👋 ${esc(cfg.name)}</span>` : ''}</div>
      <div class="fva-map">${pads}</div>${lb}
      <div class="fva-foot">Bài tập giáo dục, không phải tín hiệu giao dịch. Tiến độ ${online ? 'đồng bộ với tài khoản frogvu.com và app FrogVu' : 'lưu trên trình duyệt này'}.</div>`;
    root.querySelectorAll<HTMLButtonElement>('.fva-pad').forEach((b) => b.addEventListener('click', () => play(Number(b.dataset.lv))));
  }

  function play(level: number, attempt = 0) {
    const spec = buildLevel(level, attempt + (p.levels[String(level)]?.best ? 1 : 0));
    const res: boolean[] = [];
    let i = 0;
    let timer = 0;
    const ov = document.createElement('div');
    ov.className = 'fva-ov';
    root.appendChild(ov);
    const close = () => {
      clearTimeout(timer);
      ov.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      const n = Number(e.key);
      const btn = ov.querySelectorAll<HTMLButtonElement>('.fva-opt')[n - 1];
      if (btn && !btn.disabled) btn.click();
      if (e.key === 'Enter') ov.querySelector<HTMLButtonElement>('.fva-next')?.click();
    };
    document.addEventListener('keydown', onKey);

    const show = () => {
      const q = spec.questions[i];
      const dots = spec.questions.map((_, k) => `<i class="${k < res.length ? (res[k] ? 'ok' : 'no') : k === i ? 'now' : ''}"></i>`).join('');
      ov.innerHTML = `<div class="fva-card" role="dialog" aria-label="Cấp ${level}">
        <div class="fva-qh">${spec.boss ? '👑 TRÙM · ' : ''}Cấp ${level} · ${esc(CHAPTERS[spec.chapter - 1].name)} · Câu ${i + 1}/${spec.questions.length}<button class="x" aria-label="Thoát">×</button></div>
        <div class="fva-dots">${dots}</div>
        <div class="fva-timer"><i style="animation-duration:${q.time}s"></i></div>
        <p class="fva-q">${esc(q.q)}</p>
        <div class="fva-opts">${q.options.map((o, k) => `<button class="fva-opt" data-k="${k}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join('')}</div>
        <div class="fva-after"></div></div>`;
      ov.querySelector('.x')!.addEventListener('click', close);
      ov.querySelectorAll<HTMLButtonElement>('.fva-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
      timer = window.setTimeout(() => answer(-1), q.time * 1000);
    };
    const answer = (k: number) => {
      clearTimeout(timer);
      const q = spec.questions[i];
      const ok = k === q.answer;
      res.push(ok);
      const timerBar = ov.querySelector<HTMLElement>('.fva-timer i');
      if (timerBar) timerBar.style.animationPlayState = 'paused';
      ov.querySelectorAll<HTMLButtonElement>('.fva-opt').forEach((b, j) => {
        b.disabled = true;
        if (j === q.answer) b.classList.add('ok');
        else if (j === k) b.classList.add('no');
      });
      const last = i === spec.questions.length - 1;
      ov.querySelector('.fva-after')!.innerHTML = `<div class="fva-ex">${FROG()}<div><b style="color:${ok ? '#157a55' : '#c2362b'}">${ok ? 'Chuẩn!' : k < 0 ? 'Hết giờ!' : 'Chưa đúng'}</b><br>${esc(q.explain)}</div></div><button class="fva-next">${last ? 'Xem kết quả' : 'Câu tiếp →'}</button>`;
      ov.querySelector('.fva-next')!.addEventListener('click', () => {
        if (last) finish();
        else {
          i++;
          show();
        }
      });
    };
    const finish = () => {
      const correct = res.filter(Boolean).length;
      const r = applyResult(p, level, correct, spec);
      p = r.next;
      save();
      const pass = r.stars > 0;
      const nextLv = level + 1;
      ov.innerHTML = `<div class="fva-card fva-end">${r.stars === 3 ? '<div class="fva-conf">' + Array.from({ length: 40 }, (_, k) => `<i style="left:${(k * 37) % 100}%;background:${['#f0bc4a', '#3fbf8a', '#ff7a6e', '#ddf1e6'][k % 4]};animation-delay:${(k % 10) * 0.06}s"></i>`).join('') + '</div>' : ''}
        ${FROG('frog')}<div class="big" style="color:${pass ? '#157a55' : '#c2362b'}">${pass ? (spec.boss ? 'Hạ gục trùm!' : 'Qua cấp!') : 'Chưa qua'}</div>
        <div class="stars">${'★'.repeat(r.stars)}<s>${'★'.repeat(3 - r.stars)}</s></div>
        <div>Đúng <b>${correct}/${spec.questions.length}</b> · cần ${spec.passAt} để qua${r.gained ? ` · <b style="color:#b07a00">+${r.gained} XP</b>` : ''}</div>
        ${level === TOTAL_LEVELS && pass ? '<p><b>Bạn đã đạt Lv 100: Ếch Huyền Thoại! 🏆</b></p>' : ''}
        <div class="fva-btns"><button class="fva-ghost" data-a="retry">Làm lại</button><button class="fva-next" style="margin:0" data-a="${pass && nextLv <= TOTAL_LEVELS ? 'next' : 'map'}">${pass && nextLv <= TOTAL_LEVELS ? `Cấp ${nextLv} →` : 'Về bản đồ'}</button></div></div>`;
      render();
      root.appendChild(ov);
      ov.querySelectorAll<HTMLButtonElement>('[data-a]').forEach((b) =>
        b.addEventListener('click', () => {
          close();
          if (b.dataset.a === 'retry') play(level, attempt + 1);
          if (b.dataset.a === 'next') play(nextLv);
        }),
      );
    };
    show();
  }

  render();
  return { progress: () => p };
}

// Tự gắn khi có phần tử #frogvu-academy (website / trang độc lập).
declare global {
  interface Window {
    FROGVU_ACADEMY?: Config;
  }
}
if (typeof document !== 'undefined') {
  const boot = () => {
    const el = document.getElementById('frogvu-academy');
    if (el && !el.dataset.mounted) {
      el.dataset.mounted = '1';
      mountAcademy(el, window.FROGVU_ACADEMY || {});
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}
