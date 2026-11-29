// Kết nối app với frogvu.com: đăng nhập, diễn đàn bbPress, đồng bộ dữ liệu.
// API phía web: server/wordpress/frogvu-app-api.php (namespace frogvu/v1).
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { SITE } from './api';
import { parseAuthRedirect, toB64Url } from './sync';

const API = `${SITE}/wp-json/frogvu/v1`;
const TOKEN_KEY = 'frogvu.token';
const USER_KEY = 'frogvu.user';

export type User = {
  id: number;
  name: string;
  avatar: string;
  profile: string;
  can_post?: boolean;
  can_reply?: boolean;
  points?: number;
  ref_code?: string;
  ref_count?: number;
  referred?: boolean;
  can_claim?: boolean;
  rank_points?: number;
};

// ---- Lưu token: SecureStore (Keychain/Keystore) trên điện thoại --------------

const store = {
  get: (k: string) => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.getItem(k) ?? null) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.setItem(k, v)) : SecureStore.setItemAsync(k, v)),
  del: (k: string) => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.removeItem(k)) : SecureStore.deleteItemAsync(k)),
};

// ---- Trạng thái đăng nhập dùng chung giữa các màn hình ----------------------

type AuthState = { ready: boolean; user: User | null; token: string | null };
let auth: AuthState = { ready: false, user: null, token: null };
const listeners = new Set<() => void>();
function setAuth(next: AuthState) {
  auth = next;
  listeners.forEach((l) => l());
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => auth,
    () => auth,
  );
}

export async function initAuth(): Promise<void> {
  if (auth.ready) return;
  try {
    const [token, user] = await Promise.all([store.get(TOKEN_KEY), store.get(USER_KEY)]);
    setAuth({ ready: true, token, user: token && user ? JSON.parse(user) : null });
  } catch {
    setAuth({ ready: true, token: null, user: null });
  }
}

export function currentToken(): string | null {
  return auth.token;
}

// ---- HTTP ------------------------------------------------------------------

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth.token) headers['X-FrogVu-Token'] = auth.token;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API}${path}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 401 && auth.token) await clearLogin(); // token bị thu hồi
      throw new ApiError((data && data.message) || `Lỗi máy chủ (${res.status})`, res.status);
    }
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('Không kết nối được frogvu.com. Kiểm tra mạng.', 0);
  } finally {
    clearTimeout(timer);
  }
}

// ---- Đăng nhập (OAuth + PKCE qua trình duyệt, dùng được Google/X) -----------

const rand = () => Crypto.randomUUID().replace(/-/g, '');

export async function login(): Promise<User | null> {
  const verifier = rand() + rand(); // 64 ký tự [0-9a-f]
  const state = rand();
  const challenge = toB64Url(await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, { encoding: Crypto.CryptoEncoding.BASE64 }));
  // iOS: chỉ đăng nhập bằng tài khoản FrogVu (App Store 4.8), plugin ẩn nút Google/X.
  const platform = Platform.OS === 'ios' ? '&platform=ios' : '';
  const url = `${SITE}/?frogvu_app_login=1&challenge=${challenge}&state=${state}${platform}`;
  const res = await WebBrowser.openAuthSessionAsync(url, 'frogvu://auth');
  if (res.type !== 'success') return null;
  const r = parseAuthRedirect(res.url);
  if (r.error || !r.code || r.state !== state) return null;
  const out = await api<{ token: string; user: User }>('/auth/token', {
    method: 'POST',
    body: { code: r.code, verifier, device: `${Platform.OS} app` },
  });
  await Promise.all([store.set(TOKEN_KEY, out.token), store.set(USER_KEY, JSON.stringify(out.user))]);
  setAuth({ ready: true, token: out.token, user: out.user });
  refreshMe().catch(() => {});
  return out.user;
}

export async function refreshMe(): Promise<void> {
  if (!auth.token) return;
  const me = await api<User>('/me');
  await store.set(USER_KEY, JSON.stringify(me));
  setAuth({ ...auth, user: me });
}

async function clearLogin() {
  await Promise.all([store.del(TOKEN_KEY), store.del(USER_KEY)]);
  setAuth({ ready: true, token: null, user: null });
}

/** Xoá vĩnh viễn tài khoản frogvu.com (bài diễn đàn chuyển thành ẩn danh). */
export async function deleteAccount(): Promise<void> {
  await api('/me', { method: 'DELETE', body: { confirm: 'XOA' } });
  await clearLogin();
}

export async function logout(): Promise<void> {
  await api('/auth/token', { method: 'DELETE' }).catch(() => {});
  await clearLogin();
}

// ---- Diễn đàn --------------------------------------------------------------

export type Forum = { id: number; parent: number; title: string; description: string; topics: number; replies: number; is_category: boolean; closed: boolean; link: string };
export type Author = { id: number; name: string; avatar: string };
export type Topic = {
  id: number;
  forum_id: number;
  forum: string;
  title: string;
  author: Author;
  date: string;
  replies: number;
  last_active: string;
  sticky: boolean;
  closed: boolean;
  link: string;
  excerpt?: string;
  content?: string;
  pending?: boolean;
};
export type Reply = { id: number; author: Author; date: string; content: string; pending?: boolean };
export type Page<T> = { items: T[]; page: number; pages: number };

export const forum = {
  forums: () => api<Forum[]>('/forums'),
  topics: (forumId: number | null, page = 1) => api<Page<Topic>>(`/topics?page=${page}${forumId ? `&forum=${forumId}` : ''}`),
  topic: (id: number) => api<Topic>(`/topics/${id}`),
  replies: (id: number, page = 1) => api<Page<Reply>>(`/topics/${id}/replies?page=${page}`),
  newerReplies: (id: number, afterId: number) => api<Page<Reply>>(`/topics/${id}/replies?after=${afterId}`),
  newTopic: (forumId: number, title: string, content: string) => api<Topic>('/topics', { method: 'POST', body: { forum: forumId, title, content } }),
  reply: (topicId: number, content: string) => api<Reply>(`/topics/${topicId}/replies`, { method: 'POST', body: { content } }),
  report: (id: number, reason: string) => api<{ ok: boolean }>('/report', { method: 'POST', body: { id, reason } }),
};

// ---- Mời bạn bè & bảng xếp hạng --------------------------------------------

export const inviteLink = (code: string) => `${SITE}/?ref=${encodeURIComponent(code)}`;

export const referral = {
  claim: (code: string) => api<{ ok: boolean; points: number; bonus: number }>('/referral/claim', { method: 'POST', body: { code: code.trim().toUpperCase() } }),
};

export type LeaderRow = { id: number; name: string; avatar: string; rank_points: number };
export const leaderboard = () => api<LeaderRow[]>('/leaderboard');
