'use strict';

const text = (value) => typeof value === 'string' && value.length <= 100;
const boolean = (value) => typeof value === 'boolean';
const age = (value) => Number.isFinite(value) && value >= 0;
const counter = (value) => Number.isSafeInteger(value) && value >= 0;
const percentage = (value) => counter(value) && value <= 100;
const fields = {
  name: text,
  age,
  evolutionLine: (value) => value === null || text(value),
  hunger: percentage,
  happiness: percentage,
  timeAtHundredHunger: counter,
  timeAtZeroHappiness: counter,
  isSleeping: boolean,
  isFinalStage: boolean,
  stage: text,
  lastInteractionTime: counter,
};
const INTEGER_FIELDS = new Set(['hunger', 'happiness', 'timeAtHundredHunger', 'timeAtZeroHappiness', 'lastInteractionTime']);
const GAME_FIELDS = Object.keys(fields);

function invalid(message) {
  return Object.assign(new Error(message), { status: 400, code: 'INVALID_SAD_GOTCHU_FIELDS' });
}

function sanitizeSadGotchuInput(payload) {
  if (!payload || Array.isArray(payload) || typeof payload !== 'object') throw invalid('SadGotchu data must be an object');
  const entries = Object.entries(payload);
  if (!entries.length || entries.some(([field]) => !Object.hasOwn(fields, field))) throw invalid('Invalid SadGotchu fields');

  const data = {};
  for (const [field, value] of entries) {
    const numericString = INTEGER_FIELDS.has(field) && typeof value === 'string' && /^\d{1,16}$/.test(value);
    const normalized = numericString ? Number(value) : value;
    if (!fields[field](normalized)) throw invalid(`Invalid ${field}`);
    data[field] = normalized;
  }
  return data;
}

function ownerFilter(userId) {
  if (!userId) throw new Error('Authenticated user required');
  return { users_permissions_user: { id: userId } };
}

module.exports = { GAME_FIELDS, ownerFilter, sanitizeSadGotchuInput };
