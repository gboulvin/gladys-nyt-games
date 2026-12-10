import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig cleans a cookie pasted from a browser', () => {
  assert.equal(normalizeConfig({ nyt_cookie: '  abc.def  ' }).nyt_cookie, 'abc.def');
  assert.equal(normalizeConfig({ nyt_cookie: 'NYT-S=abc.def;' }).nyt_cookie, 'abc.def');
  assert.equal(normalizeConfig({ nyt_cookie: '"abc.def"' }).nyt_cookie, 'abc.def');
});

test('normalizeConfig coerces the interval and falls back on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'x' }).poll_frequency, 900);
});
