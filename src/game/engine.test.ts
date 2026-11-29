import { test } from 'node:test';
import type { Match } from './engine.ts';
import assert from 'node:assert/strict';
import { BLOWN_PCT, HISTORY, START_EQUITY, TURNS, act, generateMarket, newMatch, seedFromString, summarize, tierOf } from './engine.ts';

test('market is deterministic per seed and well-formed', () => {
  const a = generateMarket(42);
  const b = generateMarket(42);
  assert.deepEqual(a, b);
  assert.notDeepEqual(generateMarket(43).candles[30], a.candles[30]);
  assert.equal(a.candles.length, HISTORY + TURNS + 1);
  for (const c of a.candles) assert.ok(c.h >= Math.max(c.o, c.c) && c.l <= Math.min(c.o, c.c));
  assert.ok(a.news.length >= 2 && a.news.every((n) => n.index >= HISTORY + 4));
});

test('daily seed is stable', () => {
  assert.equal(seedFromString('2026-11-29'), seedFromString('2026-11-29'));
  assert.notEqual(seedFromString('2026-11-29'), seedFromString('2026-11-30'));
});

test('waiting the whole match ends it without trades', () => {
  let m = newMatch(7);
  for (let k = 0; k < TURNS; k++) m = act(m, { type: 'wait' });
  assert.equal(m.over, true);
  assert.equal(m.result, 'lose');
  assert.equal(m.equity, START_EQUITY);
  assert.equal(act(m, { type: 'wait' }), m); // no-op after end
});

test('position size matches risk and SL hit loses about 1R', () => {
  const m0 = newMatch(11);
  const m1 = act(m0, { type: 'open', side: 1, riskPct: 1, slAtr: 1, rr: 2 });
  const p = m1.position ?? null;
  const risk = START_EQUITY * 0.01;
  if (p) {
    assert.ok(Math.abs(p.oz * Math.abs(p.entry - p.sl) - risk) < 1);
    assert.ok(Math.abs(Math.abs(p.tp - p.entry) - 2 * Math.abs(p.entry - p.sl)) < 0.05);
  }
  // Play until the trade resolves; a stop loss (no gap) costs ~1% of equity.
  let m: Match = m1;
  while (m.position && !m.over) m = act(m, { type: 'wait' });
  const t = m.trades[0];
  assert.ok(t, 'trade settled');
  assert.ok(t.pnl >= -risk * 3 && t.pnl <= risk * 2.1, `pnl ${t.pnl}`); // gaps can slip past SL
});

test('discipline rewards 1% risk and R:R 2, punishes big risk', () => {
  const good = act(newMatch(5), { type: 'open', side: 1, riskPct: 1, slAtr: 1.5, rr: 2 });
  const bad = act(newMatch(5), { type: 'open', side: 1, riskPct: 5, slAtr: 1.5, rr: 1 });
  assert.ok(good.discipline >= 15);
  assert.ok(bad.discipline <= -18);
});

test('opening right before news is penalised', () => {
  let m = newMatch(99);
  const newsIdx = m.market.news[0].index;
  while (m.i < newsIdx - 1) m = act(m, { type: 'wait' });
  const opened = act(m, { type: 'open', side: 1, riskPct: 1, slAtr: 1, rr: 2 });
  assert.ok(opened.logs.some((l) => l.text.includes('trước tin')));
});

test('huge risk can blow the account', () => {
  let blown = false;
  for (let seed = 1; seed < 40 && !blown; seed++) {
    let m = newMatch(seed);
    while (!m.over) m = act(m, m.position ? { type: 'wait' } : { type: 'open', side: seed % 2 ? 1 : -1, riskPct: 10, slAtr: 1, rr: 1 });
    if (m.result === 'blown') {
      blown = true;
      assert.ok(m.equity <= START_EQUITY * (1 - BLOWN_PCT / 100) + START_EQUITY * 0.1);
      assert.equal(summarize(m).rankDelta, -20);
    }
  }
  assert.ok(blown, 'some seed blows up at 10% risk');
});

test('leaf moves SL to breakeven only when in profit, with cooldown', () => {
  for (let seed = 1; seed < 60; seed++) {
    let m = act(newMatch(seed), { type: 'open', side: 1, riskPct: 1, slAtr: 2, rr: 3 });
    for (let k = 0; k < 10 && m.position && !m.over; k++) {
      const c = m.market.candles[m.i];
      if (c.c > m.position.entry + 0.5) {
        const leafed = act(m, { type: 'leaf' });
        assert.equal(leafed.position!.sl, m.position.entry);
        assert.equal(act(leafed, { type: 'leaf' }), leafed); // cooldown
        return;
      }
      m = act(m, { type: 'wait' });
    }
  }
  assert.fail('no seed went into profit');
});

test('tiers', () => {
  assert.equal(tierOf(0).name, 'Nòng nọc');
  assert.equal(tierOf(300).name, 'Ếch con');
  assert.equal(tierOf(5000).name, 'Ếch chúa');
  assert.equal(tierOf(5000).next, null);
});
