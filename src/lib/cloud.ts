// Đồng bộ tiến độ học + nhật ký với tài khoản frogvu.com (khi đã đăng nhập).
import { api, currentToken } from './frogvu';
import { loadProgress, saveProgress } from './learnStore';
import { loadDeleted, loadTrades, saveDeleted, saveTrades } from './journal';
import { GameProgress, JournalData, mergeGame, mergeJournal, mergeLearn } from './sync';
import { loadGame, saveGame } from '../game/store';
import { loadAcademy, pushAcademy } from '../academy/store';
import type { Progress } from './learn';

type Remote = { learn: Progress | null; journal: JournalData | null; game: GameProgress | null; updated: number };

let running: Promise<number | null> | null = null;
let lastSync = 0;
const listeners = new Set<() => void>();

export function lastSyncedAt(): number {
  return lastSync;
}
export function onSynced(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Kéo dữ liệu web, gộp với máy, ghi cả hai nơi. Trả về thời điểm đồng bộ hoặc null nếu chưa đăng nhập. */
export function syncNow(): Promise<number | null> {
  if (!currentToken()) return Promise.resolve(null);
  if (running) return running;
  running = (async () => {
    try {
      await loadAcademy();
      const [remote, learn, trades, deleted, game] = await Promise.all([api<Remote>('/me/sync'), loadProgress(), loadTrades(), loadDeleted(), loadGame()]);
      const mergedLearn = mergeLearn(learn, remote?.learn);
      const mergedJournal = mergeJournal({ trades, deleted }, remote?.journal);
      const mergedGame = mergeGame(game, remote?.game);
      await Promise.all([saveProgress(mergedLearn), saveTrades(mergedJournal.trades), saveDeleted(mergedJournal.deleted), saveGame(mergedGame)]);
      await api('/me/sync', { method: 'PUT', body: { learn: mergedLearn, journal: mergedJournal, game: mergedGame } });
      // Điểm hạng công khai cho bảng xếp hạng (máy chủ giới hạn tốc độ, lỗi thì bỏ qua).
      api('/game/score', { method: 'POST', body: { rank_points: mergedGame.rankPoints } }).catch(() => {});
      await pushAcademy();
      lastSync = Date.now();
      listeners.forEach((l) => l());
      return lastSync;
    } finally {
      running = null;
    }
  })();
  return running;
}

/** Gọi sau mỗi thay đổi; lỗi mạng bỏ qua, lần sau sẽ đồng bộ lại. */
export function syncSoon(): void {
  syncNow().catch(() => {});
}
