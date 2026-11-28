// Local reminders before high-impact news (CPI, NFP, FOMC…). No server needed.
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CalEvent } from './api';

const KEY = 'frogvu.reminders';
export const LEAD_MIN = 15;
export const supported = Platform.OS === 'ios' || Platform.OS === 'android';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

type Store = Record<string, string>; // event id -> notification id

async function load(): Promise<Store> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
  } catch {
    return {};
  }
}

export async function reminderIds(): Promise<Set<string>> {
  return new Set(Object.keys(await load()));
}

async function ensurePermission(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('news', { name: 'Tin kinh tế', importance: Notifications.AndroidImportance.HIGH });
  }
  return req.granted;
}

/** Toggle a reminder; returns true if a reminder is now set. */
export async function toggleReminder(ev: CalEvent): Promise<boolean> {
  if (!supported) return false;
  const store = await load();
  if (store[ev.id]) {
    await Notifications.cancelScheduledNotificationAsync(store[ev.id]).catch(() => {});
    delete store[ev.id];
    await AsyncStorage.setItem(KEY, JSON.stringify(store));
    return false;
  }
  const when = new Date(new Date(ev.date).getTime() - LEAD_MIN * 60000);
  if (when.getTime() <= Date.now() || !(await ensurePermission())) return false;
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${LEAD_MIN} phút nữa: ${ev.country} ${ev.title}`,
      body: `Dự báo ${ev.forecast || '—'} · Trước ${ev.previous || '—'}. Cân nhắc giảm khối lượng hoặc đứng ngoài.`,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'news' },
  });
  store[ev.id] = id;
  await AsyncStorage.setItem(KEY, JSON.stringify(store));
  return true;
}
