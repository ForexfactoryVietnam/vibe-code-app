// Gộp dữ liệu máy <-> web. Logic thuần để kiểm thử được.
import type { Progress } from './learn';
import type { Trade } from './journal';

export type JournalData = { trades: Trade[]; deleted: string[] };

/** Bài đã học: hợp hai bên, giữ ngày học sớm nhất; XP lấy bên lớn hơn. */
export function mergeLearn(a: Progress | null | undefined, b: Progress | null | undefined): Progress {
  const x = a ?? { xp: 0, done: {}, days: [] };
  const y = b ?? { xp: 0, done: {}, days: [] };
  const done: Record<string, string> = { ...y.done };
  for (const [id, day] of Object.entries(x.done)) done[id] = done[id] && done[id] < day ? done[id] : day;
  return {
    xp: Math.max(x.xp || 0, y.xp || 0),
    done,
    days: [...new Set([...x.days, ...y.days])].sort(),
  };
}

/** Lệnh: hợp theo id; lệnh đã xoá ở bất kỳ bên nào thì bỏ. */
export function mergeJournal(a: JournalData | null | undefined, b: JournalData | null | undefined): JournalData {
  const deleted = [...new Set([...(a?.deleted ?? []), ...(b?.deleted ?? [])])];
  const gone = new Set(deleted);
  const byId = new Map<string, Trade>();
  for (const t of [...(b?.trades ?? []), ...(a?.trades ?? [])]) if (!gone.has(t.id)) byId.set(t.id, t);
  return { trades: [...byId.values()].sort((p, q) => q.date.localeCompare(p.date)), deleted: deleted.slice(-500) };
}

export function toB64Url(b64: string): string {
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Đọc frogvu://auth?code=…&state=… */
export function parseAuthRedirect(url: string): { code?: string; state?: string; error?: string } {
  const q = url.split('?')[1] ?? '';
  const out: Record<string, string> = {};
  for (const part of q.split('&')) {
    const [k, v = ''] = part.split('=');
    if (k) out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '));
  }
  return { code: out.code, state: out.state, error: out.error };
}

/** "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước", rồi ngày tháng. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} ngày trước`;
  return new Date(t).toLocaleDateString('vi-VN');
}

// ---- Tiến độ Đấu Trường --------------------------------------------------

export type GameProgress = {
  rankPoints: number;
  matches: number;
  wins: number;
  blown: number;
  best: number; // điểm trận cao nhất
  daily: { date: string; score: number; stars: number } | null;
  recent: { date: string; result: 'win' | 'lose' | 'blown'; score: number; rankDelta: number }[];
};

export const EMPTY_GAME: GameProgress = { rankPoints: 0, matches: 0, wins: 0, blown: 0, best: 0, daily: null, recent: [] };

/** Bên nào đã chơi nhiều trận hơn là bản mới hơn; điểm cao nhất và thử thách ngày lấy tốt nhất. */
export function mergeGame(a: GameProgress | null | undefined, b: GameProgress | null | undefined): GameProgress {
  const x = { ...EMPTY_GAME, ...(a ?? {}) };
  const y = { ...EMPTY_GAME, ...(b ?? {}) };
  const base = x.matches >= y.matches ? x : y;
  let daily = base.daily;
  for (const d of [x.daily, y.daily]) {
    if (!d) continue;
    if (!daily || d.date > daily.date || (d.date === daily.date && d.score > daily.score)) daily = d;
  }
  return { ...base, best: Math.max(x.best, y.best), daily };
}
