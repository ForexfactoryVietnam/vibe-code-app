import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, completeLesson, dayKey, level, nextLesson, streak } from './learn.ts';
import { LESSONS } from '../content/lessons.ts';

test('dayKey uses Vietnam date', () => {
  assert.equal(dayKey(new Date('2026-11-28T18:30:00Z')), '2026-11-29'); // 01:30 VN next day
});

test('streak counts back from today or yesterday', () => {
  assert.equal(streak(['2026-11-26', '2026-11-27', '2026-11-28'], '2026-11-28'), 3);
  assert.equal(streak(['2026-11-26', '2026-11-27'], '2026-11-28'), 2); // today not done yet
  assert.equal(streak(['2026-11-25'], '2026-11-28'), 0);
  assert.equal(streak(['2026-11-30', '2026-12-01'], '2026-12-01'), 2); // month boundary
});

test('XP only on first completion', () => {
  const a = completeLesson(EMPTY, 'pip-lot', 3, '2026-11-28');
  assert.equal(a.gained, 50);
  const b = completeLesson(a.next, 'pip-lot', 3, '2026-11-29');
  assert.equal(b.gained, 0);
  assert.equal(b.next.xp, 50);
  assert.deepEqual(b.next.days, ['2026-11-28', '2026-11-29']);
});

test('next lesson and levels', () => {
  const p = completeLesson(EMPTY, LESSONS[0].id, 2, '2026-11-28').next;
  assert.equal(nextLesson(LESSONS, p)?.id, LESSONS[1].id);
  assert.deepEqual(level(0), { level: 1, into: 0, need: 100 });
  assert.deepEqual(level(150), { level: 2, into: 50, need: 200 });
});

test('lesson content is well-formed', () => {
  const ids = new Set<string>();
  for (const l of LESSONS) {
    assert.ok(!ids.has(l.id), `duplicate ${l.id}`);
    ids.add(l.id);
    assert.equal(l.quiz.length, 3);
    for (const q of l.quiz) assert.ok(q.answer >= 0 && q.answer < q.options.length, `${l.id}: ${q.q}`);
  }
});
