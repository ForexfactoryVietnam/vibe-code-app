// Trading journal stored only on the device (never uploaded).
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Trade = {
  id: string;
  date: string; // ISO
  symbol: string;
  side: 'Mua' | 'Bán';
  lots: number;
  resultUsd: number;
  followedPlan: boolean;
  note: string;
};

const KEY = 'frogvu.journal.v1';
const DELETED_KEY = 'frogvu.journal.deleted.v1';

export async function loadTrades(): Promise<Trade[]> {
  try {
    const rows = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as Trade[];
    return rows.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export async function saveTrades(rows: Trade[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(rows));
}

/** Ghi nhớ id đã xoá để lần đồng bộ sau không kéo lại từ web. */
export async function markDeleted(id: string): Promise<void> {
  const ids = await loadDeleted();
  await AsyncStorage.setItem(DELETED_KEY, JSON.stringify([...ids, id].slice(-500)));
}

export async function loadDeleted(): Promise<string[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(DELETED_KEY)) ?? '[]');
  } catch {
    return [];
  }
}

export async function saveDeleted(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(DELETED_KEY, JSON.stringify(ids));
}

export type Stats = { count: number; winRate: number; net: number; planRate: number; avgWin: number; avgLoss: number };

export function stats(rows: Trade[]): Stats {
  const n = rows.length;
  const wins = rows.filter((r) => r.resultUsd > 0);
  const losses = rows.filter((r) => r.resultUsd < 0);
  const sum = (a: Trade[]) => a.reduce((s, r) => s + r.resultUsd, 0);
  return {
    count: n,
    winRate: n ? (wins.length / n) * 100 : 0,
    net: sum(rows),
    planRate: n ? (rows.filter((r) => r.followedPlan).length / n) * 100 : 0,
    avgWin: wins.length ? sum(wins) / wins.length : 0,
    avgLoss: losses.length ? sum(losses) / losses.length : 0,
  };
}

export type SymbolStats = { symbol: string; count: number; winRate: number; net: number };

/** Per-symbol breakdown, most traded first. */
export function bySymbol(rows: Trade[]): SymbolStats[] {
  const m = new Map<string, Trade[]>();
  for (const r of rows) m.set(r.symbol, [...(m.get(r.symbol) ?? []), r]);
  return [...m].map(([symbol, rs]) => {
    const s = stats(rs);
    return { symbol, count: s.count, winRate: s.winRate, net: s.net };
  }).sort((a, b) => b.count - a.count);
}
