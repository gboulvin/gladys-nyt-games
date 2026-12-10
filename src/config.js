// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. This module provides the defaults and normalizes the object
// received from the SDK, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// MUST stay consistent with the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  // Value of the `NYT-S` cookie of a logged-in nytimes.com session. Empty until
  // the user provides it: the NYT has no public API key.
  nyt_cookie: '',
  // Seconds between two reads of the stats. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 900,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    // Users paste the cookie from a browser: strip spaces, quotes and a
    // leading "NYT-S=" so every common way of copying it works.
    nyt_cookie: String(raw.nyt_cookie ?? DEFAULT_CONFIG.nyt_cookie)
      .trim()
      .replace(/^NYT-S=/i, '')
      .replace(/^["']|["';]$/g, ''),
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
