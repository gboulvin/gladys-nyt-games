import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/games.js';
import { NytError, fetchGameStats, parseStats } from '../src/nyt.js';
import { normalizeConfig } from '../src/config.js';
import { CONNECTIONS_BODY, WORDLE_BODY, mockFetch } from './helpers.js';

const config = normalizeConfig({ nyt_cookie: 'c' });

test('parseStats reads the stats, with or without calculatedStats', () => {
  assert.equal(parseStats(GAMES.wordle, WORDLE_BODY).games_won, 18);
  assert.equal(parseStats(GAMES.connections, CONNECTIONS_BODY).games_played, 30);
});

test('parseStats skips a missing stat and rejects an answer without the game', () => {
  const body = { player: { stats: { wordleV2: { currentStreak: 1 } } } };
  assert.deepEqual(parseStats(GAMES.wordle, body), { current_streak: 1 });
  assert.throws(() => parseStats(GAMES.wordle, {}), { code: 'format' });
});

test('fetchGameStats refuses to call without a cookie', async (t) => {
  const calls = mockFetch(t);
  await assert.rejects(fetchGameStats(GAMES.wordle, normalizeConfig()), { code: 'no_cookie' });
  assert.equal(calls.length, 0);
});

test('fetchGameStats classifies the failures', async (t) => {
  mockFetch(t, { wordleV2: 403 });
  await assert.rejects(fetchGameStats(GAMES.wordle, config), { code: 'unauthorized' });
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 500 }));
  await assert.rejects(fetchGameStats(GAMES.wordle, config), { code: 'http' });
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('offline');
  });
  await assert.rejects(fetchGameStats(GAMES.wordle, config), (err) => {
    assert.ok(err instanceof NytError);
    assert.equal(err.code, 'network');
    return true;
  });
});
