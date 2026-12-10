// -----------------------------------------------------------------------------
// Device blueprint factory: one read-only device per NYT game, its stats being
// integer counters. The external id is built from the game key, which never
// changes (the NYT account has no per-device id; one account per integration).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { refreshGame } from '../games.js';

export function createGameBlueprint(game) {
  return {
    key: game.key,
    game,

    deviceExternalId(gladys) {
      return gladys.externalIds(game.key, game.key).device;
    },

    buildDevice(gladys) {
      const ids = gladys.externalIds(game.key, game.key);
      return {
        name: `NYT ${game.name}`,
        external_id: ids.device,
        // Gladys polls once a minute at most; the user's own interval is
        // applied by the poll dispatcher (createPoller in ./index.js).
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: game.stats.map((stat) => ({
          name: stat.name,
          external_id: ids.feature(stat.key),
          category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 100000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        })),
      };
    },

    async onPoll(gladys, config) {
      await refreshGame(gladys, game, config);
    },
  };
}
