// -----------------------------------------------------------------------------
// The three NYT games, and the one place where their stats are read, published
// to Gladys and compared to the previous reading to fire the scene triggers.
//
// Each game is ONE Gladys device whose features are its stats. Keys here
// (game keys, stat keys) end up in external ids and manifest options: they
// are forever.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchGameStats } from './nyt.js';

const logger = createLogger({ name: 'games' });

export const GAME_PLAYED_TRIGGER = 'game_played';
export const STREAK_LOST_TRIGGER = 'streak_lost';

// `sources` lists the names the service may use for a stat, first match wins.
export const GAMES = {
  wordle: {
    key: 'wordle',
    name: 'Wordle',
    path: 'wordleV2',
    statsKey: 'wordleV2',
    stats: [
      { key: 'current_streak', name: 'Current streak', sources: ['currentStreak'] },
      { key: 'max_streak', name: 'Max streak', sources: ['maxStreak'] },
      { key: 'games_played', name: 'Games played', sources: ['gamesPlayed'] },
      { key: 'games_won', name: 'Games won', sources: ['gamesWon'] },
    ],
  },
  spelling_bee: {
    key: 'spelling_bee',
    name: 'Spelling Bee',
    path: 'spelling_bee',
    statsKey: 'spelling_bee',
    stats: [
      { key: 'puzzles_started', name: 'Puzzles started', sources: ['puzzlesStarted'] },
      { key: 'total_words', name: 'Words found', sources: ['totalWords'] },
      { key: 'total_pangrams', name: 'Pangrams found', sources: ['totalPangrams'] },
    ],
  },
  connections: {
    key: 'connections',
    name: 'Connections',
    path: 'connections',
    statsKey: 'connections',
    stats: [
      { key: 'current_streak', name: 'Current streak', sources: ['currentStreak'] },
      { key: 'max_streak', name: 'Max streak', sources: ['maxStreak'] },
      {
        key: 'games_played',
        name: 'Games played',
        sources: ['puzzlesCompleted', 'gamesPlayed', 'puzzlesFinished'],
      },
      { key: 'games_won', name: 'Games won', sources: ['puzzlesWon', 'gamesWon'] },
    ],
  },
};

// Last reading per game, to detect what changed. In memory only: the first
// reading after a start only records, so a restart never fires a trigger.
const previous = new Map();

/** Forget the previous readings (tests). */
export function resetSnapshots() {
  previous.clear();
}

/** Last reading of a game, `undefined` before the first one. */
export function lastReading(gameKey) {
  return previous.get(gameKey);
}

async function fireTriggers(gladys, game, deviceExternalId, before, after) {
  const base = { game: game.key, device: deviceExternalId };
  if (after.games_played > (before.games_played ?? Infinity)) {
    await gladys.publishSceneEvent(GAME_PLAYED_TRIGGER, {
      ...base,
      games_played: after.games_played,
      current_streak: after.current_streak ?? 0,
    });
  }
  // A streak that drops (to 0 or 1 after a loss and a new game) is a lost streak.
  if (before.current_streak > 0 && after.current_streak < before.current_streak) {
    await gladys.publishSceneEvent(STREAK_LOST_TRIGGER, {
      ...base,
      previous_streak: before.current_streak,
    });
  }
}

/**
 * Read a game, publish its stats, and (when `emit`) fire the scene triggers.
 *
 * `emit: false` is for a read the user asked for (scene action): it publishes
 * the states but leaves the snapshot alone, so the next poll still sees the
 * change and fires the trigger. Firing from a received scene action could
 * loop through a scene bound to that very trigger.
 * @returns {Promise<Record<string, number>>} the stats read
 */
export async function refreshGame(gladys, game, config, { emit = true } = {}) {
  const ids = gladys.externalIds(game.key, game.key);
  const stats = await fetchGameStats(game, config);
  const states = game.stats
    .filter((stat) => stats[stat.key] !== undefined)
    .map((stat) => ({
      device_feature_external_id: ids.feature(stat.key),
      state: stats[stat.key],
    }));
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
  if (emit) {
    const before = previous.get(game.key);
    previous.set(game.key, stats);
    if (before) {
      try {
        await fireTriggers(gladys, game, ids.device, before, stats);
      } catch (err) {
        logger.error(`Scene event for ${game.key} failed`, err);
      }
    }
  }
  return stats;
}
