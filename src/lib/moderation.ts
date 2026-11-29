// Chặn người dùng + chấp nhận nội quy (yêu cầu App Store 1.2 / Google Play UGC).
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BLOCK_KEY = 'frogvu.blocked.v1';
const TERMS_KEY = 'frogvu.termsAccepted.v1';
export const TERMS_VERSION = '2026-11';

type State = { blocked: Record<string, string>; termsAccepted: boolean; ready: boolean };
let state: State = { blocked: {}, termsAccepted: false, ready: false };
const listeners = new Set<() => void>();
const emit = (s: State) => {
  state = s;
  listeners.forEach((l) => l());
};

export async function initModeration(): Promise<void> {
  try {
    const [b, t] = await Promise.all([AsyncStorage.getItem(BLOCK_KEY), AsyncStorage.getItem(TERMS_KEY)]);
    emit({ blocked: b ? JSON.parse(b) : {}, termsAccepted: t === TERMS_VERSION, ready: true });
  } catch {
    emit({ ...state, ready: true });
  }
}

export function useModeration(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

/** id người dùng (0 = khách) -> tên, để hiện trong danh sách đã chặn. */
export async function blockUser(id: number, name: string): Promise<void> {
  if (!id) return;
  const blocked = { ...state.blocked, [String(id)]: name };
  emit({ ...state, blocked });
  await AsyncStorage.setItem(BLOCK_KEY, JSON.stringify(blocked));
}

export async function unblockUser(id: string): Promise<void> {
  const blocked = { ...state.blocked };
  delete blocked[id];
  emit({ ...state, blocked });
  await AsyncStorage.setItem(BLOCK_KEY, JSON.stringify(blocked));
}

export function isBlocked(blocked: Record<string, string>, authorId: number): boolean {
  return authorId > 0 && String(authorId) in blocked;
}

export async function acceptTerms(): Promise<void> {
  emit({ ...state, termsAccepted: true });
  await AsyncStorage.setItem(TERMS_KEY, TERMS_VERSION);
}
