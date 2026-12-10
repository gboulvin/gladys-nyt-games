import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { resetSnapshots } from '../src/games.js';
import { normalizeConfig } from '../src/config.js';
import { WORDLE_BODY, mockFetch } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ nyt_cookie: 'secret-cookie' });

test('there is one device per game', () => {
  assert.deepEqual(
    DEVICE_BLUEPRINTS.map((bp) => bp.key),
    ['wordle', 'spelling_bee', 'connections'],
  );
});

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, 3);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.features.length > 0);
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), where);
      assert.ok(feature.min <= feature.max, where);
      assert.equal(feature.read_only, true, where);
      assert.equal(typeof feature.has_feedback, 'boolean', where);
    }
  }
});

test('the devices are polled once a minute', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.equal(device.should_poll, true);
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  }
});

test('polling publishes the stats of the game, with the cookie, not logged in the URL', async (t) => {
  resetSnapshots();
  const calls = mockFetch(t);
  const fresh = createFakeGladys();
  const bp = DEVICE_BLUEPRINTS.find((b) => b.key === 'wordle');
  await bp.onPoll(fresh, config);
  const id = (stat) => fresh.externalIds('wordle', 'wordle').feature(stat);
  assert.equal(fresh.fake.lastState(id('current_streak')), 4);
  assert.equal(fresh.fake.lastState(id('max_streak')), 9);
  assert.equal(fresh.fake.lastState(id('games_played')), 20);
  assert.equal(fresh.fake.lastState(id('games_won')), 18);
  assert.equal(calls[0].init.headers.cookie, 'NYT-S=secret-cookie');
  assert.ok(!calls[0].url.includes('secret-cookie'));
});

test('Spelling Bee and Connections stats are published too', async (t) => {
  resetSnapshots();
  mockFetch(t);
  const fresh = createFakeGladys();
  for (const key of ['spelling_bee', 'connections']) {
    await DEVICE_BLUEPRINTS.find((b) => b.key === key).onPoll(fresh, config);
  }
  const ids = (game) => fresh.externalIds(game, game);
  assert.equal(fresh.fake.lastState(ids('spelling_bee').feature('total_words')), 150);
  assert.equal(fresh.fake.lastState(ids('spelling_bee').feature('total_pangrams')), 7);
  assert.equal(fresh.fake.lastState(ids('connections').feature('games_played')), 30);
  assert.equal(fresh.fake.lastState(ids('connections').feature('games_won')), 25);
});

test('findBlueprintByDevice routes a device to its blueprint', () => {
  const bp = DEVICE_BLUEPRINTS[1];
  assert.equal(findBlueprintByDevice(gladys, { external_id: bp.deviceExternalId(gladys) }), bp);
});

test('the poller reads a device at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  resetSnapshots();
  mockFetch(t);
  const fresh = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(fresh) };
  const every5 = normalizeConfig({ nyt_cookie: 'c', poll_frequency: 300 });

  assert.equal(await pollDevice(fresh, device, every5), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await pollDevice(fresh, device, every5), false, `skipped at ${minute} min`);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await pollDevice(fresh, device, every5), true);
});

test('the poller retries a failed read at the next poll', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  resetSnapshots();
  mockFetch(t, { wordleV2: 500 });
  const pollDevice = createPoller();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(gladys) };
  await assert.rejects(pollDevice(gladys, device, config), /HTTP 500/);
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    status: 200,
    json: async () => WORDLE_BODY,
  }));
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, config), true, 'not delayed by the failure');
});
