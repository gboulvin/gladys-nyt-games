import { GAMES } from '../games.js';
import { createGameBlueprint } from './gameDevice.js';

export const wordle = createGameBlueprint(GAMES.wordle);
