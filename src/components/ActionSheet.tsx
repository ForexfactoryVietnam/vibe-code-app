import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Author, forum, useAuth } from '../lib/frogvu';
import { blockUser } from '../lib/moderation';
import { radius, useTheme } from '../theme';

export type SheetOption = { label: string; destructive?: boolean; onPress: () => void };

export function ActionSheet({ visible, title, options, onClose }: { visible: boolean; title?: string; options: SheetOption[]; onClose: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }} onPress={onClose} accessibilityLabel="Đóng">
        <Pressable style={{ backgroundColor: t.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: insets.bottom + 8, paddingTop: 8 }}>
          {title && <Text style={{ color: t.muted, textAlign: 'center', paddingVertical: 10, paddingHorizontal: 16, fontSize: 13 }}>{title}</Text>}
          {options.map((o) => (
            <Pressable
              key={o.label}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                o.onPress();
              }}
              style={({ pressed }) => ({ paddingVertical: 15, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: pressed ? t.bg : 'transparent' })}
            >
              <Text style={{ color: o.destructive ? t.bear : t.ink, fontSize: 16, textAlign: 'center', fontWeight: '600' }}>{o.label}</Text>
            </Pressable>
          ))}
          <Pressable onPress={onClose} style={{ paddingVertical: 15, borderTopWidth: 1, borderTopColor: t.line }}>
            <Text style={{ color: t.muted, fontSize: 16, textAlign: 'center' }}>Huỷ</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const REASONS = ['Spam / quảng cáo sàn', 'Phát tín hiệu, hứa lợi nhuận, lừa đảo', 'Xúc phạm, quấy rối', 'Nội dung không phù hợp khác'];

/** Nút "…" trên mỗi chủ đề/trả lời: báo cáo nội dung, chặn người đăng. */
export function ContentMenu({ postId, author, onBlocked, onMessage }: { postId: number; author: Author; onBlocked?: () => void; onMessage: (msg: string) => void }) {
  const t = useTheme();
  const { user } = useAuth();
  const [open, setOpen] = useState<'menu' | 'reasons' | null>(null);
  if (user && author.id === user.id) return null;

  const report = async (reason: string) => {
    if (!user) {
      router.push('/account');
      return;
    }
    try {
      await forum.report(postId, reason);
      onMessage('Cảm ơn bạn. Ban quản trị sẽ xem xét trong vòng 24 giờ.');
    } catch (e) {
      onMessage((e as Error).message);
    }
  };

  return (
    <>
      <Pressable onPress={() => setOpen('menu')} hitSlop={12} accessibilityLabel="Tuỳ chọn: báo cáo hoặc chặn">
        <Ionicons name="ellipsis-horizontal" size={20} color={t.muted} />
      </Pressable>
      <ActionSheet
        visible={open === 'menu'}
        onClose={() => setOpen(null)}
        options={[
          { label: 'Báo cáo nội dung', destructive: true, onPress: () => setTimeout(() => setOpen('reasons'), 250) },
          ...(author.id
            ? [
                {
                  label: `Chặn ${author.name}`,
                  destructive: true,
                  onPress: () => {
                    blockUser(author.id, author.name).then(() => {
                      onMessage(`Đã chặn ${author.name}. Bạn sẽ không thấy bài của người này nữa (bỏ chặn trong Tài khoản).`);
                      onBlocked?.();
                    });
                  },
                },
              ]
            : []),
        ]}
      />
      <ActionSheet
        visible={open === 'reasons'}
        title="Lý do báo cáo"
        onClose={() => setOpen(null)}
        options={REASONS.map((r) => ({ label: r, onPress: () => report(r) }))}
      />
    </>
  );
}
