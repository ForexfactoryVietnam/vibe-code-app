import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Chip, Disclaimer, Field, H, Muted, Row } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { INSTRUMENTS, lotSize, parseNum, pipValuePerLot, pipsBetween, riskReward } from '../../src/lib/calc';
import { mono, useTheme } from '../../src/theme';

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, minWidth: 120, backgroundColor: accent ? t.jadeSoft : t.bg, borderRadius: 10, padding: 10 }}>
      <Muted>{label}</Muted>
      <Text style={[{ color: accent ? t.jade : t.ink, fontSize: 22, fontWeight: '800' }, mono]}>{value}</Text>
    </View>
  );
}

function LotCalculator() {
  const [instId, setInstId] = useState('XAUUSD');
  const [balance, setBalance] = useState('1000');
  const [risk, setRisk] = useState('1');
  const [stop, setStop] = useState('50');
  const inst = INSTRUMENTS.find((i) => i.id === instId)!;
  const r = lotSize({ balance: parseNum(balance), riskPercent: parseNum(risk), stopPips: parseNum(stop), inst });
  const riskPct = parseNum(risk);

  return (
    <Card>
      <H>Tính khối lượng (lot) theo % rủi ro</H>
      <Row>
        {INSTRUMENTS.map((i) => (
          <Chip key={i.id} label={i.id} active={i.id === instId} onPress={() => setInstId(i.id)} />
        ))}
      </Row>
      <Row>
        <Field label="Vốn (USD)" value={balance} onChangeText={setBalance} />
        <Field label="Rủi ro (%)" value={risk} onChangeText={setRisk} />
        <Field label={`Stop loss (pip${inst.id === 'XAUUSD' ? ', 1 pip = 0,1 USD' : ''})`} value={stop} onChangeText={setStop} />
      </Row>
      <Row>
        <Stat label="Khối lượng" value={r ? `${r.lots.toFixed(2)} lot` : '—'} accent />
        <Stat label="Số tiền rủi ro" value={r ? `${r.actualRiskUsd} $` : '—'} />
      </Row>
      <Muted>
        1 lot {inst.id} = {inst.contractSize.toLocaleString('vi-VN')} đơn vị · 1 pip ≈ {pipValuePerLot(inst)} USD/lot. Lot được làm tròn xuống để không vượt mức rủi ro.
      </Muted>
      {r && r.lots === 0 && <Muted style={{ color: '#C2362B' }}>Stop quá rộng so với vốn: cần nới vốn hoặc thu hẹp stop.</Muted>}
      {riskPct > 2 && <Muted style={{ color: '#C2362B' }}>Rủi ro trên 2% mỗi lệnh dễ cháy tài khoản khi gặp chuỗi thua.</Muted>}
    </Card>
  );
}

function RRCalculator() {
  const [entry, setEntry] = useState('2650');
  const [sl, setSl] = useState('2645');
  const [tp, setTp] = useState('2665');
  const xau = INSTRUMENTS[0];
  const r = riskReward({ entry: parseNum(entry), stop: parseNum(sl), target: parseNum(tp) });

  return (
    <Card>
      <H>Tỷ lệ R:R (vàng)</H>
      <Row>
        <Field label="Giá vào" value={entry} onChangeText={setEntry} />
        <Field label="Stop loss" value={sl} onChangeText={setSl} />
        <Field label="Chốt lời" value={tp} onChangeText={setTp} />
      </Row>
      {r ? (
        <>
          <Row>
            <Stat label="Hướng" value={r.side} />
            <Stat label="R:R" value={`1 : ${r.ratio}`} accent />
          </Row>
          <Row>
            <Stat label="Rủi ro" value={`${pipsBetween(parseNum(entry), parseNum(sl), xau)} pip`} />
            <Stat label="Lợi nhuận" value={`${pipsBetween(parseNum(entry), parseNum(tp), xau)} pip`} />
          </Row>
          <Muted>Cần thắng tối thiểu {r.breakEvenWinRate}% số lệnh để hoà vốn (chưa tính spread, phí).</Muted>
        </>
      ) : (
        <Muted>Stop loss và chốt lời phải nằm ở hai phía của giá vào.</Muted>
      )}
    </Card>
  );
}

export default function Tools() {
  return (
    <Screen>
      <LotCalculator />
      <RRCalculator />
      <Card>
        <H>Nhật ký giao dịch</H>
        <Muted>Ghi lệnh, xem tỷ lệ thắng theo từng mã. Đồng bộ với tài khoản frogvu.com khi đăng nhập.</Muted>
        <Button label="Mở nhật ký" kind="ghost" onPress={() => router.push('/journal')} />
      </Card>
      <Disclaimer />
    </Screen>
  );
}
