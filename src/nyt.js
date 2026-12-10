// -----------------------------------------------------------------------------
// Client of the NYT Games state service, the one the Home Assistant
// integration uses (python-nyt_games): a GET with the `NYT-S` session cookie
// answers the stats of the player for one game. Never logs the cookie.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://www.nytimes.com/svc/games/state';
const TIMEOUT_MS = 15_000;

export class NytError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'NytError';
    // 'no_cookie' | 'unauthorized' | 'http' | 'network' | 'format'
    this.code = code;
  }
}

const firstNumber = (source, names) => {
  for (const name of names) {
    const value = Number(source?.[name]);
    if (source?.[name] !== undefined && source?.[name] !== null && Number.isFinite(value)) {
      return value;
    }
  }
  return undefined;
};

/**
 * Pick the stat values of a game out of the service answer. The service nests
 * them in `player.stats.<statsKey>` (sometimes under `calculatedStats`); a
 * stat the answer does not carry is simply absent from the result.
 * @param {{ statsKey: string, stats: { key: string, sources: string[] }[] }} game
 */
export function parseStats(game, body) {
  const raw = body?.player?.stats?.[game.statsKey];
  if (!raw || typeof raw !== 'object') {
    throw new NytError('format', `No ${game.statsKey} stats in the answer`);
  }
  const source = raw.calculatedStats ?? raw;
  const values = {};
  for (const stat of game.stats) {
    const value = firstNumber(source, stat.sources) ?? firstNumber(raw, stat.sources);
    if (value !== undefined) {
      values[stat.key] = value;
    }
  }
  return values;
}

/**
 * Read the stats of one game.
 * @returns {Promise<Record<string, number>>} stat key -> value
 */
export async function fetchGameStats(game, config) {
  if (!config.nyt_cookie) {
    throw new NytError('no_cookie', 'The NYT-S cookie is not configured');
  }
  let response;
  try {
    response = await fetch(`${BASE_URL}/${game.path}/latests`, {
      headers: { cookie: `NYT-S=${config.nyt_cookie}`, accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new NytError('network', `NYT unreachable: ${err.message}`);
  }
  if (response.status === 401 || response.status === 403) {
    throw new NytError('unauthorized', 'The NYT-S cookie was refused (expired?)');
  }
  if (!response.ok) {
    throw new NytError('http', `NYT answered HTTP ${response.status}`);
  }
  let body;
  try {
    body = await response.json();
  } catch {
    throw new NytError('format', 'NYT answered something that is not JSON');
  }
  return parseStats(game, body);
}
