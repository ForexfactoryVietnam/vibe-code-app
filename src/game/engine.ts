// "Đấu Trường Đầm Lầy" — game chiến thuật học giao dịch vàng bằng xu ảo.
// Logic thuần (không React) để kiểm thử: thị trường giả lập có hạt giống (seed),
// mỗi lượt mở nến mới, chấm điểm cả lợi nhuận lẫn kỷ luật.

export type Candle = { o: number; h: number; l: number; c: number };
export type News = { index: number; title: string };
export type Market = { candles: Candle[]; news: News[]; atr: number; historyLen: number };

export type Side = 1 | -1; // 1 = Mua, -1 = Bán
export type Position = {
  side: Side;
  entry: number;
  sl: number;
  tp: number;
  oz: number; // khối lượng (ounce); 1 lot = 100 oz
  risk: number; // xu mất nếu chạm SL
  riskPct: number;
  rr: number;
  openedAt: number;
  halfTaken: boolean;
};

export type Log = { at: number; text: string; tone: 'good' | 'bad' | 'info' };
export type Result = 'win' | 'lose' | 'blown';

export type Match = {
  seed: number;
  market: Market;
  i: number; // chỉ số nến cuối đã mở
  startEquity: number;
  equity: number;
  position: Position | null;
  trades: { pnl: number; r: number }[];
  discipline: number;
  logs: Log[];
  cooldown: { leaf: number; jump: number };
  lastLoss: { at: number; riskPct: number } | null;
  over: boolean;
  result?: Result;
};

export const TURNS = 40;
export const HISTORY = 20;
export const START_EQUITY = 10_000;
export const TARGET_PCT = 2;
export const BLOWN_PCT = 20;
export const LEAF_COOLDOWN = 5;
export const JUMP_COOLDOWN = 4;
const SPREAD = 0.3;
const NEWS_SPREAD = 2.5;

const NEWS_TITLES = ['NFP (Bảng lương Mỹ)', 'CPI (Lạm phát Mỹ)', 'FOMC (Lãi suất Fed)', 'PCE (Lạm phát lõi)', 'GDP Mỹ', 'Phát biểu Chủ tịch Fed'];

// ---- Ngẫu nhiên có hạt giống ----------------------------------------------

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

/** Hạt giống của thử thách ngày: cả cộng đồng chơi cùng một biểu đồ. */
export function seedFromString(s: string): number {
  let h = 2166136261;
  for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619);
  return h >>> 0;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function generateMarket(seed: number): Market {
  const rand = rng(seed);
  const gauss = () => {
    const u = Math.max(rand(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  const atr = 3 + rand() * 2;
  const total = HISTORY + TURNS + 1;

  // 2–3 tin đỏ trong phần chơi, không rơi vào 3 lượt đầu, cách nhau ≥ 6 nến.
  const news: News[] = [];
  const want = 2 + Math.floor(rand() * 2);
  let guard = 0;
  while (news.length < want && guard++ < 100) {
    const idx = HISTORY + 4 + Math.floor(rand() * (TURNS - 6));
    if (news.every((n) => Math.abs(n.index - idx) >= 6)) news.push({ index: idx, title: NEWS_TITLES[Math.floor(rand() * NEWS_TITLES.length)] });
  }
  news.sort((a, b) => a.index - b.index);

  const candles: Candle[] = [];
  let price = 2600 + Math.floor(rand() * 120);
  let drift = 0;
  let regimeLeft = 0;
  for (let k = 0; k < total; k++) {
    if (regimeLeft-- <= 0) {
      drift = [0.35, -0.35, 0, 0.15, -0.15][Math.floor(rand() * 5)] * atr;
      regimeLeft = 8 + Math.floor(rand() * 8);
    }
    const isNews = news.some((n) => n.index === k);
    const vol = isNews ? atr * 3.5 : atr * 0.6;
    const o = price;
    const c = o + (isNews ? (rand() < 0.5 ? -1 : 1) * atr * (2 + rand() * 2) : drift) + gauss() * vol * (isNews ? 0.3 : 1);
    const wick = isNews ? atr * (1 + rand() * 1.5) : atr * 0.4;
    const h = Math.max(o, c) + Math.abs(gauss()) * wick;
    const l = Math.min(o, c) - Math.abs(gauss()) * wick;
    candles.push({ o: r2(o), h: r2(h), l: r2(l), c: r2(c) });
    // Sau tin, nến kế tiếp có thể mở cách quãng (gap).
    price = isNews ? c + (rand() - 0.5) * atr : c;
  }
  return { candles, news, atr: r2(atr), historyLen: HISTORY };
}

// ---- Trận đấu --------------------------------------------------------------

export function newMatch(seed: number): Match {
  const market = generateMarket(seed);
  return {
    seed,
    market,
    i: HISTORY - 1,
    startEquity: START_EQUITY,
    equity: START_EQUITY,
    position: null,
    trades: [],
    discipline: 0,
    logs: [{ at: HISTORY - 1, text: 'Vào trận! Mục tiêu: lãi ≥ 2% mà không sụt quá 20% vốn.', tone: 'info' }],
    cooldown: { leaf: 0, jump: 0 },
    lastLoss: null,
    over: false,
  };
}

export const turn = (m: Match) => m.i - (HISTORY - 1);
export const lastCandle = (m: Match) => m.market.candles[m.i];
export const newsAt = (m: Match, index: number) => m.market.news.find((n) => n.index === index);
/** Tin sẽ ra ở nến kế tiếp (cảnh báo trước 1 lượt). */
export const upcomingNews = (m: Match) => newsAt(m, m.i + 1);

export function unrealized(m: Match): number {
  const p = m.position;
  if (!p) return 0;
  return r2((lastCandle(m).c - p.entry) * p.side * p.oz);
}

export type Action =
  | { type: 'open'; side: Side; riskPct: number; slAtr: number; rr: number }
  | { type: 'wait' }
  | { type: 'close' }
  | { type: 'leaf' } // dời SL về hoà vốn
  | { type: 'jump' }; // chốt nửa lệnh

const clone = (m: Match): Match => ({
  ...m,
  position: m.position ? { ...m.position } : null,
  trades: [...m.trades],
  logs: [...m.logs],
  cooldown: { ...m.cooldown },
});

function log(m: Match, text: string, tone: Log['tone'] = 'info') {
  m.logs.push({ at: m.i, text, tone });
}

function settle(m: Match, exit: number, reason: string, portion = 1) {
  const p = m.position!;
  const oz = p.oz * portion;
  const pnl = r2((exit - p.entry) * p.side * oz);
  m.equity = r2(m.equity + pnl);
  const r = r2(pnl / (p.risk * portion || 1));
  if (portion < 1) {
    p.oz = r2(p.oz - oz);
    p.risk = r2(p.risk * (1 - portion));
    p.halfTaken = true;
    log(m, `${reason}: ${pnl >= 0 ? '+' : ''}${pnl} xu`, pnl >= 0 ? 'good' : 'bad');
    return;
  }
  m.trades.push({ pnl, r });
  m.position = null;
  if (pnl < 0) m.lastLoss = { at: m.i, riskPct: p.riskPct };
  log(m, `${reason}: ${pnl >= 0 ? '+' : ''}${pnl} xu (${r >= 0 ? '+' : ''}${r}R)`, pnl >= 0 ? 'good' : 'bad');
}

/** Áp dụng một hành động rồi mở nến kế tiếp (trừ 'leaf'/'jump' không tốn lượt). */
export function act(state: Match, a: Action): Match {
  if (state.over) return state;
  const m = clone(state);
  const c = lastCandle(m);

  if (a.type === 'leaf') {
    const p = m.position;
    if (!p || m.cooldown.leaf > 0) return state;
    const inProfit = (c.c - p.entry) * p.side;
    if (inProfit <= 0) return state;
    p.sl = p.entry;
    m.cooldown.leaf = LEAF_COOLDOWN;
    m.discipline += 3;
    log(m, 'Lá sen: dời SL về hoà vốn, lệnh này không còn rủi ro.', 'good');
    return m;
  }
  if (a.type === 'jump') {
    const p = m.position;
    if (!p || p.halfTaken || m.cooldown.jump > 0) return state;
    m.cooldown.jump = JUMP_COOLDOWN;
    const spread = upcomingNews(m) ? NEWS_SPREAD : SPREAD;
    settle(m, r2(c.c - (p.side * spread) / 2), 'Nhảy: chốt nửa lệnh', 0.5);
    return m;
  }

  if (a.type === 'close' && m.position) {
    settle(m, r2(c.c - (m.position.side * SPREAD) / 2), 'Đóng lệnh');
  }

  if (a.type === 'open' && !m.position) {
    const news = upcomingNews(m);
    const spread = news ? NEWS_SPREAD : SPREAD;
    const entry = r2(c.c + (a.side * spread) / 2);
    const slDist = r2(m.market.atr * a.slAtr);
    const risk = r2((m.equity * a.riskPct) / 100);
    const oz = r2(risk / slDist);
    m.position = {
      side: a.side,
      entry,
      sl: r2(entry - a.side * slDist),
      tp: r2(entry + a.side * slDist * a.rr),
      oz,
      risk,
      riskPct: a.riskPct,
      rr: a.rr,
      openedAt: m.i,
      halfTaken: false,
    };
    log(m, `${a.side === 1 ? 'Mua' : 'Bán'} ${(oz / 100).toFixed(2)} lot tại ${entry}, rủi ro ${a.riskPct}% (${risk} xu), R:R 1:${a.rr}`, 'info');
    // Chấm kỷ luật
    if (a.riskPct <= 1) m.discipline += 10;
    else if (a.riskPct <= 2) m.discipline += 3;
    else {
      m.discipline -= 15;
      log(m, 'Rủi ro trên 2% vốn: dễ cháy tài khoản khi gặp chuỗi thua.', 'bad');
    }
    if (a.rr >= 2) m.discipline += 5;
    else {
      m.discipline -= 3;
      log(m, 'R:R 1:1 cần thắng trên 50% số lệnh mới có lãi.', 'bad');
    }
    if (news) {
      m.discipline -= 15;
      log(m, `Vào lệnh ngay trước tin ${news.title}: spread giãn, giá có thể giật hai chiều.`, 'bad');
    }
    if (m.lastLoss && m.lastLoss.at >= m.i - 1 && a.riskPct > m.lastLoss.riskPct) {
      m.discipline -= 10;
      log(m, 'Gỡ lệnh: vừa thua đã tăng rủi ro. Nghỉ một nhịp sẽ tốt hơn.', 'bad');
    }
    if (m.trades.length >= 8) m.discipline -= 5;
  }

  return advance(m);
}

function advance(m: Match): Match {
  m.i += 1;
  m.cooldown.leaf = Math.max(0, m.cooldown.leaf - 1);
  m.cooldown.jump = Math.max(0, m.cooldown.jump - 1);
  const c = lastCandle(m);
  const news = newsAt(m, m.i);
  if (news) log(m, `⚡ Tin ${news.title} vừa ra! Giá giật mạnh.`, 'info');

  const p = m.position;
  if (p) {
    const hitSl = p.side === 1 ? c.l <= p.sl : c.h >= p.sl;
    const hitTp = p.side === 1 ? c.h >= p.tp : c.l <= p.tp;
    const gapPastSl = p.side === 1 ? c.o < p.sl : c.o > p.sl;
    const gapPastTp = p.side === 1 ? c.o > p.tp : c.o < p.tp;
    if (gapPastSl) settle(m, c.o, 'Giá mở cách quãng qua SL (trượt giá)');
    else if (gapPastTp) settle(m, c.o, 'Giá mở cách quãng qua TP');
    else if (hitSl) settle(m, p.sl, p.sl === p.entry ? 'Chạm SL hoà vốn' : 'Chạm SL'); // SL trước nếu cùng nến (thận trọng)
    else if (hitTp) settle(m, p.tp, 'Chạm TP 🎯');
  }

  const floating = m.equity + unrealized(m);
  if (floating <= m.startEquity * (1 - BLOWN_PCT / 100)) {
    if (m.position) settle(m, c.c, 'Cháy tài khoản, sàn tự đóng lệnh');
    return finish(m, 'blown');
  }
  if (turn(m) >= TURNS) {
    if (m.position) settle(m, c.c, 'Hết trận, đóng lệnh');
    return finish(m);
  }
  return m;
}

function finish(m: Match, forced?: Result): Match {
  m.over = true;
  m.result = forced ?? (returnPct(m) >= TARGET_PCT ? 'win' : 'lose');
  log(m, m.result === 'win' ? 'Chiến thắng! 🐸' : m.result === 'blown' ? 'Cháy tài khoản. Thử lại với rủi ro nhỏ hơn.' : 'Chưa đạt mục tiêu.', m.result === 'win' ? 'good' : 'bad');
  return m;
}

export const returnPct = (m: Match) => r2((m.equity / m.startEquity - 1) * 100);

// ---- Tổng kết, xếp hạng ----------------------------------------------------

export type Summary = { result: Result; returnPct: number; discipline: number; score: number; stars: number; rankDelta: number; xp: number; trades: number; winRate: number };

export function summarize(m: Match): Summary {
  const ret = returnPct(m);
  const result = m.result ?? 'lose';
  const score = Math.round(ret * 20 + m.discipline);
  const stars = result === 'win' ? (m.discipline >= 30 ? 3 : 2) : result === 'lose' && m.discipline >= 20 ? 1 : 0;
  const rankDelta = result === 'win' ? 25 + Math.min(25, Math.max(0, Math.round(score / 10))) : result === 'blown' ? -20 : -10;
  const wins = m.trades.filter((t) => t.pnl > 0).length;
  return {
    result,
    returnPct: ret,
    discipline: m.discipline,
    score,
    stars,
    rankDelta,
    xp: Math.min(80, 20 + Math.max(0, Math.floor(m.discipline / 2)) + stars * 5),
    trades: m.trades.length,
    winRate: m.trades.length ? Math.round((wins / m.trades.length) * 100) : 0,
  };
}

export const TIERS = [
  { name: 'Nòng nọc', min: 0 },
  { name: 'Nòng nọc có chân', min: 120 },
  { name: 'Ếch con', min: 300 },
  { name: 'Ếch nhảy xa', min: 520 },
  { name: 'Ếch trưởng thành', min: 800 },
  { name: 'Ếch chúa', min: 1120 },
];

export function tierOf(points: number): { index: number; name: string; min: number; next: number | null } {
  let idx = 0;
  TIERS.forEach((t, k) => {
    if (points >= t.min) idx = k;
  });
  return { index: idx, name: TIERS[idx].name, min: TIERS[idx].min, next: TIERS[idx + 1]?.min ?? null };
}
