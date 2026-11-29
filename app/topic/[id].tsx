import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../src/components/forum';
import { Button, Muted } from '../../src/components/ui';
import { Reply, Topic, forum, useAuth } from '../../src/lib/frogvu';
import { timeAgo } from '../../src/lib/sync';
import { ContentMenu } from '../../src/components/ActionSheet';
import { isBlocked, useModeration } from '../../src/lib/moderation';
import { radius, useTheme } from '../../src/theme';

const POLL_MS = 15000; // làm mới trả lời mới như phòng chat

export default function TopicScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const topicId = Number(id);
  const { user } = useAuth();
  const { blocked, termsAccepted } = useModeration();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const list = useRef<FlatList<Reply>>(null);
  const lastId = useRef(0);

  const loadPage = useCallback(
    async (p: number) => {
      const r = await forum.replies(topicId, p);
      setReplies((prev) => {
        const merged = p === 1 ? r.items : [...prev, ...r.items.filter((x) => !prev.some((y) => y.id === x.id))];
        lastId.current = merged.at(-1)?.id ?? lastId.current;
        return merged;
      });
      setPage(r.page);
      setPages(r.pages);
    },
    [topicId],
  );

  useEffect(() => {
    setErr(null);
    Promise.all([forum.topic(topicId).then(setTopic), loadPage(1)]).catch((e) => setErr((e as Error).message));
  }, [topicId, loadPage]);

  // Chỉ hỏi trả lời mới khi đã tải hết các trang cũ.
  useEffect(() => {
    if (page < pages) return;
    const timer = setInterval(async () => {
      if (!lastId.current) return;
      try {
        const r = await forum.newerReplies(topicId, lastId.current);
        if (r.items.length) {
          setReplies((prev) => [...prev, ...r.items.filter((x) => !prev.some((y) => y.id === x.id))]);
          lastId.current = r.items.at(-1)!.id;
        }
      } catch {
        /* thử lại lần sau */
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [topicId, page, pages]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    if (!termsAccepted) {
      router.push({ pathname: '/terms', params: { accept: '1' } });
      return;
    }
    setSending(true);
    setNote(null);
    try {
      const r = await forum.reply(topicId, body);
      setText('');
      if (r.pending) {
        setNote('Trả lời đang chờ quản trị viên duyệt.');
      } else {
        setReplies((prev) => [...prev, r]);
        lastId.current = r.id;
        setTimeout(() => list.current?.scrollToEnd({ animated: true }), 100);
      }
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const canReply = !!user && topic && !topic.closed;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <Stack.Screen options={{ title: topic?.title ?? title ?? 'Chủ đề' }} />
      <FlatList
        ref={list}
        data={replies}
        keyExtractor={(x) => String(x.id)}
        contentContainerStyle={{ padding: 16, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center' }}
        onEndReachedThreshold={0.3}
        onEndReached={() => page < pages && loadPage(page + 1).catch(() => {})}
        ListHeaderComponent={
          topic ? (
            <View style={{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, padding: 14, gap: 10, marginBottom: 6 }}>
              <Text style={{ color: t.ink, fontSize: 19, fontWeight: '800' }}>{topic.title}</Text>
              <Row author={topic.author} date={topic.date} extra={topic.forum} menu={<ContentMenu postId={topic.id} author={topic.author} onMessage={setNote} />} />
              <Text selectable style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{topic.content}</Text>
              <Pressable onPress={() => WebBrowser.openBrowserAsync(topic.link)}>
                <Muted style={{ fontSize: 12 }}>Xem trên frogvu.com ↗</Muted>
              </Pressable>
              <Muted style={{ fontWeight: '700' }}>{topic.replies} trả lời</Muted>
            </View>
          ) : err ? (
            <Muted>{err}</Muted>
          ) : (
            <ActivityIndicator color={t.jade} style={{ marginTop: 24 }} />
          )
        }
        renderItem={({ item }) => {
          const mine = user && item.author.id === user.id;
          if (isBlocked(blocked, item.author.id)) {
            return <Muted style={{ fontSize: 12, fontStyle: 'italic' }}>Đã ẩn trả lời của người bạn đã chặn.</Muted>;
          }
          return (
            <View style={{ backgroundColor: mine ? t.jadeSoft : t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, padding: 12, gap: 8 }}>
              <Row author={item.author} date={item.date} menu={<ContentMenu postId={item.id} author={item.author} onMessage={setNote} />} />
              <Text selectable style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{item.content}</Text>
            </View>
          );
        }}
      />
      <View style={{ borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.card, paddingHorizontal: 12, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), gap: 6 }}>
        {note && <Muted style={{ fontSize: 12 }}>{note}</Muted>}
        {!user ? (
          <Button label="Đăng nhập để trả lời" onPress={() => router.push('/account')} />
        ) : topic?.closed ? (
          <Muted>Chủ đề đã đóng, không nhận thêm trả lời.</Muted>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Viết trả lời…"
              placeholderTextColor={t.muted}
              multiline
              maxLength={5000}
              editable={!!canReply}
              style={{ flex: 1, maxHeight: 120, borderWidth: 1, borderColor: t.line, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, color: t.ink, backgroundColor: t.bg, fontSize: 15 }}
            />
            <Pressable
              onPress={send}
              disabled={!text.trim() || sending}
              accessibilityLabel="Gửi trả lời"
              style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: text.trim() ? t.jade : t.line, alignItems: 'center', justifyContent: 'center' }}
            >
              {sending ? <ActivityIndicator color="#FFFFFF" /> : <Ionicons name="send" size={18} color="#FFFFFF" />}
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function Row({ author, date, extra, menu }: { author: Reply['author']; date: string; extra?: string; menu?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Avatar author={author} size={30} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.ink, fontWeight: '700', fontSize: 13 }}>{author.name}</Text>
        <Muted style={{ fontSize: 12 }}>
          {timeAgo(date)}
          {extra ? ` · ${extra}` : ''}
        </Muted>
      </View>
      {menu}
    </View>
  );
}
