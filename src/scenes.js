// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Scene TRIGGERS are fired by
// src/games.js when a poll sees a change.
// A scene action never fires a trigger itself (it would loop through a scene
// bound to it): see `emit: false` in refreshGame.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { GAMES, refreshGame } from './games.js';
import { errorMessage } from './messages.js';

const logger = createLogger({ name: 'scenes' });

/**
 * Refresh one game (by key) or all of them, publishing the states.
 * Resolves the stats read per game; throws when nothing could be read.
 */
export async function refreshGames(gladys, config, gameKey) {
  const games = gameKey && GAMES[gameKey] ? [GAMES[gameKey]] : Object.values(GAMES);
  const results = await Promise.allSettled(
    games.map((game) => refreshGame(gladys, game, config, { emit: false })),
  );
  const read = {};
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      read[games[index].key] = result.value;
    } else {
      logger.warn(`Refresh of ${games[index].key} failed: ${result.reason.message}`);
    }
  });
  if (Object.keys(read).length === 0) {
    // The message reaches the user (scene log, widget toast).
    throw new Error(errorMessage(results[0].reason).en);
  }
  return read;
}

export const SCENE_ACTIONS = {
  async refresh_stats(gladys, { fields, config }) {
    logger.info(`Scene action refresh_stats <- ${fields.game ?? 'all'}`);
    const read = await refreshGames(gladys, config, fields.game);
    return {
      games_refreshed: Object.keys(read).length,
      wordle_current_streak: read.wordle?.current_streak ?? 0,
      connections_current_streak: read.connections?.current_streak ?? 0,
    };
  },
};
