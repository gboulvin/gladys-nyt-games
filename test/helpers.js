// Fixtures: what the NYT games state service answers (never the network).
export const WORDLE_BODY = {
  player: {
    stats: {
      wordleV2: {
        calculatedStats: { currentStreak: 4, maxStreak: 9, gamesPlayed: 20, gamesWon: 18 },
      },
    },
  },
};
export const BEE_BODY = {
  player: { stats: { spelling_bee: { puzzlesStarted: 12, totalWords: 150, totalPangrams: 7 } } },
};
export const CONNECTIONS_BODY = {
  player: {
    stats: {
      connections: {
        currentStreak: 2,
        maxStreak: 5,
        puzzlesCompleted: 30,
        puzzlesWon: 25,
      },
    },
  },
};

const BODIES = { wordleV2: WORDLE_BODY, spelling_bee: BEE_BODY, connections: CONNECTIONS_BODY };

/** Mock fetch: `bodies` overrides the answer per path, a number means that HTTP status. */
export function mockFetch(t, bodies = {}) {
  const calls = [];
  // Mutable: a test changes `calls.bodies` to simulate the NYT answering differently.
  calls.bodies = { ...bodies };
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url, init });
    const path = new URL(url).pathname.split('/').at(-2);
    const body = calls.bodies[path] ?? BODIES[path];
    if (typeof body === 'number') {
      return { ok: false, status: body, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => body };
  });
  return calls;
}
