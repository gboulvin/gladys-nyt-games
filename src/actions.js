// Manifest actions: buttons of the Configuration screen.
import { createLogger } from '@gladysassistant/integration-sdk';
import { GAMES } from './games.js';
import { fetchGameStats } from './nyt.js';
import { errorMessage } from './messages.js';

const logger = createLogger({ name: 'actions' });

export const ACTIONS = {
  // Reads the Wordle stats once, which proves the cookie works.
  async test_connection(gladys, { config }) {
    logger.info('Action test_connection');
    try {
      const stats = await fetchGameStats(GAMES.wordle, config);
      const played = stats.games_played ?? 0;
      return {
        en: `Connected to the New York Times: ${played} Wordle games played.`,
        fr: `Connecté au New York Times : ${played} parties de Wordle jouées.`,
        de: `Mit der New York Times verbunden: ${played} Wordle-Spiele gespielt.`,
        es: `Conectado al New York Times: ${played} partidas de Wordle jugadas.`,
      };
    } catch (err) {
      logger.warn(`test_connection failed: ${err.message}`);
      throw new Error(errorMessage(err).en, { cause: err });
    }
  },
};
