import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, TOTAL_LEVELS } from './content.ts';
import { DRILLS, EMPTY_ACADEMY, applyResult, buildLevel, currentLevel, mergeAcademy, rng, starsFor, titleFor, unlocked } from './engine.ts';

test('100 levels, every question well-formed, deterministic', () => {
  assert.equal(TOTAL_LEVELS, 100);
  for (let lv = 1; lv <= 100; lv++) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const s = buildLevel(lv, attempt);
      assert.equal(s.questions.length, lv % 10 === 0 ? 8 : 5);
      for (const q of s.questions) {
        assert.ok(q.options.length >= 3, `${lv}: ${q.q}`);
        assert.equal(new Set(q.options).size, q.options.length, `duplicate options L${lv}: ${q.q} ${q.options}`);
        assert.ok(q.answer >= 0 && q.answer < q.options.length, `bad answer L${lv}: ${q.q}`);
        assert.ok(q.time >= 20 && q.time <= 45);
      }
    }
  }
  assert.deepEqual(buildLevel(37, 1), buildLevel(37, 1));
  assert.notDeepEqual(buildLevel(37, 1).questions, buildLevel(37, 2).questions);
});

test('every hand-written question is valid and chapters reference real drills', () => {
  for (const c of CHAPTERS) {
    assert.ok(c.questions.length >= 5);
    for (const q of c.questions) assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
    for (const d of c.drills) assert.ok(DRILLS[d], `missing drill ${d}`);
  }
});

const correctText = (name: string, seed: number) => {
  const q = DRILLS[name](rng(seed), 0.5);
  return { q, ans: q.options[q.answer] };
};

test('drill answers are mathematically right', () => {
  for (let seed = 1; seed < 400; seed++) {
    // profit: L × 100 × move
    {
      const { q, ans } = correctText('profit', seed);
      const [, L, move] = q.q.match(/(\d+(?:\.\d+)?) lot vàng, giá chạy (\d+) USD/)!;
      const want = Math.round(Number(L) * 100 * Number(move) * 100) / 100;
      assert.equal(ans, `${want.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} USD`, q.q);
    }
    // lot size rounds down and never exceeds risk
    {
      const { q, ans } = correctText('lotSize', seed);
      const [, bal, p, sl] = q.q.match(/Vốn ([\d.]+) USD, rủi ro ([\d.]+)%, SL (\d+) pip/)!;
      const balance = Number(bal.replace(/\./g, ''));
      const lots = Number(ans.split(' ')[0]);
      const risk = (balance * Number(p)) / 100;
      assert.ok(lots * Number(sl) * 10 <= risk + 1e-6 || lots === 0.01, q.q + ' -> ' + ans);
      assert.ok((lots + 0.01) * Number(sl) * 10 > risk - 1e-6, 'not rounded down too far: ' + q.q + ' -> ' + ans);
    }
    // breakeven: 1/(1+k)
    {
      const { q, ans } = correctText('breakeven', seed);
      const k = Number(q.q.match(/R:R 1:([\d.]+)/)![1]);
      assert.equal(ans, `${(Math.round((100 / (1 + k)) * 10) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`);
    }
    // session times: London 8:00 winter = 15:00 VN, summer = 14:00; NY 8:00 winter = 20:00, summer = 19:00
    {
      const { q, ans } = correctText('session', seed);
      const summer = q.q.includes('mùa hè');
      if (q.q.includes('London')) assert.equal(ans, summer ? '14:00' : '15:00');
      if (q.q.includes('New York')) assert.equal(ans, summer ? '19:00' : '20:00');
      if (q.q.includes('Tokyo')) assert.equal(ans, '07:00');
    }
    // news: NFP/CPI 8:30 ET = 19:30 (EDT) / 20:30 (EST) VN; FOMC 14:00 ET = 01:00 / 02:00 VN
    {
      const { q, ans } = correctText('newsTime', seed);
      const summer = q.q.includes('mùa hè');
      if (q.q.includes('FOMC')) assert.equal(ans, summer ? '01:00' : '02:00');
      else assert.equal(ans, summer ? '19:30' : '20:30');
    }
    // recovery: loss/(100-loss)
    {
      const { q, ans } = correctText('recovery', seed);
      const loss = Number(q.q.match(/sụt (\d+)%/)![1]);
      assert.equal(ans, `${(Math.round((loss / (100 - loss)) * 1000) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`);
    }
  }
});

test('progress: stars, unlocking, XP only on improvement, merge', () => {
  const spec = buildLevel(1);
  assert.equal(starsFor(3, spec), 0);
  assert.equal(starsFor(4, spec), 2);
  assert.equal(starsFor(5, spec), 3);
  assert.equal(starsFor(7, buildLevel(10)), 2);
  let p = EMPTY_ACADEMY;
  assert.ok(unlocked(p, 1) && !unlocked(p, 2));
  const a = applyResult(p, 1, 4, spec);
  assert.ok(a.gained > 0);
  p = a.next;
  assert.equal(currentLevel(p), 1);
  assert.ok(unlocked(p, 2));
  const again = applyResult(p, 1, 4, spec);
  assert.equal(again.gained, 0);
  const better = applyResult(p, 1, 5, spec);
  assert.equal(better.gained, 5);
  const m = mergeAcademy(better.next, { levels: { '2': { stars: 1, best: 4 } }, xp: 10, updated: 1 });
  assert.equal(currentLevel(m), 2);
  assert.equal(m.levels['1'].stars, 3);
  assert.equal(titleFor(0), CHAPTERS[0].title);
  assert.equal(titleFor(100), 'Ếch Huyền Thoại');
});
