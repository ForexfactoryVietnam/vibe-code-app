import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Frog } from '../src/components/Frog';
import { CHAPTERS, TOTAL_LEVELS } from '../src/academy/content';
import { currentLevel, isBoss, titleFor, totalStars, unlocked } from '../src/academy/engine';
import { loadAcademy, pushAcademy, useAcademy } from '../src/academy/store';
import { mono } from '../src/theme';

export default function Academy() {
  const insets = useSafeAreaInsets();
  const p = useAcademy();
  useFocusEffect(
    useCallback(() => {
      loadAcademy().then(() => pushAcademy());
    }, []),
  );
  const lv = currentLevel(p);

  return (
    <LinearGradient colors={['#1D6B4F', '#0E3B2D', '#08241C']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: insets.bottom + 24, maxWidth: 820, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Frog size={64} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900' }}>Học viện FrogVu</Text>
            <Text style={{ color: '#A3C4B2', fontSize: 13 }}>{titleFor(lv)} · 100 cấp bài tập</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[{ color: '#F0BC4A', fontSize: 38, fontWeight: '900', lineHeight: 40 }, mono]}>Lv {lv}</Text>
            <Text style={{ color: '#A3C4B2', fontSize: 12 }}>/ {TOTAL_LEVELS}</Text>
          </View>
        </View>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.12)' }}>
          <View style={{ height: 10, borderRadius: 5, width: `${lv}%`, backgroundColor: '#F0BC4A' }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip text={`${p.xp} XP`} />
          <Chip text={`${totalStars(p)}/300 ★`} />
          <Chip text={`Tiếp: cấp ${Math.min(TOTAL_LEVELS, lv + 1)}`} />
        </View>

        {CHAPTERS.map((ch) => {
          const first = (ch.id - 1) * 10 + 1;
          const open = unlocked(p, first);
          const chStars = Array.from({ length: 10 }, (_, k) => p.levels[String(first + k)]?.stars ?? 0).reduce((a, b) => a + b, 0);
          return (
            <View key={ch.id} style={{ borderRadius: 20, padding: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', opacity: open ? 1 : 0.55 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 16 }}>{ch.id}. {ch.name}</Text>
                <Text style={{ color: '#A3C4B2', fontSize: 12, flex: 1 }} numberOfLines={1}>{ch.title}</Text>
                <Text style={{ color: '#F0BC4A', fontWeight: '800', fontSize: 12 }}>{chStars}/30 ★</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 20, paddingTop: 26 }}>
                {Array.from({ length: 10 }, (_, k) => {
                  const L = first + k;
                  const res = p.levels[String(L)];
                  const can = unlocked(p, L);
                  const cur = L === lv + 1;
                  const boss = isBoss(L);
                  const bg = !can ? '#2D4A3F' : res?.stars ? '#E3A82B' : boss ? '#C2362B' : '#2FA36B';
                  return (
                    <View key={L} style={{ width: '20%', alignItems: 'center' }}>
                      <Pressable
                        disabled={!can}
                        onPress={() => router.push({ pathname: '/academy-play', params: { level: String(L) } })}
                        accessibilityRole="button"
                        accessibilityLabel={`Cấp ${L}${boss ? ', trùm' : ''}${res?.stars ? `, ${res.stars} sao` : ''}${can ? '' : ', đang khoá'}`}
                        style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 26, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: cur ? 3 : 0, borderColor: '#F0BC4A', transform: [{ scale: pressed ? 0.92 : 1 }] })}
                      >
                        {boss && <Text style={{ position: 'absolute', top: -14, fontSize: 12 }}>👑</Text>}
                        <Text style={{ color: res?.stars ? '#3B2A00' : can ? '#FFFFFF' : '#7FA08F', fontWeight: '900' }}>{L}</Text>
                        {cur && (
                          <View style={{ position: 'absolute', top: -30 }} pointerEvents="none">
                            <Frog size={34} />
                          </View>
                        )}
                      </Pressable>
                      <Text style={{ color: '#F0BC4A', fontSize: 10, height: 12 }}>{res?.stars ? '★'.repeat(res.stars) : ''}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
        <Text style={{ color: '#A3C4B2', fontSize: 11, textAlign: 'center' }}>Tiến độ đồng bộ với frogvu.com/hoc-vien khi đăng nhập. Bài tập giáo dục, không phải tín hiệu giao dịch.</Text>
      </ScrollView>
    </LinearGradient>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
      <Text style={[{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }, mono]}>{text}</Text>
    </View>
  );
}
