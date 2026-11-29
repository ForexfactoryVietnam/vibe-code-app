import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { radius, shadow, useTheme } from '../theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, shadow, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>;
}

export function H({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[s.h, { color: t.ink }]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  const t = useTheme();
  return <Text style={[{ color: t.muted, fontSize: 13, lineHeight: 18 }, style]}>{children}</Text>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, minWidth: 130 }}>
      <Text style={[s.label, { color: t.muted }]}>{label}</Text>
      <TextInput
        keyboardType="decimal-pad"
        placeholderTextColor={t.muted}
        {...props}
        style={[s.input, { color: t.ink, borderColor: t.line, backgroundColor: t.bg }]}
      />
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[s.chip, { borderColor: active ? t.jade : t.line, backgroundColor: active ? t.jadeSoft : 'transparent' }]}
    >
      <Text style={{ color: active ? t.jade : t.ink, fontWeight: active ? '700' : '500', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary' }: { label: string; onPress: () => void; kind?: 'primary' | 'gold' | 'ghost' }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.jade : kind === 'gold' ? t.gold : 'transparent';
  const fg = kind === 'primary' ? '#FFFFFF' : kind === 'gold' ? '#0F1F18' : t.jade;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: kind === 'ghost' ? t.line : bg, opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', alignItems: 'center' }, style]}>{children}</View>;
}

export function Disclaimer() {
  return (
    <Muted style={{ textAlign: 'center', marginTop: 8, marginBottom: 24, fontSize: 12 }}>
      Giao dịch vàng & ngoại hối có đòn bẩy, có thể mất toàn bộ vốn. FrogVu chỉ mang tính giáo dục, không phát tín hiệu.
    </Muted>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: 16, gap: 10 },
  h: { fontSize: 17, fontWeight: '700' },
  label: { fontSize: 12, marginBottom: 4, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  btn: { borderWidth: 1, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
});
