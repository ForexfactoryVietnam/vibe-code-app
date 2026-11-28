// Trading sessions shown in Vietnam time (UTC+7, no DST).
// Session hours are defined in each city's local time, so DST shifts
// London / New York / Sydney automatically.

export type Session = { id: string; name: string; tz: string; open: number; close: number };

export const SESSIONS: Session[] = [
  { id: 'sydney', name: 'Sydney', tz: 'Australia/Sydney', open: 7, close: 16 },
  { id: 'tokyo', name: 'Tokyo', tz: 'Asia/Tokyo', open: 9, close: 18 },
  { id: 'london', name: 'London', tz: 'Europe/London', open: 8, close: 17 },
  { id: 'newyork', name: 'New York', tz: 'America/New_York', open: 8, close: 17 },
];

export const VN_TZ = 'Asia/Ho_Chi_Minh';

/** Offset in minutes of `tz` from UTC at instant `d`. */
export function tzOffsetMinutes(tz: string, d: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}

export type SessionState = Session & {
  isOpen: boolean;
  /** Open/close as "HH:MM" in Vietnam time for today. */
  openVN: string;
  closeVN: string;
  /** Minutes until the next open (if closed) or close (if open). */
  minutesToChange: number;
};

function isWeekendClosed(now: Date): boolean {
  // FX market: closed from Saturday ~05:00 VN to Monday ~04:00 VN (approx. NY Fri 17:00 -> Sydney Mon open).
  const ny = new Date(now.getTime() + tzOffsetMinutes('America/New_York', now) * 60000);
  const day = ny.getUTCDay();
  const h = ny.getUTCHours();
  return day === 6 || (day === 5 && h >= 17) || (day === 0 && h < 17);
}

export function sessionStates(now: Date = new Date()): SessionState[] {
  const vnOff = tzOffsetMinutes(VN_TZ, now);
  const weekend = isWeekendClosed(now);
  return SESSIONS.map((s) => {
    const off = tzOffsetMinutes(s.tz, now);
    const localMin = mod(Math.floor(now.getTime() / 60000) + off, 1440);
    const openMin = s.open * 60;
    const closeMin = s.close * 60;
    const isOpen = !weekend && localMin >= openMin && localMin < closeMin;
    const minutesToChange = isOpen ? closeMin - localMin : mod(openMin - localMin, 1440);
    const toVN = (m: number) => hhmm(mod(m - off + vnOff, 1440));
    return { ...s, isOpen, openVN: toVN(openMin), closeVN: toVN(closeMin), minutesToChange };
  });
}

/** London–New York overlap is the most volatile window for gold. */
export function overlapVN(now: Date = new Date()): { start: string; end: string } {
  const st = sessionStates(now);
  const ldn = st.find((s) => s.id === 'london')!;
  const ny = st.find((s) => s.id === 'newyork')!;
  return { start: ny.openVN, end: ldn.closeVN };
}

export function vnClock(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: VN_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(now);
}

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}g${String(m).padStart(2, '0')}` : `${m} phút`;
}

function hhmm(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}
