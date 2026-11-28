// Tiến độ học: XP, chuỗi ngày học, bài đã xong (logic thuần, lưu trữ ở learnStore.ts).
import type { Lesson } from '../content/lessons';

export const XP_PER_CORRECT = 10;
export const XP_LESSON_BONUS = 20;

export type Progress = {
  xp: number;
  /** lesson id -> day key (YYYY-MM-DD, giờ VN) first completed */
  done: Record<string, string>;
  /** day keys with at least one finished lesson */
  days: string[];
};

export const EMPTY: Progress = { xp: 0, done: {}, days: [] };

/** YYYY-MM-DD in Vietnam time. */
export function dayKey(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function prevDay(key: string): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Consecutive study days ending today, or yesterday if today isn't done yet. */
export function streak(days: string[], today: string = dayKey()): number {
  const set = new Set(days);
  let cur = set.has(today) ? today : prevDay(today);
  let n = 0;
  while (set.has(cur)) {
    n++;
    cur = prevDay(cur);
  }
  return n;
}

/** Lesson of the day: first one not finished yet; null when all are done. */
export function nextLesson(lessons: Lesson[], p: Progress): Lesson | null {
  return lessons.find((l) => !p.done[l.id]) ?? null;
}

/** Apply a finished quiz. XP is only awarded the first time a lesson is completed. */
export function completeLesson(p: Progress, lessonId: string, correct: number, today: string = dayKey()): { next: Progress; gained: number } {
  const first = !p.done[lessonId];
  const gained = first ? correct * XP_PER_CORRECT + XP_LESSON_BONUS : 0;
  return {
    gained,
    next: {
      xp: p.xp + gained,
      done: first ? { ...p.done, [lessonId]: today } : p.done,
      days: p.days.includes(today) ? p.days : [...p.days, today],
    },
  };
}

/** Frog level: each level needs 100 XP more than the last (100, 200, 300…). */
export function level(xp: number): { level: number; into: number; need: number } {
  let lv = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    lv++;
    need += 100;
  }
  return { level: lv, into: rest, need };
}
