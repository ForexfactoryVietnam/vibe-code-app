// Biểu đồ nến vẽ bằng View (không cần thư viện đồ hoạ), kèm đường Vào/SL/TP và mốc tin.
import { Text, View } from 'react-native';
import type { Match } from './engine';
import { useTheme } from '../theme';

const WINDOW = 32;

export function Chart({ m, height = 260 }: { m: Match; height?: number }) {
  const t = useTheme();
  const start = Math.max(0, m.i - WINDOW + 1);
  const cs = m.market.candles.slice(start, m.i + 1);
  const p = m.position;
  const levels = p ? [p.entry, p.sl, p.tp] : [];
  const hi = Math.max(...cs.map((c) => c.h), ...levels);
  const lo = Math.min(...cs.map((c) => c.l), ...levels);
  const pad = (hi - lo) * 0.08 || 1;
  const top = hi + pad;
  const range = top - (lo - pad);
  const y = (v: number) => ((top - v) / range) * height;
  const slot = 100 / WINDOW;
  const last = cs[cs.length - 1];

  const Line = ({ v, color, label }: { v: number; color: string; label: string }) => (
    <View style={{ position: 'absolute', left: 0, right: 0, top: y(v), borderTopWidth: 1, borderColor: color, borderStyle: 'dashed' }}>
      <Text style={{ position: 'absolute', right: 2, top: -15, fontSize: 10, fontWeight: '800', color, backgroundColor: t.card, paddingHorizontal: 3, borderRadius: 3 }}>
        {label} {v.toFixed(1)}
      </Text>
    </View>
  );

  return (
    <View style={{ height, backgroundColor: t.card, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.line }} accessibilityLabel={`Biểu đồ giá, giá hiện tại ${last.c}`}>
      {[0.25, 0.5, 0.75].map((f) => (
        <View key={f} style={{ position: 'absolute', left: 0, right: 0, top: height * f, borderTopWidth: 1, borderColor: t.line, opacity: 0.6 }} />
      ))}
      {cs.map((c, k) => {
        const idx = start + k;
        const up = c.c >= c.o;
        const color = up ? t.bull : t.bear;
        const bodyTop = y(Math.max(c.o, c.c));
        const bodyH = Math.max(1.5, y(Math.min(c.o, c.c)) - bodyTop);
        const isNews = m.market.news.some((n) => n.index === idx);
        return (
          <View key={idx} style={{ position: 'absolute', left: `${k * slot}%`, width: `${slot}%`, top: 0, bottom: 0, alignItems: 'center' }}>
            {isNews && <View style={{ position: 'absolute', top: 0, bottom: 0, width: '100%', backgroundColor: t.gold, opacity: 0.18 }} />}
            <View style={{ position: 'absolute', top: y(c.h), height: Math.max(1, y(c.l) - y(c.h)), width: 1.5, backgroundColor: color }} />
            <View style={{ position: 'absolute', top: bodyTop, height: bodyH, width: '62%', backgroundColor: color, borderRadius: 1.5 }} />
          </View>
        );
      })}
      {p && <Line v={p.tp} color={t.bull} label="TP" />}
      {p && <Line v={p.sl} color={t.bear} label={p.sl === p.entry ? 'SL=Vào' : 'SL'} />}
      {p && p.sl !== p.entry && <Line v={p.entry} color={t.muted} label={p.side === 1 ? 'Mua' : 'Bán'} />}
      <View style={{ position: 'absolute', left: 0, right: 0, top: y(last.c), borderTopWidth: 1, borderColor: t.gold }}>
        <Text style={{ position: 'absolute', left: 4, top: -9, fontSize: 11, fontWeight: '800', color: '#0F1F18', backgroundColor: t.gold, paddingHorizontal: 5, borderRadius: 4 }}>{last.c.toFixed(2)}</Text>
      </View>
    </View>
  );
}
