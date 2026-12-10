import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { resetSnapshots } from '../src/games.js';
import { NYT_STATS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ nyt_cookie: 'c' });
const widget = WIDGETS[NYT_STATS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the nyt_stats content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tiles reference features the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 3);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('the refresh button reads the games and answers a short toast', async (t) => {
  resetSnapshots();
  mockFetch(t);
  const fresh = createFakeGladys();
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const toast = await widget.action(fresh, { actionKey: button.action.key, params: {}, config });
  assert.match(toast.en, /3/);
  assert.ok(fresh.fake.states.length > 0, 'states were published');
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /nope/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
