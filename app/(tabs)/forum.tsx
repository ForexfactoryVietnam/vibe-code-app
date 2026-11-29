import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Button, Chip, Muted } from '../../src/components/ui';
import { Avatar } from '../../src/components/forum';
import { Forum, Topic, forum, useAuth } from '../../src/lib/frogvu';
import { LINKS } from '../../src/lib/api';
import { timeAgo } from '../../src/lib/sync';
import { isBlocked, useModeration } from '../../src/lib/moderation';
import { radius, useTheme } from '../../src/theme';

export default function ForumHome() {
  const t = useTheme();
  const { user } = useAuth();
  const { blocked, termsAccepted } = useModeration();
  const [forums, setForums] = useState<Forum[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    forum.forums().then((f) => setForums(f.filter((x) => !x.is_category))).catch(() => {});
  }, []);

  const load = useCallback(
    async (p = 1) => {
      setLoading(true);
      setErr(null);
      try {
        const r = await forum.topics(sel, p);
        setTopics((prev) => (p === 1 ? r.items : [...prev, ...r.items.filter((x) => !prev.some((y) => y.id === x.id))]));
        setPage(r.page);
        setPages(r.pages);
      } catch (e) {
        setErr((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [sel],
  );
  useEffect(() => {
    load(1);
  }, [load]);

  const header = (
    <View style={{ gap: 12, paddingBottom: 4 }}>
      {!user && (
        <View style={{ backgroundColor: t.jadeSoft, borderRadius: radius.md, padding: 14, gap: 8 }}>
          <Text style={{ color: t.ink, fontWeight: '700' }}>Tham gia trò chuyện cùng anh em trader</Text>
          <Muted>Đăng nhập bằng tài khoản frogvu.com (mật khẩu, Google hoặc X) để đăng chủ đề và trả lời. Bài viết hiện cả trên web và app.</Muted>
          <Button label="Đăng nhập / Đăng ký" onPress={() => router.push('/account')} />
        </View>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Mới nhất" active={sel === null} onPress={() => setSel(null)} />
        {forums.map((f) => (
          <Chip key={f.id} label={f.title} active={sel === f.id} onPress={() => setSel(f.id)} />
        ))}
      </ScrollView>
      {err && (
        <View style={{ gap: 8 }}>
          <Muted>{err}</Muted>
          <Chip label="Mở diễn đàn trên web" onPress={() => WebBrowser.openBrowserAsync(LINKS.forum)} />
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <FlatList
        data={topics.filter((x) => !isBlocked(blocked, x.author.id))}
        keyExtractor={(x) => String(x.id)}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 96, maxWidth: 720, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={header}
        refreshControl={<RefreshControl refreshing={loading && page === 1} onRefresh={() => load(1)} tintColor={t.jade} />}
        onEndReachedThreshold={0.4}
        onEndReached={() => !loading && page < pages && load(page + 1)}
        ListEmptyComponent={loading ? <ActivityIndicator color={t.jade} style={{ marginTop: 24 }} /> : !err ? <Muted>Chưa có chủ đề nào. Hãy mở đầu câu chuyện!</Muted> : undefined}
        ListFooterComponent={loading && page > 1 ? <ActivityIndicator color={t.jade} /> : undefined}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/topic/[id]', params: { id: String(item.id), title: item.title } })}
            style={({ pressed }) => ({ backgroundColor: t.card, borderColor: item.sticky ? t.jade : t.line, borderWidth: 1, borderRadius: radius.md, padding: 14, gap: 6, opacity: pressed ? 0.85 : 1 })}
          >
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Avatar author={item.author} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.ink, fontWeight: '600', fontSize: 13 }}>{item.author.name}</Text>
                <Muted style={{ fontSize: 12 }}>
                  {item.forum} · {timeAgo(item.last_active)}
                </Muted>
              </View>
              {item.sticky && <Ionicons name="pin" size={16} color={t.jade} />}
              {item.closed && <Ionicons name="lock-closed" size={16} color={t.muted} />}
            </View>
            <Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>{item.title}</Text>
            {!!item.excerpt && (
              <Text numberOfLines={2} style={{ color: t.muted, fontSize: 13, lineHeight: 18 }}>
                {item.excerpt}
              </Text>
            )}
            <Muted style={{ fontSize: 12 }}>
              <Ionicons name="chatbubble-outline" size={12} /> {item.replies} trả lời
            </Muted>
          </Pressable>
        )}
      />
      <Pressable
        onPress={() => router.push(!user ? '/account' : !termsAccepted ? { pathname: '/terms', params: { accept: '1' } } : { pathname: '/new-topic', params: sel ? { forum: String(sel) } : {} })}
        accessibilityLabel="Đăng chủ đề mới"
        style={{ position: 'absolute', right: 20, bottom: 20, backgroundColor: t.jade, borderRadius: 28, paddingHorizontal: 18, height: 52, flexDirection: 'row', alignItems: 'center', gap: 6, elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }}
      >
        <Ionicons name="create-outline" size={20} color="#FFFFFF" />
        <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Chủ đề mới</Text>
      </Pressable>
    </View>
  );
}
