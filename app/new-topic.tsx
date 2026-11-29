import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Muted, Row } from '../src/components/ui';
import { Forum, forum, useAuth } from '../src/lib/frogvu';
import { useModeration } from '../src/lib/moderation';
import { useTheme } from '../src/theme';

export default function NewTopic() {
  const t = useTheme();
  const { user } = useAuth();
  const { termsAccepted } = useModeration();
  const params = useLocalSearchParams<{ forum?: string }>();
  const [forums, setForums] = useState<Forum[]>([]);
  const [sel, setSel] = useState<number | null>(params.forum ? Number(params.forum) : null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    forum.forums().then((f) => setForums(f.filter((x) => !x.is_category && !x.closed))).catch((e) => setMsg((e as Error).message));
  }, []);

  const submit = async () => {
    if (!termsAccepted) return router.push({ pathname: '/terms', params: { accept: '1' } });
    if (!sel) return setMsg('Chọn chuyên mục.');
    if (title.trim().length < 5 || content.trim().length < 5) return setMsg('Tiêu đề và nội dung cần ít nhất 5 ký tự.');
    setBusy(true);
    setMsg(null);
    try {
      const tp = await forum.newTopic(sel, title.trim(), content.trim());
      if (tp.pending) {
        setMsg('Đã gửi. Chủ đề đang chờ quản trị viên duyệt rồi mới hiện.');
        setTitle('');
        setContent('');
      } else {
        router.replace({ pathname: '/topic/[id]', params: { id: String(tp.id), title: tp.title } });
      }
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const input = { borderWidth: 1, borderColor: t.line, borderRadius: 10, padding: 12, color: t.ink, backgroundColor: t.bg, fontSize: 16 } as const;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
      {!user && <Muted>Bạn cần đăng nhập để đăng chủ đề.</Muted>}
      <Card>
        <Text style={{ color: t.muted, fontWeight: '600', fontSize: 12 }}>Chuyên mục</Text>
        <Row>
          {forums.map((f) => (
            <Chip key={f.id} label={f.title} active={sel === f.id} onPress={() => setSel(f.id)} />
          ))}
        </Row>
        <Text style={{ color: t.muted, fontWeight: '600', fontSize: 12 }}>Tiêu đề</Text>
        <TextInput value={title} onChangeText={setTitle} maxLength={120} placeholder="VD: Hỏi cách đặt SL khi vàng giật tin NFP" placeholderTextColor={t.muted} style={input} />
        <Text style={{ color: t.muted, fontWeight: '600', fontSize: 12 }}>Nội dung</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          multiline
          maxLength={10000}
          placeholder="Mô tả rõ câu hỏi hoặc chia sẻ của bạn…"
          placeholderTextColor={t.muted}
          style={[input, { minHeight: 160, textAlignVertical: 'top' }]}
        />
        {msg && <Muted style={{ color: t.bear }}>{msg}</Muted>}
        <Button label={busy ? 'Đang đăng…' : 'Đăng chủ đề'} onPress={submit} />
      </Card>
      <View style={{ gap: 4 }}>
        <Muted style={{ fontSize: 12 }}>
          Nội quy: không phát tín hiệu mua/bán, không quảng cáo sàn, không hứa lợi nhuận, tôn trọng nhau. Bài vi phạm sẽ bị gỡ.{' '}
          <Text style={{ color: t.jade }} onPress={() => router.push('/terms')}>Xem nội quy</Text>
        </Muted>
      </View>
    </ScrollView>
  );
}
