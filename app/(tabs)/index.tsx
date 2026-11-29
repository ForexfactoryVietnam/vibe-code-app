import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { Button, Card, Chip, Disclaimer, H, Muted, Row } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { AccountButton } from '../../src/components/forum';
import { LINKS, Post, Quote, fetchGold, fetchPosts } from '../../src/lib/api';
import { formatDuration, overlapVN, sessionStates, vnClock } from '../../src/lib/sessions';
import { mono, useTheme } from '../../src/theme';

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

export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [k, setK] = useState(0);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ backgroundColor: t.jadeDeep, paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 16 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '800' }}>
          Frog<Text style={{ color: t.gold }}>Vu</Text>
        </Text>
        <Text style={{ color: '#A3C4B2', marginTop: 2 }}>Kiên nhẫn chờ. Nhảy đúng lúc.</Text>
        <View style={{ position: 'absolute', right: 2, top: insets.top + 14 }}>
          <AccountButton />
        </View>
      </View>
      <Screen refreshing={false} onRefresh={() => setK((x) => x + 1)}>
        <View key={k} style={{ gap: 14 }}>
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
