import test from 'node:test';
import assert from 'node:assert';
import { buildSearchParams } from '../frontend/savor4saver/app/searchparameter.js';

//this checks the ingredient is added to the search
test('adds the ingredient to the search', () => {
  assert.strictEqual(buildSearchParams('cilantro').get('includeIngredients'), 'cilantro');
});

//this checks an empty search does nothing
test('returns null for an empty search', () => {
  assert.strictEqual(buildSearchParams('   '), null);
});

//this checks checkbox filters are joined with commas
test('joins multiple diets with commas', () => {
  assert.strictEqual(buildSearchParams('rice', { diet: ['vegan', 'paleo'] }).get('diet'), 'vegan,paleo');
});

//this checks blank filters are left out
test('skips empty filters', () => {
  assert.strictEqual(buildSearchParams('rice', { cuisine: [] }).has('cuisine'), false);
});