// Lưu tiến độ Đấu Trường trên máy + đồng bộ qua cloud.ts.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EMPTY_GAME, GameProgress } from '../lib/sync';
import type { Summary } from './engine';
import { dayKey } from '../lib/learn';
import { loadProgress, saveProgress } from '../lib/learnStore';

const KEY = 'frogvu.game.v1';
let state: GameProgress = EMPTY_GAME;
const listeners = new Set<() => void>();
const emit = (s: GameProgress) => {
  state = s;
  listeners.forEach((l) => l());
};

export async function loadGame(): Promise<GameProgress> {
  try {
    const g = { ...EMPTY_GAME, ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') };
    emit(g);
    return g;
  } catch {
    return state;
  }
}

export async function saveGame(g: GameProgress): Promise<void> {
  emit(g);
  await AsyncStorage.setItem(KEY, JSON.stringify(g));
}

export function useGame(): GameProgress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

/** Ghi kết quả trận; XP cộng vào tiến độ học (một hệ XP chung), tính là một ngày học. */
export async function recordMatch(s: Summary, daily: boolean): Promise<GameProgress> {
  const today = dayKey();
  const cur = await loadGame();
  const next: GameProgress = {
    ...cur,
    rankPoints: Math.max(0, cur.rankPoints + s.rankDelta),
    matches: cur.matches + 1,
    wins: cur.wins + (s.result === 'win' ? 1 : 0),
    blown: cur.blown + (s.result === 'blown' ? 1 : 0),
    best: Math.max(cur.best, s.score),
    daily: daily && (!cur.daily || cur.daily.date !== today || s.score > cur.daily.score) ? { date: today, score: s.score, stars: s.stars } : cur.daily,
    recent: [{ date: new Date().toISOString(), result: s.result, score: s.score, rankDelta: s.rankDelta }, ...cur.recent].slice(0, 10),
  };
  await saveGame(next);
  const p = await loadProgress();
  await saveProgress({ ...p, xp: p.xp + s.xp, days: p.days.includes(today) ? p.days : [...p.days, today] });
  return next;
}
