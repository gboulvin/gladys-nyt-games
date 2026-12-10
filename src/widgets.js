// -----------------------------------------------------------------------------
// Dashboard widget: the streaks and counters of the three games, live (bound
// to the device features) plus a refresh button.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { GAMES } from './games.js';
import { refreshGames } from './scenes.js';

const logger = createLogger({ name: 'widgets' });

export const NYT_STATS_WIDGET = 'nyt_stats';
const REFRESH_ACTION = 'refresh';

// Live tile: label + feature of a game.
const tile = (gladys, game, statKey, icon, label) => ({
  type: 'value',
  label,
  icon,
  device_feature: gladys.externalIds(game.key, game.key).feature(statKey),
});

export const WIDGETS = {
  [NYT_STATS_WIDGET]: {
    async get(gladys) {
      logger.debug(`onWidgetGet <- ${NYT_STATS_WIDGET}`);
      return {
        // Tiles follow the published states in real time: the TTL is a net.
        ttl_seconds: 900,
        components: [
          tile(gladys, GAMES.wordle, 'current_streak', 'flame', {
            en: 'Wordle streak',
            fr: 'Série Wordle',
            de: 'Wordle-Serie',
            es: 'Racha de Wordle',
          }),
          tile(gladys, GAMES.connections, 'current_streak', 'flame', {
            en: 'Connections streak',
            fr: 'Série Connections',
            de: 'Connections-Serie',
            es: 'Racha de Connections',
          }),
          tile(gladys, GAMES.spelling_bee, 'total_words', 'type', {
            en: 'Spelling Bee words',
            fr: 'Mots Spelling Bee',
            de: 'Spelling-Bee-Wörter',
            es: 'Palabras de Spelling Bee',
          }),
          {
            type: 'button',
            label: {
              en: 'Refresh stats',
              fr: 'Rafraîchir les stats',
              de: 'Stats aktualisieren',
              es: 'Actualizar estadísticas',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NYT_STATS_WIDGET}.${actionKey}`);
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const read = await refreshGames(gladys, config);
      const count = Object.keys(read).length;
      return {
        en: `${count} game(s) refreshed.`,
        fr: `${count} jeu(x) rafraîchi(s).`,
        de: `${count} Spiel(e) aktualisiert.`,
        es: `${count} juego(s) actualizado(s).`,
      };
    },
  },
};

/** Ask the core to re-pull every widget now (after a reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
