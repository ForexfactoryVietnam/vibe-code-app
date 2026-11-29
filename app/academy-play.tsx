import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Frog } from '../src/components/Frog';
import { CHAPTERS, TOTAL_LEVELS } from '../src/academy/content';
import { applyResult, buildLevel } from '../src/academy/engine';
import { loadAcademy, saveAcademy, useAcademy } from '../src/academy/store';

const buzz = (ok: boolean) => {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
};

export default function AcademyPlay() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ level: string }>();
  const level = Math.max(1, Math.min(TOTAL_LEVELS, Number(params.level) || 1));
  const p = useAcademy();
  const [attempt, setAttempt] = useState(0);
  const spec = useMemo(() => buildLevel(level, attempt + (p.levels[String(level)]?.best ? 1 : 0)), [level, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState<{ stars: number; gained: number; correct: number } | null>(null);
  const [bar] = useState(() => new Animated.Value(1));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = spec.questions[i];

  useEffect(() => {
    loadAcademy();
  }, []);

  useEffect(() => {
    if (done || picked !== null) return;
    bar.setValue(1);
    const anim = Animated.timing(bar, { toValue: 0, duration: q.time * 1000, easing: Easing.linear, useNativeDriver: false });
    anim.start();
    timer.current = setTimeout(() => choose(-1), q.time * 1000);
    return () => {
      anim.stop();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [i, attempt, done]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(k: number) {
    if (picked !== null) return;
    if (timer.current) clearTimeout(timer.current);
    bar.stopAnimation();
    const ok = k === q.answer;
    buzz(ok);
    setPicked(k);
    setResults((r) => [...r, ok]);
  }

  async function next() {
    if (i < spec.questions.length - 1) {
      setI(i + 1);
      setPicked(null);
      return;
    }
    const correct = results.filter(Boolean).length;
    const r = applyResult(p, level, correct, spec);
    await saveAcademy(r.next);
    setDone({ stars: r.stars, gained: r.gained, correct });
  }

  function restart(nextLevel?: number) {
    if (nextLevel) {
      router.replace({ pathname: '/academy-play', params: { level: String(nextLevel) } });
      return;
    }
    setAttempt((a) => a + 1);
    setI(0);
    setPicked(null);
    setResults([]);
    setDone(null);
  }

  const ch = CHAPTERS[spec.chapter - 1];
  return (
    <View style={{ flex: 1, backgroundColor: '#0E3B2D' }}>
      <Stack.Screen options={{ title: `${spec.boss ? '👑 Trùm · ' : ''}Cấp ${level}` }} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 24, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        {!done ? (
          <View style={{ backgroundColor: '#DDF1E6', borderRadius: 24, padding: 18, gap: 12 }}>
            <Text style={{ color: '#3C6B56', fontWeight: '800', fontSize: 13 }}>
              {ch.name} · Câu {i + 1}/{spec.questions.length} · cần đúng {spec.passAt}
            </Text>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {spec.questions.map((_, k) => (
                <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k < results.length ? (results[k] ? '#1E8F5F' : '#C2362B') : k === i ? '#E3A82B' : '#C4DCCD' }} />
              ))}
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: '#C4DCCD', overflow: 'hidden' }}>
              <Animated.View style={{ height: 6, backgroundColor: '#1E8F5F', width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
            </View>
            <Text style={{ color: '#0E3B2D', fontSize: 20, fontWeight: '800', lineHeight: 27 }}>{q.q}</Text>
            {q.options.map((o, k) => {
              const show = picked !== null;
              const good = show && k === q.answer;
              const bad = show && k === picked && k !== q.answer;
              return (
                <Pressable
                  key={k}
                  disabled={show}
                  onPress={() => choose(k)}
                  accessibilityLabel={`Đáp án ${k + 1}: ${o}`}
                  accessibilityRole="button"
                  style={({ pressed }) => ({ backgroundColor: good ? '#E3F7EA' : bad ? '#FDE8E6' : '#FFFFFF', borderWidth: 2, borderColor: good ? '#1E8F5F' : bad ? '#C2362B' : '#C4DCCD', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center', transform: [{ translateX: pressed ? 3 : 0 }] })}
                >
                  <Text style={{ backgroundColor: '#DDF1E6', color: '#157A55', fontWeight: '900', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' }}>{k + 1}</Text>
                  <Text style={{ color: '#0E3B2D', fontSize: 16, fontWeight: '600', flex: 1 }}>{o}</Text>
                </Pressable>
              );
            })}
            {picked !== null && (
              <>
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 12, flexDirection: 'row', gap: 10 }}>
                  <Frog size={40} mood={picked === q.answer ? 'happy' : 'wow'} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: picked === q.answer ? '#157A55' : '#C2362B', fontWeight: '900' }}>{picked === q.answer ? 'Chuẩn!' : picked < 0 ? 'Hết giờ!' : 'Chưa đúng'}</Text>
                    <Text style={{ color: '#0E3B2D' }}>{q.explain}</Text>
                  </View>
                </View>
                <Pressable onPress={next} style={{ backgroundColor: '#157A55', borderRadius: 16, padding: 15, alignItems: 'center' }} accessibilityRole="button">
                  <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 17 }}>{i < spec.questions.length - 1 ? 'Câu tiếp →' : 'Xem kết quả'}</Text>
                </Pressable>
              </>
            )}
          </View>
        ) : (
          <View style={{ backgroundColor: '#DDF1E6', borderRadius: 24, padding: 22, alignItems: 'center', gap: 8 }}>
            <Frog size={110} mood={done.stars ? 'happy' : 'wow'} />
            <Text style={{ color: done.stars ? '#157A55' : '#C2362B', fontSize: 28, fontWeight: '900' }}>{done.stars ? (spec.boss ? 'Hạ gục trùm!' : 'Qua cấp!') : 'Chưa qua'}</Text>
            <Text style={{ fontSize: 40, letterSpacing: 6, color: '#E3A82B' }}>
              {'★'.repeat(done.stars)}
              <Text style={{ color: '#C4DCCD' }}>{'★'.repeat(3 - done.stars)}</Text>
            </Text>
            <Text style={{ color: '#0E3B2D' }}>
              Đúng {done.correct}/{spec.questions.length} · cần {spec.passAt}
              {done.gained ? ` · +${done.gained} XP` : ''}
            </Text>
            {level === TOTAL_LEVELS && done.stars > 0 && <Text style={{ color: '#0E3B2D', fontWeight: '900' }}>Lv 100: Ếch Huyền Thoại! 🏆</Text>}
            <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 8 }}>
              <Pressable onPress={() => restart()} style={{ flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 2, borderColor: '#157A55' }}>
                <Text style={{ color: '#157A55', fontWeight: '900' }}>Làm lại</Text>
              </Pressable>
              <Pressable onPress={() => (done.stars && level < TOTAL_LEVELS ? restart(level + 1) : router.back())} style={{ flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', backgroundColor: '#157A55' }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>{done.stars && level < TOTAL_LEVELS ? `Cấp ${level + 1} →` : 'Về bản đồ'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
