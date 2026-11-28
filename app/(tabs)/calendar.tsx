import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Card, Chip, Disclaimer, Muted, Row } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { CalEvent, Impact, LINKS, fetchCalendar } from '../../src/lib/api';
import { VN_TZ } from '../../src/lib/sessions';
import { LEAD_MIN, reminderIds, supported, toggleReminder } from '../../src/lib/notify';
import { mono, useTheme } from '../../src/theme';

const IMPACT_VN: Record<Impact, string> = { High: 'Cao', Medium: 'Vừa', Low: 'Thấp', Holiday: 'Nghỉ lễ' };

const dayFmt = new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, weekday: 'long', day: '2-digit', month: '2-digit' });
const timeFmt = new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export default function Calendar() {
  const t = useTheme();
  const [events, setEvents] = useState<CalEvent[] | null>(null);
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [usdOnly, setUsdOnly] = useState(true);
  const [highOnly, setHighOnly] = useState(false);
  const [reminders, setReminders] = useState<Set<string>>(new Set());

  const load = useCallback(() => {
    setLoading(true);
    setErr(false);
    fetchCalendar()
      .then(setEvents)
      .catch(() => setErr(true))
      .finally(() => setLoading(false));
    reminderIds().then(setReminders);
  }, []);
  useEffect(load, [load]);

  const groups = useMemo(() => {
    const rows = (events ?? []).filter((e) => (!usdOnly || e.country === 'USD') && (!highOnly || e.impact === 'High'));
    const out: { day: string; rows: CalEvent[] }[] = [];
    for (const e of rows) {
      const day = dayFmt.format(new Date(e.date));
      if (out.at(-1)?.day !== day) out.push({ day, rows: [] });
      out.at(-1)!.rows.push(e);
    }
    return out;
  }, [events, usdOnly, highOnly]);

  const impactColor = (i: Impact) => (i === 'High' ? t.bear : i === 'Medium' ? t.gold : t.line);
  const now = Date.now();

  return (
    <Screen refreshing={loading} onRefresh={load}>
      <Row>
        <Chip label="Chỉ USD (ảnh hưởng vàng)" active={usdOnly} onPress={() => setUsdOnly((v) => !v)} />
        <Chip label="Chỉ tác động cao" active={highOnly} onPress={() => setHighOnly((v) => !v)} />
      </Row>
      {supported && <Muted>Bấm chuông để được nhắc {LEAD_MIN} phút trước giờ ra tin. Giờ hiển thị theo giờ Việt Nam.</Muted>}
      {err && (
        <Card>
          <Muted>Không tải được lịch. Kéo xuống để thử lại, hoặc xem bản trên web.</Muted>
          <Chip label="Mở lịch trên frogvu.com" onPress={() => WebBrowser.openBrowserAsync(LINKS.calendarPage)} />
        </Card>
      )}
      {!events && !err && <Muted>Đang tải lịch tuần này…</Muted>}
      {events && groups.length === 0 && <Muted>Không có tin phù hợp bộ lọc.</Muted>}
      {groups.map((g) => (
        <Card key={g.day} style={{ gap: 0, paddingVertical: 8 }}>
          <Text style={{ color: t.jade, fontWeight: '800', textTransform: 'capitalize', paddingVertical: 6 }}>{g.day}</Text>
          {g.rows.map((e) => {
            const past = new Date(e.date).getTime() < now;
            const on = reminders.has(e.id);
            return (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.line, opacity: past ? 0.5 : 1 }}>
                <Text style={[{ color: t.ink, width: 46, fontWeight: '700' }, mono]}>{timeFmt.format(new Date(e.date))}</Text>
                <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: impactColor(e.impact) }} accessibilityLabel={`Tác động ${IMPACT_VN[e.impact]}`} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.ink, fontWeight: '600' }}>
                    <Text style={{ color: t.muted }}>{e.country} </Text>
                    {e.title}
                  </Text>
                  <Text style={[{ color: t.muted, fontSize: 12 }, mono]}>
                    Dự báo {e.forecast || '—'} · Trước {e.previous || '—'} · {IMPACT_VN[e.impact]}
                  </Text>
                </View>
                {supported && !past && (
                  <Pressable
                    hitSlop={10}
                    accessibilityLabel={on ? 'Bỏ nhắc' : 'Nhắc trước giờ ra tin'}
                    onPress={async () => {
                      const set = await toggleReminder(e);
                      setReminders((prev) => {
                        const n = new Set(prev);
                        set ? n.add(e.id) : n.delete(e.id);
                        return n;
                      });
                    }}
                  >
                    <Ionicons name={on ? 'notifications' : 'notifications-outline'} size={22} color={on ? t.jade : t.muted} />
                  </Pressable>
                )}
              </View>
            );
          })}
        </Card>
      ))}
      <Muted style={{ fontSize: 11 }}>Nguồn lịch: nfs.faireconomy.media (dữ liệu tuần hiện tại).</Muted>
      <Disclaimer />
    </Screen>
  );
}
