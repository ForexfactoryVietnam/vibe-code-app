// Bộ máy Học viện: sinh đề cho từng cấp 1–100 (có hạt giống), chấm điểm, tính sao/XP.
// Thuần TypeScript: dùng chung cho app (React Native) và website (widget DOM).
import { CHAPTERS, TOTAL_LEVELS } from './content.ts';
import type { MCQ } from './content.ts';

export type Question = MCQ & { kind: 'concept' | string; time: number };
export type LevelSpec = { level: number; chapter: number; boss: boolean; questions: Question[]; passAt: number };
export type LevelResult = { stars: number; best: number }; // best = số câu đúng cao nhất
export type AcademyProgress = { levels: Record<string, LevelResult>; xp: number; updated: number };

export const EMPTY_ACADEMY: AcademyProgress = { levels: {}, xp: 0, updated: 0 };

// ---- ngẫu nhiên có hạt giống ----------------------------------------------
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
export const vn = (n: number, d = 2) => n.toLocaleString('vi-VN', { maximumFractionDigits: d });

function shuffle<T>(r: R, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Đáp án số + 3 phương án nhiễu hợp lý, xáo thứ tự. */
function numeric(r: R, q: string, correct: number, wrong: number[], fmt: (n: number) => string, explain: string): MCQ {
  const seen = new Set([fmt(correct)]);
  const opts = [correct];
  for (const w of wrong) {
    const s = fmt(w);
    if (!seen.has(s) && Number.isFinite(w) && w > 0) {
      seen.add(s);
      opts.push(w);
    }
    if (opts.length === 4) break;
  }
  // Phương án nhiễu dự phòng: bội số tròn (nhầm ×10, ×2, ÷2…) giống lỗi tính hay gặp.
  for (const f of [2, 0.5, 5, 3, 0.2, 1.5, 4, 0.25, 6, 8]) {
    if (opts.length >= 4) break;
    const w = correct * f;
    if (!seen.has(fmt(w))) {
      seen.add(fmt(w));
      opts.push(w);
    }
  }
  const order = shuffle(r, opts);
  return { q, options: order.map(fmt), answer: order.indexOf(correct), explain };
}

const usd = (n: number) => `${vn(round(n, 2))} USD`;
const lot = (n: number) => `${n.toFixed(2)} lot`;
const pct = (n: number) => `${vn(round(n, 1), 1)}%`;

// ---- bài tập sinh tự động --------------------------------------------------
// d = độ khó 0..1 theo cấp: số lớn hơn, phương án nhiễu sát hơn.
export const DRILLS: Record<string, (r: R, d: number) => MCQ> = {
  profit(r, d) {
    const L = pick(r, d < 0.4 ? [0.01, 0.1, 1] : [0.02, 0.05, 0.15, 0.3, 0.5]);
    const move = int(r, 2, d < 0.4 ? 10 : 35);
    const side = r() < 0.5 ? 'Mua' : 'Bán';
    const ans = L * 100 * move;
    return numeric(r, `${side} ${L} lot vàng, giá chạy ${move} USD theo hướng có lợi. Lãi bao nhiêu?`, ans, [ans * 10, ans / 10, L * move, ans * 2], usd, `${L} lot × 100 oz × ${move} USD = ${usd(ans)}.`);
  },
  pipValue(r) {
    const L = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2]);
    const ans = L * 10;
    return numeric(r, `Với ${L} lot vàng, 1 pip (0,1 USD) đáng giá bao nhiêu?`, ans, [ans * 10, ans / 10, L * 100], usd, `${L} × 100 oz × 0,1 USD = ${usd(ans)} mỗi pip.`);
  },
  pipsBetween(r, d) {
    const a = 2600 + int(r, 0, 150) + int(r, 0, 9) / 10;
    const diff = round((int(r, 5, d < 0.5 ? 60 : 250)) / 10, 1);
    const b = round(a + (r() < 0.5 ? diff : -diff), 1);
    const ans = round(diff * 10, 0);
    return numeric(r, `Giá vàng đi từ ${a.toFixed(1)} đến ${b.toFixed(1)}. Đó là bao nhiêu pip?`, ans, [ans / 10, ans * 10, ans + 10, ans - 5], (n) => `${vn(n, 1)} pip`, `|${b.toFixed(1)} − ${a.toFixed(1)}| = ${diff} USD = ${ans} pip (1 pip = 0,1 USD).`);
  },
  spreadCost(r) {
    const L = pick(r, [0.05, 0.1, 0.2, 0.5, 1]);
    const spread = pick(r, [0.2, 0.3, 0.4, 0.5, 2, 3]);
    const ans = L * 100 * spread;
    return numeric(r, `Spread ${spread} USD (${round(spread * 10, 0)} pip), vào ${L} lot. Chi phí spread là bao nhiêu?`, ans, [ans * 10, ans / 10, spread * L], usd, `${L} × 100 × ${spread} = ${usd(ans)}. ${spread >= 2 ? 'Spread này giống lúc ra tin đỏ!' : ''}`);
  },
  riskAmount(r) {
    const bal = pick(r, [500, 1000, 2000, 3500, 5000, 10000, 25000]);
    const p = pick(r, [0.5, 1, 1.5, 2]);
    const ans = (bal * p) / 100;
    return numeric(r, `Vốn ${vn(bal)} USD, rủi ro ${vn(p, 1)}% mỗi lệnh. Số tiền tối đa chấp nhận mất?`, ans, [ans * 10, ans / 10, ans * 2, bal * p], usd, `${vn(bal)} × ${vn(p, 1)}% = ${usd(ans)}.`);
  },
  lotSize(r, d) {
    const bal = pick(r, d < 0.5 ? [1000, 2000, 5000] : [1500, 3000, 7500, 12000, 20000]);
    const p = pick(r, [0.5, 1, 2]);
    const sl = pick(r, d < 0.5 ? [20, 25, 50, 100] : [30, 40, 60, 80, 120, 150]);
    const risk = (bal * p) / 100;
    const ans = Math.max(0.01, Math.floor((risk / (sl * 10)) * 100 + 1e-9) / 100);
    return numeric(r, `Vốn ${vn(bal)} USD, rủi ro ${p}%, SL ${sl} pip. Khối lượng tối đa (làm tròn xuống)?`, ans, [ans * 10, ans / 10, ans * 2, round(ans + 0.01, 2)], lot, `Rủi ro ${usd(risk)} ÷ (${sl} pip × 10 USD/pip/lot) = ${lot(ans)}.`);
  },
  lossStreak(r) {
    const p = pick(r, [1, 2, 5, 10]);
    const n = pick(r, [5, 8, 10]);
    const ans = 100 * Math.pow(1 - p / 100, n);
    return numeric(r, `Mỗi lệnh rủi ro ${p}% vốn hiện có. Thua ${n} lệnh liên tiếp còn lại bao nhiêu % vốn?`, ans, [100 - p * n * 1.3, 100 - p * n * 0.6, 100 - p, 50], pct, `(1 − ${p}%)^${n} ≈ ${pct(ans)}. Rủi ro nhỏ giúp sống sót qua chuỗi thua.`);
  },
  recovery(r) {
    const loss = pick(r, [10, 20, 25, 30, 40, 50, 60, 75]);
    const ans = (loss / (100 - loss)) * 100;
    return numeric(r, `Tài khoản sụt ${loss}%. Cần lãi bao nhiêu % trên số còn lại để về vốn cũ?`, ans, [loss, loss * 1.5, loss / 2, ans * 1.5], pct, `${loss} ÷ ${100 - loss} = ${pct(ans)}. Sụt càng sâu, gỡ càng khó.`);
  },
  rr(r, d) {
    const entry = 2600 + int(r, 0, 150);
    const risk = pick(r, d < 0.5 ? [2, 4, 5] : [3, 3.5, 6, 7.5]);
    const k = pick(r, [1, 1.5, 2, 3]);
    const long = r() < 0.5;
    const sl = long ? entry - risk : entry + risk;
    const tp = long ? entry + risk * k : entry - risk * k;
    return numeric(r, `${long ? 'Mua' : 'Bán'} tại ${entry}, SL ${round(sl, 1)}, TP ${round(tp, 1)}. Tỷ lệ R:R là?`, k, [1 / k, k + 1, k * 2], (n) => `1 : ${vn(round(n, 2))}`, `Rủi ro ${risk} USD, mục tiêu ${round(risk * k, 1)} USD → 1 : ${k}.`);
  },
  breakeven(r) {
    const k = pick(r, [1, 1.5, 2, 3, 4]);
    const ans = 100 / (1 + k);
    return numeric(r, `Với R:R 1:${k}, cần thắng tối thiểu bao nhiêu % số lệnh để hoà vốn (chưa tính phí)?`, ans, [50, 100 - ans, ans / 2, 100 / k], pct, `1 ÷ (1 + ${k}) = ${pct(ans)}.`);
  },
  atrStop(r) {
    const atr = pick(r, [2.5, 3, 4, 5.5, 6, 8]);
    const m = pick(r, [1, 1.5, 2]);
    const ans = round(atr * m * 10, 0);
    return numeric(r, `ATR(14) khung H1 là ${vn(atr, 1)} USD. Đặt SL = ${m} × ATR thì SL cách bao nhiêu pip?`, ans, [atr * m, ans * 2, ans / 2, atr * 10], (n) => `${vn(n, 1)} pip`, `${vn(atr, 1)} × ${m} = ${vn(atr * m, 2)} USD = ${ans} pip.`);
  },
  session(r) {
    const summer = r() < 0.5;
    const city = pick(r, [
      { name: 'London', open: 8, off: summer ? 1 : 0 },
      { name: 'New York', open: 8, off: summer ? -4 : -5 },
      { name: 'Tokyo', open: 9, off: 9 },
    ]);
    const vnHour = (((city.open - city.off + 7) % 24) + 24) % 24;
    const label = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;
    const opts = shuffle(r, [vnHour, vnHour + 1, vnHour - 1, vnHour + 2].map((h) => ((h % 24) + 24) % 24));
    return {
      q: `Phiên ${city.name} mở cửa lúc ${city.open}:00 giờ địa phương${city.name === 'Tokyo' ? '' : summer ? ' (đang giờ mùa hè)' : ' (mùa đông)'}. Đó là mấy giờ Việt Nam?`,
      options: opts.map(label),
      answer: opts.indexOf(vnHour),
      explain: `${city.name} UTC${city.off >= 0 ? '+' : ''}${city.off}, Việt Nam UTC+7 → ${label(vnHour)}.`,
    };
  },
  newsTime(r) {
    const summer = r() < 0.5;
    const ev = pick(r, [
      { name: 'NFP', et: 8.5 },
      { name: 'CPI', et: 8.5 },
      { name: 'FOMC', et: 14 },
    ]);
    const vnH = ev.et + (summer ? 11 : 12);
    const fmt = (h: number) => {
      const x = ((h % 24) + 24) % 24;
      return `${String(Math.floor(x)).padStart(2, '0')}:${x % 1 ? '30' : '00'}`;
    };
    const opts = shuffle(r, [vnH, vnH + 1, vnH - 1, vnH + 12]);
    return {
      q: `Tin ${ev.name} ra lúc ${fmt(ev.et)} giờ New York, khi Mỹ đang ${summer ? 'dùng giờ mùa hè (UTC−4)' : 'dùng giờ mùa đông (UTC−5)'}. Giờ Việt Nam là?`,
      options: opts.map(fmt),
      answer: opts.indexOf(vnH),
      explain: `Chênh lệch ${summer ? 11 : 12} giờ → ${fmt(vnH)}${vnH >= 24 ? ' (sáng hôm sau)' : ''} giờ VN.`,
    };
  },
  margin(r) {
    const L = pick(r, [0.1, 0.5, 1]);
    const price = 2600 + int(r, 0, 100);
    const lev = pick(r, [100, 200, 500]);
    const ans = (L * 100 * price) / lev;
    return numeric(r, `Mở ${L} lot vàng giá ${price}, đòn bẩy 1:${lev}. Ký quỹ cần khoảng bao nhiêu?`, ans, [ans * 10, ans / 10, L * 100 * price, ans * 2], usd, `${L} × 100 × ${price} ÷ ${lev} ≈ ${usd(ans)}. Ký quỹ nhỏ không có nghĩa rủi ro nhỏ!`);
  },
  expectancy(r) {
    const wr = pick(r, [30, 35, 40, 45, 50, 55, 60]);
    const k = pick(r, [1, 1.5, 2, 3]);
    const ans = (wr / 100) * k - (1 - wr / 100);
    const fmtR = (n: number) => `${n >= 0 ? '+' : ''}${vn(round(n, 2))}R`;
    const opts = shuffle(r, [ans, ans + 0.5, ans - 0.4, (wr / 100) * k]);
    const uniq = [...new Set(opts.map((x) => round(x, 2)))];
    while (uniq.length < 4) uniq.push(round(ans + uniq.length * 0.25, 2));
    const o = shuffle(r, uniq);
    return { q: `Tỷ lệ thắng ${wr}%, mỗi lệnh thắng +${k}R, thua −1R. Kỳ vọng mỗi lệnh?`, options: o.map(fmtR), answer: o.indexOf(round(ans, 2)), explain: `${wr}% × ${k} − ${100 - wr}% × 1 = ${fmtR(ans)} mỗi lệnh. ${ans > 0 ? 'Dương: có lợi thế.' : 'Âm: cần sửa chiến lược.'}` };
  },
  candle(r) {
    const o = 2600 + int(r, 0, 100) + int(r, 0, 9) / 10;
    const body = round(int(r, 5, 60) / 10, 1);
    const up = r() < 0.5;
    const c = round(up ? o + body : o - body, 1);
    const wickUp = round(int(r, 1, 50) / 10, 1);
    const wickDn = round(int(r, 1, 50) / 10, 1);
    const h = round(Math.max(o, c) + wickUp, 1);
    const l = round(Math.min(o, c) - wickDn, 1);
    const ask = pick(r, ['color', 'body', 'upper']);
    if (ask === 'color') {
      const opts = shuffle(r, ['Nến tăng', 'Nến giảm', 'Nến Doji']);
      return { q: `Nến có Mở ${o.toFixed(1)}, Cao ${h}, Thấp ${l}, Đóng ${c}. Đây là nến gì?`, options: opts, answer: opts.indexOf(up ? 'Nến tăng' : 'Nến giảm'), explain: `Đóng ${up ? 'cao' : 'thấp'} hơn Mở → nến ${up ? 'tăng' : 'giảm'}.` };
    }
    if (ask === 'body') {
      return numeric(r, `Nến Mở ${o.toFixed(1)}, Đóng ${c}, Cao ${h}, Thấp ${l}. Thân nến dài bao nhiêu pip?`, body * 10, [round((h - l) * 10, 0), body, wickUp * 10], (n) => `${vn(n, 1)} pip`, `|Đóng − Mở| = ${body} USD = ${round(body * 10, 0)} pip.`);
    }
    return numeric(r, `Nến Mở ${o.toFixed(1)}, Đóng ${c}, Cao ${h}, Thấp ${l}. Bóng trên dài bao nhiêu pip?`, round(wickUp * 10, 0), [round(wickDn * 10, 0) || 7, round((h - l) * 10, 0), round(body * 10, 0)], (n) => `${vn(n, 1)} pip`, `Cao − max(Mở, Đóng) = ${wickUp} USD = ${round(wickUp * 10, 0)} pip.`);
  },
  trend(r) {
    const kind = pick(r, ['up', 'down', 'side']);
    let p = 2600 + int(r, 0, 80);
    const pts: number[] = [];
    for (let k = 0; k < 6; k++) {
      const step = kind === 'up' ? (k % 2 ? -1 : 1.6) : kind === 'down' ? (k % 2 ? 1 : -1.6) : k % 2 ? -1.5 : 1.5;
      p = round(p + step * int(r, 4, 8), 0);
      pts.push(p);
    }
    const opts = shuffle(r, ['Xu hướng tăng', 'Xu hướng giảm', 'Đi ngang']);
    const ans = kind === 'up' ? 'Xu hướng tăng' : kind === 'down' ? 'Xu hướng giảm' : 'Đi ngang';
    return { q: `Các đỉnh/đáy liên tiếp của giá: ${pts.join(' → ')}. Cấu trúc thị trường là?`, options: opts, answer: opts.indexOf(ans), explain: kind === 'up' ? 'Đỉnh và đáy sau cao dần.' : kind === 'down' ? 'Đỉnh và đáy sau thấp dần.' : 'Đỉnh, đáy dao động trong một vùng.' };
  },
  rsi(r) {
    const v = pick(r, [12, 22, 28, 45, 50, 55, 72, 78, 88]);
    const ans = v >= 70 ? 'Vùng quá mua' : v <= 30 ? 'Vùng quá bán' : 'Vùng trung tính';
    const opts = shuffle(r, ['Vùng quá mua', 'Vùng quá bán', 'Vùng trung tính']);
    return { q: `RSI(14) đang ở ${v}. Theo cách đọc thông thường, giá đang ở?`, options: opts, answer: opts.indexOf(ans), explain: 'Trên 70 quá mua, dưới 30 quá bán. Trong xu hướng mạnh RSI có thể ở vùng cực trị rất lâu.' };
  },
  ema(r) {
    const ema = 2600 + int(r, 0, 100);
    const above = r() < 0.5;
    const price = above ? ema + int(r, 3, 30) : ema - int(r, 3, 30);
    const ans = above ? 'Ưu tiên tìm điểm Mua' : 'Ưu tiên tìm điểm Bán';
    const opts = shuffle(r, ['Ưu tiên tìm điểm Mua', 'Ưu tiên tìm điểm Bán', 'Vào cả hai chiều cùng lúc']);
    return { q: `Giá vàng ${price}, EMA200 khung H4 ở ${ema}. Theo bộ lọc xu hướng EMA200?`, options: opts, answer: opts.indexOf(ans), explain: `Giá ${above ? 'trên' : 'dưới'} EMA200 → ưu tiên lệnh ${above ? 'Mua' : 'Bán'} theo xu hướng, vẫn cần SL.` };
  },
};

// ---- dựng đề theo cấp ------------------------------------------------------
export const chapterOf = (level: number) => CHAPTERS[Math.min(CHAPTERS.length, Math.ceil(level / 10)) - 1];
export const isBoss = (level: number) => level % 10 === 0;

export function buildLevel(level: number, attempt = 0): LevelSpec {
  const r = rng(level * 7919 + attempt * 104729 + 17);
  const ch = chapterOf(level);
  const boss = isBoss(level);
  const d = (level - 1) / (TOTAL_LEVELS - 1);
  const n = boss ? 8 : 5;
  const time = Math.round(45 - d * 20); // 45s → 25s mỗi câu
  const qs: Question[] = [];
  // Chương hiện tại là chính; từ chương 2 trở đi trộn ôn tập chương trước; trùm trộn mọi chương đã qua.
  const pool = boss ? CHAPTERS.slice(0, ch.id) : [ch, ...(ch.id > 1 ? [CHAPTERS[ch.id - 2]] : [])];
  const usedConcept = new Set<string>();
  for (let k = 0; k < n; k++) {
    const src = k < (boss ? n : 4) ? (boss ? pick(r, pool) : ch) : pick(r, pool);
    const wantDrill = k % 2 === 1 || r() < 0.25 + d * 0.3;
    if (wantDrill && src.drills.length) {
      const name = pick(r, src.drills);
      qs.push({ ...DRILLS[name](r, d), kind: name, time });
    } else {
      const avail = src.questions.filter((q) => !usedConcept.has(q.q));
      const base = pick(r, avail.length ? avail : src.questions);
      usedConcept.add(base.q);
      const order = shuffle(r, base.options.map((_, i) => i));
      qs.push({ q: base.q, options: order.map((i) => base.options[i]), answer: order.indexOf(base.answer), explain: base.explain, kind: 'concept', time });
    }
  }
  return { level, chapter: ch.id, boss, questions: qs, passAt: boss ? 7 : 4 };
}

export function starsFor(correct: number, spec: LevelSpec): number {
  const n = spec.questions.length;
  if (correct < spec.passAt) return 0;
  return correct === n ? 3 : correct >= n - 1 ? 2 : 1;
}

export function xpFor(level: number, stars: number): number {
  return stars ? 20 + level * 2 + stars * 5 : 0;
}

/** Cấp cao nhất đã vượt qua (liên tục từ 1). */
export function currentLevel(p: AcademyProgress): number {
  let lv = 0;
  while (lv < TOTAL_LEVELS && (p.levels[String(lv + 1)]?.stars ?? 0) > 0) lv++;
  return lv;
}

export const unlocked = (p: AcademyProgress, level: number) => level <= currentLevel(p) + 1;

export function totalStars(p: AcademyProgress): number {
  return Object.values(p.levels).reduce((s, x) => s + (x.stars || 0), 0);
}

/** Ghi kết quả; XP chỉ cộng phần chênh khi cải thiện số sao. */
export function applyResult(p: AcademyProgress, level: number, correct: number, spec: LevelSpec): { next: AcademyProgress; gained: number; stars: number } {
  const stars = starsFor(correct, spec);
  const prev = p.levels[String(level)] ?? { stars: 0, best: 0 };
  const gained = Math.max(0, xpFor(level, stars) - xpFor(level, prev.stars));
  return {
    stars,
    gained,
    next: {
      xp: p.xp + gained,
      updated: Date.now(),
      levels: { ...p.levels, [String(level)]: { stars: Math.max(prev.stars, stars), best: Math.max(prev.best, correct) } },
    },
  };
}

/** Gộp tiến độ hai nơi (app/web): mỗi cấp lấy kết quả tốt hơn, XP lấy lớn hơn. */
export function mergeAcademy(a?: AcademyProgress | null, b?: AcademyProgress | null): AcademyProgress {
  const x = a ?? EMPTY_ACADEMY;
  const y = b ?? EMPTY_ACADEMY;
  const levels: Record<string, LevelResult> = { ...y.levels };
  for (const [k, v] of Object.entries(x.levels)) {
    const o = levels[k];
    levels[k] = o ? { stars: Math.max(o.stars, v.stars), best: Math.max(o.best, v.best) } : v;
  }
  return { levels, xp: Math.max(x.xp, y.xp), updated: Math.max(x.updated, y.updated) };
}

export const TITLES = CHAPTERS.map((c) => c.title);
export const titleFor = (lv: number) => (lv >= TOTAL_LEVELS ? 'Ếch Huyền Thoại' : TITLES[Math.min(TITLES.length - 1, Math.floor(lv / 10))]);
