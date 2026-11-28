import AsyncStorage from '@react-native-async-storage/async-storage';
import { EMPTY, Progress } from './learn';

const KEY = 'frogvu.learn.v1';

export async function loadProgress(): Promise<Progress> {
  try {
    return { ...EMPTY, ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') };
  } catch {
    return EMPTY;
  }
}

export async function saveProgress(p: Progress): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(p));
}
