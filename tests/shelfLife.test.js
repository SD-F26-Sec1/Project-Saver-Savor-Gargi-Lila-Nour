import test from 'node:test';
import assert from 'node:assert/strict';
import pkg from '../server.js';

const { toDays, getShelfLifeForStorage } = pkg;

test('toDays converts weeks to days', () => {
  assert.equal(toDays(2, 'weeks'), 14);
});

test('getShelfLifeForStorage returns pantry shelf life in days', () => {
  const row = {
    pantry_min: 1,
    pantry_max: 2,
    pantry_metric: 'weeks',
    pantry_tips: 'Cool and dry',
  };

  assert.deepEqual(getShelfLifeForStorage(row, 'pantry'), {
    minDays: 7,
    maxDays: 14,
    unit: 'days',
    tips: 'Cool and dry',
  });
});