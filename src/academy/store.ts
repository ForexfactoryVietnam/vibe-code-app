// Tiến độ Học viện trên app: lưu máy + đồng bộ với frogvu.com (/me/academy, dùng chung với website).
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AcademyProgress, EMPTY_ACADEMY, mergeAcademy } from './engine';
import { api, currentToken } from '../lib/frogvu';

const KEY = 'frogvu.academy.v1';
let state: AcademyProgress = EMPTY_ACADEMY;
const listeners = new Set<() => void>();
const emit = (s: AcademyProgress) => {
  state = s;
  listeners.forEach((l) => l());
};

export function useAcademy(): AcademyProgress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export async function loadAcademy(): Promise<AcademyProgress> {
  try {
    emit({ ...EMPTY_ACADEMY, ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') });
  } catch {
    /* giữ trạng thái hiện tại */
  }
  return state;
}

export async function saveAcademy(p: AcademyProgress): Promise<void> {
  emit(p);
  await AsyncStorage.setItem(KEY, JSON.stringify(p));
  pushAcademy();
}

let pushing: Promise<void> | null = null;
/** Gộp với bản trên web rồi ghi lại (lỗi mạng bỏ qua, lần sau gửi lại). */
export function pushAcademy(): Promise<void> {
  if (!currentToken()) return Promise.resolve();
  if (pushing) return pushing;
  pushing = (async () => {
    try {
      const remote = await api<{ academy: AcademyProgress | null }>('/me/academy');
      const merged = mergeAcademy(state, remote.academy);
      emit(merged);
      await AsyncStorage.setItem(KEY, JSON.stringify(merged));
      await api('/me/academy', { method: 'PUT', body: { academy: merged } });
    } catch {
      /* thử lại lần sau */
    } finally {
      pushing = null;
    }
  })();
  return pushing;
}
