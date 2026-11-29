import { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, H, Muted } from '../src/components/ui';
import { Screen } from '../src/components/Screen';
import { Avatar } from '../src/components/forum';
import { Frog } from '../src/components/Frog';
import { deleteAccount, login, logout, useAuth } from '../src/lib/frogvu';
import { unblockUser, useModeration } from '../src/lib/moderation';
import { lastSyncedAt, onSynced, syncNow } from '../src/lib/cloud';
import { LINKS } from '../src/lib/api';
import { useTheme } from '../src/theme';

export default function Account() {
  const t = useTheme();
  const { user } = useAuth();
  const { blocked } = useModeration();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [synced, setSynced] = useState(lastSyncedAt());

  useEffect(() => onSynced(() => setSynced(lastSyncedAt())), []);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg(ok);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
          <Frog size={90} />
          <H>Đăng nhập tài khoản frogvu.com</H>
          <Muted style={{ textAlign: 'center' }}>
            Dùng chung tài khoản với website: mật khẩu, Google hoặc X. Chưa có tài khoản thì bấm Đăng ký trên trang đăng nhập.
          </Muted>
          <View style={{ alignSelf: 'stretch', gap: 8 }}>
            <Button
              label={busy ? 'Đang mở…' : 'Đăng nhập / Đăng ký'}
              onPress={() =>
                run(async () => {
                  const u = await login();
                  if (u) await syncNow();
                })
              }
            />
          </View>
          {Platform.OS === 'web' && <Muted style={{ fontSize: 12 }}>Bản xem thử trên web không đăng nhập được; hãy dùng app trên điện thoại.</Muted>}
          {msg && <Muted style={{ color: t.bear }}>{msg}</Muted>}
        </Card>
        <Card>
          <H>Đăng nhập để làm gì?</H>
          <Muted>• Đăng chủ đề, trả lời trên diễn đàn (hiện cả trên web).</Muted>
          <Muted>• Đồng bộ tiến độ học, XP, chuỗi ngày và nhật ký giao dịch giữa điện thoại và tài khoản.</Muted>
          <Muted>• App không bao giờ hỏi mật khẩu MT4 hay tài khoản sàn.</Muted>
        </Card>
        <BlockedList blocked={blocked} />
        <Button label="Giới thiệu, nội quy & liên hệ" kind="ghost" onPress={() => router.push('/about')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar author={user} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontSize: 18, fontWeight: '800' }}>{user.name}</Text>
            <Muted>Đã đăng nhập frogvu.com</Muted>
          </View>
        </View>
      </Card>
      <Card>
        <H>Đồng bộ với website</H>
        <Muted>Tiến độ học và nhật ký tự đồng bộ mỗi khi thay đổi. {synced ? `Lần gần nhất: ${new Date(synced).toLocaleTimeString('vi-VN')}.` : ''}</Muted>
        <Button label={busy ? 'Đang đồng bộ…' : 'Đồng bộ ngay'} onPress={() => run(syncNow, 'Đã đồng bộ.')} />
        {msg && <Muted>{msg}</Muted>}
      </Card>
      <BlockedList blocked={blocked} />
      <Card>
        <Button label={`Mời bạn bè · ${user.points ?? 0} điểm thưởng`} onPress={() => router.push('/invite')} />
        <Button label="Hồ sơ diễn đàn trên web" kind="ghost" onPress={() => Linking.openURL(user.profile)} />
        <Button label="Giới thiệu, nội quy & liên hệ" kind="ghost" onPress={() => router.push('/about')} />
        <Button label="Đăng xuất" kind="ghost" onPress={() => run(logout)} />
      </Card>
      <Card>
        <H>Xoá tài khoản</H>
        <Muted>
          Xoá vĩnh viễn tài khoản frogvu.com cùng dữ liệu đồng bộ (tiến độ học, nhật ký). Bài diễn đàn của bạn được giữ lại dưới tên “Thành viên đã xoá” để không làm đứt mạch thảo luận. Không thể hoàn tác.
        </Muted>
        <Button
          label="Xoá tài khoản"
          kind="ghost"
          onPress={() =>
            confirmDelete(() =>
              run(async () => {
                await deleteAccount();
              }, 'Đã xoá tài khoản.'),
            )
          }
        />
        <Muted style={{ fontSize: 12 }}>
          Hoặc xem hướng dẫn tại{' '}
          <Text style={{ color: t.jade }} onPress={() => Linking.openURL(`${LINKS.privacy}#xoa-du-lieu`)}>
            frogvu.com/chinh-sach-quyen-rieng-tu
          </Text>
        </Muted>
      </Card>
    </Screen>
  );
}

function confirmDelete(onYes: () => void) {
  const msg = 'Xoá vĩnh viễn tài khoản frogvu.com? Không thể hoàn tác.';
  if (Platform.OS === 'web') {
    if (window.confirm(msg)) onYes();
    return;
  }
  Alert.alert('Xoá tài khoản', msg, [
    { text: 'Huỷ', style: 'cancel' },
    { text: 'Xoá vĩnh viễn', style: 'destructive', onPress: onYes },
  ]);
}

function BlockedList({ blocked }: { blocked: Record<string, string> }) {
  const t = useTheme();
  const ids = Object.keys(blocked);
  if (!ids.length) return null;
  return (
    <Card>
      <H>Người đã chặn</H>
      {ids.map((id) => (
        <View key={id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: t.ink }}>{blocked[id]}</Text>
          <Pressable onPress={() => unblockUser(id)} hitSlop={8}>
            <Text style={{ color: t.jade, fontWeight: '700' }}>Bỏ chặn</Text>
          </Pressable>
        </View>
      ))}
    </Card>
  );
}
