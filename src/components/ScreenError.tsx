import { Text, View } from 'react-native';
import type { ErrorBoundaryProps } from 'expo-router';
import { Frog } from './Frog';
import { Button } from './ui';
import { useTheme } from '../theme';

export function ScreenError({ error, retry }: ErrorBoundaryProps) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: t.bg }}>
      <Frog size={90} mood="wow" />
      <Text style={{ color: t.ink, fontSize: 18, fontWeight: '800' }}>Ối, có lỗi xảy ra</Text>
      <Text style={{ color: t.muted, textAlign: 'center' }}>Ếch đã ghi nhận. Bạn thử lại nhé.</Text>
      {__DEV__ && <Text style={{ color: t.bear, fontSize: 12 }}>{error.message}</Text>}
      <Button label="Thử lại" onPress={retry} />
    </View>
  );
}
