// Sảnh game: đầm sen 3D + HUD + nút vào trận + thanh menu nhỏ "Học giao dịch".
import { useCallback, useEffect, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Stack, router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pond, PondEvent } from '../src/three/Pond';
import { Frog } from '../src/components/Frog';
import { AccountButton } from '../src/components/forum';
import { tierOf, TIERS } from '../src/game/engine';
import { loadGame, useGame } from '../src/game/store';
import { EMPTY, Progress, dayKey, level, streak } from '../src/lib/learn';
import { loadProgress } from '../src/lib/learnStore';
import { useAuth } from '../src/lib/frogvu';
import { currentLevel } from '../src/academy/engine';
import { loadAcademy, useAcademy } from '../src/academy/store';
import { mono, shadow } from '../src/theme';

type IconName = keyof typeof Ionicons.glyphMap;
const MENU: { icon: IconName; label: string; href: string }[] = [
  { icon: 'ribbon', label: 'Học viện', href: '/academy' },
  { icon: 'school', label: 'Bài học', href: '/learn' },
  { icon: 'chatbubbles', label: 'Diễn đàn', href: '/forum' },
  { icon: 'calendar', label: 'Lịch tin', href: '/calendar' },
  { icon: 'trending-up', label: 'Thị trường', href: '/market' },
  { icon: 'calculator', label: 'Tính lot', href: '/tools' },
  { icon: 'book', label: 'Nhật ký', href: '/journal' },
  { icon: 'gift', label: 'Mời bạn', href: '/invite' },
];

const TIPS = [
  'Rủi ro mỗi lệnh ≤ 1% vốn, ếch mới sống lâu!',
  'Tin đỏ sắp ra? Đứng ngoài cũng là một lệnh.',
  'R:R 1:2 chỉ cần thắng 34% là hoà vốn.',
  'Thua 2 lệnh liên tiếp → nghỉ, đừng gỡ.',
  'Lá sen: dời SL về hoà vốn khi đã lãi.',
  'Kiên nhẫn chờ. Nhảy đúng lúc. 🐸',
];

export default function Hub() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const game = useGame();
  const academy = useAcademy();
  const [learn, setLearn] = useState<Progress>(EMPTY);
  const [event, setEvent] = useState<PondEvent>({ type: 'idle', id: 0 });
  const [tip, setTip] = useState(0);
  const [menuOpen, setMenuOpen] = useState(true);
  const [bubble] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      loadProgress().then(setLearn);
      loadGame();
      loadAcademy();
      setEvent((e) => ({ type: 'celebrate', id: e.id + 1 })); // ếch chào khi quay lại sảnh
    }, []),
  );
  useEffect(() => {
    Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }), Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: true })])).start();
  }, [pulse]);

  const tapFrog = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setEvent((e) => ({ type: 'tap', id: e.id + 1 }));
    setTip((k) => (k + 1) % TIPS.length);
    bubble.setValue(0);
    Animated.spring(bubble, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
  };

  const lv = level(learn.xp);
  const st = streak(learn.days);
  const tier = tierOf(game.rankPoints);
  const pct = tier.next ? (game.rankPoints - tier.min) / (tier.next - tier.min) : 1;
  const doneToday = game.daily?.date === dayKey();
  const academyLv = currentLevel(academy);

  return (
    <View style={{ flex: 1, backgroundColor: '#BFE6D3' }}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Thế giới 3D */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Pond
          event={event}
          mode="hub"
          fallback={
            <LinearGradient colors={['#BFE6D3', '#2C8C83']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Frog size={160} />
            </LinearGradient>
          }
        />
      </View>
      <LinearGradient colors={['rgba(8,30,23,0.75)', 'rgba(8,30,23,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 170 }} pointerEvents="none" />
      <LinearGradient colors={['rgba(8,30,23,0)', 'rgba(8,30,23,0.85)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 320 }} pointerEvents="none" />

      {/* HUD trên */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#DDF1E6', fontSize: 12, fontWeight: '700', letterSpacing: 2 }}>FROGVU</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900', textShadowColor: '#0008', textShadowRadius: 6 }} numberOfLines={1}>
              Đấu Trường Đầm Lầy
            </Text>
          </View>
          <AccountButton />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Glass icon="flame" value={`${st}`} label="ngày" />
          <Glass icon="star" value={`Cấp ${lv.level}`} label={`${learn.xp} XP`} />
          <Pressable style={{ flex: 1.4 }} onPress={() => router.push('/arena')} accessibilityLabel="Xếp hạng">
            <View style={glass}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Ionicons name="trophy" size={14} color="#F0BC4A" />
                <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 13 }} numberOfLines={1}>{tier.name}</Text>
              </View>
              <View style={{ height: 4, backgroundColor: '#ffffff30', borderRadius: 2, marginTop: 5 }}>
                <View style={{ height: 4, width: `${Math.min(100, pct * 100)}%`, backgroundColor: '#F0BC4A', borderRadius: 2 }} />
              </View>
              <Text style={[{ color: '#DDF1E6', fontSize: 10, marginTop: 3 }, mono]}>
                {game.rankPoints}{tier.next ? `/${tier.next}` : ''} · hạng {tier.index + 1}/{TIERS.length}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Chạm vào ếch */}
      <Pressable onPress={tapFrog} style={{ position: 'absolute', left: '28%', right: '28%', top: '36%', height: '24%' }} accessibilityLabel="Chạm vào chú ếch để nghe mẹo giao dịch" />
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', alignSelf: 'center', top: '29%', maxWidth: 260, backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 9, opacity: bubble, transform: [{ scale: bubble.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], ...shadow }}
      >
        <Text style={{ color: '#0E3B2D', fontWeight: '700', textAlign: 'center' }}>{TIPS[tip]}</Text>
      </Animated.View>

      {/* Hành động chính + menu nhỏ */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingBottom: insets.bottom + 10, gap: 10 }}>
        <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }}>
          <Pressable
            onPress={() => router.push({ pathname: '/match', params: { mode: 'practice' } })}
            accessibilityRole="button"
            accessibilityLabel="Vào trận"
            style={({ pressed }) => ({ borderRadius: 22, overflow: 'hidden', opacity: pressed ? 0.9 : 1, ...shadow })}
          >
            <LinearGradient colors={['#F7D774', '#E3A82B']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10, borderWidth: 2, borderColor: '#FFF1C2', borderRadius: 22 }}>
              <Ionicons name="game-controller" size={26} color="#3B2A00" />
              <Text style={{ color: '#3B2A00', fontSize: 22, fontWeight: '900', letterSpacing: 1 }}>VÀO TRẬN</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Secondary icon="calendar" label={doneToday ? `Thử thách ${'★'.repeat(game.daily!.stars)}` : 'Thử thách'} onPress={() => router.push({ pathname: '/match', params: { mode: 'daily' } })} />
          <Secondary icon="ribbon" label={`Học viện Lv ${academyLv}`} onPress={() => router.push('/academy')} />
          <Secondary icon="podium" label="Xếp hạng" onPress={() => router.push('/arena')} />
        </View>

        {/* Thanh menu nhỏ: Học giao dịch */}
        <View style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', paddingVertical: 6 }}>
          <Pressable onPress={() => setMenuOpen((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: menuOpen ? 4 : 2 }} accessibilityRole="button" accessibilityLabel="Menu học giao dịch">
            <Ionicons name="library" size={14} color="#F0BC4A" />
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12, flex: 1 }}>Học giao dịch</Text>
            <Ionicons name={menuOpen ? 'chevron-down' : 'chevron-up'} size={14} color="#DDF1E6" />
          </Pressable>
          {menuOpen && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 6, gap: 2 }}>
              {MENU.map((m) => (
                <Pressable key={m.href} onPress={() => router.push(m.href as never)} accessibilityRole="button" accessibilityLabel={m.label} style={({ pressed }) => ({ width: 62, alignItems: 'center', gap: 3, paddingVertical: 4, borderRadius: 12, backgroundColor: pressed ? 'rgba(255,255,255,0.15)' : 'transparent' })}>
                  <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: 'rgba(14,59,45,0.85)', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={m.icon} size={17} color="#DDF1E6" />
                  </View>
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }} numberOfLines={1}>{m.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
        <Text style={{ color: '#A3C4B2', fontSize: 10, textAlign: 'center' }}>{user ? `Xin chào ${user.name} · ` : ''}Xu ảo để luyện kỷ luật, không phải tín hiệu giao dịch.</Text>
      </View>
    </View>
  );
}

const glass = { flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 14, paddingVertical: 7, paddingHorizontal: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' } as const;

function Glass({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <View style={glass}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Ionicons name={icon} size={14} color="#F0BC4A" />
        <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 13 }} numberOfLines={1}>{value}</Text>
      </View>
      <Text style={{ color: '#DDF1E6', fontSize: 10, marginTop: 3 }} numberOfLines={1}>{label}</Text>
    </View>
  );
}

function Secondary({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 16, backgroundColor: pressed ? '#157A55' : 'rgba(14,59,45,0.9)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' })}>
      <Ionicons name={icon} size={17} color="#F0BC4A" />
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}
