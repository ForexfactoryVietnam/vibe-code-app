import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, H, Muted, Row } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { Frog } from '../../src/components/Frog';
import { LESSONS, Lesson } from '../../src/content/lessons';
import { EMPTY, Progress, XP_PER_CORRECT, completeLesson, dayKey, level, nextLesson, streak } from '../../src/lib/learn';
import { loadProgress, saveProgress } from '../../src/lib/learnStore';
import { onSynced, syncSoon } from '../../src/lib/cloud';
import { dailyStudyEnabled, setDailyStudy, supported } from '../../src/lib/notify';
import { mono, useTheme } from '../../src/theme';

type Mode = { kind: 'home' } | { kind: 'read'; lesson: Lesson } | { kind: 'quiz'; lesson: Lesson; i: number; correct: number; picked: number | null } | { kind: 'done'; lesson: Lesson; correct: number; gained: number };

export default function Learn() {
  const t = useTheme();
  const [p, setP] = useState<Progress>(EMPTY);
  const [mode, setMode] = useState<Mode>({ kind: 'home' });
  const [daily, setDaily] = useState(false);

  useEffect(() => {
    loadProgress().then(setP);
    const off = onSynced(() => loadProgress().then(setP));
    if (supported) dailyStudyEnabled().then(setDaily);
    return off;
  }, []);

  const today = dayKey();
  const st = streak(p.days, today);
  const lv = level(p.xp);
  const todayDone = p.days.includes(today);
  const next = nextLesson(LESSONS, p);

  if (mode.kind === 'read') {
    const l = mode.lesson;
    return (
      <Screen>
        <Card>
          <Row>
            <Frog size={56} />
            <View style={{ flex: 1 }}>
              <Muted>Bài {LESSONS.indexOf(l) + 1}/{LESSONS.length}</Muted>
              <H>{l.title}</H>
            </View>
          </Row>
          {l.points.map((pt, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={{ color: t.jade, fontWeight: '800' }}>{i + 1}.</Text>
              <Text style={{ color: t.ink, flex: 1, fontSize: 15, lineHeight: 22 }}>{pt}</Text>
            </View>
          ))}
        </Card>
        <Button label="Làm quiz (3 câu)" onPress={() => setMode({ kind: 'quiz', lesson: l, i: 0, correct: 0, picked: null })} />
        <Button label="Quay lại" kind="ghost" onPress={() => setMode({ kind: 'home' })} />
      </Screen>
    );
  }

  if (mode.kind === 'quiz') {
    const { lesson, i, correct, picked } = mode;
    const q = lesson.quiz[i];
    const answered = picked !== null;
    const right = picked === q.answer;
    const last = i === lesson.quiz.length - 1;
    const finish = () => {
      const total = correct;
      const r = completeLesson(p, lesson.id, total, today);
      setP(r.next);
      saveProgress(r.next).then(syncSoon);
      setMode({ kind: 'done', lesson, correct: total, gained: r.gained });
    };
    return (
      <Screen>
        <Row style={{ justifyContent: 'space-between' }}>
          <Muted>{lesson.title}</Muted>
          <Muted>Câu {i + 1}/{lesson.quiz.length}</Muted>
        </Row>
        <View style={{ height: 6, backgroundColor: t.line, borderRadius: 3 }}>
          <View style={{ height: 6, width: `${((i + (answered ? 1 : 0)) / lesson.quiz.length) * 100}%`, backgroundColor: t.jade, borderRadius: 3 }} />
        </View>
        <Card>
          <Text style={{ color: t.ink, fontSize: 18, fontWeight: '700', lineHeight: 26 }}>{q.q}</Text>
          {q.options.map((o, k) => {
            const isAns = k === q.answer;
            const isPicked = k === picked;
            const border = answered && isAns ? t.bull : answered && isPicked ? t.bear : t.line;
            const bg = answered && isAns ? t.jadeSoft : t.bg;
            return (
              <Pressable
                key={k}
                disabled={answered}
                accessibilityRole="button"
                onPress={() => setMode({ ...mode, picked: k, correct: correct + (k === q.answer ? 1 : 0) })}
                style={{ borderWidth: 2, borderColor: border, backgroundColor: bg, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}
              >
                <Text style={{ color: t.ink, fontSize: 16, flex: 1 }}>{o}</Text>
                {answered && isAns && <Ionicons name="checkmark-circle" size={22} color={t.bull} />}
                {answered && isPicked && !isAns && <Ionicons name="close-circle" size={22} color={t.bear} />}
              </Pressable>
            );
          })}
          {answered && (
            <Row style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <Frog size={44} mood={right ? 'happy' : 'wow'} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: right ? t.bull : t.bear, fontWeight: '800' }}>{right ? `Chuẩn! +${XP_PER_CORRECT} XP` : 'Chưa đúng'}</Text>
                <Text style={{ color: t.ink }}>{q.explain}</Text>
              </View>
            </Row>
          )}
        </Card>
        {answered && (
          <Button
            label={last ? 'Hoàn thành bài' : 'Câu tiếp'}
            onPress={() => (last ? finish() : setMode({ ...mode, i: i + 1, picked: null }))}
          />
        )}
      </Screen>
    );
  }

  if (mode.kind === 'done') {
    const perfect = mode.correct === mode.lesson.quiz.length;
    return (
      <Screen>
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Frog size={110} mood={perfect ? 'happy' : 'wow'} />
          <Text style={{ color: t.ink, fontSize: 22, fontWeight: '800', marginTop: 8 }}>{perfect ? 'Nhảy đúng lúc!' : 'Xong bài rồi!'}</Text>
          <Muted>Đúng {mode.correct}/{mode.lesson.quiz.length} câu</Muted>
          <Text style={[{ color: t.goldInk, fontSize: 28, fontWeight: '800' }, mono]}>{mode.gained > 0 ? `+${mode.gained} XP` : 'Ôn lại: không cộng XP'}</Text>
          <Row style={{ justifyContent: 'center' }}>
            <Ionicons name="flame" size={22} color={t.gold} />
            <Text style={{ color: t.ink, fontWeight: '700' }}>Chuỗi {st} ngày</Text>
          </Row>
        </Card>
        <Button label="Về trang Học" onPress={() => setMode({ kind: 'home' })} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card style={{ backgroundColor: t.jadeDeep, borderColor: t.jadeDeep }}>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Frog size={84} mood={todayDone ? 'happy' : 'sleepy'} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>Ếch cấp {lv.level}</Text>
            <View style={{ height: 8, backgroundColor: '#1E5141', borderRadius: 4 }}>
              <View style={{ height: 8, width: `${(lv.into / lv.need) * 100}%`, backgroundColor: t.gold, borderRadius: 4 }} />
            </View>
            <Text style={[{ color: '#A3C4B2', fontSize: 12 }, mono]}>{lv.into}/{lv.need} XP · tổng {p.xp} XP</Text>
          </View>
        </Row>
        <Row style={{ justifyContent: 'space-around', marginTop: 4 }}>
          <Stat icon="flame" color={t.gold} value={`${st}`} label="ngày liên tiếp" />
          <Stat icon="book" color="#3FBF8A" value={`${Object.keys(p.done).length}/${LESSONS.length}`} label="bài đã học" />
        </Row>
      </Card>

      {next ? (
        <Card>
          <Muted>{todayDone ? 'Hôm nay bạn đã học. Học thêm?' : 'Bài hôm nay'}</Muted>
          <H>{next.title}</H>
          <Muted>3 ý chính + 3 câu hỏi · khoảng 2 phút · tối đa {next.quiz.length * XP_PER_CORRECT + 20} XP</Muted>
          <Button label={todayDone ? 'Học thêm' : 'Học ngay'} kind={todayDone ? 'ghost' : 'primary'} onPress={() => setMode({ kind: 'read', lesson: next })} />
        </Card>
      ) : (
        <Card>
          <H>Bạn đã học hết {LESSONS.length} bài!</H>
          <Muted>Ôn lại bất kỳ bài nào bên dưới để giữ chuỗi ngày. Bài mới sẽ được thêm dần.</Muted>
        </Card>
      )}

      {supported && (
        <Card>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontWeight: '600' }}>Nhắc học lúc 20:00 mỗi ngày</Text>
              <Muted>Giữ chuỗi ngày, mỗi ngày 2 phút.</Muted>
            </View>
            <Switch
              value={daily}
              trackColor={{ true: t.jade, false: t.line }}
              onValueChange={async (v) => setDaily(await setDailyStudy(v))}
            />
          </Row>
        </Card>
      )}

      <Card style={{ gap: 0 }}>
        <H>Tất cả bài học</H>
        {LESSONS.map((l, i) => {
          const done = !!p.done[l.id];
          return (
            <Pressable key={l.id} onPress={() => setMode({ kind: 'read', lesson: l })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, marginTop: i ? 0 : 8 }}>
              <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={done ? t.jade : t.muted} />
              <Text style={{ color: t.ink, flex: 1 }}>{i + 1}. {l.title}</Text>
              <Ionicons name="chevron-forward" size={18} color={t.muted} />
            </Pressable>
          );
        })}
      </Card>
      <Muted style={{ textAlign: 'center', fontSize: 12, marginBottom: 24 }}>Nội dung giáo dục, không phải lời khuyên đầu tư.</Muted>
    </Screen>
  );
}

function Stat({ icon, color, value, label }: { icon: 'flame' | 'book'; color: string; value: string; label: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Row style={{ gap: 6 }}>
        <Ionicons name={icon} size={20} color={color} />
        <Text style={[{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, mono]}>{value}</Text>
      </Row>
      <Text style={{ color: '#A3C4B2', fontSize: 12 }}>{label}</Text>
    </View>
  );
}
