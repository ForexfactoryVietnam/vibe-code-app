import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mergeJournal, mergeLearn, parseAuthRedirect, timeAgo, toB64Url } from './sync.ts';

const trade = (id: string, date: string) => ({ id, date, symbol: 'XAUUSD', side: 'Mua' as const, lots: 0.01, resultUsd: 1, followedPlan: true, note: '' });

test('mergeLearn unions lessons and days, keeps max xp and earliest day', () => {
  const m = mergeLearn(
    { xp: 50, done: { a: '2026-11-28' }, days: ['2026-11-28'] },
    { xp: 90, done: { a: '2026-11-27', b: '2026-11-27' }, days: ['2026-11-27'] },
  );
  assert.equal(m.xp, 90);
  assert.deepEqual(m.done, { a: '2026-11-27', b: '2026-11-27' });
  assert.deepEqual(m.days, ['2026-11-27', '2026-11-28']);
  assert.deepEqual(mergeLearn(null, undefined), { xp: 0, done: {}, days: [] });
});

test('mergeJournal unions by id and honours deletions from either side', () => {
  const m = mergeJournal(
    { trades: [trade('1', '2026-11-01'), trade('2', '2026-11-02')], deleted: ['3'] },
    { trades: [trade('3', '2026-11-03'), trade('4', '2026-11-04')], deleted: ['2'] },
  );
  assert.deepEqual(m.trades.map((t) => t.id), ['4', '1']);
  assert.deepEqual(m.deleted.sort(), ['2', '3']);
});

test('PKCE challenge matches the PHP side (base64url of sha256)', () => {
  const verifier = 'a'.repeat(64);
  const challenge = toB64Url(createHash('sha256').update(verifier).digest('base64'));
  assert.equal(challenge.length, 43);
  assert.ok(!/[+/=]/.test(challenge));
  // Same value PHP computes: rtrim(strtr(base64_encode(hash('sha256', $v, true)), '+/', '-_'), '=')
  assert.equal(challenge, createHash('sha256').update(verifier).digest('base64url'));
});

test('parseAuthRedirect', () => {
  assert.deepEqual(parseAuthRedirect('frogvu://auth?code=abc123&state=xyz'), { code: 'abc123', state: 'xyz', error: undefined });
  assert.equal(parseAuthRedirect('frogvu://auth?error=denied&state=s').error, 'denied');
});

test('timeAgo', () => {
  const now = Date.parse('2026-11-28T12:00:00Z');
  assert.equal(timeAgo('2026-11-28T11:59:30Z', now), 'vừa xong');
  assert.equal(timeAgo('2026-11-28T11:55:00Z', now), '5 phút trước');
  assert.equal(timeAgo('2026-11-28T09:00:00Z', now), '3 giờ trước');
  assert.equal(timeAgo('2026-11-26T12:00:00Z', now), '2 ngày trước');
});

import { EMPTY_GAME, mergeGame } from './sync.ts';

test('mergeGame keeps the side with more matches, best score and best daily', () => {
  const a = { ...EMPTY_GAME, rankPoints: 80, matches: 5, best: 120, daily: { date: '2026-11-29', score: 40, stars: 1 } };
  const b = { ...EMPTY_GAME, rankPoints: 60, matches: 3, best: 200, daily: { date: '2026-11-29', score: 90, stars: 2 } };
  const m = mergeGame(a, b);
  assert.equal(m.rankPoints, 80);
  assert.equal(m.best, 200);
  assert.equal(m.daily?.score, 90);
  assert.deepEqual(mergeGame(null, undefined), EMPTY_GAME);
});
