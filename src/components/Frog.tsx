// Chú ếch FrogVu vẽ bằng View: đầu tròn, hai mắt nổi, mắt phải vàng (XAU), nụ cười nhỏ (BRAND.md).
import { View } from 'react-native';

export type Mood = 'happy' | 'wow' | 'sleepy';

export function Frog({ size = 72, mood = 'happy' }: { size?: number; mood?: Mood }) {
  const u = size / 100;
  const eye = (left: number, iris: string) => (
    <View style={{ position: 'absolute', top: 0, left: left * u, width: 34 * u, height: 34 * u, borderRadius: 17 * u, backgroundColor: '#157A55', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 24 * u, height: mood === 'sleepy' ? 6 * u : 24 * u, borderRadius: 12 * u, backgroundColor: iris, alignItems: 'center', justifyContent: 'center' }}>
        {mood !== 'sleepy' && <View style={{ width: (mood === 'wow' ? 12 : 9) * u, height: (mood === 'wow' ? 12 : 9) * u, borderRadius: 6 * u, backgroundColor: '#0F1F18' }} />}
      </View>
    </View>
  );
  return (
    <View style={{ width: size, height: size * 0.86 }} accessibilityLabel="Chú ếch FrogVu" accessibilityRole="image">
      <View style={{ position: 'absolute', top: 18 * u, left: 4 * u, width: 92 * u, height: 66 * u, borderRadius: 40 * u, backgroundColor: '#3FBF8A' }} />
      {eye(8, '#FFFFFF')}
      {eye(58, '#F0BC4A')}
      <View
        style={{
          position: 'absolute',
          top: 58 * u,
          left: (mood === 'wow' ? 42 : 32) * u,
          width: (mood === 'wow' ? 16 : 36) * u,
          height: (mood === 'wow' ? 14 : 14) * u,
          borderBottomLeftRadius: 18 * u,
          borderBottomRightRadius: 18 * u,
          borderTopLeftRadius: mood === 'wow' ? 8 * u : 0,
          borderTopRightRadius: mood === 'wow' ? 8 * u : 0,
          backgroundColor: '#0E3B2D',
        }}
      />
    </View>
  );
}
