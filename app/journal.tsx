import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, Field, H, Muted, Row } from '../src/components/ui';
import { Screen } from '../src/components/Screen';
import { parseNum } from '../src/lib/calc';
import { Trade, bySymbol, loadTrades, markDeleted, saveTrades, stats } from '../src/lib/journal';
import { onSynced, syncSoon } from '../src/lib/cloud';
import { mono, useTheme } from '../src/theme';

const money = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)} $`;

export default function Journal() {
  const t = useTheme();
  const [rows, setRows] = useState<Trade[]>([]);
  const [side, setSide] = useState<'Mua' | 'Bán'>('Mua');
  const [symbol, setSymbol] = useState('XAUUSD');
  const [lots, setLots] = useState('0.01');
  const [result, setResult] = useState('');
  const [followed, setFollowed] = useState(true);
  const [note, setNote] = useState('');

  useEffect(() => {
    loadTrades().then(setRows);
    return onSynced(() => loadTrades().then(setRows));
  }, []);

  const update = (next: Trade[]) => {
    setRows(next);
    saveTrades(next).then(syncSoon);
  };

  const add = () => {
    const res = parseNum(result);
    const lot = parseNum(lots);
    if (!Number.isFinite(res) || !(lot > 0)) {
      notify('Nhập khối lượng và kết quả (USD, số âm nếu lỗ).');
      return;
    }
    const trade: Trade = {
      id: String(Date.now()),
      date: new Date().toISOString(),
      symbol: symbol.trim().toUpperCase() || 'XAUUSD',
      side,
      lots: lot,
      resultUsd: res,
      followedPlan: followed,
      note: note.trim(),
    };
    update([trade, ...rows]);
    setResult('');
    setNote('');
  };

  const st = stats(rows);

  return (
    <Screen>
      <Card>
        <H>Thống kê</H>
        <Row>
          <Box label="Số lệnh" value={String(st.count)} />
          <Box label="Tỷ lệ thắng" value={`${st.winRate.toFixed(0)}%`} />
          <Box label="Lãi/lỗ ròng" value={money(st.net)} color={st.net >= 0 ? t.bull : t.bear} />
          <Box label="Đúng kế hoạch" value={`${st.planRate.toFixed(0)}%`} />
        </Row>
        {st.count >= 5 && st.avgLoss !== 0 && (
          <Muted>
            Lãi TB {money(st.avgWin)} · Lỗ TB {money(st.avgLoss)}. {Math.abs(st.avgLoss) > st.avgWin ? 'Lỗ trung bình đang lớn hơn lãi trung bình: xem lại chỗ cắt lỗ.' : 'Giữ kỷ luật cắt lỗ như hiện tại.'}
          </Muted>
        )}
        {bySymbol(rows).length > 1 && (
          <View style={{ marginTop: 4 }}>
            <Muted style={{ fontWeight: '700' }}>Theo mã</Muted>
            {bySymbol(rows).map((b) => (
              <Row key={b.symbol} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                <Text style={{ color: t.ink, fontWeight: '600', width: 80 }}>{b.symbol}</Text>
                <Text style={[{ color: t.muted, flex: 1 }, mono]}>{b.count} lệnh · thắng {b.winRate.toFixed(0)}%</Text>
                <Text style={[{ color: b.net >= 0 ? t.bull : t.bear, fontWeight: '700' }, mono]}>{money(b.net)}</Text>
              </Row>
            ))}
          </View>
        )}
      </Card>

      <Card>
        <H>Ghi lệnh mới</H>
        <Row>
          <Chip label="Mua" active={side === 'Mua'} onPress={() => setSide('Mua')} />
          <Chip label="Bán" active={side === 'Bán'} onPress={() => setSide('Bán')} />
        </Row>
        <Row>
          <Field label="Mã" value={symbol} onChangeText={setSymbol} keyboardType="default" autoCapitalize="characters" />
          <Field label="Khối lượng (lot)" value={lots} onChangeText={setLots} />
          <Field label="Kết quả (USD)" value={result} onChangeText={setResult} placeholder="-12.5" keyboardType="numbers-and-punctuation" />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ color: t.ink }}>Làm đúng kế hoạch?</Text>
          <Switch value={followed} onValueChange={setFollowed} trackColor={{ true: t.jade, false: t.line }} />
        </Row>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Ghi chú: lý do vào lệnh, cảm xúc, bài học…"
          placeholderTextColor={t.muted}
          multiline
          style={{ borderWidth: 1, borderColor: t.line, borderRadius: 10, padding: 12, minHeight: 70, color: t.ink, backgroundColor: t.bg, textAlignVertical: 'top' }}
        />
        <Button label="Lưu lệnh" onPress={add} />
        <Muted style={{ fontSize: 12 }}>Nhật ký lưu trên máy. Khi đăng nhập tài khoản frogvu.com, nhật ký được đồng bộ riêng tư với tài khoản của bạn (người khác không xem được).</Muted>
      </Card>

      {rows.map((r) => (
        <Pressable
          key={r.id}
          onLongPress={() => confirm('Xoá lệnh này?', () => markDeleted(r.id).then(() => update(rows.filter((x) => x.id !== r.id))))}
          accessibilityHint="Nhấn giữ để xoá"
        >
          <Card style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ color: t.ink, fontWeight: '700' }}>
                {r.side} {r.symbol} <Text style={[{ color: t.muted, fontWeight: '400' }, mono]}>{r.lots} lot</Text>
              </Text>
              <Text style={[{ color: r.resultUsd >= 0 ? t.bull : t.bear, fontWeight: '800' }, mono]}>{money(r.resultUsd)}</Text>
            </Row>
            <Muted>
              {new Date(r.date).toLocaleString('vi-VN')} · {r.followedPlan ? 'Đúng kế hoạch' : 'Phá kế hoạch'}
            </Muted>
            {!!r.note && <Text style={{ color: t.ink }}>{r.note}</Text>}
          </Card>
        </Pressable>
      ))}
      {rows.length > 0 && <Muted style={{ textAlign: 'center' }}>Nhấn giữ một lệnh để xoá.</Muted>}
    </Screen>
  );
}

function Box({ label, value, color }: { label: string; value: string; color?: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, minWidth: 120, backgroundColor: t.bg, borderRadius: 10, padding: 10 }}>
      <Muted>{label}</Muted>
      <Text style={[{ color: color ?? t.ink, fontSize: 20, fontWeight: '800' }, mono]}>{value}</Text>
    </View>
  );
}

function notify(msg: string) {
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert('FrogVu', msg);
}

function confirm(msg: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(msg)) onYes();
    return;
  }
  Alert.alert('FrogVu', msg, [{ text: 'Huỷ', style: 'cancel' }, { text: 'Xoá', style: 'destructive', onPress: onYes }]);
}
