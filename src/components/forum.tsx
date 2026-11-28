import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { Author } from '../lib/frogvu';
import { useAuth } from '../lib/frogvu';
import { useTheme } from '../theme';

export function Avatar({ author, size = 36 }: { author: Author; size?: number }) {
  const t = useTheme();
  const initial = (author.name || '?').trim().charAt(0).toUpperCase();
  return author.avatar ? (
    <Image source={{ uri: author.avatar }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.jadeSoft }} accessibilityLabel={author.name} />
  ) : (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.jadeSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: t.jade, fontWeight: '800' }}>{initial}</Text>
    </View>
  );
}

/** Nút tài khoản trên header: avatar khi đã đăng nhập, biểu tượng người khi chưa. */
export function AccountButton() {
  const { user } = useAuth();
  return (
    <Pressable onPress={() => router.push('/account')} hitSlop={10} style={{ marginRight: 14 }} accessibilityLabel={user ? `Tài khoản ${user.name}` : 'Đăng nhập'}>
      {user ? <Avatar author={user} size={28} /> : <Ionicons name="person-circle-outline" size={28} color="#FFFFFF" />}
    </Pressable>
  );
}
