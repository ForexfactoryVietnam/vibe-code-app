import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, H, Muted } from '../src/components/ui';
import { Screen } from '../src/components/Screen';
import { acceptTerms, useModeration } from '../src/lib/moderation';
import { useTheme } from '../src/theme';

const RULES = [
  'Không phát tín hiệu mua/bán, không hứa hẹn lợi nhuận, không "kèo chắc thắng".',
  'Không quảng cáo, giới thiệu sàn giao dịch, không gửi link giới thiệu (ref).',
  'Không lừa đảo, không xin tiền, không nhận uỷ thác hay "gồng lỗ hộ".',
  'Không xúc phạm, quấy rối, phân biệt đối xử, nội dung khiêu dâm hay bạo lực.',
  'Không đăng thông tin cá nhân của người khác.',
  'Không spam, không đăng trùng lặp.',
];

export default function Terms() {
  const t = useTheme();
  const { accept } = useLocalSearchParams<{ accept?: string }>();
  const { termsAccepted } = useModeration();
  return (
    <Screen>
      <Card>
        <H>Nội quy cộng đồng FrogVu</H>
        <Muted>FrogVu không chấp nhận nội dung phản cảm hay người dùng có hành vi lạm dụng. Khi đăng bài, bạn đồng ý:</Muted>
        {RULES.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
            <Text style={{ color: t.jade, fontWeight: '800' }}>{i + 1}.</Text>
            <Text style={{ color: t.ink, flex: 1, lineHeight: 21 }}>{r}</Text>
          </View>
        ))}
      </Card>
      <Card>
        <H>Kiểm duyệt</H>
        <Muted>• Mỗi bài có nút "…" để Báo cáo nội dung hoặc Chặn người đăng.</Muted>
        <Muted>• Ban quản trị xem báo cáo trong vòng 24 giờ, gỡ nội dung vi phạm và khoá tài khoản tái phạm.</Muted>
        <Muted>• Bài bị nhiều người báo cáo sẽ tự ẩn chờ duyệt.</Muted>
        <Muted>• Liên hệ: lienhe@frogvu.com</Muted>
      </Card>
      <Card>
        <H>Miễn trừ trách nhiệm</H>
        <Muted>
          Nội dung trên FrogVu do thành viên đăng, mang tính thảo luận và giáo dục, không phải lời khuyên đầu tư. Giao dịch vàng và ngoại hối có đòn bẩy, có thể mất toàn bộ vốn.
        </Muted>
      </Card>
      {accept ? (
        termsAccepted ? (
          <Button label="Quay lại" onPress={() => router.back()} />
        ) : (
          <Button label="Tôi đồng ý nội quy" onPress={() => acceptTerms().then(() => router.back())} />
        )
      ) : null}
    </Screen>
  );
}
