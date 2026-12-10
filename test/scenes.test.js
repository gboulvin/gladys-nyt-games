import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  GAMES,
  GAME_PLAYED_TRIGGER,
  STREAK_LOST_TRIGGER,
  lastReading,
  refreshGame,
  resetSnapshots,
} from '../src/games.js';
import { ACTIONS } from '../src/actions.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ nyt_cookie: 'c' });
const declared = (list, key) => manifest[list].find((entry) => entry.key === key);

const wordleBody = (stats) => ({ player: { stats: { wordleV2: { calculatedStats: stats } } } });

test('the first reading fires nothing, a new game fires game_played', async (t) => {
  resetSnapshots();
  const calls = mockFetch(t);
  const gladys = createFakeGladys();
  await refreshGame(gladys, GAMES.wordle, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'a restart never fires');

  calls.bodies.wordleV2 = wordleBody({ currentStreak: 5, maxStreak: 9, gamesPlayed: 21 });
  await refreshGame(gladys, GAMES.wordle, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, GAME_PLAYED_TRIGGER);
  assert.equal(event.data.game, 'wordle');
  assert.equal(event.data.games_played, 21);
  assert.equal(event.data.current_streak, 5);

  await refreshGame(gladys, GAMES.wordle, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'no change, no event');
});

test('a dropping streak fires streak_lost with the previous streak', async (t) => {
  resetSnapshots();
  const calls = mockFetch(t);
  const gladys = createFakeGladys();
  await refreshGame(gladys, GAMES.wordle, config);
  calls.bodies.wordleV2 = wordleBody({ currentStreak: 0, gamesPlayed: 21 });
  await refreshGame(gladys, GAMES.wordle, config);
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [GAME_PLAYED_TRIGGER, STREAK_LOST_TRIGGER]);
  assert.equal(gladys.fake.sceneEvents[1].data.previous_streak, 4);
});

test('fired data only carries variables or fields the trigger declares', async (t) => {
  resetSnapshots();
  const calls = mockFetch(t);
  const gladys = createFakeGladys();
  await refreshGame(gladys, GAMES.wordle, config);
  calls.bodies.wordleV2 = wordleBody({ currentStreak: 0, gamesPlayed: 21 });
  await refreshGame(gladys, GAMES.wordle, config);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = declared('scene_triggers', key);
    const allowed = [
      ...trigger.variables.map((v) => v.key),
      ...trigger.fields.map((f) => f.key),
      'device',
    ];
    for (const name of Object.keys(data)) {
      assert.ok(allowed.includes(name), `${key}: undeclared key "${name}"`);
    }
  }
});

test('refresh_stats publishes without firing triggers or moving the snapshot', async (t) => {
  resetSnapshots();
  const calls = mockFetch(t);
  const gladys = createFakeGladys();
  await refreshGame(gladys, GAMES.wordle, config);
  calls.bodies.wordleV2 = wordleBody({ currentStreak: 0, gamesPlayed: 21 });

  const out = await SCENE_ACTIONS.refresh_stats(gladys, { fields: { game: 'wordle' }, config });
  assert.deepEqual(out, {
    games_refreshed: 1,
    wordle_current_streak: 0,
    connections_current_streak: 0,
  });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no loop through a bound scene');
  assert.equal(lastReading('wordle').games_played, 20, 'the next poll still sees the change');
  const id = gladys.externalIds('wordle', 'wordle').feature('games_played');
  assert.equal(gladys.fake.lastState(id), 21);
});

test('refresh_stats refreshes every game by default and declares its outputs', async (t) => {
  resetSnapshots();
  mockFetch(t);
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.refresh_stats(gladys, { fields: {}, config });
  assert.equal(out.games_refreshed, 3);
  assert.equal(out.connections_current_streak, 2);
  const outputs = declared('scene_actions', 'refresh_stats').outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(out).sort(), outputs.sort());
});

test('refresh_stats fails with a readable message when nothing can be read', async (t) => {
  resetSnapshots();
  mockFetch(t, { wordleV2: 403, spelling_bee: 403, connections: 403 });
  await assert.rejects(
    SCENE_ACTIONS.refresh_stats(createFakeGladys(), { fields: {}, config }),
    /cookie/,
  );
  await assert.rejects(
    SCENE_ACTIONS.refresh_stats(createFakeGladys(), {
      fields: {},
      config: normalizeConfig(),
    }),
    /NYT-S/,
  );
});

test('test_connection reports the Wordle games played, or the reason of the failure', async (t) => {
  const calls = mockFetch(t);
  const message = await ACTIONS.test_connection(createFakeGladys(), { config });
  assert.match(message.fr, /20/);
  calls.bodies.wordleV2 = 401;
  await assert.rejects(ACTIONS.test_connection(createFakeGladys(), { config }), /expired/);
});
