import { GAMES } from '../games.js';
import { createGameBlueprint } from './gameDevice.js';

export const connections = createGameBlueprint(GAMES.connections);
