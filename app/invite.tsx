import { useEffect, useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Screen } from '../src/components/Screen';
import { Button, Card, H, Muted } from '../src/components/ui';
import { Frog } from '../src/components/Frog';
import { inviteLink, referral, refreshMe, useAuth } from '../src/lib/frogvu';
import { mono, useTheme } from '../src/theme';

export default function Invite() {
  const t = useTheme();
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refreshMe().catch(() => {});
  }, []);

  if (!user) {
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
          <Frog size={90} />
          <H>Mời bạn, cùng nhận điểm</H>
          <Muted style={{ textAlign: 'center' }}>Đăng nhập tài khoản frogvu.com để lấy mã mời riêng của bạn.</Muted>
          <Button label="Đăng nhập / Đăng ký" onPress={() => router.push('/account')} />
        </Card>
      </Screen>
    );
  }

  const myCode = user.ref_code ?? '······';
  const share = () =>
    Share.share({
      message: `Vào FrogVu học giao dịch vàng kiểu game với mình nhé! Nhập mã ${myCode} khi đăng ký để nhận 50 điểm: ${inviteLink(myCode)}`,
    }).catch(() => {});

  const claim = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await referral.claim(code);
      setMsg({ text: `Thành công! +${r.bonus} điểm.`, ok: true });
      await refreshMe();
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <LinearGradient colors={['#0E3B2D', '#157A55']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 20, alignItems: 'center', gap: 8 }}>
        <Text style={{ color: '#DDF1E6', fontWeight: '700' }}>Mã mời của bạn</Text>
        <Text selectable style={[{ color: '#F0BC4A', fontSize: 40, fontWeight: '900', letterSpacing: 6 }, mono]}>{myCode}</Text>
        <Text style={{ color: '#DDF1E6', textAlign: 'center' }}>Bạn bè đăng ký bằng mã này: bạn <Text style={{ fontWeight: '900', color: '#FFFFFF' }}>+100 điểm</Text>, bạn bè <Text style={{ fontWeight: '900', color: '#FFFFFF' }}>+50 điểm</Text>.</Text>
        <Pressable onPress={share} accessibilityRole="button" style={({ pressed }) => ({ marginTop: 6, backgroundColor: '#F0BC4A', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center', opacity: pressed ? 0.85 : 1 })}>
          <Ionicons name="share-social" size={18} color="#0F1F18" />
          <Text style={{ color: '#0F1F18', fontWeight: '900' }}>Chia sẻ lời mời</Text>
        </Pressable>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat label="Bạn đã mời" value={`${user.ref_count ?? 0}`} />
        <Stat label="Điểm thưởng" value={`${user.points ?? 0}`} />
      </View>

      {user.can_claim && (
        <Card>
          <H>Bạn được ai mời?</H>
          <Muted>Nhập mã mời trong 7 ngày đầu sau khi đăng ký để nhận 50 điểm.</Muted>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              placeholder="VD: K7M2QX"
              placeholderTextColor={t.muted}
              autoCapitalize="characters"
              style={[{ flex: 1, minWidth: 0, borderWidth: 1, borderColor: t.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 18, color: t.ink, backgroundColor: t.bg, letterSpacing: 2 }, mono]}
            />
            <Pressable disabled={code.length !== 6 || busy} onPress={claim} style={{ backgroundColor: code.length === 6 ? t.jade : t.line, borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{busy ? '…' : 'Nhận'}</Text>
            </Pressable>
          </View>
          {msg && <Text style={{ color: msg.ok ? t.bull : t.bear, fontWeight: '700' }}>{msg.text}</Text>}
        </Card>
      )}

      <Card>
        <H>Cách hoạt động</H>
        <Muted>1. Gửi mã hoặc link mời cho bạn bè.</Muted>
        <Muted>2. Bạn bè đăng ký tài khoản frogvu.com qua link, hoặc nhập mã trong app.</Muted>
        <Muted>3. Điểm được cộng ngay cho cả hai (thưởng tối đa 50 lượt mời).</Muted>
        <Muted style={{ fontSize: 12 }}>Điểm là điểm ảo của cộng đồng FrogVu, không quy đổi thành tiền. Lạm dụng (tạo tài khoản ảo) sẽ bị thu hồi điểm.</Muted>
      </Card>
    </Screen>
  );

  function Stat({ label, value }: { label: string; value: string }) {
    return (
      <View style={{ flex: 1, backgroundColor: t.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: t.line }}>
        <Text style={{ color: t.muted, fontSize: 12, fontWeight: '600' }}>{label}</Text>
        <Text style={[{ color: t.ink, fontSize: 26, fontWeight: '900' }, mono]}>{value}</Text>
      </View>
    );
  }
}
