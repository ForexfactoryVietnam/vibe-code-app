import { Linking, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Button, Card, H, Muted } from '../src/components/ui';
import { Screen } from '../src/components/Screen';
import { Frog } from '../src/components/Frog';
import { LINKS } from '../src/lib/api';
import { useTheme } from '../src/theme';

const SUPPORT_EMAIL = 'lienhe@frogvu.com';

export default function About() {
  const t = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <Screen>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Frog size={88} />
        <Text style={{ color: t.ink, fontSize: 22, fontWeight: '800', marginTop: 6 }}>
          Frog<Text style={{ color: t.goldInk }}>Vu</Text>
        </Text>
        <Muted>Kiên nhẫn chờ. Nhảy đúng lúc.</Muted>
        <Muted style={{ fontSize: 12 }}>Phiên bản {version}</Muted>
      </Card>
      <Card>
        <H>Pháp lý & hỗ trợ</H>
        <Button label="Nội quy cộng đồng" kind="ghost" onPress={() => router.push('/terms')} />
        <Button label="Chính sách quyền riêng tư" kind="ghost" onPress={() => Linking.openURL(LINKS.privacy)} />
        <Button label={`Liên hệ: ${SUPPORT_EMAIL}`} kind="ghost" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Ho%20tro%20app%20FrogVu`)} />
        <Button label="Website frogvu.com" kind="ghost" onPress={() => Linking.openURL('https://frogvu.com')} />
      </Card>
      <Card>
        <H>Lưu ý rủi ro</H>
        <Muted>
          FrogVu là cộng đồng thảo luận và giáo dục, không phải sàn giao dịch, không đặt lệnh, không giữ tiền và không phát tín hiệu. Giao dịch vàng và ngoại hối có đòn bẩy, có thể mất toàn bộ vốn.
        </Muted>
      </Card>
      <View style={{ gap: 4, marginBottom: 24 }}>
        <Muted style={{ fontSize: 12 }}>Nguồn dữ liệu: giá vàng gold-api.com; lịch kinh tế Fair Economy; bài viết và diễn đàn frogvu.com.</Muted>
      </View>
    </Screen>
  );
}
