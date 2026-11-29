import { useEffect, useMemo, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chart } from '../src/game/Chart';
import { Pond, PondEvent } from '../src/three/Pond';
import { Frog } from '../src/components/Frog';
import {
  Action,
  JUMP_COOLDOWN,
  LEAF_COOLDOWN,
  Match,
  Side,
  TARGET_PCT,
  TURNS,
  act,
  newMatch,
  returnPct,
  seedFromString,
  summarize,
  tierOf,
  turn,
  unrealized,
  upcomingNews,
} from '../src/game/engine';
import { recordMatch, useGame } from '../src/game/store';
import { dayKey } from '../src/lib/learn';
import { syncSoon } from '../src/lib/cloud';
import { mono, radius, useTheme } from '../src/theme';

const buzz = (kind: 'tap' | 'good' | 'bad') => {
  if (Platform.OS === 'web') return;
  if (kind === 'tap') Haptics.selectionAsync().catch(() => {});
  else Haptics.notificationAsync(kind === 'good' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
};

const RISKS = [0.5, 1, 2, 5];
const STOPS = [1, 1.5, 2];
const RRS = [1, 2, 3];

export default function MatchScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const daily = mode === 'daily';
  const seed = useMemo(() => (daily ? seedFromString(`frogvu-${dayKey()}`) : Math.floor(Math.random() * 2 ** 31)), [daily]);
  const [m, setM] = useState<Match>(() => newMatch(seed));
  const [risk, setRisk] = useState(1);
  const [sl, setSl] = useState(1.5);
  const [rr, setRr] = useState(2);
  const [saved, setSaved] = useState<{ before: number; after: number } | null>(null);
  const game = useGame();
  const [flash] = useState(() => new Animated.Value(0));
  const [scene, setScene] = useState<PondEvent>({ type: 'idle', id: 0 });
  const fire = (type: PondEvent['type']) => setScene((e) => ({ type, id: e.id + 1 }));

  const doAct = (a: Action) => {
    const before = m.logs.length;
    const next = act(m, a);
    if (next === m) return;
    const fresh = next.logs.slice(before);
    if (fresh.some((l) => l.tone === 'bad')) buzz('bad');
    else if (fresh.some((l) => l.tone === 'good')) buzz('good');
    else buzz('tap');
    // Hiệu ứng 3D: thua > thắng > tin > vào lệnh
    const txt = fresh.map((l) => l.text).join(' | ');
    if (next.over && next.result === 'win') fire('celebrate');
    else if (/Chạm SL(?! hoà)|trượt giá|Cháy/.test(txt) || fresh.some((l) => l.tone === 'bad' && /xu \(/.test(l.text))) fire('lose');
    else if (fresh.some((l) => l.tone === 'good' && /xu/.test(l.text))) fire('win');
    else if (txt.includes('⚡ Tin') || upcomingNews(next)) fire('news');
    else if (/^(Mua|Bán) /.test(txt)) fire('trade');
    if (fresh.length) {
      flash.setValue(1);
      Animated.timing(flash, { toValue: 0, duration: 900, useNativeDriver: false }).start();
    }
    setM(next);
  };

  useEffect(() => {
    if (!m.over || saved) return;
    const s = summarize(m);
    const before = game.rankPoints;
    recordMatch(s, daily).then((g) => {
      setSaved({ before, after: g.rankPoints });
      syncSoon();
    });
  }, [m.over]); // eslint-disable-line react-hooks/exhaustive-deps

  const ret = returnPct(m);
  const live = unrealized(m);
  const news = upcomingNews(m);
  const p = m.position;
  const last = m.logs[m.logs.length - 1];
  const s = m.over ? summarize(m) : null;
  const mood = !last ? 'happy' : last.tone === 'bad' ? 'wow' : 'happy';

  const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1.5, borderColor: on ? t.jade : t.line, backgroundColor: on ? t.jadeSoft : 'transparent' }}>
      <Text style={[{ color: on ? t.jade : t.ink, fontWeight: on ? '800' : '600', fontSize: 13 }, mono]}>{label}</Text>
    </Pressable>
  );
  const Big = ({ label, color, onPress, disabled, icon, sub }: { label: string; color: string; onPress: () => void; disabled?: boolean; icon: keyof typeof Ionicons.glyphMap; sub?: string }) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flex: 1, minHeight: 56, borderRadius: 16, backgroundColor: disabled ? t.line : color, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }], paddingVertical: 8 })}
    >
      <Ionicons name={icon} size={20} color="#FFFFFF" />
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>{label}</Text>
      {sub ? <Text style={{ color: '#FFFFFFCC', fontSize: 10, fontWeight: '700' }}>{sub}</Text> : null}
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: daily ? 'Thử thách ngày' : 'Trận luyện tập' }} />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 10, paddingBottom: insets.bottom + 16, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        {/* HUD */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Hud label="Vốn ảo" value={`${Math.round(m.equity + live).toLocaleString('vi-VN')}`} sub={`${ret >= 0 ? '+' : ''}${ret}%`} color={ret >= 0 ? t.bull : t.bear} />
          <Hud label="Lượt" value={`${turn(m)}/${TURNS}`} sub={`Mục tiêu +${TARGET_PCT}%`} />
          <Hud label="Kỷ luật" value={`${m.discipline}`} sub={m.discipline >= 30 ? 'Xuất sắc' : m.discipline >= 0 ? 'Ổn' : 'Cần sửa'} color={m.discipline >= 0 ? t.jade : t.bear} />
        </View>

        {news && !m.over ? (
          <View style={{ backgroundColor: t.gold, borderRadius: 12, padding: 10, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Ionicons name="warning" size={18} color="#0F1F18" />
            <Text style={{ color: '#0F1F18', fontWeight: '800', flex: 1 }}>Nến tới ra tin {news.title}! Spread giãn, giá giật mạnh.</Text>
          </View>
        ) : null}

        <View style={{ height: 170, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
          <Pond event={scene} mode="battle" height={170} fallback={<View style={{ flex: 1, backgroundColor: '#BFE6D3', alignItems: 'center', justifyContent: 'center' }}><Frog size={90} mood={mood} /></View>} />
        </View>
        <Chart m={m} height={230} />

        {/* Ếch bình luận */}
        <Animated.View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: flash.interpolate({ inputRange: [0, 1], outputRange: [t.card, t.jadeSoft] }), borderRadius: 14, padding: 10, borderWidth: 1, borderColor: t.line }}>
          <Frog size={40} mood={mood} />
          <Text style={{ flex: 1, color: last?.tone === 'bad' ? t.bear : last?.tone === 'good' ? t.bull : t.ink, fontWeight: '600' }}>{last?.text}</Text>
        </Animated.View>

        {!m.over && !p && (
          <View style={{ gap: 10, backgroundColor: t.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: t.line }}>
            <Row label="Rủi ro">{RISKS.map((v) => <Chip key={v} label={`${v}%`} on={risk === v} onPress={() => setRisk(v)} />)}</Row>
            <Row label="Stop">{STOPS.map((v) => <Chip key={v} label={`${v}×ATR`} on={sl === v} onPress={() => setSl(v)} />)}</Row>
            <Row label="R:R">{RRS.map((v) => <Chip key={v} label={`1:${v}`} on={rr === v} onPress={() => setRr(v)} />)}</Row>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Big label="Mua" icon="trending-up" color={t.bull} onPress={() => doAct({ type: 'open', side: 1 as Side, riskPct: risk, slAtr: sl, rr })} />
              <Big label="Chờ" icon="hourglass-outline" color={t.muted} onPress={() => doAct({ type: 'wait' })} sub="kiên nhẫn" />
              <Big label="Bán" icon="trending-down" color={t.bear} onPress={() => doAct({ type: 'open', side: -1 as Side, riskPct: risk, slAtr: sl, rr })} />
            </View>
          </View>
        )}

        {!m.over && p && (
          <View style={{ gap: 10, backgroundColor: t.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: t.line }}>
            <Text style={[{ color: t.ink, fontWeight: '700' }, mono]}>
              {p.side === 1 ? 'Mua' : 'Bán'} {(p.oz / 100).toFixed(2)} lot · lãi/lỗ tạm{' '}
              <Text style={{ color: live >= 0 ? t.bull : t.bear }}>{live >= 0 ? '+' : ''}{live.toFixed(0)} xu</Text>
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Big label="Giữ" icon="play-forward" color={t.jade} onPress={() => doAct({ type: 'wait' })} />
              <Big label="Lá sen" icon="leaf" color="#2E8B57" sub={m.cooldown.leaf ? `hồi ${m.cooldown.leaf}` : 'SL→hoà vốn'} disabled={m.cooldown.leaf > 0 || (lastClose(m) - p.entry) * p.side <= 0} onPress={() => doAct({ type: 'leaf' })} />
              <Big label="Nhảy" icon="flash" color={t.goldInk} sub={p.halfTaken ? 'đã dùng' : m.cooldown.jump ? `hồi ${m.cooldown.jump}` : 'chốt nửa'} disabled={p.halfTaken || m.cooldown.jump > 0} onPress={() => doAct({ type: 'jump' })} />
              <Big label="Đóng" icon="close-circle" color={t.bear} onPress={() => doAct({ type: 'close' })} />
            </View>
            <Text style={{ color: t.muted, fontSize: 11 }}>Lá sen hồi {LEAF_COOLDOWN} lượt (cần đang lãi) · Nhảy hồi {JUMP_COOLDOWN} lượt, mỗi lệnh 1 lần.</Text>
          </View>
        )}

        <Text style={{ color: t.muted, fontSize: 11, textAlign: 'center' }}>Xu ảo, biểu đồ giả lập để luyện kỷ luật. Không phải tín hiệu giao dịch.</Text>
      </ScrollView>

      <Modal visible={!!s} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 }}>
          {s && (
            <View style={{ backgroundColor: t.card, borderRadius: 24, padding: 20, gap: 10, alignItems: 'center', maxWidth: 440, width: '100%', alignSelf: 'center' }}>
              <Frog size={96} mood={s.result === 'win' ? 'happy' : 'wow'} />
              <Text style={{ color: s.result === 'win' ? t.bull : t.bear, fontSize: 26, fontWeight: '900' }}>{s.result === 'win' ? 'CHIẾN THẮNG' : s.result === 'blown' ? 'CHÁY TÀI KHOẢN' : 'CHƯA ĐẠT'}</Text>
              <Text style={{ fontSize: 30, letterSpacing: 4 }}>{'★'.repeat(s.stars)}<Text style={{ color: t.line }}>{'★'.repeat(3 - s.stars)}</Text></Text>
              <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
                <Hud label="Lợi nhuận" value={`${s.returnPct >= 0 ? '+' : ''}${s.returnPct}%`} color={s.returnPct >= 0 ? t.bull : t.bear} />
                <Hud label="Kỷ luật" value={`${s.discipline}`} />
                <Hud label="Thắng" value={`${s.winRate}%`} sub={`${s.trades} lệnh`} />
              </View>
              <Text style={[{ color: t.ink, fontWeight: '800', fontSize: 16 }, mono]}>
                Điểm hạng {s.rankDelta >= 0 ? '+' : ''}{s.rankDelta} · +{s.xp} XP
              </Text>
              {saved && <Text style={{ color: t.muted }}>Hạng: {tierOf(saved.after).name} ({saved.after} điểm)</Text>}
              <Text style={{ color: t.muted, textAlign: 'center', fontSize: 13 }}>{tip(m)}</Text>
              <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 4 }}>
                <Pressable onPress={() => router.back()} style={{ flex: 1, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: t.line, alignItems: 'center' }}>
                  <Text style={{ color: t.ink, fontWeight: '800' }}>Về sảnh</Text>
                </Pressable>
                {!daily && (
                  <Pressable
                    onPress={() => {
                      setSaved(null);
                      setM(newMatch(Math.floor(Math.random() * 2 ** 31)));
                    }}
                    style={{ flex: 1, padding: 14, borderRadius: 14, backgroundColor: t.jade, alignItems: 'center' }}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Trận mới</Text>
                  </Pressable>
                )}
              </View>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );

  function Hud({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
    return (
      <View style={{ flex: 1, backgroundColor: t.card, borderRadius: radius.md, padding: 10, borderWidth: 1, borderColor: t.line }}>
        <Text style={{ color: t.muted, fontSize: 11, fontWeight: '600' }}>{label}</Text>
        <Text style={[{ color: color ?? t.ink, fontSize: 18, fontWeight: '900' }, mono]}>{value}</Text>
        {sub ? <Text style={{ color: color ?? t.muted, fontSize: 11, fontWeight: '700' }}>{sub}</Text> : null}
      </View>
    );
  }
  function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text style={{ color: t.muted, width: 48, fontSize: 12, fontWeight: '700' }}>{label}</Text>
        {children}
      </View>
    );
  }
}

const lastClose = (m: Match) => m.market.candles[m.i].c;

function tip(m: Match): string {
  const s = summarize(m);
  if (s.result === 'blown') return 'Rủi ro mỗi lệnh quá lớn. Giữ 1% vốn để sống sót qua chuỗi thua.';
  if (m.logs.some((l) => l.text.includes('trước tin'))) return 'Tránh vào lệnh ngay trước tin đỏ: spread giãn và giá giật hai chiều.';
  if (m.logs.some((l) => l.text.startsWith('Gỡ lệnh'))) return 'Sau lệnh thua, nghỉ một nhịp thay vì tăng rủi ro để gỡ.';
  if (s.trades === 0) return 'Kiên nhẫn là tốt, nhưng cũng cần nhảy khi có cơ hội rõ ràng.';
  if (s.result === 'win') return 'Kỷ luật + R:R tốt = lợi thế dài hạn. Thử thách ngày mai nhé!';
  return 'Thử đi theo xu hướng, rủi ro 1% và R:R 1:2.';
}
