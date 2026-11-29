import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Card, Chip, Disclaimer, H, Muted, Row } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { AccountButton } from '../../src/components/forum';
import { LINKS, Post, Quote, fetchGold, fetchPosts } from '../../src/lib/api';
import { formatDuration, overlapVN, sessionStates, vnClock } from '../../src/lib/sessions';
import { mono, shadow, useTheme } from '../../src/theme';
import { Frog } from '../../src/components/Frog';
import { useAuth } from '../../src/lib/frogvu';
import { loadGame, useGame } from '../../src/game/store';
import { tierOf } from '../../src/game/engine';
import { EMPTY, Progress, level, streak } from '../../src/lib/learn';
import { loadProgress } from '../../src/lib/learnStore';

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function GoldCard() {
  const t = useTheme();
  const [q, setQ] = useState<Quote | null>(null);
  const [err, setErr] = useState(false);
  const prev = useRef<number | null>(null);
  const [dir, setDir] = useState<0 | 1 | -1>(0);

  useEffect(() => {
    let alive = true;
    const tick = () =>
      fetchGold()
        .then((nq) => {
          if (!alive) return;
          if (prev.current != null) setDir(nq.price > prev.current ? 1 : nq.price < prev.current ? -1 : 0);
          prev.current = nq.price;
          setQ(nq);
          setErr(false);
        })
        .catch(() => alive && setErr(true));
    tick();
    const id = setInterval(tick, 30000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const color = dir > 0 ? t.bull : dir < 0 ? t.bear : t.ink;
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Muted>XAU/USD · giá giao ngay</Muted>
        <View style={{ backgroundColor: t.gold, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#0F1F18' }}>XAU</Text>
        </View>
      </Row>
      <Text style={[{ fontSize: 36, fontWeight: '800', color }, mono]}>
        {q ? q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : err ? '—' : '…'}
        {dir !== 0 && <Text style={{ fontSize: 20 }}>{dir > 0 ? ' ▲' : ' ▼'}</Text>}
      </Text>
      <Muted>
        {err ? 'Không lấy được giá, sẽ thử lại sau 30 giây.' : q ? `Cập nhật ${new Date(q.updatedAt).toLocaleTimeString('vi-VN')} · tự làm mới 30 giây` : 'Đang tải…'}
      </Muted>
    </Card>
  );
}

function SessionsCard() {
  const t = useTheme();
  const now = useNow();
  const st = sessionStates(now);
  const ov = overlapVN(now);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <H>Phiên giao dịch</H>
        <Text style={[{ color: t.ink, fontSize: 15, fontWeight: '700' }, mono]}>{vnClock(now)} VN</Text>
      </Row>
      {st.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.isOpen ? t.bull : t.line }} />
          <Text style={{ color: t.ink, fontWeight: '600', width: 84 }}>{s.name}</Text>
          <Text style={[{ color: t.muted, width: 100 }, mono]}>{s.openVN}–{s.closeVN}</Text>
          <Text style={{ color: s.isOpen ? t.bull : t.muted, flex: 1, textAlign: 'right', fontSize: 12 }}>
            {s.isOpen ? `đóng sau ${formatDuration(s.minutesToChange)}` : `mở sau ${formatDuration(s.minutesToChange)}`}
          </Text>
        </View>
      ))}
      <View style={{ backgroundColor: t.jadeSoft, borderRadius: 10, padding: 10 }}>
        <Text style={{ color: t.ink, fontSize: 13 }}>
          Giao phiên London–New York <Text style={[{ fontWeight: '700' }, mono]}>{ov.start}–{ov.end}</Text> giờ VN: vàng biến động mạnh nhất, spread có thể giãn.
        </Text>
      </View>
    </Card>
  );
}

function PostsCard() {
  const t = useTheme();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [err, setErr] = useState(false);
  const load = useCallback(() => {
    setErr(false);
    fetchPosts().then(setPosts).catch(() => setErr(true));
  }, []);
  useEffect(load, [load]);

  return (
    <Card>
      <H>Bài mới trên FrogVu</H>
      {err && <Muted>Không tải được bài viết. Kéo xuống để thử lại.</Muted>}
      {!posts && !err && <Muted>Đang tải…</Muted>}
      {posts?.slice(0, 6).map((p) => (
        <Pressable key={p.id} onPress={() => WebBrowser.openBrowserAsync(p.link)} style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.line }}>
          <Text style={{ color: t.ink, fontWeight: '600', fontSize: 15 }}>{p.title}</Text>
          <Muted>{new Date(p.date).toLocaleDateString('vi-VN')} · {p.excerpt}</Muted>
        </Pressable>
      ))}
    </Card>
  );
}

type IconName = keyof typeof Ionicons.glyphMap;
const ACTIONS: { icon: IconName; label: string; color: string; href: string }[] = [
  { icon: 'game-controller', label: 'Đấu trường', color: '#E3A82B', href: '/arena' },
  { icon: 'school', label: 'Học hôm nay', color: '#157A55', href: '/learn' },
  { icon: 'calendar', label: 'Lịch tin', color: '#C2362B', href: '/calendar' },
  { icon: 'calculator', label: 'Tính lot', color: '#2F6FB5', href: '/tools' },
  { icon: 'book', label: 'Nhật ký', color: '#7A4FB5', href: '/journal' },
  { icon: 'gift', label: 'Mời bạn', color: '#D9480F', href: '/invite' },
];

function greeting(now: Date): string {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hourCycle: 'h23' }).format(now));
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
}

export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [k, setK] = useState(0);
  const { user } = useAuth();
  const game = useGame();
  const [learn, setLearn] = useState<Progress>(EMPTY);
  useFocusEffect(
    useCallback(() => {
      loadProgress().then(setLearn);
      loadGame();
    }, []),
  );
  const lv = level(learn.xp);
  const st = streak(learn.days);
  const tier = tierOf(game.rankPoints);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <LinearGradient colors={['#0A2B21', '#0E3B2D', '#157A55']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 10, paddingHorizontal: 18, paddingBottom: 22, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ backgroundColor: '#DDF1E6', borderRadius: 18, padding: 4 }}>
            <Frog size={44} mood={st > 0 ? 'happy' : 'sleepy'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#A3C4B2', fontSize: 13 }}>{greeting(new Date())}{user ? ',' : ''}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900' }} numberOfLines={1}>
              {user ? user.name : <>Frog<Text style={{ color: t.gold }}>Vu</Text></>}
            </Text>
          </View>
          <AccountButton />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          <Pill icon="flame" color="#F0BC4A" value={`${st}`} label="ngày" />
          <Pill icon="star" color="#F0BC4A" value={`Cấp ${lv.level}`} label={`${learn.xp} XP`} />
          <Pill icon="trophy" color="#F0BC4A" value={tier.name} label={`${game.rankPoints} điểm`} />
        </View>
      </LinearGradient>
      <Screen refreshing={false} onRefresh={() => setK((x) => x + 1)}>
        <View key={k} style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {ACTIONS.map((a) => (
              <Pressable
                key={a.label}
                onPress={() => router.push(a.href as never)}
                accessibilityRole="button"
                style={({ pressed }) => ({ width: '31%', flexGrow: 1, backgroundColor: t.card, borderRadius: 18, paddingVertical: 14, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.line, transform: [{ scale: pressed ? 0.96 : 1 }], ...shadow })}
              >
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={a.icon} size={22} color="#FFFFFF" />
                </View>
                <Text style={{ color: t.ink, fontWeight: '700', fontSize: 13 }}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
          <GoldCard />
          <SessionsCard />
          <PostsCard />
          <Card>
            <H>Cộng đồng</H>
            <Muted>Hỏi đáp, nhật ký lệnh, thảo luận XAUUSD với anh em trader. Bài viết đồng bộ hai chiều với frogvu.com.</Muted>
            <Button label="Vào Diễn đàn FrogVu" onPress={() => router.push('/forum')} />
            <Row>
              <Chip label="Telegram" onPress={() => Linking.openURL(LINKS.telegram)} />
              <Chip label="YouTube" onPress={() => Linking.openURL(LINKS.youtube)} />
              <Chip label="TikTok" onPress={() => Linking.openURL(LINKS.tiktok)} />
              <Chip label="Thư viện MT4" onPress={() => WebBrowser.openBrowserAsync(LINKS.mt4Library)} />
            </Row>
          </Card>
          <Disclaimer />
        </View>
      </Screen>
    </View>
  );
}

function Pill({ icon, color, value, label }: { icon: IconName; color: string; value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#ffffff1f', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: '#ffffff26' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Ionicons name={icon} size={14} color={color} />
        <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }} numberOfLines={1}>{value}</Text>
      </View>
      <Text style={{ color: '#A3C4B2', fontSize: 11, marginTop: 2 }} numberOfLines={1}>{label}</Text>
    </View>
  );
}
