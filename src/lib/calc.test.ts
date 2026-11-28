import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INSTRUMENTS, lotSize, parseNum, pipValuePerLot, pipsBetween, riskReward } from './calc.ts';
import { sessionStates, tzOffsetMinutes } from './sessions.ts';
import { stripHtml } from './api.ts';

const XAU = INSTRUMENTS[0];
const EUR = INSTRUMENTS[1];

test('pip value per lot', () => {
  assert.equal(pipValuePerLot(XAU), 10);
  assert.equal(pipValuePerLot(EUR), 10);
});

test('lot size: 1000 USD, 1%, 50 pip gold stop -> 0.02 lot', () => {
  const r = lotSize({ balance: 1000, riskPercent: 1, stopPips: 50, inst: XAU })!;
  assert.equal(r.riskUsd, 10);
  assert.equal(r.lots, 0.02);
  assert.equal(r.actualRiskUsd, 10);
});

test('lot size rounds down, never over-risks', () => {
  const r = lotSize({ balance: 1000, riskPercent: 1, stopPips: 30, inst: XAU })!;
  assert.equal(r.lots, 0.03);
  assert.ok(r.actualRiskUsd <= r.riskUsd);
});

test('lot size rejects bad input', () => {
  assert.equal(lotSize({ balance: 0, riskPercent: 1, stopPips: 10, inst: XAU }), null);
  assert.equal(lotSize({ balance: 100, riskPercent: 1, stopPips: 0, inst: XAU }), null);
});

test('pips between gold prices', () => {
  assert.equal(pipsBetween(2650.5, 2645.5, XAU), 50);
});

test('risk reward long and short', () => {
  const l = riskReward({ entry: 2650, stop: 2645, target: 2665 })!;
  assert.equal(l.side, 'Mua');
  assert.equal(l.ratio, 3);
  assert.equal(l.breakEvenWinRate, 25);
  const s = riskReward({ entry: 2650, stop: 2655, target: 2640 })!;
  assert.equal(s.side, 'Bán');
  assert.equal(s.ratio, 2);
  assert.equal(riskReward({ entry: 2650, stop: 2645, target: 2640 }), null);
});

test('parseNum handles VN and US formats', () => {
  assert.equal(parseNum('1,5'), 1.5);
  assert.equal(parseNum('2650.5'), 2650.5);
  assert.equal(parseNum('1.234,5'), 1234.5);
  assert.ok(Number.isNaN(parseNum('')));
});

test('timezone offsets', () => {
  assert.equal(tzOffsetMinutes('Asia/Ho_Chi_Minh', new Date('2026-01-15T00:00:00Z')), 420);
  assert.equal(tzOffsetMinutes('America/New_York', new Date('2026-01-15T00:00:00Z')), -300);
  assert.equal(tzOffsetMinutes('America/New_York', new Date('2026-07-15T00:00:00Z')), -240);
});

test('sessions in VN time (winter)', () => {
  // Wed 2026-01-14 15:00 VN = 08:00 UTC -> London open (08:00 GMT), NY closed.
  const st = sessionStates(new Date('2026-01-14T08:00:00Z'));
  const ldn = st.find((s) => s.id === 'london')!;
  const ny = st.find((s) => s.id === 'newyork')!;
  assert.equal(ldn.isOpen, true);
  assert.equal(ldn.openVN, '15:00');
  assert.equal(ny.isOpen, false);
  assert.equal(ny.openVN, '20:00');
});

test('sessions closed on weekend', () => {
  const st = sessionStates(new Date('2026-01-17T08:00:00Z')); // Saturday
  assert.ok(st.every((s) => !s.isOpen));
});

test('stripHtml', () => {
  assert.equal(stripHtml('<p>Vàng &amp; USD&#8230;</p>'), 'Vàng & USD…');
});
