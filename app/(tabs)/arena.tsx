import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { Card, H, Muted } from '../../src/components/ui';
import { Frog } from '../../src/components/Frog';
import { Avatar } from '../../src/components/forum';
import { TIERS, tierOf } from '../../src/game/engine';
import { loadGame, useGame } from '../../src/game/store';
import { LeaderRow, leaderboard, useAuth } from '../../src/lib/frogvu';
import { dayKey } from '../../src/lib/learn';
import { mono, useTheme } from '../../src/theme';

export default function Arena() {
  const t = useTheme();
  const g = useGame();
  const { user } = useAuth();
  const [board, setBoard] = useState<LeaderRow[] | null>(null);
  const tier = tierOf(g.rankPoints);
  const doneToday = g.daily?.date === dayKey();
  const pct = tier.next ? (g.rankPoints - tier.min) / (tier.next - tier.min) : 1;

  useEffect(() => {
    loadGame();
  }, []);
  useFocusEffect(
    useCallback(() => {
      leaderboard().then(setBoard).catch(() => setBoard(null));
    }, []),
  );

  return (
    <Screen>
      <LinearGradient colors={['#0E3B2D', '#157A55']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 18, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ backgroundColor: '#DDF1E6', borderRadius: 22, padding: 6 }}>
            <Frog size={64} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#A3C4B2', fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>HẠNG {tier.index + 1}/{TIERS.length}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>{tier.name}</Text>
            <Text style={[{ color: '#F0BC4A', fontWeight: '800' }, mono]}>{g.rankPoints} điểm hạng</Text>
          </View>
        </View>
        <View style={{ height: 8, backgroundColor: '#ffffff26', borderRadius: 4 }}>
          <View style={{ height: 8, width: `${Math.min(100, pct * 100)}%`, backgroundColor: '#F0BC4A', borderRadius: 4 }} />
        </View>
        <Text style={{ color: '#DDF1E6', fontSize: 12 }}>
          {tier.next ? `Còn ${tier.next - g.rankPoints} điểm để lên ${TIERS[tier.index + 1].name}` : 'Bạn đã ở hạng cao nhất!'} · {g.matches} trận · thắng {g.matches ? Math.round((g.wins / g.matches) * 100) : 0}%
        </Text>
      </LinearGradient>

      <ModeCard
        icon="calendar"
        color={t.goldInk}
        title="Thử thách ngày"
        desc={doneToday ? `Hôm nay: ${g.daily!.score} điểm ${'★'.repeat(g.daily!.stars)} · có thể chơi lại để phá kỷ lục` : 'Cả cộng đồng cùng một biểu đồ. Ai kỷ luật hơn sẽ thắng.'}
        cta={doneToday ? 'Chơi lại' : 'Vào trận'}
        onPress={() => router.push({ pathname: '/match', params: { mode: 'daily' } })}
      />
      <ModeCard icon="flash" color={t.jade} title="Trận luyện tập" desc="Biểu đồ ngẫu nhiên, luyện tay không giới hạn. Vẫn tính điểm hạng." cta="Chơi ngay" onPress={() => router.push({ pathname: '/match', params: { mode: 'practice' } })} />

      <Card>
        <H>Luật chơi</H>
        <Rule icon="wallet-outline" text="10.000 xu ảo, 40 nến. Mục tiêu lãi ≥ 2%, sụt quá 20% là cháy tài khoản." />
        <Rule icon="options-outline" text="Mỗi lệnh chọn % rủi ro, Stop (theo ATR) và R:R. Khối lượng tự tính theo rủi ro." />
        <Rule icon="leaf-outline" text="Kỹ năng Lá sen: dời SL về hoà vốn khi đang lãi. Nhảy: chốt nửa lệnh." />
        <Rule icon="warning-outline" text="Tin đỏ (NFP, CPI, FOMC) báo trước 1 nến: giá giật, spread giãn, có thể trượt giá qua SL." />
        <Rule icon="ribbon-outline" text="Điểm = lợi nhuận + kỷ luật: rủi ro ≤1%, R:R ≥2, tránh tin, không gỡ lệnh." />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H>Bảng xếp hạng</H>
          <Pressable onPress={() => router.push('/invite')} hitSlop={8}>
            <Text style={{ color: t.jade, fontWeight: '800' }}>+ Mời bạn</Text>
          </Pressable>
        </View>
        {!board && <Muted>Đăng nhập và chơi để lên bảng xếp hạng cộng đồng.</Muted>}
        {board?.length === 0 && <Muted>Chưa có ai trên bảng. Hãy là người đầu tiên!</Muted>}
        {board?.map((r, k) => (
          <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderTopWidth: k ? 1 : 0, borderTopColor: t.line, backgroundColor: user?.id === r.id ? t.jadeSoft : 'transparent', borderRadius: 8 }}>
            <Text style={[{ width: 26, textAlign: 'center', fontWeight: '900', color: k < 3 ? t.goldInk : t.muted }, mono]}>{k + 1}</Text>
            <Avatar author={{ id: r.id, name: r.name, avatar: r.avatar }} size={30} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontWeight: '700' }}>{r.name}</Text>
              <Text style={{ color: t.muted, fontSize: 12 }}>{tierOf(r.rank_points).name}</Text>
            </View>
            <Text style={[{ color: t.ink, fontWeight: '800' }, mono]}>{r.rank_points}</Text>
          </View>
        ))}
      </Card>

      {g.recent.length > 0 && (
        <Card>
          <H>Trận gần đây</H>
          {g.recent.slice(0, 5).map((r, k) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: r.result === 'win' ? t.bull : t.bear, fontWeight: '700' }}>{r.result === 'win' ? 'Thắng' : r.result === 'blown' ? 'Cháy' : 'Thua'}</Text>
              <Text style={[{ color: t.muted }, mono]}>{r.score} điểm</Text>
              <Text style={[{ color: r.rankDelta >= 0 ? t.bull : t.bear, fontWeight: '700' }, mono]}>{r.rankDelta >= 0 ? '+' : ''}{r.rankDelta}</Text>
            </View>
          ))}
        </Card>
      )}
      <Muted style={{ textAlign: 'center', fontSize: 12, marginBottom: 24 }}>Xu ảo, không quy đổi tiền. Trò chơi luyện kỷ luật, không phải tín hiệu giao dịch.</Muted>
    </Screen>
  );

  function ModeCard({ icon, color, title, desc, cta, onPress }: { icon: keyof typeof Ionicons.glyphMap; color: string; title: string; desc: string; cta: string; onPress: () => void }) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })} accessibilityRole="button" accessibilityLabel={title}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon} size={26} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>{title}</Text>
            <Muted>{desc}</Muted>
          </View>
          <View style={{ backgroundColor: t.jade, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>{cta}</Text>
          </View>
        </Card>
      </Pressable>
    );
  }
  function Rule({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
    return (
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Ionicons name={icon} size={18} color={t.jade} />
        <Text style={{ color: t.ink, flex: 1, lineHeight: 20 }}>{text}</Text>
      </View>
    );
  }
}
