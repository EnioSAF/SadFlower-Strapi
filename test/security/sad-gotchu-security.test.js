'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  sanitizeSadGotchuInput,
  ownerFilter,
} = require('../../src/api/sad-gotchu/services/security');

test('SadGotchu writes reject ownership fields supplied by the client', () => {
  assert.throws(
    () => sanitizeSadGotchuInput({ name: 'Flower', users_permissions_user: 42 }),
    (error) => error.status === 400 && error.code === 'INVALID_SAD_GOTCHU_FIELDS',
  );
});

test('SadGotchu writes reject unknown fields', () => {
  assert.throws(
    () => sanitizeSadGotchuInput({ name: 'Flower', role: 'admin' }),
    (error) => error.status === 400,
  );
});

test('SadGotchu writes keep only validated game state', () => {
  assert.deepEqual(
    sanitizeSadGotchuInput({ name: 'Flower', age: 2, hunger: 50, isSleeping: false }),
    { name: 'Flower', age: 2, hunger: 50, isSleeping: false },
  );
});

test('SadGotchu writes accept initial game state and legacy bigint strings', () => {
  assert.deepEqual(
    sanitizeSadGotchuInput({ stage: 'oeuf', evolutionLine: null, hunger: '50', lastInteractionTime: '1780000000000' }),
    { stage: 'oeuf', evolutionLine: null, hunger: 50, lastInteractionTime: 1780000000000 },
  );
});

test('SadGotchu state validates field types and bounds', () => {
  for (const data of [{}, { age: -1 }, { hunger: 101 }, { happiness: 1.5 }, { isSleeping: 'false' }, { name: [] }]) {
    assert.throws(() => sanitizeSadGotchuInput(data), (error) => error.status === 400);
  }
});

test('SadGotchu owner filter is always derived from authenticated user', () => {
  assert.deepEqual(ownerFilter(7), { users_permissions_user: { id: 7 } });
  assert.throws(() => ownerFilter(undefined), /authenticated/i);
});
